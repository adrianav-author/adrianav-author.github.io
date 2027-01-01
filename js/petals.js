/* Rose petals: real curved meshes with veins, velvet sheen and light shining through. No textures, no libraries. */
(function () {
'use strict';
var NU = 18, NV = 22;
function rnd(a, b) { return a + Math.random() * (b - a); }

var VS = 'attribute vec3 aP,aN;attribute vec2 aT;uniform mat4 uM,uP;varying vec3 vN,vP;varying vec2 vT;' +
  'void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;vT=aT;gl_Position=uP*w;}';
var FS = ['precision highp float;varying vec3 vN,vP;varying vec2 vT;uniform float uA,uS;uniform vec3 uL;',
'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
'void main(){float u=vT.x,v=vT.y;',
'vec3 N=normalize(vN),V=normalize(-vP),L=normalize(uL);float face=gl_FrontFacing?1.:-1.;N*=face;',
/* veins fan out of the base and fork towards the rim */
'float wob=(ns(vec2(u*3.+uS,v*4.))-.5)*.22;float f1=abs(fract((u+wob*v)*5.5+.5)-.5)*2.;float f2=abs(fract((u+wob*1.4*v)*13.+ns(vec2(uS,v*5.))*.5)-.5)*2.;',
'float ve=smoothstep(.16,.0,1.-f1)*.75*smoothstep(1.02,.45,v)+smoothstep(.3,.0,1.-f2)*.4*smoothstep(.15,.6,v);',
'float gr=ns(vec2(u*60.,v*90.)+uS)*.6+ns(vec2(u*150.,v*210.))*.4,cl=ns(vec2(u*2.2+uS,v*2.6+uS));',
'vec3 deep=vec3(.115,.001,.005),red=vec3(.5,.007,.02);vec3 c=mix(deep,red,.28+.62*smoothstep(.1,.8,v)*(.55+.6*cl));',
'c=mix(c,vec3(.62,.3,.16),smoothstep(.17,.0,v)*.75);',
'c*=1.-ve*.34;c*=.86+.28*gr;float rim=smoothstep(.72,1.,max(abs(u)*smoothstep(.1,.4,v),v));c*=1.-.38*rim;',
'if(face<0.)c=mix(c,vec3(.36,.03,.04),.3);',
'N=normalize(N+vec3((gr-.5)*.16+ve*.1,(cl-.5)*.1,0.));',
'float nl=dot(N,L),d=max((nl+.25)/1.25,0.),back=max(-nl,0.);float nv=max(dot(N,V),0.);',
'vec3 col=c*(vec3(1.,.86,.74)*d*1.9+vec3(.2,.1,.12));',
'col+=c*vec3(1.35,.4,.28)*pow(back,1.2)*(1.45-ve*.9);',                       /* light through the petal */
'col+=vec3(.5,.07,.08)*pow(1.-nv,2.6)*(.1+.45*d)*(.7+.5*gr);',            /* velvet */
'col+=vec3(1.,.8,.7)*pow(max(dot(N,normalize(L+V)),0.),26.)*.1*(.5+gr);',
'col=col/(1.+col*.35);col=pow(col,vec3(1./2.2));gl_FragColor=vec4(col,1.)*uA;}'].join('\n');

function shape(k) { /* one petal, k changes its character */
  var P = [], i, j, pos = [], out = [], idx = [];
  for (j = 0; j <= NV; j++) for (i = 0; i <= NU; i++) {
    var s = j / NV, u = i / NU * 2 - 1, v, w;
    if (s < .5) { v = .58 * s * 2; w = .07 + .93 * Math.pow(Math.sin(Math.PI / 2 * v / .58), .85); }
    else { var a = (s - .5) * Math.PI; v = .58 + .42 * Math.sin(a); w = Math.cos(a) * .999 + .001; w = Math.pow(w, .86); }
    w *= .5 + .04 * k;
    var x = u * w, y = v, e = Math.max(0, v - .76) / .24, su = Math.max(0, Math.abs(u) - .68) / .32;
    y -= (.045 + .02 * k) * Math.exp(-Math.pow((x + .05 * k) / .13, 2)) * e;
    y += .018 * Math.sin(u * 8 + k * 3) * e;
    var z = (1.15 - .25 * k) * x * x * (1.15 - .5 * v) + .42 * Math.pow(v - .35, 2) * (k === 1 ? -1 : 1);
    z -= (.16 + .05 * k) * e * e + .12 * su * su * Math.min(1, v * 2);
    z += .022 * Math.sin(u * 6.5 + v * 5 + k * 2) * v + .03 * k * u * v;
    x *= 1 - .07 * su * su * v;
    pos.push([x, y - .52, z]); P.push([u, v]);
  }
  function at(i, j) { return pos[Math.max(0, Math.min(NV, j)) * (NU + 1) + Math.max(0, Math.min(NU, i))]; }
  for (j = 0; j <= NV; j++) for (i = 0; i <= NU; i++) {
    var jj = Math.min(j, NV - 1), A = at(i - 1, jj), B = at(i + 1, jj), C = at(i, jj - 1), D = at(i, jj + 1);
    var dx = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], dy = [D[0] - C[0], D[1] - C[1], D[2] - C[2]];
    var n = [dx[1] * dy[2] - dx[2] * dy[1], dx[2] * dy[0] - dx[0] * dy[2], dx[0] * dy[1] - dx[1] * dy[0]], l = Math.hypot(n[0], n[1], n[2]) || 1;
    var p = at(i, j), t = P[j * (NU + 1) + i]; out.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, t[0], t[1]);
    if (i < NU && j < NV) { var q = j * (NU + 1) + i; idx.push(q, q + 1, q + NU + 2, q, q + NU + 2, q + NU + 1); }
  }
  return { v: new Float32Array(out), i: new Uint16Array(idx) };
}

