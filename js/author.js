/* The photograph breathes a little: the hair sways, the shoulders rise and fall, the flowers stir, the light in the window changes.
   One small WebGL canvas over the still picture, 30 frames a second, only while it is on the screen. If it fails, the still picture stays. */
(function () {
'use strict';
var VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var FS = 'precision highp float;varying vec2 u;uniform sampler2D s;uniform vec4 c;uniform float t;' +
'float e(vec2 q,vec2 m,vec2 r){vec2 d=(q-m)/r;return exp(-dot(d,d));}' +
'void main(){vec2 q=c.xy+vec2(u.x,1.-u.y)*c.zw,d=vec2(0.);' +
'float br=sin(t*1.35)+.25*sin(t*2.7+.6);d.y+=br*.0026*e(q,vec2(.58,.50),vec2(.25,.17));d.x+=(q.x-.58)*br*.006*e(q,vec2(.58,.47),vec2(.22,.14));' +
'float hd=e(q,vec2(.55,.22),vec2(.17,.16));d+=vec2(sin(t*.43)*.0042,sin(t*.61+1.)*.0022)*hd;' +
'float en=smoothstep(.13,.35,q.y)*e(q,vec2(.565,.33),vec2(.135,.10));float w=sin(t*1.1+q.x*19.+q.y*6.)*.6+sin(t*1.73+q.x*41.)*.28+sin(t*.5+2.)*.7;d.x+=w*.0046*en;d.y+=sin(t*1.3+q.x*23.)*.0011*en;' +
'float fl=e(q,vec2(.035,.325),vec2(.07,.035))+e(q,vec2(.195,.325),vec2(.07,.035));d.x+=(sin(t*.9+q.x*11.)+.5*sin(t*1.9+q.y*30.))*.0026*fl;' +
'vec3 k=texture2D(s,q+d).rgb;float li=sin(t*.23)*.5+.3*sin(t*.57+1.);k*=1.+.045*li*(1.-smoothstep(.15,.85,q.x));gl_FragColor=vec4(k,1.);}';
window.MiaPhoto = function (img, small) {
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false }), raf = 0, seen = false, last = 0, T = 0, L = {}, dead = false, self = this; if (!gl) return;
  function sh(k, src) { var x = gl.createShader(k); gl.shaderSource(x, src); gl.compileShader(x); return x; }
  var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return;
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var at = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  ['c', 't'].forEach(function (n) { L[n] = gl.getUniformLocation(P, n); });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
  cv.setAttribute('aria-hidden', 'true'); img.parentNode.insertBefore(cv, img.nextSibling);
  cv.addEventListener('webglcontextlost', function () { dead = true; cancelAnimationFrame(raf); cv.remove(); if (self.lost) self.lost(); });
  function fit() { var w = img.clientWidth, h = img.clientHeight; if (!w || !h) return; var d = Math.min(window.MiaKit.dpr(1.5), 1000 / w); cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); var k = img.naturalWidth / img.naturalHeight, r = w / h, sx = Math.min(1, r / k), sy = Math.min(1, k / r); gl.uniform4f(L.c, (1 - sx) / 2, (1 - sy) / 2, sx, sy); draw(); }
  function draw() { gl.uniform1f(L.t, T); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame(t) { if (!seen || dead) return; raf = requestAnimationFrame(frame); var dt = (t - last) / 1000; if (dt < .03) return; last = t; T += Math.min(dt, .1); draw(); }
  this.show = function (v) { if (dead) return; seen = v; cancelAnimationFrame(raf); if (v) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  this.fit = function () { if (!dead) fit(); }; fit(); cv.classList.add('on');
};
})();
