// 3D view (three.js r149). The game still runs on its flat 2D world; this file draws that world as a lit
// water column seen from a tilted camera: soft translucent cells with rims and nuclei, blob shadows on the
// sea floor far below, drifting particles at many depths, falling meteors, and era-coloured light.
// The 2D canvas stays on top for the HUD and a few overlays. If WebGL is missing, V3.on stays false and the
// old 2D renderer draws everything.
// Graphics tiers (QUALITY in core.js, ?quality=low|medium|high): medium and high add PBR membranes and
// organelles with runtime-made textures and a small environment map, an instanced sea bed and drifting
// plankton, a planar reflection on the wet sea floor, emissive bloom and colour grading (js/gfx.js). Low
// keeps the plain pipeline. A governor (GOV in gfx.js) measures the screen's own frame rate, and when frames
// run slower than that it sheds one step at a time: reflections, the wide bloom layer, bloom, the PBR look
// (sea bed and plankton hidden, plain cell shader and Lambert materials, built at load), the finishing
// pass, then resolution, and slowly brings them back.
'use strict';
const V3 = (() => {
  const V = { on: false };
  if (typeof THREE === 'undefined' || new URLSearchParams(location.search).has('flat')) return V;
  // ---------- quality tier, settled before the renderer exists: antialias is fixed when the context is
  // made, so WebGL1 and software-rendered machines (which get the plain pipeline) must be known first.
  // A throwaway WebGL2 context answers both questions and is released straight away. ----------
  let TIER = QUALITY.tier;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl || typeof GFX === 'undefined' || !GFX) TIER = 'low';
    else if (!QUALITY.pinned) {
      // software rendering (no GPU) gets the plain pipeline
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))) TIER = 'low';
    }
    const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
  } catch (e) { TIER = 'low'; }
  let R;
  try {
    // with the finishing chain on, the scene is antialiased in its own multisampled target instead, so the
    // canvas's own MSAA buffer would be wasted; the plain pipeline keeps it as before (not on phones)
    R = new THREE.WebGLRenderer({ antialias: !COARSE && TIER === 'low', alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return V; }
  if (!R || !R.getContext()) return V;
  V.on = true;
  const el = R.domElement; el.id = 'v3'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:0;display:block';
  document.body.insertBefore(el, document.body.firstChild);
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  if (!R.capabilities.isWebGL2) TIER = 'low';
  // half-float render targets: linear bloom and the PMREM environment map need them
  let HALF = false;
  try { HALF = R.capabilities.isWebGL2 && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float')); } catch (e) {}
  const HI = TIER === 'high', LO = TIER === 'low', PBR = !LO;
  const FX = { post: !LO, bloom: !LO, wide: HI, refl: !LO, pbr: PBR };
  V.pr = Math.min(window.devicePixelRatio || 1, COARSE ? 1.25 : HI || LO ? 2 : 1.5);
  const PR0 = V.pr;
  const post = FX.post ? GFX.post(R, COARSE ? 0 : 4, HALF) : null;
  const FLOOR_Y = -110, mirror = FX.refl ? GFX.mirror(R, FLOOR_Y, HI ? 0.5 : 0.33) : null;
  const TIME = { value: 0 };
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 10, 6000);
  const TILT = 0.4, FLOOR = -110, C = h => new THREE.Color(h);
  scene.fog = new THREE.Fog(0x000000, 900, 2600);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.3); sun.position.set(-0.5, 1, -0.35); scene.add(sun);
  const DB = new THREE.Vector2();
  function size() {
    R.setPixelRatio(V.pr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    R.getDrawingBufferSize(DB); if (post) post.setSize(DB.x, DB.y); if (mirror) mirror.setSize(DB.x, DB.y);
  }
  addEventListener('resize', size); size();

  // ---------- materials ----------
  // Living membrane: wrap lighting, a bright rim where the surface turns away (fresnel), a darker
  // core showing through, gentle wobble in the vertex shader. Cheap enough for dozens of cells.
  // With PBR on (medium/high), the membrane also gets a runtime-made surface texture (triplanar, so no
  // seams): plates and grooves bump the normal, roughness drives a GGX highlight, a sharp wet sheen
  // lobe, fresnel-weighted reflection of the era's light, and cavity darkening in the grooves.
  // Instanced copies (the many-celled body) read a white flash from the instance colour.
  const CELL_VS = `uniform float uT,uWob;varying vec3 vN,vV,vVP,vO;varying float vY,vFl;
    void main(){vec3 p=position;float w=sin(p.x*3.1+uT*2.3)*sin(p.z*2.7+uT*1.7)*sin(p.y*2.+uT*1.3);p+=normal*w*uWob;
    vO=p;vec4 lp=vec4(p,1.);vec3 nn=normal;vFl=0.;
    #ifdef USE_INSTANCING
    lp=instanceMatrix*lp;nn=mat3(instanceMatrix)*nn;
    #endif
    #ifdef USE_INSTANCING_COLOR
    vFl=instanceColor.r;
    #endif
    vec4 mv=modelViewMatrix*lp;vN=normalize(normalMatrix*nn);vVP=mv.xyz;vV=normalize(-mv.xyz);vY=p.y;gl_Position=projectionMatrix*mv;}`;
  const CELL_FS = `uniform vec3 uCol,uRim,uCore,uLd;uniform float uFlash,uOp,uGlass;varying vec3 vN,vV,vVP,vO;varying float vY,vFl;
    #ifdef PBR
    uniform sampler2D uSurf;uniform vec3 uEnvHi,uEnvLo;uniform float uBump;
    vec4 cTri(vec3 p,vec3 w){return texture2D(uSurf,p.zy)*w.x+texture2D(uSurf,p.xz)*w.y+texture2D(uSurf,p.xy)*w.z;}
    #endif
    void main(){vec3 n=normalize(vN);
    #ifdef PBR
    vec3 tw=abs(normalize(vO+1e-4));tw=tw*tw*tw;tw/=dot(tw,vec3(1.));
    vec4 S=cTri(vO*.62,tw);
    vec3 dx=dFdx(vVP),dy=dFdy(vVP);float hx=dFdx(S.r),hy=dFdy(S.r);
    float os=length(dx)/max(length(dFdx(vO)),1e-5);
    vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
    n=normalize(abs(det)*n-sign(det)*(hx*r1+hy*r2)*os*uBump);
    if(dot(n,vV)<0.)n=normalize(vN);
    #endif
    float f=pow(1.-max(dot(n,vV),0.),2.2);float d=dot(n,normalize(uLd))*.5+.5;
    vec3 c=mix(uCore,uCol,smoothstep(0.,.75,f+.25))*(.55+.6*d);c+=uRim*f*1.1;
    #ifdef PBR
    float rough=mix(.2,.62,S.g),a=rough*rough,a2=a*a;vec3 L=normalize(uLd),H=normalize(L+vV);
    float nh=max(dot(n,H),0.),nl=max(dot(n,L),0.),nv=max(dot(n,vV),1e-3);
    float dd=nh*nh*(a2-1.)+1.,D=a2/(3.14159*dd*dd),k=a*.5,Vis=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));
    float F=.04+.96*pow(1.-max(dot(H,vV),0.),5.);
    c+=vec3(1.,.97,.92)*min(D*Vis*F*nl,2.5)*.5;
    c+=vec3(1.)*(pow(nh,180.)*.3+pow(nh,24.)*.18)*nl;
    vec3 rw=(vec4(reflect(-vV,n),0.)*viewMatrix).xyz;
    c+=mix(uEnvLo,uEnvHi,smoothstep(-.2,.9,rw.y))*(.04+.96*pow(1.-nv,5.))*(1.-rough)*.5;
    c*=1.-.2*S.b;
    #else
    float s=pow(max(dot(reflect(-normalize(uLd),n),vV),0.),28.);c+=vec3(1.)*s*.45;
    #endif
    c=mix(c,vec3(1.),max(uFlash,vFl));
    gl_FragColor=vec4(c,uOp*mix(1.,mix(.38,1.,f),uGlass));}`;
  const SURF = PBR ? GFX.surface() : null;
  const ENV = { hi: { value: new THREE.Color('#a8a098') }, lo: { value: new THREE.Color('#0d0a08') } };
  const LD = new THREE.Vector3(-0.4, 0.9, 0.3);
  // Every material on the PBR tiers comes as a pair: the PBR one and a plain twin (the cell shader without
  // PBR, or Lambert), so the governor can swap the whole scene to the cheaper look in one step.
  const TWIN = new Map(), PBRSET = new Set();
  function pair(a, b) { if (a !== b) { TWIN.set(a, b); TWIN.set(b, a); PBRSET.add(a); } return [a, b]; }
  function mkCellMat(pbr, col, rim, core, wob, op, glass) {
    return new THREE.ShaderMaterial({ vertexShader: CELL_VS, fragmentShader: CELL_FS, transparent: op < 1 || glass > 0, depthWrite: op >= 1 && !glass,
      defines: pbr ? { PBR: 1 } : {}, extensions: { derivatives: pbr },
      uniforms: { uT: TIME, uWob: { value: wob }, uCol: { value: C(col) }, uRim: { value: C(rim) }, uCore: { value: C(core) }, uLd: { value: LD }, uFlash: { value: 0 }, uOp: { value: op }, uGlass: { value: glass },
        uSurf: { value: SURF }, uEnvHi: ENV.hi, uEnvLo: ENV.lo, uBump: { value: 0.1 } } });
  }
  const cellMats = new Map();
  function cellMat(col, rim, core, wob = 0.06, op = 1, glass = 0) {
    const key = col + rim + core + wob + op + glass;
    let e = cellMats.get(key);
    if (!e) {
      const lite = mkCellMat(false, col, rim, core, wob, op, glass);
      e = PBR ? pair(mkCellMat(true, col, rim, core, wob, op, glass), lite) : [lite, lite];
      cellMats.set(key, e);
    }
    return FX.pbr ? e[0] : e[1];
  }
  const lam = new Map();
  function solid(col, emi = 0) {
    const key = col + emi;
    let e = lam.get(key);
    if (!e) {
      const lite = new THREE.MeshLambertMaterial({ color: C(col), emissive: C(col).multiplyScalar(emi) });
      e = PBR ? pair(new THREE.MeshStandardMaterial({ color: C(col), emissive: C(col).multiplyScalar(emi), roughness: 0.85, metalness: 0, roughnessMap: SURF, bumpMap: SURF, bumpScale: 0.8, envMapIntensity: 0.35 }), lite) : [lite, lite];
      lam.set(key, e);
    }
    return FX.pbr ? e[0] : e[1];
  }
  const glow = col => new THREE.MeshBasicMaterial({ color: C(col), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  function radialTex(inner, outer, n = 128) {
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
    const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, inner); g.addColorStop(1, outer);
    x.fillStyle = g; x.fillRect(0, 0, n, n); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }

  // ---------- geometry ----------
  const G = {
    sphere: new THREE.SphereGeometry(1, 28, 18), lo: new THREE.SphereGeometry(1, 12, 8), ico: new THREE.IcosahedronGeometry(1, 0),
    cap: new THREE.CapsuleGeometry(0.5, 1.2, 4, 12).rotateZ(Math.PI / 2), disc: new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2),
    ring: new THREE.RingGeometry(0.975, 1, 72).rotateX(-Math.PI / 2), torus: new THREE.TorusGeometry(1, 0.05, 8, 48).rotateX(Math.PI / 2),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 8), cone: new THREE.ConeGeometry(1, 1, 10),
  };

  // ---------- floor: the sea bed far below, era tinted, with moving caustic light ----------
  const floorU = { uA: { value: C('#3d2a1c') }, uB: { value: C('#0d0a08') }, uT: { value: 0 }, uW: { value: new THREE.Vector2(WORLD.w, WORLD.h) },
    uRefl: { value: mirror ? mirror.rt.texture : null }, uRM: { value: new THREE.Matrix4() }, uRS: { value: 0 } };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(WORLD.w + 3000, WORLD.h + 3000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: floorU, fog: false,
    vertexShader: 'uniform mat4 uRM;varying vec2 vP;varying vec4 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uA,uB;uniform float uT,uRS;uniform vec2 uW;uniform sampler2D uRefl;varying vec2 vP;varying vec4 vR;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float cau(vec2 p,float t){float c=0.;for(int k=0;k<2;k++){p=p*1.6+vec2(sin(t*.7+p.y),cos(t*.6+p.x));c+=abs(sin(p.x)*sin(p.y));}return pow(1.-c/2.,6.);}
      void main(){vec2 q=vP/uW;float r=length(q-.5)*1.25;vec3 c=mix(uA*1.25,uB,smoothstep(.0,.95,r));
        float g=n(vP*.004)*.6+n(vP*.013)*.4;c*=.75+.5*g;c+=uA*cau(vP*.006,uT*.6)*.9;
        float edge=max(max(-q.x,q.x-1.),max(-q.y,q.y-1.));c*=1.-smoothstep(0.,.06,edge)*.6;
        // planar reflection of the swimmers above in the wet mud: rippled, softened, faded at the edges
        if(uRS>0.){vec2 rq=vR.xy/vR.w+(vec2(n(vP*.02+uT*.3),n(vP*.02-vec2(uT*.25)))-.5)*.014;
          vec3 rc=texture2D(uRefl,rq).rgb*.5+(texture2D(uRefl,rq+vec2(.004,0.)).rgb+texture2D(uRefl,rq-vec2(.004,0.)).rgb)*.25;
          vec2 eg=smoothstep(0.,.06,rq)*(1.-smoothstep(.94,1.,rq));c+=rc*uRS*eg.x*eg.y*(.65+.35*g)*(1.-smoothstep(0.,.06,edge));}
        gl_FragColor=vec4(c,1.);}`}));
  floor.position.set(WORLD.w / 2, FLOOR, WORLD.h / 2); scene.add(floor);
  // the edge of the play area: a faint line at swimming depth
  const border = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(WORLD.w, 0, 0), new THREE.Vector3(WORLD.w, 0, WORLD.h), new THREE.Vector3(0, 0, WORLD.h)]),
    new THREE.LineBasicMaterial({ color: 0xffecd2, transparent: true, opacity: 0.18 }));
  scene.add(border);

  // ---------- motes: plankton and dust at every depth ----------
  const MN = COARSE ? 220 : 700, mp = new Float32Array(MN * 3);
  for (let i = 0; i < MN; i++) { mp[i * 3] = Math.random() * (WORLD.w + 800) - 400; mp[i * 3 + 1] = FLOOR + Math.random() * 420; mp[i * 3 + 2] = Math.random() * (WORLD.h + 800) - 400; }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ size: 5, map: radialTex('rgba(255,240,220,1)', 'rgba(255,240,220,0)', 32), transparent: true, opacity: 0.5, depthWrite: false, color: 0xfff2e0 }));
  scene.add(motes);

  // ---------- pools: one mesh per live thing, reused frame to frame ----------
  const pools = {};
  function take(key, make) { const P = pools[key] || (pools[key] = { list: [], n: 0 }); let o = P.list[P.n]; if (!o) { o = make(); P.list.push(o); scene.add(o); } P.n++; o.visible = true; return o; }
  function resetPools() { for (const k in pools) pools[k].n = 0; }
  function hideRest() { for (const k in pools) { const P = pools[k]; for (let i = P.n; i < P.list.length; i++) P.list[i].visible = false; } }
  // instanced: shadows, shots, orbs, sparks
  function inst(geo, mat, max) { const m = new THREE.InstancedMesh(geo, mat, max); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; scene.add(m); return m; }
  const shTex = radialTex('rgba(0,0,0,.55)', 'rgba(0,0,0,0)', 64);
  const shadows = inst(G.disc, new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }), 400); shadows.renderOrder = -1;
  const shots = inst(G.lo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 300);
  const orbs = inst(G.lo, new THREE.MeshBasicMaterial({ color: 0xffd98a }), 200);
  const sparks = inst(G.lo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }), 500);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), COL = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  function put(im, x, y, z, sx, sy = sx, sz = sx, col) { const i = im.count; if (i >= im.instanceMatrix.count) return; P3.set(x, y, z); S3.set(sx, sy, sz); Q.identity(); M4.compose(P3, Q, S3); im.setMatrixAt(i, M4); if (col) im.setColorAt(i, COL.set(col)); im.count++; }
  // the many-celled body: one instanced draw for all allied cells and one for the strands joining them
  const allyMesh = inst(G.sphere, cellMat('#6fcfac', '#c4f5e3', '#1e5a48', 0.08), 48); allyMesh.setColorAt(0, COL.setRGB(0, 0, 0));
  const linkMesh = inst(G.cyl, new THREE.MeshBasicMaterial({ color: 0x8fe3c4, transparent: true, opacity: 0.35, depthWrite: false }), 48);
  const DIR = new THREE.Vector3();
  function putLink(ax, az, bx, bz, y) {
    const i = linkMesh.count; if (i >= linkMesh.instanceMatrix.count) return;
    DIR.set(ax - bx, 0, az - bz); const L = DIR.length() || 1; DIR.multiplyScalar(1 / L);
    Q.setFromUnitVectors(UP, DIR); P3.set((ax + bx) / 2, y, (az + bz) / 2); S3.set(2, L, 2); M4.compose(P3, Q, S3); linkMesh.setMatrixAt(i, M4); linkMesh.count++;
  }
  function shadow(x, z, r, h = 0) { const k = 1 + (h - FLOOR) / 260; put(shadows, x + 26, FLOOR + 1, z + 34, r * 1.5 * k); }
  // zone discs (light pools, anoxic mud, vents) live on the floor and at swim depth
  const zoneTex = { anoxic: radialTex('rgba(30,18,10,.85)', 'rgba(30,18,10,0)'), light: radialTex('rgba(255,236,150,.2)', 'rgba(255,236,150,0)'), vent: radialTex('rgba(255,120,60,.55)', 'rgba(255,120,60,0)') };
  const zoneMat = {}; for (const k in zoneTex) zoneMat[k] = new THREE.MeshBasicMaterial({ map: zoneTex[k], transparent: true, depthWrite: false, blending: k === 'anoxic' ? THREE.NormalBlending : THREE.AdditiveBlending });
  const edgeMat = { anoxic: new THREE.MeshBasicMaterial({ color: 0x8a5a36, transparent: true, opacity: 0.18, depthWrite: false }), light: new THREE.MeshBasicMaterial({ color: 0xffeca0, transparent: true, opacity: 0.08, depthWrite: false }), vent: new THREE.MeshBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: 0.45, depthWrite: false }) };

  // ---------- procedural instancing: the sea bed and the plankton (medium/high) ----------
  // Pebbles and microbial mounds scattered in clusters over the floor (one draw call, placed once) and
  // drifting diatoms whose sway and spin run in the vertex shader, so neither costs any work per frame.
  let decor = null, plankton = null;
  const PT = { value: 0 }; // plankton clock: held still when the player asks for reduced motion
  if (PBR) {
    let sd = 1234567; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const vh = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
    const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = vh(ix, iy), b = vh(ix + 1, iy), c = vh(ix, iy + 1), d = vh(ix + 1, iy + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
    const rock = new THREE.IcosahedronGeometry(1, 1), rp = rock.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), k = 0.82 + 0.36 * vh(Math.round(x * 50) + Math.round(z * 31), Math.round(y * 70)); rp.setXYZ(i, x * k, y * k, z * k); }
    rock.computeVertexNormals();
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, roughnessMap: SURF, bumpMap: SURF, bumpScale: 1.2, envMapIntensity: 0.35 });
    const nRock = HI ? 1100 : 450;
    decor = new THREE.InstancedMesh(rock, rockMat, nRock); decor.frustumCulled = false;
    const E3 = new THREE.Euler();
    let placed = 0;
    for (let tries = 0; placed < nRock && tries < nRock * 12; tries++) {
      const x = rr() * (WORLD.w + 1400) - 700, z = rr() * (WORLD.h + 1200) - 600;
      if (vn(x * 0.004, z * 0.004) * 0.75 + vn(x * 0.013, z * 0.013) * 0.25 < 0.42 + rr() * 0.2) continue;
      const mound = rr() < 0.12, r = mound ? 12 + rr() * 22 : 2.5 + rr() * 6;
      E3.set(rr() * 0.6, rr() * TAU, rr() * 0.6); Q.setFromEuler(E3);
      P3.set(x, FLOOR_Y + r * (mound ? 0.15 : 0.3), z); S3.set(r * (0.8 + rr() * 0.5), r * (mound ? 0.45 + rr() * 0.35 : 0.5 + rr() * 0.4), r * (0.8 + rr() * 0.5));
      M4.compose(P3, Q, S3); decor.setMatrixAt(placed, M4);
      const b = 0.55 + rr() * 0.5; decor.setColorAt(placed, COL.setRGB(b * (0.95 + rr() * 0.1), b, b * (0.88 + rr() * 0.12)));
      placed++;
    }
    decor.count = placed; scene.add(decor);
    const dia = new THREE.CylinderGeometry(1, 1, 0.32, 10, 1);
    const diaMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0, emissive: 0x1c2a22, roughnessMap: SURF, envMapIntensity: 0.6 });
    diaMat.onBeforeCompile = sh => {
      sh.uniforms.uT = PT;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat sA=uT*(.25+fract(instanceMatrix[3].x*.013)*.6);mat2 sR=mat2(cos(sA),-sin(sA),sin(sA),cos(sA));objectNormal.xz=sR*objectNormal.xz;objectNormal.xy=sR*objectNormal.xy;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xz=sR*transformed.xz;transformed.xy=sR*transformed.xy;')
        .replace('#include <project_vertex>', 'vec4 mvPosition=instanceMatrix*vec4(transformed,1.);vec3 sd=instanceMatrix[3].xyz*.01;mvPosition.xyz+=vec3(sin(uT*.21+sd.z*3.),sin(uT*.33+sd.x*2.)*.6,cos(uT*.17+sd.x*2.7))*18.;mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;');
    };
    const nDia = HI ? 380 : 150;
    plankton = new THREE.InstancedMesh(dia, diaMat, nDia); plankton.frustumCulled = false;
    const tint = ['#e8f0c0', '#cfe8d8', '#f0dcb0', '#d8e0f0'];
    for (let i = 0; i < nDia; i++) {
      E3.set(rr() * TAU, rr() * TAU, 0); Q.setFromEuler(E3);
      P3.set(rr() * (WORLD.w + 1000) - 500, FLOOR_Y + 12 + rr() * 70, rr() * (WORLD.h + 1000) - 500);
      const r = 1.6 + rr() * 2.6; S3.set(r, r, r); M4.compose(P3, Q, S3); plankton.setMatrixAt(i, M4);
      plankton.setColorAt(i, COL.set(tint[i % 4]));
    }
    scene.add(plankton);
  }

  // ---------- builders ----------
  function mkCell(col, rim, core, wob) { return new THREE.Mesh(G.sphere, cellMat(col, rim, core, wob)); }
  function mkPlayer() {
    const g = new THREE.Group();
    g.body = new THREE.Mesh(G.sphere, cellMat('#a982d8', '#f1e0ff', '#3a2460', 0.05, 1, 1)); g.body.renderOrder = 2; g.add(g.body);
    g.nuc = new THREE.Mesh(G.lo, solid('#3a2a5a')); g.nuc.scale.setScalar(0.38); g.nuc.position.set(0.15, 0.2, -0.1); g.add(g.nuc);
    g.mitos = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(G.cap, solid('#ff9a4d', 0.25)); m.scale.set(0.34, 0.2, 0.2); g.add(m); g.mitos.push(m); }
    g.chls = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(G.lo, solid('#2f9e3f', 0.15)); m.scale.set(0.26, 0.16, 0.2); g.add(m); g.chls.push(m); }
    g.cats = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(G.lo, solid('#ffd98a', 0.6)); m.scale.setScalar(0.07); g.add(m); g.cats.push(m); }
    // a fringe of short beating cilia all round the membrane, so the cell reads as a protist, not a head with a tail
    g.cilia = []; for (let i = 0; i < 26; i++) {
      const a = i * Math.PI * 2 / 26, piv = new THREE.Object3D(), c = new THREE.Mesh(G.cyl, solid('#e6d2ff', 0.35));
      c.scale.set(0.035, 0.34, 0.035); c.rotation.z = -Math.PI / 2; c.position.x = 0.17; piv.add(c);
      piv.position.set(Math.cos(a) * 0.96, 0, Math.sin(a) * 0.96); piv.userData.a = a; g.add(piv); g.cilia.push(piv);
    }
    // flagellum upgrades add short, thin whips spread round the back (peritrichous), never one long tail
    g.flag = []; for (let i = 0; i < 3; i++) { const w = []; for (let s = 0; s < 6; s++) { const m = new THREE.Mesh(G.lo, solid('#d8a8ff', 0.3)); m.scale.setScalar(0.07 - s * 0.008); g.add(m); w.push(m); } g.flag.push(w); }
    g.film = new THREE.Mesh(G.sphere, cellMat('#8fe3c4', '#c4f5e3', '#0d2a24', 0.04, 0.22)); g.add(g.film);
    g.spore = new THREE.Mesh(G.sphere, cellMat('#c9b38a', '#fff3c4', '#5a4a30', 0.0)); g.spore.scale.set(0.8, 0.6, 0.55); g.add(g.spore);
    scene.add(g); return g;
  }
  let player = null;
  const ENEMY_LOOK = {
    rival: ['#e86a5c', '#ffd0c4', '#6a1e16'], virus: ['#cfc8ff', '#ffffff', '#5a52a0'], bdello: ['#d6336c', '#ffb0c8', '#5a0f2a'], protist: ['#8e7ad6', '#e4dcff', '#24164f'],
  };
  function mkEnemy(kind) {
    const g = new THREE.Group(); const L = ENEMY_LOOK[kind];
    if (kind === 'rival' || kind === 'bdello') {
      g.body = new THREE.Mesh(G.cap, cellMat(L[0], L[1], L[2], 0.04)); g.add(g.body);
      g.tails = []; const nf = kind === 'bdello' ? 1 : 3;
      for (let i = 0; i < nf; i++) { const t = []; for (let s = 0; s < 6; s++) { const m = new THREE.Mesh(G.lo, solid(L[0])); m.scale.setScalar(0.08); g.add(m); t.push(m); } g.tails.push(t); }
    } else if (kind === 'virus') {
      g.body = new THREE.Mesh(G.ico, cellMat(L[0], L[1], L[2], 0)); g.body.position.x = 0.5; g.add(g.body);
      const tail = new THREE.Mesh(G.cyl, solid('#cfc8ff', 0.3)); tail.scale.set(0.12, 1.1, 0.12); tail.rotation.z = Math.PI / 2; tail.position.x = -0.35; g.add(tail);
      g.legs = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(G.cyl, solid('#cfc8ff', 0.3)); m.scale.set(0.06, 0.8, 0.06); g.add(m); g.legs.push(m); }
    } else if (kind === 'protist') {
      g.body = new THREE.Mesh(G.sphere, cellMat(L[0], L[1], L[2], 0.16, 1, 1)); g.body.renderOrder = 2; g.add(g.body);
      g.nucl = new THREE.Mesh(G.lo, solid('#3c2470', 0.1)); g.add(g.nucl);
      for (let i = 0; i < 4; i++) { const v = new THREE.Mesh(G.lo, solid('#c8b8ff', 0.3)); v.scale.setScalar(0.06); v.userData.a = i * 1.6; g.add(v); }
    } else if (kind === 'raptor' || kind === 'rex') {
      const rex = kind === 'rex', c1 = rex ? '#7a2e1d' : '#8a3b20', c2 = rex ? '#b8462c' : '#c4572e';
      const sk = cellMat(c2, rex ? '#d0603c' : '#e07040', c1, 0);
      g.torso = new THREE.Mesh(G.sphere, sk); g.torso.scale.set(0.8, 0.45, 0.42); g.add(g.torso);
      g.head = new THREE.Mesh(G.sphere, sk); g.head.scale.set(rex ? 0.55 : 0.4, rex ? 0.34 : 0.24, rex ? 0.33 : 0.22); g.head.position.set(0.9, 0.18, 0); g.add(g.head);
      g.tail = new THREE.Mesh(G.cone, solid(c1)); g.tail.scale.set(0.28, 1.5, 0.2); g.tail.rotation.z = Math.PI / 2; g.tail.position.set(-1.25, 0.05, 0); g.add(g.tail);
      g.legs = []; for (const s of [-1, 1]) { const m = new THREE.Mesh(G.cap, solid(c1)); m.scale.set(0.5, 0.22, 0.22); m.position.set(-0.1, -0.25, s * 0.38); g.add(m); g.legs.push(m); }
      for (const s of [-1, 1]) { const e = new THREE.Mesh(G.lo, solid('#ffd36b', 0.8)); e.scale.setScalar(rex ? 0.07 : 0.05); e.position.set(1.12, 0.3, s * (rex ? 0.2 : 0.13)); g.add(e); }
      if (rex) for (const s of [-1, 1]) { const a = new THREE.Mesh(G.cap, solid(c1)); a.scale.set(0.18, 0.08, 0.08); a.position.set(0.45, -0.05, s * 0.42); g.add(a); }
      g.stripes = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(G.lo, solid(c1)); m.scale.set(0.06, 0.03, 0.34); m.position.set(-0.35 + i * 0.2, 0.42, 0); g.stripes.add(m); } g.add(g.stripes);
    } else if (kind === 'boss') {
      g.segs = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(G.sphere, cellMat(i % 2 ? '#b8402c' : '#d4573e', '#f08a6a', '#4a120a', 0)); g.add(m); g.segs.push(m);
        for (const s of [-1, 1]) { const f = new THREE.Mesh(G.sphere, cellMat('#ffb48c', '#fff0e0', '#a04030', 0, 0.75)); f.scale.set(0.12, 0.02, 0.16); m.add(f); f.position.set(0, 0, s * 1); f.userData.s = s; } }
      const tf = new THREE.Mesh(G.cone, solid('#8f2a1d')); tf.scale.set(0.35, 0.5, 0.05); tf.rotation.z = Math.PI / 2; tf.position.x = -1.75; g.add(tf);
      g.arms = []; for (const s of [-1, 1]) { const arm = new THREE.Group(); for (let j = 0; j < 6; j++) { const k = new THREE.Mesh(G.lo, solid('#ff8a5c')); k.scale.setScalar(0.07); arm.add(k); } g.add(arm); arm.userData.s = s; g.arms.push(arm);
        const eye = new THREE.Mesh(G.lo, solid('#111')); eye.scale.setScalar(0.11); eye.position.set(0.85, 0.3, s * 0.58); g.add(eye); }
    }
    return g;
  }
  function mkPartner(gate) {
    const col = GATES[gate].color, g = new THREE.Group();
    if (gate === 'hgt' || gate === 'mito') { const m = new THREE.Mesh(G.cap, cellMat(col, '#ffffff', gate === 'mito' ? '#7a2a00' : '#7a5a10', 0.03)); m.scale.set(1.1, 0.7, 0.7); g.add(m); }
    else if (gate === 'chloro') { for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(G.sphere, cellMat(col, '#e8ffe0', '#1a5a20', 0.03)); m.scale.setScalar(0.48); m.position.x = (i - 1.5) * 0.72; g.add(m); } }
    else if (gate === 'land') { const c = new THREE.Mesh(G.sphere, cellMat(col, '#fff6dc', '#6a5020', 0.02)); c.scale.setScalar(0.38); g.add(c);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, m = new THREE.Mesh(G.cyl, solid(col, 0.2)); m.scale.set(0.04, 1, 0.04); m.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55); m.rotation.set(0, -a, Math.PI / 2); g.add(m); } }
    else if (gate === 'gut') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, m = new THREE.Mesh(G.cap, cellMat(col, '#d8fff8', '#0e4a44', 0.02)); m.scale.set(0.5, 0.24, 0.24); m.position.set(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6); m.rotation.y = -a; g.add(m); } }
    else { const m = new THREE.Mesh(G.sphere, cellMat('#6fcfac', '#d8fff0', '#1e5a48', 0.08)); g.add(m); }
    g.halo = new THREE.Mesh(G.torus, glow(col)); g.add(g.halo);
    return g;
  }

  const toV = new THREE.Vector3();
  V.toScreen = (x, y, h = 0) => { toV.set(x, h, y).project(cam); return { x: (toV.x * 0.5 + 0.5) * innerWidth, y: (-toV.y * 0.5 + 0.5) * innerHeight }; };
  function aimCamera(x, y, zoom = 1, tilt = TILT, yaw = 0) {
    const D = (innerHeight / 2) / Math.tan(cam.fov * Math.PI / 360) * zoom;
    cam.position.set(x + D * Math.sin(tilt) * Math.sin(yaw), D * Math.cos(tilt), y + D * Math.sin(tilt) * Math.cos(yaw)); cam.lookAt(x, 0, y);
  }
  // photo mode: the game stays paused while the player orbits and zooms the camera around their cell
  V.photo = null; V.snap = null;
  let lastEra = -1;
  function eraLook(E) {
    floorU.uA.value.set(E.bg[0]); floorU.uB.value.set(E.bg[1]);
    const a = C(E.bg[0]), b = C(E.bg[1]);
    R.setClearColor(b); scene.fog.color.copy(b);
    hemi.color.copy(a).lerp(C('#ffffff'), 0.7); hemi.groundColor.copy(b).lerp(C('#000000'), 0.2);
    // each era has its own drifting matter: stars, iron dust, plankton, snow, pollen, ash and embers
    const M = MOTES[ERAS.indexOf(E)] || ['#fff2e0', 5, 0.5];
    motes.material.color.set(M[0]); motes.material.size = M[1]; motes.material.opacity = M[2];
    // light from the surface for the PBR reflections, the sea-bed tint and the era's colour grade
    ENV.hi.value.copy(a).lerp(C('#ffffff'), 0.55); ENV.lo.value.copy(b);
    if (decor) decor.material.color.copy(a).lerp(C('#a89888'), 0.45).multiplyScalar(1.1);
    if (PBR) buildEnv();
    if (post) { const K = GRADES[E.hazard] || {}, U = post.grade; U.uGain.value.fromArray(K.gain || [1.03, 1.01, 0.98]); U.uSat.value = K.sat || 1.08; U.uHigh.value.fromArray(K.high || [0.014, 0.006, -0.01]); }
  }
  const GRADES = { ice: { gain: [0.98, 1, 1.05], sat: 0.96, high: [-0.004, 0.006, 0.016] }, impact: { gain: [1.06, 0.99, 0.94], sat: 1.12, high: [0.02, 0.006, -0.014] }, oxygen: { gain: [1, 1.02, 1.02], high: [0.004, 0.012, 0.01] } };
  // small environment map (PMREM) of the era's light, for the standard materials. PMREM renders to
  // half-float targets, so GPUs that cannot do that go without it (the lights still shade the materials).
  // While the governor has the plain look on, the rebuild waits until PBR comes back.
  let pmrem = null, envRT = null, envScene = null, envStale = true;
  function buildEnv() {
    if (!HALF) return;
    if (!FX.pbr) { envStale = true; return; }
    envStale = false;
    if (!pmrem) {
      pmrem = new THREE.PMREMGenerator(R); envScene = new THREE.Scene();
      envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uHi: ENV.hi, uLo: ENV.lo },
        vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform vec3 uHi,uLo;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=mix(uLo,uHi,smoothstep(-.35,.85,d.y));c+=vec3(1.,.95,.85)*pow(max(dot(d,normalize(vec3(-.5,1.,-.35))),0.),40.)*1.5;gl_FragColor=vec4(c,1.);}' })));
    }
    const rt = pmrem.fromScene(envScene, 0.02, 0.1, 100);
    if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture;
  }
  // the plain look: sea bed and plankton hidden, every paired material swapped to its plain twin
  function setPBR(on) {
    if (!PBR || FX.pbr === on) return;
    FX.pbr = on;
    if (decor) decor.visible = on;
    if (plankton) plankton.visible = on;
    scene.traverse(o => { const m = o.material; if (m && TWIN.has(m) && PBRSET.has(m) !== on) o.material = TWIN.get(m); });
    if (!on) scene.environment = null;
    else if (envStale) buildEnv();
    else if (envRT) scene.environment = envRT.texture;
  }
  // compile the plain twins' programs now (cell shader, its instanced form, Lambert), in a stand-in scene
  // with the same kinds of light and fog, so the governor's swap later does not stall on shader compiles
  if (PBR) {
    try {
      const ws = new THREE.Scene(); ws.fog = new THREE.Fog(0, 1, 2); ws.add(new THREE.HemisphereLight(), new THREE.DirectionalLight());
      const wc = mkCellMat(false, '#fff', '#fff', '#000', 0.06, 1, 0), wi = new THREE.InstancedMesh(G.lo, wc, 1); wi.setColorAt(0, new THREE.Color(0));
      ws.add(new THREE.Mesh(G.lo, wc), wi, new THREE.Mesh(G.lo, new THREE.MeshLambertMaterial()));
      R.compile(ws, cam);
    } catch (e) {}
  }

  // ---------- frame output: mirror, scene, bloom and grading ----------
  let HIDE = null;
  function present(t) {
    TIME.value = t; PT.value = REDUCED_MOTION ? 0 : t;
    if (mirror && FX.refl) {
      if (!HIDE) { HIDE = [floor, shadows, motes]; if (decor) HIDE.push(decor); if (plankton) HIDE.push(plankton); }
      mirror.render(scene, cam, HIDE); floorU.uRM.value.copy(mirror.mat); floorU.uRS.value = HI ? 0.3 : 0.24;
    } else floorU.uRS.value = 0;
    if (post && FX.post) { R.setRenderTarget(post.scene); R.render(scene, cam); post.finish(FX.bloom ? (HI ? 0.9 : 0.75) : 0, FX.wide, t); }
    else { R.setRenderTarget(null); R.render(scene, cam); }
  }
  // ---------- governor (GOV in gfx.js): one step at a time, cheapest loss first ----------
  // reflections, the wide bloom layer (high), bloom, the PBR look, the finishing pass (colour grade), then
  // render resolution 0.25 at a time down to 0.75, as the plain pipeline did before the upgrade
  const STEPS = [];
  if (mirror) STEPS.push('refl');
  if (post && HI) STEPS.push('wide');
  if (post) STEPS.push('bloom');
  if (PBR) STEPS.push('lite');
  if (post) STEPS.push('post');
  for (let i = 1; PR0 - 0.25 * i >= 0.75 - 1e-6; i++) STEPS.push('res' + i);
  const gov = QUALITY.forced ? null : GOV(STEPS, { grace: 2500 });
  function apply(D) {
    FX.refl = !!mirror && !D.has('refl');
    FX.wide = HI && !D.has('wide');
    FX.bloom = !!post && !D.has('bloom');
    FX.post = !!post && !D.has('post');
    setPBR(PBR && !D.has('lite'));
    let n = 0; D.forEach(k => { if (k.slice(0, 3) === 'res') n++; });
    const pr = Math.max(Math.min(PR0, 0.75), PR0 - 0.25 * n);
    if (pr !== V.pr) { V.pr = pr; size(); }
  }
  V.govern = dt => { if (gov && gov.feed(dt)) apply(new Set(gov.dropped)); };
  V.gfx = () => ({ tier: TIER, forced: QUALITY.forced, post: !!(post && FX.post), bloom: !!(post && FX.post && FX.bloom), wide: !!(post && FX.post && FX.bloom && FX.wide),
    refl: !!(mirror && FX.refl), pbr: FX.pbr, half: HALF, pr: V.pr, steps: STEPS.slice(), drops: gov ? gov.dropped.slice() : [], locked: gov ? gov.locked.slice() : [], base: gov ? gov.base : 0 });
  // test hook: show the same frame with a given set of steps shed (used to compare tiers on one picture)
  window.__symGfxSet = names => apply(new Set(names));
  window.__symGfx = V.gfx;
  const MOTES = [['#cfc6ff', 4, 0.7], ['#ffcf9e', 5, 0.5], ['#fff0d8', 5, 0.45], ['#b9ffb0', 7, 0.55], ['#ffffff', 10, 0.75],
    ['#bfe4ff', 6, 0.5], ['#efe0a0', 6, 0.55], ['#ffd590', 5, 0.45], ['#ff8a3a', 8, 0.85], ['#ffc8c8', 6, 0.5]];
  // phones see the world closer, so cells and threats are big enough to read
  const BASE_ZOOM = Math.min(innerWidth, innerHeight) < 600 ? 0.74 : 1;

  V.render = function (g) {
    const t = g.t, p = g.p, E = ERAS[g.era];
    if (g.era !== lastEra) { lastEra = g.era; eraLook(E); if (gov) gov.grace(2500); }
    const sh = REDUCED_MOTION ? 0 : g.cam.shake, sx = sh ? rand(-sh, sh) : 0, sy = sh ? rand(-sh, sh) : 0;
    // merge moment: the camera swoops low over your cell while the partner spirals in
    let zoom = BASE_ZOOM, tilt = TILT, cx0 = g.cam.x, cy0 = g.cam.y;
    if (g.cine) { const k = g.cine.t / g.cine.max, e = Math.sin(Math.min(1, k * 1.15) * Math.PI); zoom = BASE_ZOOM * (1 - 0.62 * e); tilt = TILT + 0.5 * e; cx0 += (p.x - cx0) * e; cy0 += (p.y - cy0) * e; }
    const ph = V.photo;
    if (ph) aimCamera(p.x, p.y, BASE_ZOOM * ph.zoom, ph.tilt, ph.yaw);
    else aimCamera(cx0 + sx, cy0 + sy, zoom, tilt);
    floorU.uT.value = t; motes.rotation.y = 0; motes.position.x = Math.sin(t * 0.07) * 40; motes.position.z = Math.sin(t * (g.era === 4 || g.era === 8 ? 0.16 : 0.05)) * 60;
    TIME.value = t;
    resetPools(); shadows.count = shots.count = orbs.count = sparks.count = allyMesh.count = linkMesh.count = 0;

    // zones
    for (const z of g.zones) {
      const d = take('zone' + z.type, () => new THREE.Mesh(G.disc, zoneMat[z.type])); d.position.set(z.x, z.type === 'anoxic' ? FLOOR + 3 : -2, z.y); d.scale.setScalar(z.r * 1.15);
      const r = take('edge' + z.type, () => new THREE.Mesh(G.ring, edgeMat[z.type])); r.position.set(z.x, 0, z.y); r.scale.setScalar(z.r); r.rotation.y = z.ph + t * 0.05;
      if (z.type === 'vent') for (let i = 0; i < 6; i++) { const k = ((t * 0.5 + i / 6) % 1); put(sparks, z.x + Math.sin(i * 2.3 + t) * 20, FLOOR + k * 160, z.y + Math.cos(i * 1.7) * 20, 3 + k * 3, undefined, undefined, '#ffc8a0'); }
    }
    // ice closing in from the edges
    if (g.ice > 1) {
      const m = g.ice, my = m * 0.67, H = 60, mat = () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xdcefff, transparent: true, opacity: 0.75, emissive: 0x4a6a8a }));
      const box = (x, z, w, d) => { const b = take('ice', mat); b.position.set(x + w / 2, 0, z + d / 2); b.scale.set(Math.max(1, w), H, Math.max(1, d)); };
      box(0, 0, m, WORLD.h); box(WORLD.w - m, 0, m, WORLD.h); box(m, 0, WORLD.w - 2 * m, my); box(m, WORLD.h - my, WORLD.w - 2 * m, my);
    }
    // meteors: a rock falls out of the sky onto a warning ring, then leaves a scorched crater
    if (g.meteors) for (const m of g.meteors) {
      const r = take('mring', () => new THREE.Mesh(G.ring, new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: 0.8, depthWrite: false })));
      r.position.set(m.x, 1, m.y); r.scale.setScalar(m.r);
      if (!m.hit) {
        const k = 1 - m.t / m.max;
        const fill = take('mfill', () => new THREE.Mesh(G.disc, new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, depthWrite: false })));
        fill.position.set(m.x, 0.5, m.y); fill.scale.setScalar(m.r * k); fill.material.opacity = 0.12 + 0.25 * k;
        const rock = take('rock', () => { const o = new THREE.Mesh(G.ico, solid('#4a2a1a', 0.2)); const tr = new THREE.Mesh(G.cone, glow('#ffb070')); tr.scale.set(0.9, 6, 0.9); tr.position.y = 3.2; o.add(tr); return o; });
        const hgt = (1 - k) * 900; rock.position.set(m.x + (1 - k) * 260, hgt, m.y - (1 - k) * 200); rock.scale.setScalar(16 + 8 * k); rock.rotation.set(t * 3, t * 2, 0);
      } else {
        const cr = take('crater', () => new THREE.Mesh(G.disc, new THREE.MeshBasicMaterial({ color: 0x281008, transparent: true, depthWrite: false })));
        cr.position.set(m.x, 0.6, m.y); cr.scale.setScalar(m.r); cr.material.opacity = 0.55 * Math.max(0, 1 + m.t / 0.4);
      }
    }
    // the oxygen wave: a bright wall sweeping across
    if (g.wave && !(g.wave.warn > 0)) {
      const w = take('wave', () => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xa0e6ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
      w.position.set(g.wave.x, 40, WORLD.h / 2); w.rotation.y = Math.PI / 2; w.scale.set(WORLD.h, 300, 1);
    }
    for (const o of g.orbs) { put(orbs, o.x, 0, o.y, 4 + Math.sin(o.t * 6)); }

    if (g.cine && g.cine.t < 1.1) {
      const c = g.cine, k = Math.min(1, c.t / 1.1), ee = k * k, a = k * 7, rr = (1 - ee) * Math.hypot(c.px - p.x, c.py - p.y);
      const m = take('partner' + c.g, () => mkPartner(c.g)), a0 = Math.atan2(c.py - p.y, c.px - p.x) + a;
      m.position.set(p.x + Math.cos(a0) * rr, 6 * (1 - k), p.y + Math.sin(a0) * rr); m.scale.setScalar(15 * (1 - 0.6 * ee)); m.rotation.y = a * 2; m.halo.scale.setScalar(1.6);
      for (let i = 0; i < 10; i++) { const b = a0 - i * 0.18; const r2 = rr + i * 4; put(sparks, p.x + Math.cos(b) * r2, 4, p.y + Math.sin(b) * r2, 2.5 - i * 0.2, undefined, undefined, GATES[c.g].color); }
    }
    // partner
    if (g.partner) {
      const pt = g.partner, m = take('partner' + pt.gate, () => mkPartner(pt.gate));
      m.position.set(pt.x, 4 + Math.sin(t * 2) * 4, pt.y); m.scale.setScalar(pt.r); m.rotation.y = -pt.wob * 0.3 - t * 0.4;
      m.halo.scale.setScalar(1.9 + Math.sin(t * 4) * 0.15); m.halo.material.opacity = 0.5 + Math.sin(t * 5) * 0.3;
      shadow(pt.x, pt.y, pt.r * 1.2, 4);
    }
    // allies (your many-celled body)
    if (g.allies.length) {
      for (const a of g.allies) {
        const i = allyMesh.count; if (i >= allyMesh.instanceMatrix.count) break;
        put(allyMesh, a.x, 0, a.y, a.r, a.r * 0.8, a.r);
        allyMesh.setColorAt(i, COL.setRGB(a.hurt > 0 && Math.floor(a.hurt * 20) % 2 ? 1 : 0, 0, 0));
        shadow(a.x, a.y, a.r);
        putLink(a.x, a.y, p.x, p.y, -2);
      }
    }
    // enemies
    for (const e of g.enemies) {
      const m = take('en' + e.kind, () => mkEnemy(e.kind)), k = ENEMY_KINDS[e.kind];
      const a = e.isBoss ? (e.face || 0) : Math.atan2(e.vy, e.vx);
      m.position.set(e.x, e.isBoss ? 6 : 0, e.y); m.rotation.set(0, -a, 0); m.scale.setScalar(1);
      const R0 = e.r;
      if (e.kind === 'rival' || e.kind === 'bdello') {
        m.body.scale.set(R0 * (e.kind === 'bdello' ? 1.1 : 1.2), R0 * 0.62, R0 * 0.62);
        m.tails.forEach((tl, i) => tl.forEach((s, j) => s.position.set(-R0 * 1.05 - j * 4.2, 0, (i - (m.tails.length - 1) / 2) * 5 + Math.sin(t * 16 + j + i) * 3)));
      } else if (e.kind === 'virus') { m.scale.setScalar(R0 * 1.25); m.rotation.y = -a + Math.PI; m.legs.forEach((l, i) => { const s = i < 2 ? -1 : 1, o = i % 2 ? 0.35 : -0.35; l.position.set(-0.95, -0.15, o); l.rotation.set(s * 0.4 * Math.sin(t * 10 + i), 0, Math.PI / 2 + s * 0.6); }); }
      else if (e.kind === 'protist') { m.body.scale.set(R0, R0 * 0.75, R0); m.nucl.scale.setScalar(R0 * 0.32); m.nucl.position.set(-R0 * 0.15, 0, R0 * 0.1); m.children.forEach(v => { if (v.userData.a !== undefined) { const a = v.userData.a + t; v.scale.setScalar(R0 * 0.08); v.position.set(Math.cos(a) * R0 * 0.55, 0, Math.sin(a) * R0 * 0.55); } }); }
      else if (e.kind === 'raptor' || e.kind === 'rex') { m.scale.setScalar(R0); const st = Math.sin(t * (e.kind === 'rex' ? 7 : 14) + e.wob) * 0.25; m.legs[0].position.x = -0.1 + st; m.legs[1].position.x = -0.1 - st; m.tail.rotation.y = Math.sin(t * 3) * 0.25; }
      else if (e.kind === 'boss') { m.scale.setScalar(R0); m.segs.forEach((s, i) => { const w = 0.55 - Math.abs(i - 2.5) * 0.04; s.position.set(0.6 - i * 0.22, 0, 0); s.scale.set(0.16, 0.12, w); s.children.forEach(f => { f.rotation.x = f.userData.s * (0.3 + Math.sin(t * 6 - i * 0.7) * 0.35); }); });
        m.arms.forEach(arm => { const s = arm.userData.s, curl = e.mode === 'charge' ? 0.2 : 0.6 + Math.sin(t * 4) * 0.2; let px = 0.8, pz = s * 0.14, ang = s * 0.2; arm.children.forEach(kn => { ang += s * curl * 0.4; px += Math.cos(ang) * 0.19; pz += Math.sin(ang) * 0.19; kn.position.set(px, 0, pz); }); }); }
      if (e.hit > 0) m.scale.multiplyScalar(1 + e.hit * 1.2);
      shadow(e.x, e.y, R0 * (e.isBoss ? 1.6 : 1), e.isBoss ? 6 : 0);
    }
    for (const s of g.shots) put(shots, s.x, 0, s.y, s.r * 1.1, s.r * 1.1, s.r * 1.1, s.c);
    if (shots.instanceColor) shots.instanceColor.needsUpdate = true;

    // player
    if (!player) player = mkPlayer();
    const pl = player, sp = p.sporeT > 0;
    pl.position.set(p.x, 2 + Math.sin(t * 2.2) * 2, p.y); pl.rotation.y = -p.face;
    pl.body.visible = !sp; pl.nuc.visible = !sp; pl.spore.visible = sp; pl.film.visible = !sp && !!g.taken.biofilm;
    const cols = p.chloro ? ['#7fcf6a', '#e6ffd9', '#24521f'] : p.mito ? ['#5fd0b0', '#dcfff4', '#17483c'] : ['#a982d8', '#f1e0ff', '#3a2460'];
    pl.body.material = cellMat(cols[0], cols[1], cols[2], 0.05, 1, 1);
    const blink = p.inv > 0 && Math.floor(p.inv * 15) % 2; pl.visible = !blink || sp;
    pl.scale.set(p.r * 1.06, p.r * 0.82, p.r * 0.95);
    pl.film.scale.setScalar(1 + (8 + (g.taken.biofilm || 0) * 3) / p.r);
    pl.spore.rotation.y = t;
    pl.mitos.forEach((m, i) => { m.visible = !sp && !!p.mito && i < 2 + (g.taken.metab || 0); const a = t * 0.8 + i * 2.1; m.position.set(Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62); m.rotation.y = -a; });
    pl.chls.forEach((m, i) => { m.visible = !sp && !!p.chloro; const a = -t * 0.6 + i * 2.1 + 1; m.position.set(Math.cos(a) * 0.55, 0.25, Math.sin(a) * 0.55); m.rotation.y = -a; });
    pl.cats.forEach((m, i) => { m.visible = !sp && !!p.catalase; const a = -t + i * 1.25; m.position.set(Math.cos(a) * 0.7, 0.3, Math.sin(a) * 0.7); });
    const cm = solid(p.chloro ? '#c9f0b4' : p.mito ? '#bff3e0' : '#e6d2ff', 0.35), fm = solid(p.mito ? '#8fe3c4' : '#d8a8ff', 0.3), fl = g.taken.flag || 0;
    pl.cilia.forEach((c, i) => { c.visible = !sp; c.rotation.y = -c.userData.a + Math.sin(t * 9 - i * 0.9) * 0.45; c.children[0].material = cm; });
    pl.flag.forEach((w, i) => { const a = Math.PI + (i - (fl - 1) / 2) * 0.75; w.forEach((m, s) => { m.visible = !sp && i < fl; const d = 1 + s * 0.22, o = Math.sin(t * 16 - s * 1.1 + i * 2) * 0.035 * s; m.position.set(Math.cos(a) * d - Math.sin(a) * o, 0, Math.sin(a) * d + Math.cos(a) * o); m.material = fm; }); });
    shadow(p.x, p.y, p.r, 2);

    // effects: rings and sparks; floating text stays on the 2D layer
    for (const f of g.fx) {
      const a = f.life / f.max;
      if (f.ring) { const r = take('ring', () => new THREE.Mesh(G.ring, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); r.material.color.set(f.c); r.material.opacity = a; r.position.set(f.x, 1, f.y); r.scale.setScalar(f.r + (f.R - f.r) * (1 - a)); }
      else if (!f.text) put(sparks, f.x, 4 + (1 - a) * 20, f.y, Math.max(0.5, f.r * a * 1.2), undefined, undefined, f.c);
    }
    for (const im of [shadows, shots, orbs, sparks, allyMesh, linkMesh]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    hideRest();
    present(t);
    if (V.snap) { const cb = V.snap; V.snap = null; R.domElement.toBlob(cb, 'image/png'); }
  };

  // ---------- title: one big living cell turning slowly, partners drifting by ----------
  let titleGroup = null;
  V.title = function (t) {
    if (!titleGroup) {
      titleGroup = new THREE.Group();
      const hero = mkPlayer(); hero.flag.forEach(w => w.forEach(m => m.visible = false)); hero.spore.visible = false; hero.film.visible = false; hero.cats.forEach(m => m.visible = false); hero.chls.forEach(m => m.visible = false);
      scene.remove(hero); titleGroup.add(hero); titleGroup.hero = hero;
      titleGroup.drift = [];
      const gates = ['mito', 'chloro', 'hgt', 'gut', 'land', 'mito', 'hgt', 'chloro'];
      gates.forEach((gt, i) => { const m = mkPartner(gt); m.halo.visible = false; titleGroup.add(m); titleGroup.drift.push({ m, a: i * 0.8, r: 140 + (i % 3) * 90, y: -40 + (i % 4) * 30, s: 0.05 + (i % 3) * 0.02 }); });
      scene.add(titleGroup);
    }
    titleGroup.visible = true; if (player) player.visible = false;
    resetPools(); shadows.count = shots.count = orbs.count = sparks.count = allyMesh.count = linkMesh.count = 0;
    if (lastEra !== -2) { lastEra = -2; eraLook({ bg: ['#3d2a1c', '#0d0a08'] }); }
    const cxW = WORLD.w / 2, cyW = WORLD.h / 2;
    aimCamera(cxW, cyW - innerHeight * 0.02);
    TIME.value = t;
    floorU.uT.value = t;
    const h = titleGroup.hero, s = Math.min(innerWidth * 0.17, innerHeight * 0.09);
    h.position.set(cxW, 30, cyW + innerHeight * 0.06); h.scale.set(s, s * 0.82, s); h.rotation.y = t * 0.25;
    h.mitos.forEach((m, i) => { m.visible = true; const a = t * 0.5 + i * 1.6; m.position.set(Math.cos(a) * 0.62, -0.05 + (i % 2) * 0.2, Math.sin(a) * 0.62); m.rotation.y = -a; m.scale.set(0.24, 0.13, 0.13); });
    h.body.material = cellMat('#5fd0b0', '#dcfff4', '#17483c', 0.035, 1, 1); h.nuc.visible = true; h.chls.forEach((m, i) => { m.visible = true; const a = -t * 0.4 + i * 2.1 + 1; m.position.set(Math.cos(a) * 0.5, -0.1, Math.sin(a) * 0.5); });
    shadow(h.position.x, h.position.z, s, 30);
    for (const d of titleGroup.drift) { const a = d.a + t * d.s; d.m.position.set(cxW + Math.cos(a) * d.r * (innerWidth / 400), d.y, cyW + Math.sin(a) * d.r * 1.4); d.m.scale.setScalar(14); d.m.rotation.y = t * 0.3 + d.a; shadow(d.m.position.x, d.m.position.z, 14, d.y); }
    for (const im of [shadows, shots, orbs, sparks]) im.instanceMatrix.needsUpdate = true;
    hideRest();
    present(t);
  };
  V.leaveTitle = () => { if (titleGroup) titleGroup.visible = false; };
  return V;
})();
