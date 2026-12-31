/* Atome: Protonen (rot) mit kreisenden Elektronen (weiß), WebGL2, eigener Code ohne Bibliothek.
   Jede Position ist eine reine Funktion der Zeit. Deshalb lässt sie sich zu zwei Zeitpunkten berechnen
   und als Strich zeichnen: das ist die Bewegungsunschärfe.
   A, B (0..1): wie weit Form 1 und Form 2 aufgebaut sind. 0 = frei im Feld, 1 = fester Körper. */
(() => {
  const K = 14; // Teilchen je Atom: 1 Proton, 13 Elektronen
  const COMMON = `
  float h(float n){return fract(sin(n*91.3458)*47453.5453);}
  float ord(vec2 uv,float n,float dir){ float up=uv.y, core=length((uv-vec2(.5,.45))*vec2(1.,.9))*1.5; return clamp(mix(up,1.-core,dir)*.86+n*.14,0.,1.); }
  float built(float A,float o){ return clamp((A*1.6-o)/.6,0.,1.); }`;
  const VERT = `#version 300 es
  precision highp float;
  layout(location=0) in vec4 t1; layout(location=1) in vec4 c1; layout(location=2) in vec4 t2; layout(location=3) in vec4 c2; layout(location=4) in vec4 s;
  float pole;
  uniform vec2 T; uniform vec4 A; // A.xy: Form 1 jetzt/vorher, A.zw: Form 2 jetzt/vorher
  uniform vec4 R1,R2; uniform vec2 yaw; uniform vec3 M; uniform float asp,H,dir,line,px,heat,free0,den; uniform int mode; uniform vec4 clear;
  out vec4 col; out float soft;
  ${COMMON}
  vec3 field(float c,float t){
    if(mode==1){ float a=h(c*3.1)*6.283,b=h(c*5.7); vec2 q=(vec2(h(c*7.7),h(c*9.1))*2.-1.);
      return vec3(R1.xy+q*R1.zw*vec2(1.04,.92)+vec2(sin(t*(.5+b)+a),cos(t*(.4+b*.7)+a*2.))*.09,sin(t*.6+a)*.2); }
    // magnetische Feldlinien eines Dipols: r = L sin²(w)
    float L=R1.z*mix(.75,1.85,pow(h(c*2.3),1.5)), f=h(c*4.9)*6.283+t*.1, w=3.14159*fract(h(c*8.3)+t*(.028+.03*h(c*6.1)));
    float r=L*sin(w)*sin(w); pole=sin(w); vec3 p=vec3(r*sin(w)*cos(f),r*cos(w)*1.25,r*sin(w)*sin(f));
    p+=(vec3(h(c*11.),h(c*12.),h(c*13.))-.5)*L*.22; float a=.32; p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy; return vec3(R1.xy,0.)+p; }
  vec3 shape(vec3 q,vec4 R){ return vec3(R.xy+(q.xy*2.-1.)*R.zw,q.z*R.z); }
  vec3 place(float t,float a,float b,out float e1,out float e2){
    e1=built(a,ord(t1.xy,t1.w,dir)); e2=built(b,ord(t2.xy,t2.w,dir)); if(h(s.x*.77)<free0){e1=0.;e2=0.;}
    float j1=min(1.,e1*1.4), j2=min(1.,e2*1.4), x1=j1*j1*j1*(j1*(j1*6.-15.)+10.), x2=j2*j2*j2*(j2*(j2*6.-15.)+10.), x=max(x1,x2);
    // Elektron kreist um sein Proton; die Bahn zieht sich beim Zusammensetzen zu
    float big=pow(h(s.x*1.9),14.), rad=(mode==1?R1.z*.0075:.011+.02*h(s.x*3.3)+.13*big)*s.y;
    float pl=floor(s.z*3.)*2.094+h(s.x)*6.283, an=s.w*6.283+t*(9.+8.*h(s.x*2.7))*(1.-.45*big); vec3 u=vec3(cos(pl),sin(pl),0.), v=vec3(-sin(pl)*.42,cos(pl)*.42,.9);
    vec3 orb=(u*cos(an)+v*sin(an))*rad;
    vec3 p=field(s.x,t); float k=sin(3.14159*x); // unterwegs: Bogen und Wirbel um die Achse
    vec3 g1=shape(t1.xyz,R1), g2=shape(t2.xyz,R2);
    p=mix(p,g1,x1); p=mix(p,g2,x2); if(mode==0){ float tw=k*1.5; vec2 q=p.xz-vec2(R1.x,0.); p.xz=vec2(R1.x,0.)+mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*q; p.y+=k*.05*sin(s.x*40.+t*3.); }
    p+=orb*(mode==1?1.+2.*(1.-x):1.-x*.985);
    p.xy+=(p.z)*yaw*(mode==1?0.:1.);
    vec2 md=p.xy-M.xy; float ml=length(md); p.xy+=md/(ml+.03)*M.z*exp(-ml*ml*22.)*.11;
    return p; }
  void main(){
    float e1,e2,d1,d2; pole=1.; vec3 p=place(T.x,A.x,A.z,e1,e2); float po=den*mix(.05+.95*pole*pole,1.,smoothstep(.2,.7,max(e1,e2))); float e=max(e1,e2); vec3 q=p;
    if(line>.5&&(gl_VertexID&1)==1) p=place(mix(T.x,T.y,1.+pow(h(s.x*1.9),14.)),A.y,A.w,d1,d2);
    bool pro=s.y<.5; float big=pow(h(s.x*1.9),14.), z=1./(1.-.22*p.z);
    gl_Position=vec4(p.x*z/asp+(1.-z)*R1.x/asp,p.y*z+(1.-z)*R1.y,0.,1.);
    vec3 c=e2>e1?c2.rgb:c1.rgb; float sol=e2>e1?smoothstep(.92,1.,e2):smoothstep(.92,1.,e1);
    float fl=smoothstep(.35,.66,e)*(1.-smoothstep(.66,.85,e)); // kurz vor dem Einrasten glüht das Teilchen
    vec3 el=vec3(1.,.93,.9), prt=vec3(1.,.07,.1);
    vec3 base=pro?prt:mix(el,vec3(1.,.55,.5),h(s.w*7.)*.5);
    float fade=mode==1?1.:.55+.45*z; 
    if(mode==1){ float x=smoothstep(.75,1.,e); col=vec4(base*(pro?mix(.8,1.25,x):mix(.55,.5,x)),1.);
      gl_PointSize=(pro?mix(5.,H*.5*R1.z*.0098*2.,x):1.5)*px; soft=pro?.75:.5; }
    else { float I=mix(pro?.75+.5*big:.17+.5*big,.25,smoothstep(.2,.9,e))*fade*po; vec3 cc=mix(base,c*(1.9-1.1*dot(c,vec3(.33)))+.045,smoothstep(.35,.7,e)); col=vec4(cc*I*(1.-sol)+mix(c+.1,vec3(1.,.3,.24),.6)*fl*(.1+heat)*den,1.);
      gl_PointSize=(pro?mix(3.+26.*big,3.,e):mix(1.4+2.2*big,2.4,smoothstep(.4,1.,e)))*z*px; soft=pro?1.:.35;
      // freie Teilchen hinter dem festen Körper verdecken, Text freihalten
      float body=max(A.x,A.z)*step(q.z,.02); vec2 b=(p.xy-R1.xy)/R1.zw; if(e<.05) col.rgb*=1.-.85*smoothstep(.6,1.,max(A.x,A.z))*(1.-smoothstep(.8,.98,max(abs(b.x),abs(b.y))));
       col.rgb*=mix(clear.w,1.,smoothstep(clear.x,clear.y,dot(p.xy,vec2(1.-clear.z,-clear.z)))); }
    if(line>.5){ if(pro&&mode==0) col.rgb*=.5; float ln=length((p.xy-q.xy))*H*.5; vec2 dd=place(T.y,A.y,A.w,d1,d2).xy-q.xy; float len=length(dd)*H*.5; col.rgb*=.95*min(1.,3./(len*.25+1.2))*smoothstep(.6,3.,len); if((gl_VertexID&1)==1) col.rgb*=.12; }
  }`;
  const FRAG = `#version 300 es
  precision highp float; in vec4 col; in float soft; uniform float line; out vec4 o;
  void main(){ float a=1.; if(line<.5){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; a=mix(1.-smoothstep(.7,1.,r),exp(-r*r*5.)*1.5+ (1.-smoothstep(.28,.42,r))*.8,soft>.9?1.:0.); } o=vec4(col.rgb*a,1.); }`;
  const QUAD = `#version 300 es
  out vec2 v; void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0,1);}`;
  // Körper: Foto als Relief, erscheint hinter der Pulsfront
  const BODYV = `#version 300 es
  precision highp float; uniform vec4 R; uniform vec2 yaw; uniform float asp; uniform vec2 dep; out vec2 v; ${COMMON}
  void main(){ v=vec2(gl_VertexID&1,(gl_VertexID>>1)&1); int seg=gl_InstanceID; float n=24.; v.x=(float(seg)+v.x)/n;
    float z=dep.y>0.?-abs(v.x-dep.x)*dep.y:.0; vec2 p=R.xy+(v*2.-1.)*R.zw+z*R.z*yaw; gl_Position=vec4(p.x/asp,p.y,0,1); }`;
  const BODYF = `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D tex; uniform float A,dir,lift,gain; uniform vec2 light; out vec4 o; ${COMMON}
  void main(){ vec4 c=texture(tex,vec2(v.x,1.-v.y)); vec2 g=floor(v*vec2(230.,170.)); float n=h(g.x*.137+g.y*7.31); float e=built(A,ord(v,n,dir));
    float a=smoothstep(.9,1.,e)*c.a; vec3 k=pow(c.rgb/max(c.a,.01),vec3(lift))*gain; k*=.78+.5*smoothstep(-.1,1.1,dot(v-.5,light)+.5);
    k+=vec3(1.,.22,.2)*(1.-smoothstep(.94,1.,e))*.35; o=vec4(k*a,a); }`;
  const BG = `#version 300 es
  precision highp float; in vec2 v; uniform vec4 R1; uniform float asp,free,wave,H; uniform vec3 lo; out vec4 o; ${COMMON}
  void main(){ vec2 p=(v*2.-1.)*vec2(asp,1.); vec2 d=(p-R1.xy)/R1.z; float r=length(d*vec2(1.,1.15));
    vec3 c=lo; c+=vec3(.30,.008,.018)*exp(-r*r*.75)*(.55+.6*free);
    float fl=length((p-R1.xy-vec2(0.,-R1.w*.98))*vec2(1.,7.)/R1.z); c+=vec3(.5,.03,.05)*exp(-fl*fl*1.1)*(.35+.4*free);
    float w=abs(r-wave*2.6); c+=vec3(1.,.12,.14)*exp(-w*w*240.)*exp(-wave*2.6)*.55*step(.001,wave)+vec3(.6,.03,.05)*exp(-w*7.)*exp(-wave*3.)*.3*step(.001,wave);
    c+=(h(dot(floor(v*vec2(1920.,1080.)),vec2(.0713,.1337)))-.5)*.008; o=vec4(c,1.); }`;
  const BLUR = `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D tex; uniform vec2 d; out vec4 o; void main(){ vec3 c=vec3(0); float s=0.; for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)*.07); c+=texture(tex,v+d*float(i)).rgb*w; s+=w; } o=vec4(c/s,1.); }`;
  const FADE = `#version 300 es
  precision highp float; uniform float f; out vec4 o; void main(){o=vec4(0,0,0,f);}`;
  const MIX = `#version 300 es
  precision highp float; in vec2 v; uniform sampler2D tex,glow; uniform float bloom,alpha; out vec4 o;
  void main(){ vec3 c=texture(tex,v).rgb+texture(glow,v).rgb*bloom; c=1.-exp(-c*1.25); o=vec4(c,alpha*max(c.r,max(c.g,c.b))); }`;

  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // Punkte auf einem Bild verteilen: Kanten dichter, dann räumlich zu Atomen gruppieren
  function sample(img, n, dep, lift, r) {
    const w = 330, h = Math.round(w * img.naturalHeight / img.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, L = i => (d[i] + d[i + 1] + d[i + 2]) * d[i + 3] / 195075, cum = new Float32Array(w * h); let s = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4; if (d[o + 3] > 130) { const e = i && j && i < w - 1 && j < h - 1 ? Math.abs(L(o + 4) - L(o - 4)) + Math.abs(L(o + w * 4) - L(o - w * 4)) : .3; s += .3 + Math.min(1.6, e * 5); } cum[j * w + i] = s; }
    const pts = []; for (let k = 0; k < n; k++) { const q = r() * s; let a = 0, b = w * h - 1; while (a < b) { const m = (a + b) >> 1; cum[m] < q ? a = m + 1 : b = m; } const i = a % w, j = (a / w) | 0, o = a * 4, u = (i + r()) / w, v = 1 - (j + r()) / h;
      pts.push({ u, v, z: -Math.abs(u - dep[0]) * dep[1], c: [0, 1, 2].map(m => Math.min(255, 255 * Math.pow(d[o + m] / 255, lift) * 1.1)), m: Math.floor(v * 46) * 100 + (Math.floor(v * 46) & 1 ? 1 - u : u) * 99 }); }
    pts.sort((p, q) => p.m - q.m); return pts;
  }
  function raster(cols, rows, n) { const p = []; for (let i = 0; i < n; i++) { const c = Math.floor(i / K) % (cols * rows); p.push({ u: (c % cols + .5) / cols, v: 1 - (Math.floor(c / cols) + .5) / rows, z: 0, c: [255, 42, 56] }); } return p; }

  window.Atome = function (canvas, opt) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
    const prog = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: n => n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)) }; };
    const BV = prog(BODYV, BODYF), B0 = prog(QUAD, BG), BL = prog(QUAD, BLUR), FD = prog(QUAD, FADE), MX = prog(QUAD, MIX), rs = opt.mode === 'raster';
    const MAX = Math.floor(opt.count / K) * K, r = rng(4711); let N = MAX, scale = 1, W = 0, H = 0, asp = 1, t = opt.t0 || 0;
    const buf = gl.createBuffer(), S = 44, vaoP = gl.createVertexArray(), vaoL = gl.createVertexArray(), none = gl.createVertexArray();
    const load = () => {
      const a = rs ? raster(...opt.grid(), MAX) : sample(opt.img[0], MAX, opt.depth[0], opt.lift[0], r), b = rs ? a : sample(opt.img[1], MAX, opt.depth[1], opt.lift[1], r);
      const at = MAX / K, mix = [...Array(at).keys()]; if (!rs) for (let i = at - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; } // gemischt, damit jede Teilmenge gleichmäßig deckt
      const ab = new ArrayBuffer(MAX * S), dv = new DataView(ab), f = (o, v) => dv.setFloat32(o, v, true);
      mix.forEach((src, i) => { const id = r() * 97 + .1; for (let k = 0; k < K; k++) { const o = (i * K + k) * S, p = a[src * K + k], q = b[src * K + k];
        f(o, p.u); f(o + 4, p.v); dv.setInt16(o + 8, p.z * 16383, true); dv.setInt16(o + 10, r() * 32767, true); p.c.forEach((v, m) => dv.setUint8(o + 12 + m, v));
        f(o + 16, q.u); f(o + 20, q.v); dv.setInt16(o + 24, q.z * 16383, true); dv.setInt16(o + 26, r() * 32767, true); q.c.forEach((v, m) => dv.setUint8(o + 28 + m, v));
        f(o + 32, id); dv.setUint16(o + 36, k ? 65535 * (.7 + .3 * r()) : 0, true); dv.setUint16(o + 38, r() * 65535, true); dv.setUint16(o + 40, r() * 65535, true); } });
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, ab, gl.STATIC_DRAW);
    };
    // Ein Attribut kann nur einen Typ haben, daher werden die Vierer im Shader aus je zwei Attributen gebildet
    const src2 = VERT.replace(/layout\(location=0\)[^\n]*/, 'layout(location=0) in vec2 a0; layout(location=1) in vec2 a1; layout(location=2) in vec4 c1; layout(location=3) in vec2 a3; layout(location=4) in vec2 a4; layout(location=5) in vec4 c2; layout(location=6) in float a6; layout(location=7) in vec3 a7;\n  #define t1 vec4(a0,a1.x*2.,a1.y)\n  #define t2 vec4(a3,a4.x*2.,a4.y)\n  #define s vec4(a6,a7)');
    const PP = prog(src2, FRAG);
    [[vaoP, 0], [vaoL, 1]].forEach(([v, div]) => { gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      [[0, 2, gl.FLOAT, 0, 0], [1, 2, gl.SHORT, 1, 8], [2, 4, gl.UNSIGNED_BYTE, 1, 12], [3, 2, gl.FLOAT, 0, 16], [4, 2, gl.SHORT, 1, 24], [5, 4, gl.UNSIGNED_BYTE, 1, 28], [6, 1, gl.FLOAT, 0, 32], [7, 3, gl.UNSIGNED_SHORT, 1, 36]].forEach(([i, n, ty, nm, of]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, !!nm, S, of); gl.vertexAttribDivisor(i, div); }); });
    gl.bindVertexArray(null); load();
    const texes = rs ? [] : opt.img.map(im => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); return x; });
    const target = () => ({ x: gl.createTexture(), f: gl.createFramebuffer() }), hdr = target(), g1 = target(), g2 = target();
    const alloc = (o, w, h) => { o.w = w; o.h = h; gl.bindTexture(gl.TEXTURE_2D, o.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.x, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    const size = () => { const b = canvas.getBoundingClientRect(); if (!b.width) return false; const s = Math.min(devicePixelRatio || 1, 2, 2200 / b.width) * scale, w = Math.round(b.width * s), h = Math.round(b.height * s);
      if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; asp = W / H; alloc(hdr, W, H); alloc(g1, W >> 2, H >> 2); alloc(g2, W >> 2, H >> 2); st.px = s; } return true; };
    const st = { R1: [0, 0, 1, 1], R2: [0, 0, 1, 1], A: 0, B: 0, pA: 0, pB: 0, yaw: [0, 0], M: [9, 9, 0], dir: 0, heat: 0, wave: 0, clear: [-9, -8, 0, 1], px: 1 };
    const tri = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); }, to = (o, p) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null); gl.viewport(0, 0, o ? o.w : W, o ? o.h : H); gl.useProgram(p.p); };
    const paint = dt => {
      const sh = Math.min(.045, Math.max(dt, .016) * 2.2), k = sh / Math.max(dt, .001);
      to(hdr, FD); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(FD.u('f'), rs ? 1 : .52); tri();
      to(hdr, PP); gl.blendFunc(gl.ONE, gl.ONE); const u = PP.u; gl.uniform2f(u('T'), t, t - sh); gl.uniform4f(u('A'), st.A, st.A - (st.A - st.pA) * k, st.B, st.B - (st.B - st.pB) * k);
      gl.uniform4fv(u('R1'), st.R1); gl.uniform4fv(u('R2'), st.R2); gl.uniform2fv(u('yaw'), st.yaw); gl.uniform3fv(u('M'), st.M); gl.uniform1f(u('asp'), asp); gl.uniform1f(u('H'), H); gl.uniform1f(u('dir'), st.dir); gl.uniform1f(u('px'), st.px * Math.sqrt(MAX / N) * (opt.dot || 1)); gl.uniform1f(u('heat'), st.heat); gl.uniform1f(u('den'), Math.min(1.1, Math.pow(st.R1[2] * H / st.px, 2) / MAX / 2.7)); gl.uniform1f(u('free0'), rs ? 0 : .1); gl.uniform1i(u('mode'), rs ? 1 : 0); gl.uniform4fv(u('clear'), st.clear);
      gl.uniform1f(u('line'), 1); gl.bindVertexArray(vaoL); gl.drawArraysInstanced(gl.LINES, 0, 2, N); gl.uniform1f(u('line'), 0); gl.bindVertexArray(vaoP); gl.drawArrays(gl.POINTS, 0, N);
      gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
      to(g1, BL); gl.bindTexture(gl.TEXTURE_2D, hdr.x); gl.uniform2f(BL.u('d'), 1.6 / g1.w, 0); tri(); to(g2, BL); gl.bindTexture(gl.TEXTURE_2D, g1.x); gl.uniform2f(BL.u('d'), 0, 1.6 / g1.h); tri();
      if (rs) { to(null, FD); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      else { to(null, B0); gl.uniform4fv(B0.u('R1'), st.R1); gl.uniform1f(B0.u('asp'), asp); gl.uniform1f(B0.u('free'), 1 - Math.max(st.A, st.B)); gl.uniform1f(B0.u('wave'), st.wave); gl.uniform3fv(B0.u('lo'), opt.lo); tri();
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); to(null, BV); [[st.A, st.R1, 0], [st.B, st.R2, 1]].forEach(([a, R, i]) => { if (a <= .3) return; gl.bindTexture(gl.TEXTURE_2D, texes[i]); gl.uniform4fv(BV.u('R'), R); gl.uniform2fv(BV.u('yaw'), st.yaw); gl.uniform1f(BV.u('asp'), asp); gl.uniform2fv(BV.u('dep'), opt.depth[i]); gl.uniform1f(BV.u('A'), a); gl.uniform1f(BV.u('dir'), st.dir); gl.uniform1f(BV.u('lift'), opt.lift[i]); gl.uniform1f(BV.u('gain'), opt.gain[i]); gl.uniform2f(BV.u('light'), .5 + st.yaw[0], .7); gl.bindVertexArray(none); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 24); }); }
      to(null, MX); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, rs ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE_MINUS_SRC_COLOR); gl.uniform1i(MX.u('tex'), 0); gl.uniform1i(MX.u('glow'), 1); gl.uniform1f(MX.u('bloom'), rs ? .5 : .85); gl.uniform1f(MX.u('alpha'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g2.x); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, hdr.x); tri(); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    };
    let on = false, paused = false, raf = 0, last = 0, acc = 0, n = 0;
    const tick = dt => { t += dt; st.pA = st.A; st.pB = st.B; opt.update(st, t, dt); paint(dt); };
    const loop = now => { raf = 0; if (!on || paused) return; const ms = last ? now - last : 16; last = now;
      if (ms < 400) { acc += ms; if (++n === 24) { const avg = acc / n; n = acc = 0; if (avg > 24) { if (scale > .67) scale *= .8; else if (!rs && N > MAX / 5) N = Math.max(Math.floor(MAX / 5 / K), Math.floor(N * .65 / K)) * K; } } }
      if (size()) tick(Math.min(ms / 1000, .05)); raf = requestAnimationFrame(loop); };
    const go = () => { if (!raf && on && !paused) { last = 0; raf = requestAnimationFrame(loop); } };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; canvas.style.display = 'none'; opt.lost && opt.lost(); });
    return { st, reload: load, get asp() { return asp; }, run(v) { on = v; go(); }, pause(v) { paused = v; go(); }, at(time) { if (!size()) return; t = time - .1; for (let i = 0; i < 6; i++) tick(1 / 60); } };
  };
})();
