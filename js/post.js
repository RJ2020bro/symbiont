// WebGL finishing pass over the 2D canvas: light caustics through the water, gloss from a height field
// built out of the picture itself (so cells read as wet and rounded), restrained bloom, drifting fog in
// some eras, ACES filmic tone mapping, a colour grade, vignette and grain. If WebGL is missing or the phone is slow,
// the plain 2D canvas is shown instead.
'use strict';
const post = (() => {
  const P = { on: false };
  if (REDUCED_MOTION || V3.on) return P;
  const gc = document.createElement('canvas');
  gc.id = 'gl'; gc.setAttribute('aria-hidden', 'true');
  gc.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0';
  const gl = gc.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return P;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;' + fs)); gl.linkProgram(p); return p; };
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); return t; };
  let pBlur, pComp, src, bl = [], fb = [], bw = 1, bh = 1;
  try {
    // downsample + separable blur for bloom, run at 1/4 size
    pBlur = prog(`uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.227;
      c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316+(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07;
      float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.35,l),1.);}`);
    pComp = prog(`uniform sampler2D t,b;uniform vec2 px,cam;uniform float tm,fog,caus,gloss;varying vec2 v;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float caustic(vec2 uv,float t){vec2 p=mod(uv*6.28318,6.28318)-250.,i=p;float c=1.;
        for(int k=0;k<3;k++){float tt=t*(1.-3.5/float(k+1));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/.005),p.y/(cos(i.y+tt)/.005)));}
        c=1.17-pow(c/3.,1.4);return pow(abs(c),8.);}
      float L(vec2 q){vec3 c=texture2D(t,q).rgb;return dot(c,vec3(.3,.55,.15));}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec3 c=texture2D(t,v).rgb;float l=dot(c,vec3(.3,.55,.15));
        // gloss: normal from a blurred height field of the image, lit from the upper left
        float hx=L(v+vec2(px.x*2.,0.))-L(v-vec2(px.x*2.,0.)),hy=L(v+vec2(0.,px.y*2.))-L(v-vec2(0.,px.y*2.));
        vec3 N=normalize(vec3(-hx*3.,-hy*3.,.35));vec3 Ld=normalize(vec3(-.5,.6,.65));float sp=pow(max(dot(reflect(-Ld,N),vec3(0,0,1)),0.),24.);
        c+=vec3(.9,.97,1.)*sp*gloss*smoothstep(.06,.3,l);
        // caustics, world-locked, strongest on the dark water between things
        vec2 w=(v*vec2(1.,px.x/px.y)/px.x*.0011)+cam*.0011;float k=caustic(w,tm*.35);c+=vec3(.55,.8,.85)*k*caus*(1.-smoothstep(.12,.45,l));
        // drifting fog banks
        float f=n(w*3.+vec2(tm*.05,0.))*.6+n(w*7.-vec2(0.,tm*.04))*.4;c=mix(c,vec3(.62,.7,.76),fog*smoothstep(.35,.85,f)*.45);
        vec3 bb=texture2D(b,v).rgb;vec3 x=pow(c,vec3(2.2))+pow(bb,vec3(2.2))*.55;x=aces(x*1.12);c=pow(x,vec3(1./2.2));
        // colour grade: lift/gain, contrast, saturation and split toning (cool shadows, warm highlights)
        c=max(vec3(1.03,1.01,.98)*(c+vec3(.006,.008,.014)*(1.-c)),0.);c=(c-.42)*1.05+.42;float gl=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(gl),c,1.08);
        c+=vec3(-.006,.004,.012)*(1.-smoothstep(0.,.45,gl))+vec3(.014,.006,-.01)*smoothstep(.45,1.,gl);
        vec2 d=v-.5;c*=1.-.3*smoothstep(.2,.9,dot(d,d)*2.);c+=(h(gl_FragCoord.xy+fract(tm)*97.)-.5)/128.;gl_FragColor=vec4(c,1.);}`);
  } catch (e) { console.warn('post', e); return P; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  src = tex(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  for (let i = 0; i < 2; i++) { bl[i] = tex(); fb[i] = gl.createFramebuffer(); }
  function sizeBloom(w, h) { bw = Math.max(1, w >> 2); bh = Math.max(1, h >> 2); for (let i = 0; i < 2; i++) { gl.bindTexture(gl.TEXTURE_2D, bl[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bl[i], 0); } }
  function draw(p, uni) { gl.useProgram(p); const a = gl.getAttribLocation(p, 'p'); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); uni(p); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const U = (p, n) => gl.getUniformLocation(p, n);
  P.on = true; cv.after(gc); cv.style.opacity = '0';
  let slow = 0;
  P.render = function (g, now) {
    if (!P.on) return;
    if (gc.width !== cv.width || gc.height !== cv.height) { gc.width = cv.width; gc.height = cv.height; sizeBloom(gc.width, gc.height); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.viewport(0, 0, bw, bh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[0]); draw(pBlur, p => { gl.uniform1i(U(p, 't'), 0); gl.uniform2f(U(p, 'd'), 4 / gc.width, 0); gl.uniform1f(U(p, 'th'), .55); });
    gl.bindTexture(gl.TEXTURE_2D, bl[0]); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1]); draw(pBlur, p => { gl.uniform1i(U(p, 't'), 0); gl.uniform2f(U(p, 'd'), 0, 1 / bh); gl.uniform1f(U(p, 'th'), 0); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gc.width, gc.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bl[1]);
    const E = g ? ERAS[g.era] : null, cam = g && g.cam ? g.cam : { x: now * .02, y: 0 };
    const fog = E ? (E.hazard === 'ice' ? .9 : E.hazard === 'impact' ? .6 : E.hazard === 'oxygen' ? .35 : 0) : .2;
    draw(pComp, p => { gl.uniform1i(U(p, 't'), 0); gl.uniform1i(U(p, 'b'), 1); gl.uniform2f(U(p, 'px'), 1 / gc.width, 1 / gc.height); gl.uniform2f(U(p, 'cam'), cam.x, -cam.y);
      gl.uniform1f(U(p, 'tm'), now / 1000); gl.uniform1f(U(p, 'fog'), fog); gl.uniform1f(U(p, 'caus'), E && E.hazard === 'ice' ? .18 : .32); gl.uniform1f(U(p, 'gloss'), .5); });
  };
  // if frames stay slow even at the lowest pixel density, drop back to the plain canvas
  P.tooSlow = function () { if (++slow >= 2) { P.on = false; gc.remove(); cv.style.opacity = '1'; } };
  return P;
})();
