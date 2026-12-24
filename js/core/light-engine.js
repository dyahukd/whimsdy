/* MESIN LIGHTING (WebGL) — jarang perlu diubah. Warna lampunya ada di data/lights.js */
window.WD = window.WD || {};
(function () {
  const FRAG = `precision mediump float; varying vec2 v; uniform sampler2D t;
  uniform vec2 px,spot; uniform vec3 key,amb,lft,rgt,tp,lift; uniform float mir,asp,rad,sat,con,glow,grain,vig,scan,shift,str,seed;
  vec3 tex(vec2 u){ if(shift>0.) return vec3(texture2D(t,u+vec2(shift,0.)).r,texture2D(t,u).g,texture2D(t,u-vec2(shift,0.)).b); return texture2D(t,u).rgb; }
  float rnd(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453); }
  void main(){
    vec2 u=vec2(mix(v.x,1.-v.x,mir),v.y); vec3 c0=texture2D(t,u).rgb, c=tex(u);
    if(glow>0.){ vec3 b=vec3(0.); for(int i=0;i<12;i++){ float a=float(i)*2.4, r=sqrt(float(i)+.5)*.0055; b+=texture2D(t,u+vec2(cos(a)*r/asp,sin(a)*r)).rgb; } b/=12.; c=mix(c,1.-(1.-mix(c,b,.45))*(1.-b*b*.55),glow); }
    float l=dot(c,vec3(.299,.587,.114)); vec3 k=clamp((mix(vec3(l),c,sat)-.5)*con+.5,0.,1.);
    float d=length((v-spot)*vec2(asp*1.2,1.))/rad; float m=1.-smoothstep(.3,1.3,d);
    vec3 L=mix(amb,key,m)+lft*pow(1.-v.x,1.6)+rgt*pow(v.x,1.6)+tp*pow(1.-v.y,2.);
    vec3 o=k*L; o=mix(o,1.-exp(-o*1.6),smoothstep(.75,1.7,max(o.r,max(o.g,o.b)))*.6);
    o=lift+clamp(o,0.,1.)*(1.-lift);
    o*=1.-vig*dot(v-.5,v-.5)*2.; if(scan>0.) o*=1.-scan*step(.5,fract(v.y*170.));
    o+=(rnd(v)-.5)*grain; gl_FragColor=vec4(mix(c0,o,str),1.);
  }`;
  const cv = document.createElement("canvas");
  let gl = null, loc = {};
  try {
    gl = cv.getContext("webgl", { preserveDrawingBuffer: true, alpha: false });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q));
    "px spot key amb lft rgt tp lift mir asp rad sat con glow grain vig scan shift str seed".split(" ").forEach(n => loc[n] = gl.getUniformLocation(pr, n));
  } catch (e) { console.warn("WebGL tidak tersedia, foto tampil tanpa lighting", e); gl = null; }

  const Z = [0, 0, 0];
  /* src: video/canvas; opt: {light, spot:{x,y}, strength, size, dark, mirror}. Mengembalikan canvas bersama: langsung salin hasilnya. */
  WD.renderLight = function (src, w, h, opt) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (!gl) return null;
    const L = opt.light, f = (n, x) => gl.uniform1f(loc[n], x), v3 = (n, x) => gl.uniform3fv(loc[n], x);
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    v3("key", L.key); v3("amb", L.amb.map(x => x * 2 * (1 - (opt.dark ?? .5)))); v3("lft", L.left || Z); v3("rgt", L.right || Z); v3("tp", L.top || Z); v3("lift", L.lift || Z);
    gl.uniform2f(loc.spot, opt.spot?.x ?? .5, opt.spot?.y ?? .45);
    f("mir", opt.mirror ? 1 : 0); f("asp", w / h); f("rad", L.r * (opt.size ?? 1)); f("sat", L.sat ?? 1); f("con", L.con ?? 1); f("glow", L.glow || 0);
    f("grain", (L.grain || 0) * 1.6); f("vig", L.vig || 0); f("scan", L.scan || 0); f("shift", L.shift || 0); f("str", opt.strength ?? 1); f("seed", Math.random());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return cv;
  };
  /* Gambar sumber + lighting ke canvas biasa */
  WD.paintLight = function (dst, src, opt) {
    const x = dst.getContext("2d"), out = WD.renderLight(src, dst.width, dst.height, opt);
    if (out) x.drawImage(out, 0, 0);
    else { x.save(); if (opt.mirror) { x.translate(dst.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0, dst.width, dst.height); x.restore(); }
    if (opt.magic) WD.paintMagic(x, dst.width, dst.height, opt.magic, opt.t);
  };
  WD.hexToRgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
  WD.customLight = function (face, around) {
    const f = WD.hexToRgb(face), a = WD.hexToRgb(around), m = Math.max(.2, ...f);
    return { ...WD.LIGHTS.find(l => l.id === "custom"), key: f.map(q => q / m * 1.6), amb: a.map(q => q * .7) };
  };
})();
