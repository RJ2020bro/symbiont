// Graphics toolkit for the 3D view. The vendored three.js (r149 core build) has no EffectComposer or
// Reflector, so this file holds small hand-written equivalents:
//  - a procedural surface texture (height, roughness, cavity) for the PBR materials, built at load time
//  - render targets that hold the picture exactly as it would look on screen
//  - a planar mirror (low-res render from a camera reflected under the sea floor)
//  - the finishing chain: half-res bright pass, blur at 1/4 and 1/8 size, emissive bloom added back,
//    a highlight shoulder (tone mapping), then colour grading (lift/gamma/gain, contrast, saturation,
//    split toning, vignette) and a little dither against banding.
//  - GOV, the frame-time governor (plain JavaScript, no three.js; tests/governor.test.js runs it in Node)
'use strict';

// ---------- frame-time governor ----------
// Feed it every frame's time in ms; it answers null, {drop: step} or {raise: step}. steps lists the
// features that can be shed, cheapest loss first. It first measures the display's own frame interval
// (median over a warm-up, snapped to a common refresh rate), so a screen held at 30 fps (iPhone Low Power
// Mode) or running at 90/120/144 Hz is the normal case, not a slow one. Only when the smoothed frame time
// stays above 1.25x that interval (or the caller's own frame cap) for `hold` ms does it shed one step.
// Long steady stretches bring the latest step back, waiting longer each time a restored step has to go
// again; a step dropped twice stays off for the session. Single long frames (shader compiles, tab
// switches) are clipped or ignored, and grace(ms) pauses judgement after loading or a scene change.
const GOV = function (steps, o) {
  o = o || {};
  const HZ = [144, 120, 90, 75, 60, 30].map(f => 1000 / f); // intervals, shortest first
  const cap = o.cap || 0, warm = o.warm || 1500, hold = o.hold || 2000, wait0 = o.wait || 10000;
  const G = { base: 0, dropped: [], locked: [], times: {} };
  let grace = o.grace == null ? 1000 : o.grace, acc = 0, samples = [], ema = 0, slowFor = 0, okFor = 0, clock = 0, lastUp = -1e9, wait = wait0;
  G.ref = () => Math.max(G.base, cap);
  G.grace = ms => { grace = Math.max(grace, ms); slowFor = 0; okFor = 0; };
  function drop() {
    let s = null;
    for (const k of steps) if (G.dropped.indexOf(k) < 0) { s = k; break; }
    if (!s) return null;
    G.dropped.push(s); G.times[s] = (G.times[s] || 0) + 1;
    if (G.times[s] >= 2 && G.locked.indexOf(s) < 0) G.locked.push(s);
    return s;
  }
  function raise() {
    for (let i = G.dropped.length - 1; i >= 0; i--) { const s = G.dropped[i]; if (G.locked.indexOf(s) < 0) { G.dropped.splice(i, 1); return s; } }
    return null;
  }
  G.feed = dt => {
    if (!(dt > 0) || dt > 250) return null; // a hidden tab or a stall says nothing about the GPU
    clock += dt;
    if (grace > 0) { grace -= dt; return null; }
    if (!G.base) {
      samples.push(dt); acc += dt;
      if (acc < warm) return null;
      samples.sort((a, b) => a - b);
      const m = samples[samples.length >> 1];
      let b = m; for (const h of HZ) if (h <= m * 1.08) b = h; // largest common interval at or under the median
      G.base = b; ema = b; samples = null;
      return null;
    }
    const r = G.ref();
    ema += (Math.min(dt, r * 4) - ema) * 0.05;
    if (ema > r * 1.25) { slowFor += dt; okFor = 0; } else { slowFor = 0; okFor = ema < r * 1.1 ? okFor + dt : 0; }
    if (slowFor >= hold) {
      slowFor = 0; okFor = 0; ema = r;
      const s = drop(); if (!s) return null;
      if (clock - lastUp < 20000) wait = Math.min(wait * 2, 160000);
      grace = 500;
      return { drop: s };
    }
    if (okFor >= wait && G.dropped.length) {
      okFor = 0;
      const s = raise(); if (!s) return null;
      lastUp = clock; grace = 500;
      return { raise: s };
    }
    return null;
  };
  return G;
};
if (typeof module !== 'undefined' && module.exports) module.exports = { GOV };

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
  // The glow is linear light. Half-float targets hold it as is; without them (GAMMA) it is stored as its
  // square root in RGBA8 and squared again when composited, so dim halo edges keep enough steps not to band.
  const BRIGHT = `uniform sampler2D tSrc;uniform vec2 uTx;uniform float uTh,uKnee;varying vec2 vUv;
    float gH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=(texture2D(tSrc,vUv+vec2(-uTx.x,-uTx.y)).rgb+texture2D(tSrc,vUv+vec2(uTx.x,-uTx.y)).rgb+texture2D(tSrc,vUv+vec2(-uTx.x,uTx.y)).rgb+texture2D(tSrc,vUv+uTx).rgb)*.25;
    float l=max(c.r,max(c.g,c.b));float s=clamp(l-uTh+uKnee,0.,2.*uKnee);s=s*s/(4.*uKnee+1e-4);
    float w=max(s,l-uTh)/max(l,1e-4);vec3 o=c*c*w;
    #ifdef GAMMA
    o=sqrt(o);
    #endif
    o+=(gH(gl_FragCoord.xy)-.5)/255.*step(.002,o);
    gl_FragColor=vec4(max(o,0.),1.);}`;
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
      vec3 x=c*c;
      #ifdef BLOOM
      vec3 b=texture2D(tB1,vUv).rgb;
      #ifdef GAMMA
      b*=b;
      #endif
      #ifdef WIDE
      vec3 b2=texture2D(tB2,vUv).rgb;
      #ifdef GAMMA
      b2*=b2;
      #endif
      b+=b2*uB2;
      #endif
      x+=b*uBloom;
      #endif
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

  // halfFloat: the GPU can render to half-float targets (bloom is then kept in linear light)
  X.post = function (R, samples, halfFloat) {
    const P = {};
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc.add(quad);
    const GD = halfFloat ? {} : { GAMMA: 1 };
    const mk = (fs, u, defines) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, defines: defines || {}, depthTest: false, depthWrite: false });
    const lin = () => { const t = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false, type: halfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType }); t.texture.generateMipmaps = false; return t; };
    P.scene = X.target(1, 1, samples);
    const half = lin(), q0 = lin(), q1 = lin(), e0 = lin(), e1 = lin();
    const bright = mk(BRIGHT, { tSrc: { value: null }, uTx: { value: new THREE.Vector2() }, uTh: { value: 0.72 }, uKnee: { value: 0.18 } }, GD);
    const blur = mk(BLUR, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
    const V3c = (r, g, b) => ({ value: new THREE.Vector3(r, g, b) });
    const compU = {
      tScene: { value: P.scene.texture }, tB1: { value: q1.texture }, tB2: { value: e1.texture }, uBloom: { value: 0 }, uB2: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 },
      uLift: V3c(0.006, 0.008, 0.014), uGamma: V3c(1, 1, 1), uGain: V3c(1.03, 1.01, 0.98), uShadow: V3c(-0.006, 0.004, 0.012), uHigh: V3c(0.014, 0.006, -0.01),
      uSat: { value: 1.08 }, uCon: { value: 1.05 }, uVig: { value: 0.2 }, uSplit: { value: 1 },
    };
    // one composite program per bloom setting, so no texture is fetched for a layer that is switched off
    const comps = {};
    const compFor = (bloom, wide) => {
      const k = bloom ? (wide ? 'W' : 'B') : 'N';
      return comps[k] || (comps[k] = mk(COMP, compU, Object.assign({}, GD, bloom ? { BLOOM: 1 } : {}, bloom && wide ? { WIDE: 1 } : {})));
    };
    P.grade = compU;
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
      const U = compU;
      U.uBloom.value = bloom; U.uB2.value = bloom > 0 && wide ? 0.8 : 0; U.uTime.value = time; U.uAspect.value = W / H;
      pass(compFor(bloom > 0, wide), null);
    };
    return P;
  };
  return X;
})();
