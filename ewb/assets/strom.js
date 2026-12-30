/* Partikelstrom mit Bewegungsunschärfe (WebGL2, eigener Code, keine Bibliothek).
   Jedes Teilchen wird als Strich entlang seiner Geschwindigkeit gezeichnet und in einem Fließkomma-Puffer
   aufsummiert: das ergibt die Unschärfe einer langen Belichtung. Zwei Szenen:
     'station'  Wirbel -> wird in die Station gezogen -> läuft als ruhige Leitungen weiter
     'raster'   Wirbel -> ordnet sich zu 800 Punkten */
(() => {
  const SIM = `#version 300 es
  precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec4 aV; out vec4 vP; out vec4 vV;
  uniform float t,dt,k,asp,R; uniform int mode; uniform vec3 C; uniform vec4 S; uniform vec2 grid; uniform vec4 G; uniform vec3 M;
  float h(float n){return fract(sin(n*91.3458)*47453.5453);}
  vec3 flow(vec3 p,float t){vec3 v=vec3(0);float a=1.,f=1.;mat3 m=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
    for(int i=0;i<3;i++){v+=a*vec3(sin(f*p.z+t)+cos(f*p.y-t*.7),sin(f*p.x+t*.9)+cos(f*p.z+t*.6),sin(f*p.y-t*.8)+cos(f*p.x+t));f*=2.05;a*=.52;p=m*p;}return v;}
  void main(){
    vec3 p=aP.xyz,v=aV.xyz; float s=aP.w,id=float(gl_VertexID);
    vec3 d=(p-C)/R; float r=length(d);
    vec3 ax=normalize(vec3(sin(t*.31),cos(t*.23)+.3,sin(t*.19)+.8));
    vec3 wild=cross(ax,d)*1.15+flow(d*2.3+vec3(0,0,t*.2),t*.5)*.5-d*max(0.,r-1.)*2.; wild*=R*1.5;
    vec3 calm;
    if(mode==0){
      // S: x Mitte, y Kabelhöhe, z halbe Breite, w Abstand der Leitungen
      vec2 door=vec2(S.x-S.z*.8,S.y); float lane=floor(s*5.)-2.;
      if(p.x<S.x){vec2 to=door-p.xy; float l=length(to)+.001; float turb=smoothstep(.05,1.1,l);
        calm=vec3(to/l*(1.1+.9/(l+.45)),-p.z*2.)+vec3(flow(vec3(p.xy*1.5,s*3.),t*.6).xy*.5*turb,0.);
        if(p.x>door.x-.03) calm=vec3(1.7,(S.y-p.y)*9.,-p.z*4.);
      } else calm=vec3(1.55+h(s*7.)*.5,(S.y+lane*S.w+(h(s*13.)-.5)*S.w*.12-p.y)*7.,-p.z*5.);
    } else {
      float c=mod(id,grid.x*grid.y); vec2 cell=vec2(mod(c,grid.x),floor(c/grid.x));
      float a=h(s*3.)*6.283,q=sqrt(h(s*5.))*.27;
      vec2 tg=vec2(mix(G.x,G.z,(cell.x+.5+cos(a)*q)/grid.x),mix(G.y,G.w,(cell.y+.5+sin(a)*q)/grid.y));
      calm=vec3((tg-p.xy)*7.,-p.z*7.);
    }
    float kk=clamp(k*1.5-h(s*17.)*.5,0.,1.);
    vec3 want=mix(wild,calm,kk*kk*(3.-2.*kk));
    vec2 md=p.xy-M.xy; float ml=length(md); want.xy+=(md/(ml+.02)*1.2+vec2(-md.y,md.x)/(ml+.02)*1.6)*M.z*exp(-ml*ml*14.)*(1.-kk*.7);
    // Lebensdauer: im Wirbel werden Teilchen laufend auf einer Hülle neu gesetzt, sonst fallen alle auf eine Bahn
    float L=1.3+h(s*23.)*2.4,ph=fract(t/L+h(s*29.));
    if(ph<dt/L&&kk<.35&&k<.5){float a=h(s*3.7+t)*6.283,z=h(s*5.3+t)*2.-1.,rr=h(s*41.)<.72?.62+.05*sin(a*3.+t):.95*pow(h(s*7.1+t),.4);
      p=C+R*rr*vec3(cos(a)*sqrt(1.-z*z),sin(a)*sqrt(1.-z*z),z); vec3 q=(p-C)/R; v=(cross(ax,q)*1.15+flow(q*2.3+vec3(0,0,t*.2),t*.5)*.5)*R*1.5;}
    // Im geordneten Zustand ebenso: Nachschub links im Zulauf und rechts in den Leitungen, damit nichts stoßweise läuft
    if(mode==0&&ph<dt/L&&kk>=.35){ if(h(s*31.+t)<.5){p=vec3(mix(-asp-.1,S.x-S.z*1.1,h(s*3.3+t)),S.y+(h(s*3.9+t)-.5)*1.5,(h(s*5.7+t)-.5)*.5);v=vec3(.8,(S.y-p.y)*.6,0.);}
      else {p=vec3(mix(S.x+S.z*.3,asp,h(s*3.3+t)),S.y+(floor(s*5.)-2.+(h(s*13.)-.5)*.12)*S.w,0.);v=vec3(1.55+h(s*7.)*.5,0.,0.);} }
    v+=(want-v)*min(1.,dt*(mode==1?6.:5.)); p+=v*dt;
    if(mode==0&&p.x>asp+.15){p=vec3(-asp-.1-h(s+t)*.7,(h(s*3.+t)-.5)*2.2,(h(s*5.+t)-.5)*.6);v=vec3(.6,0,0);}
    vP=vec4(p,s); vV=vec4(v,kk); gl_Position=vec4(0);
  }`;
  const NOP = `#version 300 es
  precision highp float; out vec4 o; void main(){o=vec4(0);}`;
  const DRAW = `#version 300 es
  precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec4 aV; uniform float asp,shut,gain,R,t,run; uniform vec3 C; out float a; float h(float n){return fract(sin(n*91.3458)*47453.5453);}
  void main(){ float e=float(gl_VertexID); vec3 p=aP.xyz-aV.xyz*shut*e; float z=1.+.22*(p.z-C.z);
    vec2 q=C.xy+(p.xy-C.xy)*mix(z,1.,aV.w); gl_Position=vec4(q.x/asp,q.y,0,1);
    vec3 n=(aP.xyz-C)/R; float lit=.1+1.25*pow(clamp(dot(n,normalize(vec3(-.45,.75,.5)))*.5+.5,0.,1.),2.2);
    float L=1.3+h(aP.w*23.)*2.4,ph=fract(t/L+h(aP.w*29.)),li=smoothstep(0.,.18,ph)*smoothstep(1.,.7,ph);
    a=gain*mix(lit*li*9.,mix(1.,li*1.5,run),aV.w)*(1.-e*.75); }`;
  const DRAWF = `#version 300 es
  precision highp float; in float a; out vec4 o; void main(){o=vec4(a);}`;
  const QUAD = `#version 300 es
  void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
  const FADE = `#version 300 es
  precision highp float; uniform float f; out vec4 o; void main(){o=vec4(0,0,0,f);}`;
  const SHOW = `#version 300 es
  precision highp float; uniform sampler2D tex; uniform vec3 lo,mid,hi; uniform float dens; out vec4 o;
  void main(){ float x=texelFetch(tex,ivec2(gl_FragCoord.xy),0).r*dens; float d=1.-exp(-pow(x,.8)*.85); float a=smoothstep(.0,.5,d);
    vec3 c=mix(mix(lo,mid,smoothstep(.1,.45,d)),hi,smoothstep(.4,.9,d)); o=vec4(c*a,a); }`;

  window.Strom = function (canvas, opt) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    if (!gl) return null;
    const float = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); if (!float) return null;
    const prog = (v, f, tf) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s.trim()); gl.compileShader(o); gl.attachShader(p, o); }
      if (tf) gl.transformFeedbackVaryings(p, tf, gl.INTERLEAVED_ATTRIBS); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'Shader'); const u = {}; return { p, u: n => u[n] || (u[n] = gl.getUniformLocation(p, n)) }; };
    const sim = prog(SIM, NOP, ['vP', 'vV']), draw = prog(DRAW, DRAWF), fade = prog(QUAD, FADE), show = prog(QUAD, SHOW);
    const MAX = opt.count || 90000; let N = MAX, scale = 1, W = 0, H = 0, asp = 1, tex = null, fb = gl.createFramebuffer(), t = opt.seed || 3, k = 0, cur = 0;
    const st = { C: [0, 0, 0], R: .7, S: [0, 0, .3, .05], G: [-1, -1, 1, 1], grid: [50, 16], M: [9, 9, 0] };
    const data = new Float32Array(MAX * 8); let rnd = 7; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < MAX; i++) { const a = rand() * 6.283, z = rand() * 2 - 1, r = .35 + rand() * .45, c = Math.sqrt(1 - z * z); data.set([Math.cos(a) * c * r, Math.sin(a) * c * r, z * r, rand(), 0, 0, 0, 0], i * 8); }
    const bufs = [0, 1].map(() => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_COPY); return b; });
    const vao = (b, div) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, div); }); gl.bindVertexArray(null); return v; };
    const vs = bufs.map(b => vao(b, 0)), vd = bufs.map(b => vao(b, 1)), empty = gl.createVertexArray(), tf = gl.createTransformFeedback();
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    let placed = false;
    const size = () => { const b = canvas.getBoundingClientRect(); if (!b.width) return false; const s = Math.min(devicePixelRatio || 1, 1.5, 1800 / b.width) * scale, w = Math.round(b.width * s), h = Math.round(b.height * s);
      if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; asp = W / H; tex && gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      return true; };
    const place = () => { // Startwolke an ihren Ort setzen
      const d = data.slice(); for (let i = 0; i < MAX; i++) for (let j = 0; j < 3; j++) d[i * 8 + j] = d[i * 8 + j] * st.R + st.C[j];
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[cur]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); gl.bindBuffer(gl.ARRAY_BUFFER, null); placed = true; };
    const step = dt => { t += dt; gl.useProgram(sim.p); const u = sim.u; gl.uniform1f(u('t'), t); gl.uniform1f(u('dt'), dt); gl.uniform1f(u('k'), k); gl.uniform1f(u('asp'), asp); gl.uniform1f(u('R'), st.R); gl.uniform1i(u('mode'), opt.mode === 'raster' ? 1 : 0); gl.uniform3fv(u('C'), st.C); gl.uniform4fv(u('S'), st.S); gl.uniform2fv(u('grid'), st.grid); gl.uniform4fv(u('G'), st.G); gl.uniform3fv(u('M'), st.M);
      gl.bindVertexArray(vs[cur]); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, bufs[1 - cur]); gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, N); gl.endTransformFeedback(); gl.disable(gl.RASTERIZER_DISCARD); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); cur = 1 - cur; };
    const paint = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, W, H); gl.enable(gl.BLEND);
      gl.useProgram(fade.p); gl.uniform1f(fade.u('f'), .24); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(draw.p); const u = draw.u; gl.uniform1f(u('asp'), asp); gl.uniform1f(u('shut'), .06); gl.uniform1f(u('t'), t); gl.uniform1f(u('run'), opt.mode === 'raster' ? 0 : 1); gl.uniform1f(u('R'), st.R); gl.uniform3fv(u('C'), st.C); gl.uniform1f(u('gain'), .02 * (60000 / N) * (H / 900) * (k + (1 - k) * Math.min(1.2, st.R * st.R / .5))); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(vd[cur]); gl.drawArraysInstanced(gl.LINES, 0, 2, N);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(show.p); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform3fv(show.u('lo'), opt.lo); gl.uniform3fv(show.u('mid'), opt.mid); gl.uniform3fv(show.u('hi'), opt.hi); gl.uniform1f(show.u('dens'), opt.dens || 1); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); };
    // Schleife: läuft nur, wenn sichtbar; passt sich der Leistung des Geräts an
    let on = false, paused = false, raf = 0, last = 0, acc = 0, n = 0;
    const loop = now => { raf = 0; if (!on || paused) return; const ms = last ? now - last : 16; last = now;
      if (ms < 400) { acc += ms; if (++n === 24) { const avg = acc / n; n = acc = 0; if (avg > 26 && N > 9000) { N = Math.max(9000, N >> 1); } else if (avg > 26 && scale > .5) scale = Math.max(.5, scale * .75); } }
      if (size()) { opt.update && opt.update(api); if (!placed) { place(); for (let i = 0; i < 50; i++) step(1 / 60); } const s = Math.min(3, Math.max(1, Math.round(ms / 16.7))); for (let i = 0; i < s; i++) step(1 / 60); paint(); }
      raf = requestAnimationFrame(loop); };
    const go = () => { if (!raf && on && !paused) { last = 0; raf = requestAnimationFrame(loop); } };
    const api = { st, get asp() { return asp; }, set k(v) { k = v; }, get k() { return k; }, get n() { return N; },
      run(v) { on = v; go(); }, pause(v) { paused = v; go(); },
      still(sec = 1.5) { if (!size()) return; opt.update && opt.update(api); place(); for (let i = 0; i < sec * 60; i++) { step(1 / 60); if (i > sec * 60 - 14) paint(); } } };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; canvas.style.display = 'none'; });
    return api;
  };
})();
