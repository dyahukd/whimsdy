/* MESIN TEKSTUR (WebGL) — melukis batu agate, busur emas, ubin kaca, foil, dan opal.
   Warnanya ikut c = [warna 1, warna 2, warna 3]. Emas selalu emas. */
window.WD = window.WD || {};
(function () {
  const FRAG = `precision highp float; varying vec2 v;
  uniform vec2 res,edge,light; uniform float mode,s,seed,plane,gleam; uniform vec3 c0,c1,c2; uniform sampler2D ramp; uniform vec2 g[7];
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)+seed*.013); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float a=.5,r=0.; for(int i=0;i<5;i++){ r+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return r; }
  vec3 metal(float l){ l=clamp(l,0.,1.); vec3 a=vec3(.36,.21,.05),b=vec3(.70,.47,.14),c=vec3(.88,.69,.34),d=vec3(1.,.94,.76); return l<.4?mix(a,b,l/.4):l<.72?mix(b,c,(l-.4)/.32):mix(c,d,(l-.72)/.28); }
  float bump(vec2 p){ return fbm(p*.075)*1.5+ns(p*.27)*.42+ns(p*.6)*.16; }
  float near(vec2 p){ vec2 q=(p*s/res-light)*vec2(res.x/res.y,1.); return gleam*exp(-dot(q,q)*14.); }
  vec3 foil(vec2 p){ float a=bump(p); vec2 n=vec2(a-bump(p+vec2(1.3,0.)),a-bump(p+vec2(0.,1.3))); float l=.5+dot(n,vec2(-.75,-.66))*2.1+(fbm(p*.011+3.)-.5)*.62; return metal(l+near(p)*.42); }
  vec3 glit(vec2 p){ float r=h1(floor(p/2.3)),q=h1(floor(p/4.1)+9.); float l=.16+.62*r*r+.3*q*q+(fbm(p*.012)-.5)*.55; return metal(l+near(p)*.4*r); }
  float linen(vec2 p){ return (ns(p*vec2(.11,.95))+ns(p*vec2(.95,.11))-1.)*.045+(h1(floor(p))-.5)*.025; }
  void agate(out vec3 col){
    vec2 p=v*res/s,d=res/s; float arc=step(1.5,mode); float w1=fbm(p*.0021+seed),w2=fbm(p*.0062+seed*2.),w3=ns(p*.02);
    float y;
    if(arc>.5){ vec2 q=p-edge*d; y=(length(q*vec2(1.,1.04))-0.)*-1.+plane*d.y+(w1-.5)*36.; }
    else y=p.y-mix(edge.x,edge.y,smoothstep(.02,.98,p.x/d.x))*d.y+(w1-.5)*330.+(w2-.5)*90.+(w3-.5)*7.;
    float per=1150.,t=y/per,tt=fract(t); bool flat0=(plane>0.)&&(t<0.);
    float br=ns(vec2(y*.13,p.x*.004+w1*5.))*.6+ns(vec2(y*.42,p.x*.009))*.4;
    col=flat0?c0:texture2D(ramp,vec2(fract(tt+(br-.5)*.012),.5)).rgb;
    if(!flat0) col=mix(col,col*(.78+.44*br),.62);
    float gm=0.,dm=1.,sh=0.;
    for(int i=0;i<7;i++){ if(g[i].y<=0.) continue; float dd=abs(fract(tt-g[i].x+.5)-.5); if(plane>0.&&t<0.&&(i>0||t<-.12)) dd=1.;
      float wd=g[i].y*(arc>.5?1.:.3+1.45*ns(vec2(p.x*.0068+float(i)*7.7,seed+p.y*.002))); float ro=arc>.5?(h1(floor(p/2.))-.5)*.004:(ns(p*.045+float(i))-.5)*.016+(ns(p*.2)-.5)*.009;
      float e=dd+ro*step(.004,g[i].y)*(g[i].y<.006?.3:1.); gm=max(gm,smoothstep(wd+.0012,wd-.0012,e)); sh=max(sh,smoothstep(wd+.014,wd,e)); dm=min(dm,max(0.,dd-wd)); }
    col*=1.-sh*.2; col+=linen(p);
    vec3 gd=arc>.5?glit(p):foil(p); col=mix(col,gd,gm);
    for(int k=0;k<3;k++){ float c=k==0?30.:k==1?15.:8.; vec2 id=floor(p/c),o=vec2(h1(id+float(k)*31.),h1(id*1.7+5.)); float r=h1(id+77.); vec2 q=p-(id+.25+.5*o)*c; float rad=c*(.04+.2*r*r); float on=step(h1(id+13.),(arc>.5?.34:.62)*exp(-dm*(arc>.5?9.:34.))*(.3+1.2*w2)); if(flat0&&arc<.5) on*=.55; vec3 fc=metal(.45+.5*h1(id+3.)+near(p)*.3); if(arc>.5&&h1(id+51.)>.42) fc=vec3(1.,.97,.93); col=mix(col,fc,on*smoothstep(rad+.7,rad-.7,length(q))); }
  }
  vec3 hue(float x){ return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67))); }
  float sf(vec2 p){ return ns(p)*.68+ns(p*2.1+3.)*.32; }
  float sm(vec2 p){ return fbm(p+1.4*vec2(fbm(p*.9+2.),fbm(p*.9+8.))); }
  float sg(vec2 p){ return sf(p+1.5*vec2(sf(p*.8+2.),sf(p*.8+8.))); }
  void tiles(out vec3 col){
    float c=mode>4.5?1.:122.; vec2 p=v*res/s; vec2 id=floor(p/c+.32),f=fract(p/c+.32)-.5; float r=h1(id),r2=h1(id+19.),r3=h1(id+41.);
    vec3 lil=vec3(.80,.70,.90),lem=vec3(.95,.91,.70); vec3 b=r<.3?c0:r<.52?c2:r<.64?mix(c1,vec3(1.),.45):r<.78?mix(c0,c2,.5):r<.89?lil:lem; b=mix(b,vec3(1.),.36);
    vec2 q=p*.017+id*7.1; float h=sg(q),hx=sg(q+vec2(.03,0.)),hy=sg(q+vec2(0.,.03)); vec2 n=vec2(h-hx,h-hy)/.03;
    float ir=r3>.62?.74:.16; vec3 pe=mix(vec3(1.),hue(h*1.15+r2+dot(n,vec2(.05,.08))),.4); col=mix(b,pe*mix(b,vec3(1.),.72),ir);
    float sp=dot(n,vec2(-.55,-.8)); col+=.4*smoothstep(.55,1.35,sp)+.1*smoothstep(0.,.8,sp)-.07*smoothstep(.2,1.3,-sp); col+=near(p)*.12;
    vec2 a=abs(f)-.462+.07; float d=length(max(a,0.))+min(max(a.x,a.y),0.)-.07; float ed=smoothstep(-.075,-.012,d); vec2 fn=normalize(f*f*f+1e-5);
    col+=ed*dot(fn,vec2(-.62,-.78))*.22; col+=.26*smoothstep(-.05,-.03,d)*smoothstep(-.012,-.03,d);
    vec3 gr=mix(vec3(.79,.72,.74),vec3(.60,.50,.55),smoothstep(.045,.0,d)); col=mix(col,gr,smoothstep(-.004,.006,d));
  }
  void main(){ vec3 col; vec2 p=v*res/s;
    if(mode<2.5) agate(col); else if(mode<3.5) tiles(col); else if(mode<4.5) col=foil(p); else if(mode<5.5) col=glit(p);
    else { vec2 q=p*.0042; float h=sg(q),hx=sg(q+vec2(.02,0.)),hy=sg(q+vec2(0.,.02)); vec2 n=vec2(h-hx,h-hy)/.02; col=mix(vec3(1.),hue(h*2.2+.1),.36); col=mix(col,mix(c0,c2,smoothstep(.35,.65,h)),.32)+.3*smoothstep(.3,1.6,dot(n,vec2(-.6,-.8))); }
    gl_FragColor=vec4(col,1.); }`;
  const cv = document.createElement("canvas"); let gl = null, loc = {}, rampTex;
  try {
    gl = cv.getContext("webgl", { preserveDrawingBuffer: true, alpha: false });
    const sh = (t, src) => { const q = gl.createShader(t); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    rampTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rampTex); [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q));
    "res edge light mode s seed plane gleam c0 c1 c2 g".split(" ").forEach(n => loc[n] = gl.getUniformLocation(pr, n));
  } catch (e) { console.warn("Tekstur WebGL tidak tersedia", e); gl = null; }

  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = c => `rgb(${c.map(Math.round)})`;
  /* urutan lapisan batu: [posisi 0..1, warna] */
  function strata(c, arcs) {
    const [a, b, t] = c.map(hex), W = [255, 255, 255], K = [10, 30, 45], mauve = mix(mix(a, t, .5), b, .28), pale = mix(t, W, .42), deep = mix(t, K, .45), dark = mix(t, K, .68), blush = mix(a, W, .35);
    return arcs ? [[0, blush], [.05, a], [.16, mix(a, W, .15)], [.2, mix(a, [255, 214, 190], .6)], [.25, a], [.36, mix(a, b, .12)], [.4, mix(a, t, .5)], [.48, mix(pale, a, .22)], [.55, mix(t, W, .3)], [.64, mix(t, W, .55)], [.72, mix(t, W, .25)], [.8, t], [.88, deep], [.96, mix(deep, t, .3)], [1, blush]]
      : [[0, pale], [.05, mix(t, W, .25)], [.1, deep], [.15, t], [.22, pale], [.3, mix(t, W, .2)], [.345, mix(pale, a, .5)], [.37, mauve], [.43, mix(mauve, a, .2)], [.5, deep], [.525, mauve], [.58, mix(mauve, a, .35)], [.6, a], [.66, mix(a, b, .15)], [.69, b], [.74, mix(b, K, .2)], [.79, mix(b, mauve, .45)], [.83, mix(t, W, .15)], [.88, deep], [.93, dark], [.975, deep], [1, pale]];
  }
  const GOLD = { agate: [[0, .034], [.352, .003], [.465, .036], [.552, .003], [.632, .0022], [.812, .014], [.905, .0035]], arcs: [[.218, .014], [.385, .026], [.505, .0022], [0, 0], [0, 0], [0, 0], [0, 0]] };
  const MODE = { agate: 1, arcs: 2, tiles: 3, foil: 4, glitter: 5, opal: 6 }, cache = new Map();

  /* o: {colors, scale, seed, edge:[kiri, kanan], plane, light:[x,y], gleam, max} — melukis ke canvas bersama */
  WD.paintTexture = function (kind, w, h, o = {}) {
    const q = Math.min(1, (o.max || 1900) / Math.max(w, h)), W = Math.max(2, Math.round(w * q)), H = Math.max(2, Math.round(h * q)), c = o.colors || ["#f7719a", "#8e1f4f", "#58b9ac"];
    if (!gl) { cv.width = W; cv.height = H; return null; }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H);
    const r = document.createElement("canvas"); r.width = 512; r.height = 1; const x = r.getContext("2d"), gr = x.createLinearGradient(0, 0, 512, 0); strata(c, kind === "arcs").forEach(([p, k]) => gr.addColorStop(p, css(k))); x.fillStyle = gr; x.fillRect(0, 0, 512, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, r);
    const f = (n, v) => gl.uniform1f(loc[n], v); f("mode", MODE[kind]); f("s", o.scale || 1); f("seed", o.seed ?? 3); f("plane", o.plane ?? (kind === "arcs" ? 1.12 : 0)); f("gleam", o.gleam || 0);
    gl.uniform2f(loc.res, w, h); gl.uniform2fv(loc.edge, o.edge || (kind === "arcs" ? [.95, 1.02] : [.02, .3])); gl.uniform2fv(loc.light, o.light || [.5, .5]); c.forEach((k, i) => gl.uniform3fv(loc["c" + i], hex(k).map(n => n / 255))); gl.uniform2fv(loc.g, (GOLD[kind] || GOLD.arcs).flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  };
  /* versi tersimpan, aman dipakai ulang */
  WD.texture = function (kind, w, h, o = {}) {
    const key = JSON.stringify([kind, w, h, o]); let t = cache.get(key); if (t) { cache.delete(key); cache.set(key, t); return t; }
    const src = WD.paintTexture(kind, w, h, o); t = document.createElement("canvas"); t.width = cv.width; t.height = cv.height; const x = t.getContext("2d");
    if (src) x.drawImage(src, 0, 0); else { const c = o.colors || ["#f7719a", "#8e1f4f", "#58b9ac"], g = x.createLinearGradient(0, 0, t.width, t.height); (kind === "foil" || kind === "glitter" ? ["#a87326", "#f1d592", "#b98432"] : [c[0], c[2], c[1]]).forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, t.width, t.height); }
    cache.set(key, t); let px = 0; [...cache].reverse().forEach(([k, q]) => { px += q.width * q.height; if (px > 14e6) cache.delete(k); }); return t;
  };
  /* isi emas / opal untuk fillStyle & strokeStyle */
  WD.metal = (x, kind = "foil") => x.createPattern(WD.texture(kind, 900, 900, { scale: kind === "foil" ? 1.5 : 1 }), "repeat");
})();