window.MiaPetals = function (gl) {
  var p = gl.createProgram(), sh = [];
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (s) {
    var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h);
  });
  gl.linkProgram(p);
  var u = {}; ['uM', 'uP', 'uA', 'uS', 'uL'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
  var loc = ['aP', 'aN', 'aT'].map(function (k) { return gl.getAttribLocation(p, k); });
  for (var k = 0; k < 3; k++) { var s = shape(k), b = gl.createBuffer(), e = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, s.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.i, gl.STATIC_DRAW); sh.push({ b: b, e: e, n: s.i.length }); }
  var M = new Float32Array(16);
  /* list: {x,y,z,s,rx,ry,rz,k,o}; camera sits D in front of the z=0 plane */
  this.draw = function (PM, D, list, light) {
    if (!list.length) return;
    gl.useProgram(p); gl.uniformMatrix4fv(u.uP, false, PM); gl.uniform3fv(u.uL, light || [-.5, .75, .45]);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    list.forEach(function (q) {
      if (q.o < .004) return;
      var a = Math.cos(q.rx), b = Math.sin(q.rx), c = Math.cos(q.ry), d = Math.sin(q.ry), e = Math.cos(q.rz), f = Math.sin(q.rz), s = q.s;
      M[0] = c * e * s; M[1] = c * f * s; M[2] = -d * s; M[4] = (b * d * e - a * f) * s; M[5] = (b * d * f + a * e) * s; M[6] = b * c * s; M[8] = (a * d * e + b * f) * s; M[9] = (a * d * f - b * e) * s; M[10] = a * c * s; M[12] = q.x; M[13] = q.y; M[14] = q.z - D; M[15] = 1;
      var m = sh[q.k]; gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uA, q.o); gl.uniform1f(u.uS, q.seed);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.e);
      [[3, 0], [3, 12], [2, 24]].forEach(function (x, i) { gl.enableVertexAttribArray(loc[i]); gl.vertexAttribPointer(loc[i], x[0], gl.FLOAT, false, 32, x[1]); });
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    });
  };
};

/* a slow fall: petals rock from side to side instead of dropping like rain */
window.MiaPetals.src = [VS, FS];
window.MiaFall = function (n, size, place) {
  var L = [], i, few = window.MiaKit.few(n);
  function born(q, first) {
    var s = place(first); q.x0 = s.x; q.y = s.y; q.z = s.z; q.s = rnd(size[0], size[1]); q.v = rnd(24, 40); q.ph = rnd(0, 6.3); q.w = rnd(.75, 1.15); q.am = rnd(18, 44);
    q.r = [rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3)]; q.d = [rnd(-.25, .25), rnd(-.3, .3), rnd(-.22, .22)]; q.k = Math.floor(rnd(0, 2.999)); q.seed = rnd(0, 20); q.o = 0; q.end = s.end;
  }
  for (i = 0; i < few; i++) { var q = {}; born(q, true); L.push(q); }
  this.list = L;
  this.step = function (dt) {
    L.slice().forEach(function (q) {
      q.ph += dt * q.w; var sw = Math.sin(q.ph);
      q.x = q.x0 + sw * q.am; q.y -= q.v * (.55 + .75 * Math.abs(Math.cos(q.ph))) * dt;
      q.r[0] += q.d[0] * dt; q.r[1] += q.d[1] * dt; q.r[2] += q.d[2] * dt;
      q.rx = q.r[0] + .55 * sw; q.ry = q.r[1] + .35 * Math.cos(q.ph * .8); q.rz = q.r[2] + .5 * sw;
      q.o = Math.min(1, q.o + dt * .8); if (q.y < q.end) { if (L.length > window.MiaKit.few(n)) L.splice(L.indexOf(q), 1); else born(q); }
    });
  };
};
})();
