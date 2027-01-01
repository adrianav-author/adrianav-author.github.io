/* Heavy steel chains lying on the cover, the spine and the back. Plain WebGL, no libraries.
   Paths are traced from the printed cover in its own pixels: u = 0 is the left edge of the front, negative goes round the spine to the back. */
(function () {
'use strict';
var BN = 16, PITCH = .42, WR = .034, LX = .139, LR = .102, LIE = .128; /* links per draw, step, wire radius, half of the straight part, bend, height of the joints */
var PATHS = [
  [[7, -92], [7, -44], [8, -12], [16, 40], [32, 110], [57, 173], [87, 230], [120, 285], [160, 345], [205, 400], [258, 448], [300, 483], [345, 523], [392, 566]],
  [[1008, -92], [1006, -44], [1000, -12], [978, 60], [933, 120], [887, 173], [853, 223], [820, 270], [790, 320], [763, 370], [740, 417], [710, 467], [688, 498], [650, 556]],
  [[13, 622], [14, 668], [16, 716], [23, 773], [37, 830], [50, 907], [60, 967], [57, 1020], [55, 1073], [47, 1123], [32, 1180], [20, 1216]],
  [[500, 705], [465, 752], [440, 778], [413, 807], [342, 875], [283, 917], [243, 953], [199, 1003], [143, 1067], [92, 1140], [47, 1200], [13, 1247], [-33, 1304], [-78, 1338], [-137, 1383], [-193, 1413], [-268, 1441], [-326, 1469], [-390, 1491], [-435, 1519], [-452, 1540], [-462, 1570], [-468, 1612]],
  [[575, 690], [610, 750], [650, 797], [693, 840], [737, 900], [777, 957], [814, 1013], [848, 1073], [876, 1122], [896, 1163], [925, 1217], [955, 1260], [993, 1307], [1016, 1340], [1034, 1364], [1062, 1394], [1100, 1412]],
  [[-392, -92], [-386, -46], [-376, -14], [-350, 4], [-306, 22], [-256, 57], [-207, 94], [-151, 132], [-93, 161], [-33, 190], [10, 211], [62, 226], [86, 232]]
];
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function mad(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }

var HEAD = 'precision highp float;uniform vec4 uC[16];uniform vec3 uA[16],uB[16],uG[16];uniform float uW[16],uFade;varying float vO;';
/* where the eye ray meets the printed surface: letters there always win over the chain */
var OVER = ['uniform sampler2D uOv;uniform vec3 uE;uniform vec4 uD;',                     /* uD: W, H, T */
'float over(vec3 p,float f){vec3 d=normalize(p-uE);float u=-9999.,k=1024./uD.x;vec3 q;',
' if(f<.5){if(d.z<-.02){q=p+d*((uD.z*.5-p.z)/d.z);if(q.x>0.&&q.x<uD.x)u=q.x*k;}}',
' else if(f<1.5){if(d.x>.02){float s=-.2*cos(3.14159*clamp(p.z/uD.z,-.5,.5));q=p+d*((s-p.x)/d.x);if(abs(q.z)<uD.z*.5)u=(q.z/uD.z-.5)*226.;}}',
' else if(d.z>.02){q=p+d*((-uD.z*.5-p.z)/d.z);if(q.x>0.&&q.x<uD.x)u=-226.-q.x*k;}',
' if(u<-9000.||abs(q.y)>uD.y*.5)return 0.;return texture2D(uOv,vec2((2269.5+u*1.8155)/4129.,q.y/uD.y+.5)).r;}'].join('\n');
var VS = [HEAD, 'attribute vec3 aL,aK;attribute float aI;uniform mat4 uM,uP;uniform vec2 uOff;varying vec3 vP,vN,vL,vK,vS;varying float vF;',
'void main(){int i=int(aI+.5);vec3 A=uA[i],B=uB[i],C=cross(A,B);vec3 p=uC[i].xyz+A*aL.x+B*aL.y+C*aL.z,n=A*aK.x+B*aK.y+C*aK.z;',
'vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*n;vL=p;vK=vec3(aL.xy,aI);vF=uC[i].w;vO=uW[i]*uFade;vS=vec3(dot(n,uG[i]),0.,0.);',
'gl_Position=uP*w;gl_Position.xy+=uOff*gl_Position.w;}'].join('\n');
var FS = ['precision highp float;varying vec3 vP,vN,vL,vK,vS;varying float vF,vO;uniform vec2 uLook;uniform float uT,uDim;', OVER,
'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}',
'void main(){float m=over(vL,vF),al=(1.-smoothstep(.3,.62,m))*vO;if(al<.02)discard;',
'vec3 N=normalize(vN),V=normalize(-vP),L=normalize(vec3(-.45+uLook.x*.25,.62+uLook.y*.2,.72));',
'float g=ns(vK.xy*vec2(34.,90.)+vK.z*7.),g2=ns(vK.xy*9.+vK.z*3.);N=normalize(N+(vec3(g,ns(vK.yx*60.+vK.z),g2)-.5)*.16);',
'vec3 R=reflect(-V,N);float fl=1.+.05*sin(uT*3.1)+.035*sin(uT*7.3+1.);',
'float up=smoothstep(-.35,.95,R.y),kl=max(dot(R,L),0.);',
'vec3 e=mix(vec3(.018,.014,.016),vec3(.42,.40,.39),up*up);',                                     /* dark room, pale ceiling */
'e+=vec3(1.,.9,.8)*fl*(1.9*smoothstep(.84,.98,kl)+.5*pow(kl,5.));',                              /* the candle-warm key */
'e+=vec3(.8,.82,.86)*.6*smoothstep(.22,.02,abs(R.x*.8-R.y*.45+.34));',                            /* long strip, as on the cover */
'e+=vec3(.9,.05,.05)*.55*pow(max(dot(R,normalize(vec3(.92,-.15,.3))),0.),9.);',                   /* red from the right */
'float ends=smoothstep(.13,.235,abs(vK.x)),low=smoothstep(-.9,.55,vS.x);',
'float ao=mix(1.,.5,ends)*mix(.16,1.,low);vec3 col=e*vec3(.97,.94,.9)*(.72+.42*g2)+vec3(.05,.046,.045)*max(dot(N,L),0.);',
'col=col*ao+vec3(.03,.004,.005)*(1.-low);col+=vec3(.5,.03,.04)*pow(1.-max(dot(N,V),0.),4.)*.07;',
'col*=uDim;col=col/(1.+col*.28);col=pow(col,vec3(1./2.2));gl_FragColor=vec4(col*al,al);}'].join('\n');
var SV = [HEAD, 'attribute vec2 aQ;attribute float aI;uniform mat4 uM,uP;uniform vec2 uOff;uniform vec3 uSh;varying vec2 vQ;varying vec3 vL;varying float vF,vW,vH;',
'void main(){int i=int(aI+.5);vec3 n=uG[i],A=normalize(uA[i]-n*dot(uA[i],n)),B=cross(n,A);float h=max(uC[i].w-floor(uC[i].w),0.)*2.;vF=floor(uC[i].w);vO=uW[i]*uFade;vW=max(abs(dot(uB[i],B)),.34);vH=h;',
'vQ=aQ*vec2(.44,.34);vec3 s=uSh-n*dot(uSh,n);vec3 p=uC[i].xyz-n*(h-.012)+A*vQ.x+B*vQ.y+s*h;vL=p;vec4 w=uM*vec4(p,1.);gl_Position=uP*w;gl_Position.xy+=uOff*gl_Position.w;}'].join('\n');
var SF = ['precision highp float;varying vec2 vQ;varying vec3 vL;varying float vF,vW,vH,vO;uniform float uDim;', OVER,
'void main(){float u=vF<.5?vL.x:vF<1.5?vL.z+uD.z*.5:vL.x,lim=vF>.5&&vF<1.5?uD.z:uD.x;if(u<0.||u>lim||abs(vL.y)>uD.y*.5)discard;',
'vec2 q=vec2(max(abs(vQ.x)-.139,0.),vQ.y/vW);float l=length(q),d=abs(l-.102)*mix(vW,1.,.5),s=.03+vH*.22;',
'float a=.8*smoothstep(.034+s,.034-s*.6,d)+.34*smoothstep(.27,.05,l);a=min(a,.9)*(1.-smoothstep(.3,.6,over(vL,vF)));gl_FragColor=vec4(0.,0.,0.,a*uDim*vO);}'].join('\n');

function Chains(gl, prog, W, H, T, B, small) {
  var Y = H / 2, Z = T / 2, K = W / 1024, self = this;
  /* ---------- the surface of the closed book, boards folded over the edges ---------- */
  function surf(u, v) {
    var x, z, n, y = Y - v * K, o = 0, e = null;
    if (u >= 0) { x = u * K; z = Z; n = [0, 0, 1]; } else if (u > -226) { var t = 1 + u / 226, d = .2 * Math.PI * Math.cos(Math.PI * t) / T; x = -.2 * Math.sin(Math.PI * t); z = -Z + T * t; n = unit([-1, 0, -d]); } else { x = (-226 - u) * K; z = -Z; n = [0, 0, -1]; }
    if (Math.abs(y) > Y) { o = Math.abs(y) - Y; e = [0, y > 0 ? 1 : -1, 0]; y = y > 0 ? Y : -Y; } else if (x > W) { o = x - W; e = [1, 0, 0]; x = W; }
    var p = [x, y, z];
    if (e) { if (o < B) return { p: mad(p, n, -o), n: e }; p = mad(mad(p, n, -B), e, B - o); n = [-n[0], -n[1], -n[2]]; }
    return { p: p, n: n };
  }
  function cr(a, b, c, d, t) { return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
  var chains = PATHS.map(function (P, ci) {
    var D = [], i, j;
    for (i = 0; i < P.length - 1; i++) { var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
      for (j = 0; j < 24; j++) { var t = j / 24, u = cr(a[0], b[0], c[0], d[0], t), v = cr(a[1], b[1], c[1], d[1], t), s = surf(u, v); D.push({ u: u, v: v, p: s.p, n: s.n, dip: (b[2] || 0) * (1 - t) + (c[2] || 0) * t }); } }
    /* normals turn smoothly round every corner, and the chain stands a little prouder there */
    var L = D.map(function (e, k) { var n = [0, 0, 0], q; for (q = Math.max(0, k - 60); q <= Math.min(D.length - 1, k + 60); q++) { var r = Math.hypot(D[q].p[0] - e.p[0], D[q].p[1] - e.p[1], D[q].p[2] - e.p[2]); if (r < .24) n = mad(n, D[q].n, 1 - r / .25); }
      n = unit(n); var bend = 1 - dot(n, e.n); return { p: mad(e.p, n, LIE + Math.min(.1, bend * .36) + e.dip), n: n, u: e.u, v: e.v }; });
    var J = [L[0]], last = L[0];
    for (i = 1; i < L.length; i++) { var q = L[i], r = Math.hypot(q.p[0] - last.p[0], q.p[1] - last.p[1], q.p[2] - last.p[2]); if (r >= PITCH) { J.push(q); last = q; } }
    var N = J.length;
    J.forEach(function (e, k) { var A = J[Math.max(0, k - 1)].p, C = J[Math.min(N - 1, k + 1)].p; e.s = unit(cross(e.n, [C[0] - A[0], C[1] - A[1], C[2] - A[2]]));
      var g = function (x) { return Math.exp(-x * x); };
      e.w = Math.pow(Math.sin(Math.PI * k / (N - 1)), .6) * (1 - .8 * Math.max(g(e.u / 46), g((e.u + 226) / 46))) * (.8 + .4 * Math.abs(Math.sin(k * 2.3 + ci))); });
    return { J: J, N: N, o: new Float32Array(N), v: new Float32Array(N), h: new Float32Array(N), q: new Float32Array(N), r: new Float32Array(N), z: new Float32Array(N), ci: ci };
  });
  var front = [], rest = [];
  chains.forEach(function (c) { for (var k = 0; k < c.N - 1; k++) { var u = (c.J[k].u + c.J[k + 1].u) / 2, l = { c: c, k: k, f: u > -6 ? 0 : u > -220 ? 1 : 2 }; (l.f ? rest : front).push(l); } });
  this.count = front.length + rest.length;

  /* ---------- one link, sixteen times in a buffer ---------- */
  if (gl) {
  var S = small ? 7 : 9, R = small ? 8 : 10, v = [], ix = [], i, a, b, rings = 2 * (S + 1);
  for (i = 0; i < BN; i++) for (a = 0; a < rings; a++) { var right = a <= S, th = right ? -Math.PI / 2 + Math.PI * a / S : Math.PI / 2 + Math.PI * (a - S - 1) / S, cx = right ? LX : -LX, ct = Math.cos(th), st = Math.sin(th);
    for (b = 0; b < R; b++) { var ph = 2 * Math.PI * b / R, e = Math.cos(ph), f = Math.sin(ph); v.push(cx + ct * (LR + WR * e), st * (LR + WR * e), WR * f, ct * e, st * e, f, i);
      var p0 = i * rings * R + a * R + b, p1 = i * rings * R + a * R + (b + 1) % R, n0 = i * rings * R + (a + 1) % rings * R + b, n1 = i * rings * R + (a + 1) % rings * R + (b + 1) % R; ix.push(p0, n0, p1, p1, n0, n1); } }
  var per = rings * R * 6, sq = []; for (i = 0; i < BN; i++) [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { sq.push(q[0], q[1], i); });
  function vb(t, d) { var x = gl.createBuffer(); gl.bindBuffer(t, x); gl.bufferData(t, d, gl.STATIC_DRAW); return x; }
  var bufV = vb(gl.ARRAY_BUFFER, new Float32Array(v)), bufI = vb(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)), bufQ = vb(gl.ARRAY_BUFFER, new Float32Array(sq));
  var P = prog(VS, FS), Q = prog(SV, SF);
  }

  /* ---------- weight: the chain lags behind the book, swings and settles ---------- */
  var w = [0, 0], old = null, calm = true;
  this.step = function (dt, yaw, pitch) {
    if (dt <= 0) return; if (!old) { old = [yaw, pitch]; return; }
    var lim = function (x) { return Math.max(-11, Math.min(11, x)); }, k = 1 - Math.exp(-dt / .07), wy = w[0] + (lim((yaw - old[0]) / dt) - w[0]) * k, wx = w[1] + (lim((pitch - old[1]) / dt) - w[1]) * k;
    var ay = (wy - w[0]) / dt, ax = (wx - w[1]) / dt; w = [wy, wx]; old = [yaw, pitch];
    if (Math.abs(ay) < .25) ay = 0; if (Math.abs(ax) < .25) ax = 0;
    if (calm && !ay && !ax) return;
    var n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, e = 0;
    chains.forEach(function (c) { var F = [], U = [], i, j;
      for (i = 0; i < c.N; i++) { var q = c.J[i], x = q.p[0] - W / 2, y = q.p[1], z = q.p[2], A = [-ay * z + wy * wy * x * .25, ax * z, ay * x - ax * y + wy * wy * z * .25]; F.push(4.4 * Math.tanh(dot(A, q.s) / 7) * q.w); U.push(4.5 * Math.tanh(dot(A, q.n) / 14) * q.w); }
      for (j = 0; j < n; j++) for (i = 1; i < c.N - 1; i++) {
        c.v[i] += (F[i] - 36 * c.o[i] - 2.7 * c.v[i] + 130 * (c.o[i - 1] + c.o[i + 1] - 2 * c.o[i])) * h; c.o[i] += c.v[i] * h;
        c.q[i] += (U[i] - 46 * c.h[i] - 3 * c.q[i] - (c.h[i] > .002 ? .8 : 0) + 90 * (c.h[i - 1] + c.h[i + 1] - 2 * c.h[i])) * h; c.h[i] += c.q[i] * h; if (c.h[i] < 0) { c.h[i] = 0; c.q[i] *= -.25; }
        c.z[i] += (F[i] * 6.5 * (i % 2 ? 1 : .7) - 58 * c.r[i] - 3 * c.z[i]) * h; c.r[i] += c.z[i] * h; e = Math.max(e, Math.abs(c.o[i]), Math.abs(c.v[i]) * .2);
      } });
    calm = e < .002;
  };
  this.calm = function () { return calm; };
  this.chains = chains;

  /* the same chains on a plain canvas: every link is a bent wire seen in perspective, its far half goes under the neighbour and its near half over it.
     o: to(p) = [x, y, scale] on the canvas, turn(v) = a direction as the eye sees it, seen(p, n) = the eye sees that place, back = the links behind the book */
  var ARC = []; (function () { for (var i = 0; i <= 4; i++) { var t = Math.PI / 2 * i / 4; ARC.push([LX + LR * Math.cos(t), LR * Math.sin(t)]); } })();
  var HALF = ARC.concat(ARC.slice().reverse().map(function (q) { return [-q[0], q[1]]; }));
  this.draw2 = function (x, o) {
    var out = [], sh = [];
    chains.forEach(function (c) { for (var k = 0; k < c.N - 1; k++) {
      var a = c.J[k], b = c.J[k + 1], n = unit(mad(a.n, b.n, 1)), p = mad(mad(a.p, a.s, c.o[k]), a.n, c.h[k]), q = mad(mad(b.p, b.s, c.o[k + 1]), b.n, c.h[k + 1]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
      if (o.seen(m, n) === o.back) continue;
      var ax = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), sd = unit(cross(n, ax)), up = cross(ax, sd), ro = ((k + c.ci) % 2 ? -1.13 : .44) + Math.sin(k * 5.1 + c.ci * 2.7) * .09 + (c.r[k] + c.r[k + 1]) / 2, cs = Math.cos(ro), sn = Math.sin(ro), B2 = [sd[0] * cs + up[0] * sn, sd[1] * cs + up[1] * sn, sd[2] * cs + up[2] * sn];
      var al = c.ci === 2 && k < 4 ? [0, .22, .6, .9][k] : 1, tone = .82 + .3 * Math.abs(Math.sin(k * 2.9 + c.ci * 1.7)), dz = o.turn(B2)[2]; if (!al) continue;
      if (!o.back) { var g = [-1, 1].map(function (s) { return o.to(mad(mad(m, n, -LIE * .9), ax, s * (LX + LR * .6))); }); sh.push([g, al]); }
      [-1, 1].forEach(function (s) { out.push({ z: s * dz, al: al, t: tone, p: HALF.map(function (e) { return o.to(mad(mad(m, ax, e[0]), B2, s * e[1])); }) }); });
    } });
    x.lineCap = 'butt'; x.lineJoin = 'round';
    if (sh.length) { var w = sh[0][0][0][2], d = .07 * w; x.strokeStyle = 'rgba(0,0,0,.3)'; [.34, .2].forEach(function (t) { x.lineWidth = t * w; x.beginPath(); sh.forEach(function (g) { x.moveTo(g[0][0][0] + d, g[0][0][1] + d * 1.3); x.lineTo(g[0][1][0] + d, g[0][1][1] + d * 1.3); }); x.stroke(); }); }
    out.sort(function (a, b) { return a.z - b.z; });
    function line(p, i, j, dx, dy) { x.beginPath(); x.moveTo(p[i][0] + dx, p[i][1] + dy); for (i++; i <= j; i++) x.lineTo(p[i][0] + dx, p[i][1] + dy); x.stroke(); }
    out.forEach(function (l) {
      var p = l.p, r = WR * p[4][2], E = HALF.length - 1, low = l.z < -.45 ? .62 : 1, v = l.t * low * o.dim; x.globalAlpha = l.al;
      x.strokeStyle = '#080607'; x.lineWidth = 2 * r + 1; line(p, 0, E, 0, 0);
      x.strokeStyle = 'rgb(' + (74 * v | 0) + ',' + (69 * v | 0) + ',' + (67 * v | 0) + ')'; x.lineWidth = 1.5 * r; line(p, 0, E, -.12 * r, -.14 * r);
      [[0, 4], [4, 5], [5, 9]].forEach(function (s) { /* the gleam runs along the wire where it lies across the light */
        var i = s[0], j = s[1], dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1], n = Math.hypot(dx, dy) || 1, c = Math.abs(dx * -.54 + dy * -.84) / n, g = (.35 + .85 * (1 - c * c)) * v;
        x.strokeStyle = 'rgb(' + Math.min(255, 196 * g | 0) + ',' + Math.min(255, 188 * g | 0) + ',' + Math.min(255, 182 * g | 0) + ')'; x.lineWidth = .62 * r; line(p, i, j, -.34 * r, -.4 * r); });
    });
    x.globalAlpha = 1;
  };
  function fill(list, s, n) { /* places of the links s..s+n */
    var C = new Float32Array(64), A = new Float32Array(48), Bb = new Float32Array(48), G = new Float32Array(48), Gs = new Float32Array(48), hs = new Float32Array(64), O = new Float32Array(16), Os = new Float32Array(16);
    for (var i = 0; i < n; i++) { var l = list[s + i], c = l.c, a = c.J[l.k], b = c.J[l.k + 1];
      var p = mad(mad(a.p, a.s, c.o[l.k]), a.n, c.h[l.k]), q = mad(mad(b.p, b.s, c.o[l.k + 1]), b.n, c.h[l.k + 1]), ax = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), nn = unit(mad(a.n, b.n, 1)), sd = unit(cross(nn, ax)), up = cross(ax, sd);
      var ro = ((l.k + c.ci) % 2 ? -1.13 : .44) + Math.sin(l.k * 5.1 + c.ci * 2.7) * .09 + (c.r[l.k] + c.r[l.k + 1]) / 2, cs = Math.cos(ro), sn = Math.sin(ro), h = LIE + (c.h[l.k] + c.h[l.k + 1]) / 2;
      for (var j = 0; j < 3; j++) { C[i * 4 + j] = hs[i * 4 + j] = (p[j] + q[j]) / 2; A[i * 3 + j] = ax[j]; Bb[i * 3 + j] = sd[j] * cs + up[j] * sn; G[i * 3 + j] = nn[j]; }
      O[i] = c.ci === 2 ? [.0, .22, .6, .9][l.k] === undefined ? 1 : [.0, .22, .6, .9][l.k] : 1; /* this one comes out of the dark, as on the print */
      Os[i] = O[i] * Math.max(0, Math.min(1, (1 - Math.abs(nn[1]) - (l.f === 1 ? 0 : Math.abs(nn[0]))) * 1.6 - .3)) * (l.f === 0 ? +(nn[2] > 0) : l.f === 2 ? +(nn[2] < 0) : 1);
      if (l.f !== 1) { h = Math.abs(C[i * 4 + 2]) - Z; nn = [0, 0, l.f ? -1 : 1]; } /* the shadow lies flat on the board */
      for (j = 0; j < 3; j++) Gs[i * 3 + j] = nn[j];
      C[i * 4 + 3] = l.f; hs[i * 4 + 3] = l.f + Math.max(.01, Math.min(.49, h / 2)); }
    return { C: C, A: A, B: Bb, G: G, h: hs, n: n, O: O, Os: Os, Gs: Gs };
  }
  /* o: M, PM, off, eye (in the book), light (in the book), look, time, dim, tex; which = true for the links on the front board */
  this.draw = function (o, which) {
    var list = which ? front : rest, parts = [], s;
    for (s = 0; s < list.length; s += BN) parts.push(fill(list, s, Math.min(BN, list.length - s)));
    [Q, P].forEach(function (pr, k) {
      var u = pr.u; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uM, false, o.M); gl.uniformMatrix4fv(u.uP, false, o.PM); gl.uniform2f(u.uOff, o.off[0], o.off[1]);
      gl.uniform3fv(u.uE, o.eye); gl.uniform4f(u.uD, W, H, T, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform1i(u.uOv, 0); gl.uniform1f(u.uDim, o.dim);
      for (var n = 0; n < 8; n++) gl.disableVertexAttribArray(n);
      if (k) { gl.uniform2f(u.uLook, o.look[0], o.look[1]); gl.uniform1f(u.uT, o.time); gl.bindBuffer(gl.ARRAY_BUFFER, bufV); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufI);
        [['aL', 3, 0], ['aK', 3, 12], ['aI', 1, 24]].forEach(function (x) { var l = pr.a(x[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, x[1], gl.FLOAT, false, 28, x[2]); }); }
      else { gl.uniform3fv(u.uSh, o.light); gl.bindBuffer(gl.ARRAY_BUFFER, bufQ); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4);
        [['aQ', 2, 0], ['aI', 1, 8]].forEach(function (x) { var l = pr.a(x[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, x[1], gl.FLOAT, false, 12, x[2]); }); }
      parts.forEach(function (q) { gl.uniform4fv(u['uC[0]'], k ? q.C : q.h); gl.uniform1fv(u['uW[0]'], k ? q.O : q.Os); gl.uniform1f(u.uFade, o.fade); gl.uniform3fv(u['uA[0]'], q.A); gl.uniform3fv(u['uB[0]'], q.B); if (u['uG[0]']) gl.uniform3fv(u['uG[0]'], k ? q.G : q.Gs);
        if (k) gl.drawElements(gl.TRIANGLES, q.n * per, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(gl.TRIANGLES, 0, q.n * 6); });
      if (!k) { gl.depthMask(true); gl.disable(gl.POLYGON_OFFSET_FILL); }
    });
    for (var n = 0; n < 8; n++) gl.disableVertexAttribArray(n);
  };
}
window.MiaChains = Chains; Chains.src = [[VS, FS], [SV, SF]];
})();
