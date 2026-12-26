// Graphics toolkit for the 3D view. The vendored three.js (r149 core build) has no EffectComposer or
// Reflector, so this file holds small hand-written equivalents:
//  - a procedural surface texture (height, roughness, cavity) for the PBR materials, built at load time
//  - render targets that hold the picture exactly as it would look on screen
//  - a planar mirror (low-res render from a camera reflected under the sea floor)
//  - the finishing chain: half-res bright pass, blur at 1/4 and 1/8 size, emissive bloom added back,
//    a highlight shoulder (tone mapping), then colour grading (lift/gamma/gain, contrast, saturation,
//    split toning, vignette) and a little dither against banding.
'use strict';
const GFX = (() => {
  if (typeof THREE === 'undefined') return null;
  const X = {};

  // ---------- procedural surface texture: R = height, G = roughness, B = cavity (tileable) ----------
  X.surface = function (n = 128, cells = 5, seed = 7) {
    const hash = (x, y) => { let h = (x * 374761393 + y * 668265263 + seed * 144665) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const wrap = (k, f) => ((k % f) + f) % f;
    const vnoise = (u, v, f) => {
      const x = u * f, y = v * f, ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = hash(wrap(ix, f), wrap(iy, f)), b = hash(wrap(ix + 1, f), wrap(iy, f)), c = hash(wrap(ix, f), wrap(iy + 1, f)), d = hash(wrap(ix + 1, f), wrap(iy + 1, f));
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    const pts = [];
    for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) pts.push([(i + 0.15 + 0.7 * hash(i + 101, j + 7)) / cells, (j + 0.15 + 0.7 * hash(i + 13, j + 211)) / cells]);
    const data = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n, v = (y + 0.5) / n, ci = Math.floor(u * cells), cj = Math.floor(v * cells);
      let d1 = 9, d2 = 9;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        let i = ci + di, j = cj + dj, ox = 0, oy = 0;
        if (i < 0) { i += cells; ox = -1; } else if (i >= cells) { i -= cells; ox = 1; }
        if (j < 0) { j += cells; oy = -1; } else if (j >= cells) { j -= cells; oy = 1; }
        const p = pts[j * cells + i], dx = p[0] + ox - u, dy = p[1] + oy - v, d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      const edge = (Math.sqrt(d2) - Math.sqrt(d1)) * cells; // 0 on the grooves between membrane plates
      const groove = Math.min(1, edge / 0.45), g = groove * groove * (3 - 2 * groove);
      const fbm = vnoise(u, v, 4) * 0.5 + vnoise(u, v, 8) * 0.3 + vnoise(u, v, 16) * 0.2;
      const fb2 = vnoise(u + 0.37, v + 0.71, 8) * 0.6 + vnoise(u, v, 32) * 0.4;
      const k = (y * n + x) * 4;
      data[k] = Math.round(255 * Math.min(1, 0.62 * g + 0.38 * fbm));                 // height
      data[k + 1] = Math.round(255 * Math.min(1, 0.3 + 0.5 * fb2 + 0.2 * (1 - g)));   // roughness
      data[k + 2] = Math.round(255 * (1 - g) * 0.85);                                 // cavity
      data[k + 3] = 255;
    }
    const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  };

  // A render target that stores the frame as it would appear on screen: built-in materials still apply
  // their tone mapping and sRGB output (three only does that for the screen or an XR target), and it is
  // kept in a plain RGBA8 texture so the hand-written shaders and the grading pass read display values.
  X.target = function (w, h, samples = 0) {
    const rt = new THREE.WebGLRenderTarget(w, h, { samples, depthBuffer: true, stencilBuffer: false });
    rt.texture.encoding = THREE.sRGBEncoding; rt.texture.internalFormat = 'RGBA8'; rt.texture.generateMipmaps = false;
    rt.isXRRenderTarget = true;
    return rt;
  };

  // ---------- planar mirror about the horizontal plane y = planeY ----------
  X.mirror = function (R, planeY, scale) {
    const M = { rt: X.target(1, 1, 0), cam: new THREE.PerspectiveCamera(), mat: new THREE.Matrix4() };
    const p = new THREE.Vector3(), t = new THREE.Vector3(), up = new THREE.Vector3(), rot = new THREE.Matrix4(), clear = new THREE.Color(), was = [];
    M.setSize = (w, h) => M.rt.setSize(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)));
    M.render = (scene, cam, hide) => {
      cam.updateMatrixWorld();
      p.setFromMatrixPosition(cam.matrixWorld); rot.extractRotation(cam.matrixWorld);
      t.set(0, 0, -1).applyMatrix4(rot).add(p); up.set(0, 1, 0).applyMatrix4(rot);
      p.y = 2 * planeY - p.y; t.y = 2 * planeY - t.y; up.y = -up.y;
      M.cam.position.copy(p); M.cam.up.copy(up); M.cam.lookAt(t);
      M.cam.projectionMatrix.copy(cam.projectionMatrix); M.cam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
      M.cam.updateMatrixWorld();
      M.mat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(M.cam.projectionMatrix).multiply(M.cam.matrixWorldInverse);
      for (let i = 0; i < hide.length; i++) { was[i] = hide[i].visible; hide[i].visible = false; }
      R.getClearColor(clear); const a = R.getClearAlpha(); R.setClearColor(0x000000, 1);
      R.setRenderTarget(M.rt); R.render(scene, M.cam);
      R.setClearColor(clear, a);
      for (let i = 0; i < hide.length; i++) hide[i].visible = was[i];
    };
    return M;
  };

  // ---------- finishing chain ----------
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  // half-res bright pass: 4-tap box filter, then a soft-knee threshold so only glowing parts survive
  const BRIGHT = `uniform sampler2D tSrc;uniform vec2 uTx;uniform float uTh,uKnee;varying vec2 vUv;
    void main(){vec3 c=(texture2D(tSrc,vUv+vec2(-uTx.x,-uTx.y)).rgb+texture2D(tSrc,vUv+vec2(uTx.x,-uTx.y)).rgb+texture2D(tSrc,vUv+vec2(-uTx.x,uTx.y)).rgb+texture2D(tSrc,vUv+uTx).rgb)*.25;
    float l=max(c.r,max(c.g,c.b));float s=clamp(l-uTh+uKnee,0.,2.*uKnee);s=s*s/(4.*uKnee+1e-4);
    float w=max(s,l-uTh)/max(l,1e-4);gl_FragColor=vec4(c*c*w,1.);}`;
  // 9-tap gaussian from 5 linear-filtered fetches
  const BLUR = `uniform sampler2D tSrc;uniform vec2 uDir;varying vec2 vUv;
    void main(){vec3 c=texture2D(tSrc,vUv).rgb*.2270270270;
    c+=(texture2D(tSrc,vUv+uDir*1.3846153846).rgb+texture2D(tSrc,vUv-uDir*1.3846153846).rgb)*.3162162162;
    c+=(texture2D(tSrc,vUv+uDir*3.2307692308).rgb+texture2D(tSrc,vUv-uDir*3.2307692308).rgb)*.0702702703;
    gl_FragColor=vec4(c,1.);}`;
  const COMP = `uniform sampler2D tScene,tB1,tB2;uniform float uBloom,uB2,uTime,uAspect,uSat,uCon,uVig,uSplit;
    uniform vec3 uLift,uGamma,uGain,uShadow,uHigh;varying vec2 vUv;
    float gH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(tScene,vUv).rgb;
      vec3 b=texture2D(tB1,vUv).rgb+texture2D(tB2,vUv).rgb*uB2;
      vec3 x=c*c+b*uBloom;
      vec3 o=max(x-.72,0.);x=min(x,vec3(.72))+.28*(1.-exp(-o/.28));
      c=sqrt(x);
      c=pow(max(uGain*(c+uLift*(1.-c)),0.),1./uGamma);
      c=(c-.42)*uCon+.42;
      float l=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(l),c,uSat);
      c+=(uShadow*(1.-smoothstep(0.,.45,l))+uHigh*smoothstep(.45,1.,l))*uSplit;
      vec2 d=(vUv-.5)*vec2(uAspect,1.);c*=1.-uVig*smoothstep(.15,.85,dot(d,d));
      c+=(gH(gl_FragCoord.xy+fract(uTime)*91.7)-.5)/255.;
      gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

  X.post = function (R, samples) {
    const P = {};
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc.add(quad);
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const lin = () => { const t = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false }); t.texture.generateMipmaps = false; return t; };
    P.scene = X.target(1, 1, samples);
    const half = lin(), q0 = lin(), q1 = lin(), e0 = lin(), e1 = lin();
    const bright = mk(BRIGHT, { tSrc: { value: null }, uTx: { value: new THREE.Vector2() }, uTh: { value: 0.72 }, uKnee: { value: 0.18 } });
    const blur = mk(BLUR, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
    const V3c = (r, g, b) => ({ value: new THREE.Vector3(r, g, b) });
    const comp = mk(COMP, {
      tScene: { value: P.scene.texture }, tB1: { value: q1.texture }, tB2: { value: e1.texture }, uBloom: { value: 0 }, uB2: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 },
      uLift: V3c(0.006, 0.008, 0.014), uGamma: V3c(1, 1, 1), uGain: V3c(1.03, 1.01, 0.98), uShadow: V3c(-0.006, 0.004, 0.012), uHigh: V3c(0.014, 0.006, -0.01),
      uSat: { value: 1.08 }, uCon: { value: 1.05 }, uVig: { value: 0.2 }, uSplit: { value: 1 },
    });
    P.grade = comp.uniforms;
    let W = 1, H = 1;
    P.setSize = (w, h) => {
      W = Math.max(1, w); H = Math.max(1, h); P.scene.setSize(W, H);
      half.setSize(Math.max(1, W >> 1), Math.max(1, H >> 1));
      q0.setSize(Math.max(1, W >> 2), Math.max(1, H >> 2)); q1.setSize(Math.max(1, W >> 2), Math.max(1, H >> 2));
      e0.setSize(Math.max(1, W >> 3), Math.max(1, H >> 3)); e1.setSize(Math.max(1, W >> 3), Math.max(1, H >> 3));
    };
    const pass = (mat, target) => { quad.material = mat; R.setRenderTarget(target); R.render(sc, cam); };
    // bloom: strength of the glow (0 = off); wide: add the 1/8-size layer for a broader halo
    P.finish = (bloom, wide, time) => {
      const B = blur.uniforms;
      if (bloom > 0) {
        bright.uniforms.tSrc.value = P.scene.texture; bright.uniforms.uTx.value.set(0.5 / W, 0.5 / H); pass(bright, half);
        B.tSrc.value = half.texture; B.uDir.value.set(1 / q0.width, 0); pass(blur, q0);
        B.tSrc.value = q0.texture; B.uDir.value.set(0, 1 / q1.height); pass(blur, q1);
        if (wide) {
          B.tSrc.value = q1.texture; B.uDir.value.set(1 / e0.width, 0); pass(blur, e0);
          B.tSrc.value = e0.texture; B.uDir.value.set(0, 1 / e1.height); pass(blur, e1);
        }
      }
      const U = comp.uniforms;
      U.uBloom.value = bloom; U.uB2.value = bloom > 0 && wide ? 0.8 : 0; U.uTime.value = time; U.uAspect.value = W / H;
      pass(comp, null);
    };
    return P;
  };
  return X;
})();
