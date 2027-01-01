/* 3D book. Plain WebGL, no libraries. */
(function () {
'use strict';
var W = 6.2, H = 9.24, T = 1.37, B = 0.11, SEG = 28, LEAVES = 4;
var D2R = Math.PI / 180;

/* ---------- tiny matrix kit (column-major) ---------- */
function mul(a, b) {
  var o = new Float32Array(16), c, r;
  for (c = 0; c < 4; c++) for (r = 0; r < 4; r++)
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
function tr(x, y, z) { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); }
function sc(s) { return new Float32Array([s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1]); }
function rx(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); }
function ry(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

/* ---------- shaders ---------- */
var VS = [
'attribute vec3 aP,aN;attribute vec2 aT;attribute float aM;',
'uniform mat4 uM,uP;uniform vec2 uOff;uniform vec4 uLeaf;',
'varying vec3 vP,vN;varying vec2 vT;varying float vM;varying vec3 vL;',
'void main(){vec3 p=aP,n=aN;',
'if(uLeaf.w>.5){float s=aP.x,a=uLeaf.x,c=uLeaf.y,f=a+c*s;',
' if(abs(c)<.002){p.x=s*cos(a);p.z=s*sin(a);}else{p.x=(sin(f)-sin(a))/c;p.z=(cos(a)-cos(f))/c;}',
' p.z+=uLeaf.z;n=vec3(-sin(f),0.,cos(f));}',
'vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*n;vT=aT;vM=aM;vL=p;',
'gl_Position=uP*w;gl_Position.xy+=uOff*gl_Position.w;}'].join('\n');

var FS = [
'precision highp float;',
'varying vec3 vP,vN;varying vec2 vT;varying float vM;varying vec3 vL;',
'uniform sampler2D uA,uB;uniform vec4 uLeaf;uniform float uT,uFx,uOpen,uAlpha,uDim;uniform vec2 uLook,uTx;',
'float h1(float n){return fract(sin(n*91.345)*47453.5);}',
'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}',
'float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.3+ns(p*4.3+9.1)*.15;}',
'float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}',
'void main(){',
'vec3 N=normalize(vN),V=normalize(-vP),L=normalize(vec3(-.45+uLook.x*.25,.62+uLook.y*.2,.72));',
'if(uLeaf.w>.5&&!gl_FrontFacing)N=-N;',
'vec3 c=vec3(0.);float gl=0.,mt=0.,rough=40.,ao=1.;vec2 uv=vT;',
'float fl=1.+.05*sin(uT*3.1)+.035*sin(uT*7.3+1.)+.02*sin(uT*13.7);',
'if(uLeaf.w>.5){',                                      /* paper leaf */
' vec2 q=uv;if(gl_FrontFacing)c=texture2D(uA,q).rgb;else{q.x=1.-q.x;c=texture2D(uB,q).rgb;}',
' ao=mix(.34,1.,smoothstep(0.,.2,uv.x))*mix(.3,1.,uOpen);gl=.05;rough=14.;',
'}else if(vM<2.5){',                                    /* printed, laminated */
' c=texture2D(uA,uv).rgb;float l0=lum(c);',
' float lx=lum(texture2D(uA,uv+vec2(uTx.x*1.5,0.)).rgb)-l0,ly=lum(texture2D(uA,uv+vec2(0.,uTx.y*1.5)).rgb)-l0;',
' float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));mt=smoothstep(.2,.55,l0)*(1.-smoothstep(.1,.34,mx-mn));',
' if(vM>.5&&vM<1.5)mt*=.25;',
' float rd=smoothstep(.45,.8,c.r)*smoothstep(.3,.1,c.g);',
' N=normalize(N-vec3(lx,ly,0.)*(mt*1.6+rd*.6));',
' gl=.34+.5*mt+.2*rd;rough=mix(42.,16.,mt);',
' float tw=fract(uv.x*.8+uv.y*.6-uT*.11);c*=1.+mt*uFx*1.5*exp(-pow((tw-.5)*14.,2.));',
' if(vM<.5){float g=smoothstep(.012,.0,abs(uv.x-.052));c*=1.-.55*g;',
'  float s=fbm(vec2(uv.x*3.2+sin(uT*.13)*.4,uv.y*3.-uT*.17)+fbm(uv*2.5+uT*.05));s=smoothstep(.42,.95,s)*smoothstep(.35,.95,uv.y+.12*sin(uv.x*5.));',
'  c+=vec3(.5,.42,.45)*s*.42*uFx;c+=vec3(.5,.02,.03)*smoothstep(.4,.9,fbm(vec2(uv.x*4.,uv.y*3.-uT*.22)))*smoothstep(.35,.0,uv.y)*.3*uFx;}',
'}else if(vM<3.5){',                                    /* page edges */
' float k=vL.z*46.;float s=ns(vec2(k,vL.y*.35+vL.x*.4))*.6+ns(vec2(k*2.7,7.))*.4;c=vec3(.86,.77,.62)*(.62+.42*s);ao=.55+.45*smoothstep(0.,.25,min(vL.z+.685,.685-vL.z));',
'}else if(vM<4.5){c=vec3(.035,.02,.022);gl=.25;rough=30.;',
'}else{c=texture2D(uA,uv).rgb;ao=mix(.35,1.,smoothstep(1.,.82,uv.x));gl=.02;}',
'c=pow(c,vec3(2.2));',
'vec3 Hh=normalize(L+V);float nl=max(dot(N,L),0.),wr=max((dot(N,L)+.35)/1.35,0.);',
'vec3 key=vec3(1.,.87,.74)*fl;',
'vec3 col=c*ao*(key*(nl*1.5+wr*.5)+vec3(.24,.17,.19));',
'float sp=pow(max(dot(N,Hh),0.),rough);col+=key*sp*gl*(.5+mt)*ao;',
'vec3 R=reflect(-V,N);float band=smoothstep(.34,.0,abs(R.x*.85-R.y*.4+.3));col+=vec3(1.,.9,.85)*band*gl*.11*ao;',
'vec3 L2=normalize(vec3(.9,-.1,.25));float r2=pow(max(dot(N,normalize(L2+V)),0.),46.);col+=vec3(.9,.04,.05)*r2*(.012+mt*.45);',
'col+=vec3(.55,.03,.04)*pow(1.-max(dot(N,V),0.),4.)*.22;',
'col*=uDim;col=col/(1.+col*.28);col=pow(col,vec3(1./2.2));gl_FragColor=vec4(col,1.)*uAlpha;}'].join('\n');

/* the winter snow on the upper edge (js/winter.js gives its shape): a real part of the book, so it turns with it and hides behind it */
var SV = 'attribute vec3 aP,aN;uniform mat4 uM,uP;uniform vec2 uOff;varying vec3 vN,vL,vP;void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vL=aP;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;gl_Position=uP*w;gl_Position.xy+=uOff*gl_Position.w;}';
var SF = ['precision highp float;varying vec3 vN,vL,vP;uniform float uA,uDim;',
'float h(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}',
'void main(){vec3 N=normalize(vN),L=normalize(vec3(-.45,.62,.72));float g=h(floor(vL*34.)),k=smoothstep(-.5,.8,dot(N,L)+(g-.5)*.3);',
'vec3 c=mix(vec3(.37,.43,.57),vec3(.95,.965,1.),k);c+=.16*step(.965,g)*k;c*=mix(.72,1.,smoothstep(%Y%-.16,%Y%+.05,vL.y));gl_FragColor=vec4(c*uDim,1.)*uA;}'].join('\n').replace(/%Y%/g, (H / 2).toFixed(2));

function Book(o) {
  var cv = o.canvas, slot = o.slot, reduce = o.reduce, small = o.small, self = this;
  var gl = cv.getContext('webgl', HOW);
  if (!gl) return;
  this.ok = true;

  function prog(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) {
      var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u, a: function (k) { return gl.getAttribLocation(p, k); } };
  }

  /* ---------- geometry ---------- */
  function mesh() { return { v: [], n: 0 }; }
  function quad(m, a, b, c, d, n, uv, mat) { /* a b c d counter-clockwise */
    [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]].forEach(function (k) {
      var p = k[0], nn = n.length === 4 ? n[k[1]] : n;
      m.v.push(p[0], p[1], p[2], nn[0], nn[1], nn[2], uv[k[1]][0], uv[k[1]][1], mat); m.n++;
    });
  }
  var U = [[0, 0], [1, 0], [1, 1], [0, 1]], Y = H / 2, Z = T / 2;
  function board(m, z0, z1, outerFront, mo, mi) {
    var a = [0, -Y], b = [W, Y];
    var fUV = U, bUV = [[1, 0], [1, 1], [0, 1], [0, 0]];
    quad(m, [a[0], a[1], z1], [b[0], a[1], z1], [b[0], b[1], z1], [a[0], b[1], z1], [0, 0, 1], fUV, outerFront ? mo : mi);
    quad(m, [a[0], a[1], z0], [a[0], b[1], z0], [b[0], b[1], z0], [b[0], a[1], z0], [0, 0, -1], bUV, outerFront ? mi : mo);
    quad(m, [W, -Y, z1], [W, -Y, z0], [W, Y, z0], [W, Y, z1], [1, 0, 0], U, 4);
    quad(m, [0, Y, z1], [W, Y, z1], [W, Y, z0], [0, Y, z0], [0, 1, 0], U, 4);
    quad(m, [0, -Y, z0], [W, -Y, z0], [W, -Y, z1], [0, -Y, z1], [0, -1, 0], U, 4);
  }
  var body = mesh(), cover = mesh(), leaf = mesh(), i, k;
  board(body, -Z, -Z + B, false, 1, 4);
  for (i = 0; i < 12; i++) { /* rounded spine */
    var t0 = i / 12, t1 = (i + 1) / 12, sx = function (t) { return -.2 * Math.sin(Math.PI * t); };
    var nr = function (t) { var d = .2 * Math.PI * Math.cos(Math.PI * t) / T, l = Math.hypot(1, d); return [-1 / l, 0, -d / l]; };
    quad(body, [sx(t0), -Y, -Z + T * t0], [sx(t1), -Y, -Z + T * t1], [sx(t1), Y, -Z + T * t1], [sx(t0), Y, -Z + T * t0],
      [nr(t0), nr(t1), nr(t1), nr(t0)], [[t0, 0], [t1, 0], [t1, 1], [t0, 1]], 2);
  }
  var py = Y - .12, zb = -Z + B, zt = Z - B - .05, ex = function (t) { return W - .13 - .1 * Math.sin(Math.PI * t); };
  for (i = 0; i < 8; i++) { /* page block with a concave fore-edge */
    t0 = i / 8; t1 = (i + 1) / 8; var z0 = lerp(zb, zt, t0), z1 = lerp(zb, zt, t1), sl = function (t) { return [1, 0, .22 * Math.cos(Math.PI * t)]; };
    quad(body, [ex(t1), -py, z1], [ex(t0), -py, z0], [ex(t0), py, z0], [ex(t1), py, z1], [sl(t1), sl(t0), sl(t0), sl(t1)], U, 3);
    quad(body, [0, py, z1], [ex(t1), py, z1], [ex(t0), py, z0], [0, py, z0], [0, 1, 0], U, 3);
    quad(body, [0, -py, z0], [ex(t0), -py, z0], [ex(t1), -py, z1], [0, -py, z1], [0, -1, 0], U, 3);
  }
  board(cover, Z - B, Z, true, 0, 5);
  var lw = W - .15;
  for (i = 0; i < SEG; i++) {
    var x0 = lw * i / SEG, x1 = lw * (i + 1) / SEG;
    quad(leaf, [x0, -py, 0], [x1, -py, 0], [x1, py, 0], [x0, py, 0], [0, 0, 1], [[i / SEG, 0], [(i + 1) / SEG, 0], [(i + 1) / SEG, 1], [i / SEG, 1]], 6);
  }

  var SP, sb, si, sn = 0, sk = 0, P, Q, chains, white, buf = {}, tex = {};
  function build() {
    P = prog(VS, FS); Q = new MiaPetals(gl); chains = new MiaChains(gl, prog, W, H, T, B, small); self.chains = chains; SP = prog(SV, SF); sb = gl.createBuffer(); si = gl.createBuffer();
    [['body', body], ['cover', cover], ['leaf', leaf]].forEach(function (m) {
      buf[m[0]] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf[m[0]]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m[1].v), gl.STATIC_DRAW);
    });
    white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 6, 7, 255]));
  }
  try { build(); } catch (e) { this.ok = false; if (window.console) console.warn(e.message); return; }
  var aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  function pow2(n) { return (n & (n - 1)) === 0; }
  function upload(src, grey, fine) { /* resample to power-of-two so mipmaps work and the print never shimmers */
    var w = src.width, h = src.height, c = src, tw = w > 700 ? 1024 : w > 300 ? 512 : 256, th = h > (small && w > 300 && !fine ? 1600 : 1200) ? 2048 : h > 500 ? 1024 : 256; /* a phone never shows a page taller than a thousand dots */
    if (!pow2(w) || !pow2(h)) { c = document.createElement('canvas'); c.width = tw; c.height = th; c.getContext('2d').drawImage(src, 0, 0, tw, th); }
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    grey = grey ? gl.LUMINANCE : gl.RGBA; gl.texImage2D(gl.TEXTURE_2D, 0, grey, grey, gl.UNSIGNED_BYTE, c); if (c !== src) c.width = c.height = 1;
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }
  var img = window.MiaKit.img;

  /* ---------- state ---------- */
  var st = { yaw: -2.5, pitch: .05, vy: 0, vp: 0, focus: 0, focusTo: 0, open: 0, openTo: 0, pg: 0, side: 1, sideS: 1, show: 0, zm: 0, zmTo: 0, pan: 0, ready: false, drag: false, look: [0, 0], lookS: [0, 0], idle: 1, mx: 0 };
  var flips = []; for (i = 0; i < LEAVES; i++) flips.push({ p: 0, to: 0 });
  this.state = st;
  var dpr = 1, cw = 0, ch = 0, running = true, visible = true, last = 0, time = 0, slow = 0, frames = 0;

  function size() {
    var r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; cw = r.width; ch = r.height;
    dpr = window.MiaKit.dpr(2, cw, ch, 8.4); still = '';
    var w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  this.tune = size;
  this.resize = function () { size(); seed(); if (reduce) kick(); };

  /* ---------- a few petals around the book, never in front of the cover ---------- */
  var fall = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function seed() {
    var X = cw / 2, Y = ch / 2, k = clamp(cw / 1500, .6, 1), n = 0;
    fall = new MiaFall(small ? 4 : 8, [30 * k, 62 * k], function (f) {
      var deep = n++ % 2, s = Math.random() < .5 ? -1 : 1, x = deep ? rnd(-X, X) : s * rnd(Math.min(X * .8, X - 20), X);
      return { x: x, y: f ? rnd(-Y, Y) : Y + 80, z: deep ? rnd(-420, -260) : rnd(0, 160), end: -Y - 80 };
    });
  }
  function bindMesh(n) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf[n]);
    [['aP', 3, 0], ['aN', 3, 12], ['aT', 2, 24], ['aM', 1, 32]].forEach(function (a) { var l = P.a(a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 36, a[2]); });
  }
  function useTex(a, b) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a || white);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b || white);
  }
  function range(m, pred) { /* contiguous runs of one material */
    var out = [], v = m.v, s = -1;
    for (var n = 0; n <= m.n; n++) { var y = n < m.n && pred(v[n * 9 + 8]); if (y && s < 0) s = n; if (!y && s >= 0) { out.push([s, n - s]); s = -1; } }
    return out;
  }
  var R = {
    back: range(body, function (x) { return x === 1; }), spine: range(body, function (x) { return x === 2; }), plain: range(body, function (x) { return x > 2; }),
    front: range(cover, function (x) { return x === 0; }), end: range(cover, function (x) { return x === 5; }), edge: range(cover, function (x) { return x === 4; })
  };
  function runs(r) { r.forEach(function (x) { gl.drawArrays(gl.TRIANGLES, x[0], x[1]); }); }

  function approach(a, b, k, dt) { return b + (a - b) * Math.exp(-k * dt); }
  /* nobody touches the book and the chains have settled: it only breathes, and half of the frames is enough. The first movement of a hand brings all of them back at once */
  function quiet() { return st.ready && st.show === 1 && !st.focus && !st.focusTo && !st.open && !st.openTo && !st.drag && !st.vy && st.idle === 1 && st.off < .06 && Math.abs(st.look[0] - st.lookS[0]) + Math.abs(st.look[1] - st.lookS[1]) < .01 && chains.calm(); }
  function frame(now) {
    if (!running) return; var gap = st.drag ? 0 : window.MiaKit.gap('book'); if (!reduce && quiet()) gap = 28; else if (st.drag || st.focus !== st.focusTo || st.open !== st.openTo || st.zm !== st.zmTo || Math.abs(st.vy) > .25 || flips.some(function (f) { return f.p !== f.to; })) window.MiaKit.hot(); if (gap && now - last < gap) { raf = window.MiaKit.raf(frame); return; }
    var dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    if (!reduce) { time += dt; }
    try { step(dt); if (!rest()) draw(dt); bad = 0; } catch (e) { if (window.console) console.warn(e.message); if (++bad > 20) { die(); return; } }
    var busy = st.drag || Math.abs(st.focus - st.focusTo) > .001 || Math.abs(st.open - st.openTo) > .001 || Math.abs(st.vy) > .01 || st.zm !== st.zmTo || Math.abs(st.sideS - st.side) > .002 || flips.some(function (f) { return f.p !== f.to; });
    if (!reduce || busy) raf = window.MiaKit.raf(frame); else looping = false;
  }
  var looping = false, raf = 0, bad = 0, dead = false; /* one loop only, and a single failed frame never stops it */
  function die() { if (dead) return; dead = true; running = looping = st.ready = false; window.MiaKit.caf(raf); if (o.onlost) o.onlost(); }
  function kick() { if (!running) return; if (!looping || reduce) { if (looping) return; looping = true; last = performance.now(); window.MiaKit.caf(raf); raf = window.MiaKit.raf(frame); } }

  function step(dt) {
    st.show = st.ready ? (reduce ? 1 : Math.min(1, st.show + dt / 1.4)) : 0;
    var fs = reduce ? 4 : 1;
    st.focus = clamp(st.focus + Math.sign(st.focusTo - st.focus) * dt * 1.05 * fs, Math.min(st.focus, st.focusTo), Math.max(st.focus, st.focusTo));
    if (st.focusTo === 1 ? st.focus > .3 : true) st.open = clamp(st.open + Math.sign(st.openTo - st.open) * dt * .78 * fs, Math.min(st.open, st.openTo), Math.max(st.open, st.openTo));
    sk = sn && st.show === 1 && !st.focus && !st.focusTo ? Math.min(1, sk + dt / 1.2) : Math.max(0, sk - dt / .26); /* it melts before the book opens */
    flips.forEach(function (f) { if (f.p !== f.to) { f.p += Math.sign(f.to - f.p) * dt * 1.05 * fs; if (Math.abs(f.p - f.to) < dt * 1.1 * fs) f.p = f.to; } });
    if (st.zm !== st.zmTo) st.zm = reduce ? st.zmTo : clamp(st.zm + Math.sign(st.zmTo - st.zm) * dt * 2.6, 0, 1); if (st.zm < .02) st.sideS = st.side;
    st.sideS = approach(st.sideS, st.side, reduce ? 20 : 4.5, dt);
    st.lookS[0] = approach(st.lookS[0], st.look[0], 3, dt); st.lookS[1] = approach(st.lookS[1], st.look[1], 3, dt);
    if (!st.drag && st.ready) {
      var base = .56 + (reduce ? 0 : .13 * Math.sin(time * .55)) + st.lookS[0] * .16, bp = .06 + (reduce ? 0 : .03 * Math.sin(time * .43 + 1)) - st.lookS[1] * .07;
      if (Math.abs(st.vy) > .25) { st.yaw += st.vy * dt; st.vy *= Math.exp(-1.7 * dt); st.idle = 0; }
      else { st.vy = 0; st.idle = Math.min(1, st.idle + dt * .55);
        var tp = Math.PI * 2, near = base + tp * Math.round((st.yaw - base) / tp);
        st.yaw = reduce ? near : approach(st.yaw, near, 1.9 * st.idle, dt); st.off = Math.abs(st.yaw - near); }
      st.pitch = approach(st.pitch, bp, 2.2, dt);
    }
  }

  function local(m, v, w) { /* a point (w = 1) or a direction (w = 0) seen from inside the book */
    var d = [v[0] - w * m[12], v[1] - w * m[13], v[2] - w * m[14]], s = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
    return [0, 4, 8].map(function (k) { return (m[k] * d[0] + m[k + 1] * d[1] + m[k + 2] * d[2]) / s; });
  }
  /* an open book that lies still is not painted again and again */
  var still = '';
  function rest() {
    if (st.focus < 1 || st.open < 1 || !st.ready || st.show < 1) return still = '', false;
    var k = [st.lookS[0].toFixed(3), st.lookS[1].toFixed(3), st.sideS.toFixed(3), st.zm.toFixed(3), st.pan, st.pg, Object.keys(tex).length, flips.map(function (f) { return f.p.toFixed(4); })].join(); if (k === still) return true; still = k; return false;
  }
  function draw(dt) {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var D = 1500, n = D * .25, f = D * 2.6;
    var PM = new Float32Array([2 * D / cw, 0, 0, 0, 0, 2 * D / ch, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
    if (st.ready) {
      var c = cv.getBoundingClientRect(), r = slot.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, A = window.MiaKit.spread(), E = window.MiaKit.leaf(st.side), zo = ease(st.zm);
      var F = ease(st.focus), O = ease(st.open);
      var s0 = Math.min(r.height / (H * 1.1), r.width / (W * 1.2)), s1 = lerp(A.s, E.s, zo);
      var S = lerp(s0, s1, F), yb = lerp(A.y, E.y + clamp(st.pan, -E.over, E.over), zo);
      var px = lerp(r.left + r.width / 2, vw / 2, F) - c.left, pyy = lerp(r.top + r.height / 2, yb, F) - c.top;
      if (!reduce) pyy += Math.sin(time * .9) * 5 * (1 - F);
      var near2 = Math.PI * 2 * Math.round(st.yaw / (Math.PI * 2));
      var yaw = lerp(st.yaw, near2 + st.lookS[0] * .1, F), pit = lerp(st.pitch, (-.1 - st.lookS[1] * .05) * (1 - zo * .9), F);
      var piv = lerp(W / 2, st.sideS * 3.03 * zo, O);
      if (F < 1 && o.floor) { /* the hint lies close under the book: a tilted book rises a little and never touches it */
        var fr = o.floor.getBoundingClientRect(), sp = Math.sin(pit), cp = Math.cos(pit), low = 0;
        [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) {
          var x = a * (W / 2 + .3) * S, z = b * (Z + .25) * S, zz = z * Math.cos(yaw) - x * Math.sin(yaw), yy = -(Y + .2) * S;
          low = Math.max(low, -(yy * cp - zz * sp) * D / (D - (yy * sp + zz * cp)));
        }); });
        if (fr.height) pyy -= Math.max(0, pyy + low - (fr.top - c.top - 8)) * (1 - F);
      }
      var M = mul(mul(mul(mul(tr(0, 0, -D), rx(pit)), ry(yaw)), sc(S)), tr(-piv, 0, 0));
      TP = F || st.show < 1 ? null : { M: M, x: px + c.left - r.left, y: pyy + c.top - r.top, D: D };
      if (!reduce) chains.step(dt, yaw, pit);
      gl.useProgram(P.p); var u = P.u;
      gl.uniformMatrix4fv(u.uP, false, PM); gl.uniform2f(u.uOff, px / cw * 2 - 1, 1 - pyy / ch * 2);
      gl.uniform1f(u.uT, time); gl.uniform1f(u.uFx, reduce ? .35 : 1 - O); gl.uniform1f(u.uOpen, O); gl.uniform1f(u.uAlpha, 1); gl.uniform1f(u.uDim, ease(st.show) * lerp(1.05, .92, O));
      gl.uniform2f(u.uLook, st.lookS[0], st.lookS[1]); gl.uniform2f(u.uTx, 1 / 1024, 1 / 1526); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1);
      gl.uniform4f(u.uLeaf, 0, 0, 0, 0); gl.uniformMatrix4fv(u.uM, false, M);
      if (st.show > 0) {
        bindMesh('body'); useTex(tex.back); runs(R.back); useTex(tex.spine); runs(R.spine); useTex(null); runs(R.plain);
        var zh = Z - B / 2, CM = mul(M, mul(mul(tr(0, 0, zh), ry(-O * 180 * D2R)), tr(0, 0, -zh)));
        gl.uniformMatrix4fv(u.uM, false, CM); bindMesh('cover');
        useTex(tex.front); runs(R.front); useTex(tex.end); runs(R.end); useTex(null); runs(R.edge);
        if (sk && sn) {
          gl.useProgram(SP.p); var su = SP.u; gl.uniformMatrix4fv(su.uP, false, PM); gl.uniformMatrix4fv(su.uM, false, M); gl.uniform2f(su.uOff, px / cw * 2 - 1, 1 - pyy / ch * 2); gl.uniform1f(su.uA, ease(sk)); gl.uniform1f(su.uDim, ease(st.show));
          gl.bindBuffer(gl.ARRAY_BUFFER, sb); [['aP', 0], ['aN', 12]].forEach(function (a) { var l = SP.a(a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, a[1]); });
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, si); gl.drawElements(gl.TRIANGLES, sn, gl.UNSIGNED_SHORT, 0); gl.useProgram(P.p);
        }
        if (tex.over) {
          var co = { PM: PM, off: [px / cw * 2 - 1, 1 - pyy / ch * 2], look: st.lookS, time: time, dim: ease(st.show) * lerp(1.05, .92, O), tex: tex.over, fade: 1 - clamp((O - .7) / .29, 0, 1) };
          [[M, false], [CM, true]].forEach(function (m) { if (!co.fade) return; co.M = m[0]; co.eye = local(m[0], [0, 0, 0], 1); var l = local(m[0], [-.45, .62, .72], 0), k = Math.hypot(l[0], l[1], l[2]); co.light = [-l[0] / k, -l[1] / k, -l[2] / k]; chains.draw(co, m[1]); });
          gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0);
        }
        gl.uniformMatrix4fv(u.uM, false, M); bindMesh('leaf');
        var b0 = .2 * O, c0 = 2 * b0 / lw;
        for (var j = 0; j < LEAVES; j++) {
          var q = ease(flips[j].p), a = lerp(b0, Math.PI - b0, q), cu = lerp(-c0, c0, q) + .19 * Math.sin(2 * Math.PI * q) * .8;
          gl.uniform4f(u.uLeaf, a, cu, Z - B - .006 + lerp((LEAVES - j) * .012 - .05, B + .03 + j * .014, q) + .02 * O, 1);
          useTex(tex['f' + j], tex['b' + j]); gl.drawArrays(gl.TRIANGLES, 0, leaf.n);
        }
      }
    }
    if (!reduce && st.ready) {
      fall.step(dt); var f1 = st.show * (1 - st.focus);
      if (f1 > .01) Q.draw(PM, D, fall.list.map(function (q) { var c = Object.assign({}, q); c.o *= f1 * clamp((q.y + ch / 2 - 30) / 130, 0, 1); return c; }));
    }
  }

  /* ---------- public ---------- */
  this.load = function (a) {
    return Promise.all([img(a.front), img(a.spine), img(a.over), img(a.back)]).then(function (m) {
      if (dead) throw new Error('lost'); tex.front = upload(m[0]); tex.spine = upload(m[1]); tex.over = upload(m[2], true); tex.back = upload(m[3]);
      size(); seed(); st.ready = true; if (reduce) st.yaw = .5; kick();
    });
  };
  this.pages = function (list) { /* [{key:'f0', canvas}] */ if (dead) return Promise.resolve(); var at = 0;
    return new Promise(function (ok) { (function next() { /* one page in one breath: eight at once would stop the chains of the 18+ window for half a second */
      if (dead || at >= list.length) { still = ''; if (reduce) kick(); return ok(); } var x = list[at++]; tex[x.key] = upload(x.canvas, false, x.key[0] === 'f' && window.MiaKit.level > 0); /* the text stays sharp when a page is enlarged */ if (small) x.canvas.width = x.canvas.height = 1; still = '';
      if (st.openTo) next(); else setTimeout(next, 30); })(); }); };
  this.end = function () { dead = true; running = looping = st.ready = false; window.MiaKit.caf(raf); var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); cv.remove(); };
  this.hasPages = function () { return !!tex.f0; };
  /* the four corners of the upper edge in the dots of the slot: the winter snow lies there (js/winter.js). None while the book is open or on its way */
  var TP = null;
  this.top = function () { if (!TP || dead || st.focus || st.focusTo) return null; var m = TP.M; return [[0, -Z], [W, -Z], [W, Z], [0, Z]].map(function (v) { var X = m[0] * v[0] + m[4] * Y + m[8] * v[1] + m[12], Q = m[1] * v[0] + m[5] * Y + m[9] * v[1] + m[13], q = m[2] * v[0] + m[6] * Y + m[10] * v[1] + m[14]; return [TP.x - X * TP.D / q, TP.y + Q * TP.D / q]; }); };
  this.snow = function (g) { /* the shape: g.n columns of g.k points, six numbers each (place and normal). Nothing: the snow melts away */
    if (dead) return; if (!g) { sn = 0; return; } gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, g.p, gl.DYNAMIC_DRAW);
    if (!sn) { var q = [], a, b; for (a = 0; a < g.n - 1; a++) for (b = 0; b < g.k - 1; b++) { var s = a * g.k + b, t = s + g.k; q.push(s, t, t + 1, s, t + 1, s + 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, si); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(q), gl.STATIC_DRAW); sn = q.length; }
    if (reduce) { sk = 1; kick(); }
  };
  this.loose = function () { return Math.abs(st.vy) > 1.6; };
  this.look = function (x, y) { st.look[0] = x; st.look[1] = y; };
  this.dragStart = function () { st.drag = true; st.vy = 0; kick(); };
  this.drag = function (dx, dy, dt) { var k = .0095; st.yaw += dx * k; st.pitch = clamp(st.pitch + dy * .005, -.5, .6); st.vy = lerp(st.vy, clamp(dx * k / Math.max(dt, .008), -9, 9), .4); st.idle = 0; };
  this.dragEnd = function () { st.drag = false; if (reduce) st.vy = 0; };
  this.openBook = function () { st.vy = 0; st.focusTo = 1; st.openTo = 1; st.side = 1; st.zmTo = 0; size(); kick(); };
  this.closeBook = function () { st.openTo = 0; st.focusTo = 0; st.side = 1; st.zmTo = 0; flips.forEach(function (f) { f.to = 0; }); st.pg = 0; kick(); };
  this.go = function (pg) { st.pg = clamp(pg, 0, LEAVES - 1); flips.forEach(function (f, n) { f.to = n < st.pg ? 1 : 0; }); kick(); };
  this.side = function (s) { st.side = s; kick(); };
  this.zoom = function (v) { st.zmTo = v ? 1 : 0; kick(); };
  this.pan = function (v) { st.pan = v; kick(); };
  this.maxPage = LEAVES - 1;
  this.paint = function () { if (!running && !dead && st.ready) draw(0); }; /* one frame in advance, unseen: the first look at the book then costs nothing */
  this.pause = function (p) { if (reduce || dead) return; if (p) { running = false; looping = false; window.MiaKit.caf(raf); } else if (!running) { running = true; kick(); } };
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); die(); });
  size(); seed(); kick();
}
window.MiaBook = Book;
Book.warm = function (cv) { return window.MiaKit.warm(cv, HOW, [[VS, FS], window.MiaPetals.src].concat(window.MiaChains.src)); };
var HOW = { alpha: true, antialias: true, premultipliedAlpha: true };
})();
