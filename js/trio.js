/* The living trio: three cut-out portraits in one video, composed into one scene. Mia stands in front;
   a man steps forward when the pointer (or a tap) chooses him. */
(function () {
'use strict';
var QV = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}';
var NOISE = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
'float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.3+ns(p*4.3+9.1)*.15;}';
/* wine velvet drapes in the dark, warm glow behind the heads, slow smoke */
var BG = ['precision highp float;uniform vec2 uR;uniform float uT,uD;uniform vec2 uG;uniform vec4 uB[3];', NOISE,
'void main(){vec2 f=gl_FragCoord.xy/uD;vec2 p=f/uR.y;float a=uR.x/uR.y;p.x-=a*.5;',
'float w=p.x*6.2+.35*sin(p.y*1.7+p.x*2.)+.5*ns(vec2(p.x*3.,p.y*.6));float s=sin(w*3.14159);float fold=pow(.5+.5*s,2.2)*.8+.2*pow(.5+.5*sin(w*7.3+1.),3.);',
'float nap=.92+.16*ns(f*vec2(.9,.22));vec3 c=mix(vec3(.02,.006,.009),vec3(.2,.022,.036),fold*nap);',
'vec2 g=(p-uG)/vec2(max(.62,a*.42),.5);float gl=exp(-dot(g,g)*1.5);c*=.5+1.1*gl;c+=vec3(.15,.02,.018)*gl*.5;',
'float sm=fb(vec2(p.x*1.5+uT*.018,p.y*2.1-uT*.03)+fb(p*1.7+uT*.014)*1.1);sm=smoothstep(.4,.95,sm);c+=vec3(.3,.1,.1)*sm*(.2+.34*smoothstep(.75,.1,p.y));',
/* every figure stands in its own darkness, so the black hair melts into it instead of ending at an outline */
'vec2 q=vec2(f.x,uR.y-f.y);float k=1.;for(int i=0;i<3;i++){vec2 e=(q-uB[i].xy-vec2(0.,.02)*uB[i].z)/uB[i].z;e.y*=e.y>0.?.55:.84;e.x*=1.12;k*=1.-.94*smoothstep(.93,.47,length(e)+.05*(ns(e*5.+uT*.05)-.5));}c*=k;',
'gl_FragColor=vec4(sqrt(c)+(h(f)-.5)*.006,1.);}'].join('\n');
/* the soft backdrop is painted small and stretched; grain hides the steps */
var UP = ['precision highp float;uniform sampler2D uS;uniform vec2 uR;uniform float uD;', NOISE, 'void main(){vec2 f=gl_FragCoord.xy/uD;vec3 c=texture2D(uS,f/uR).rgb;gl_FragColor=vec4(c*c+(h(gl_FragCoord.xy)-.5)*.011,1.);}'].join('\n');
/* how the heads (x, y, turn) and her neck (x, y) move in every frame of the clip: Mia, her neck, Logan, Nick. What they wear moves with them */
var POSE = { still: [-1,-2,3,-12,-26,0,0,0,0,0,0], clip: [-1,-1,3,-13,-26,0,0,0,0,1,0,-1,0,3,-14,-25,0,0,0,0,1,-1,-2,1,3,-17,-28,0,-2,0,1,2,-2,-2,3,3,-19,-37,0,-3,0,2,4,-2,-2,3,2,-19,-55,-1,-4,1,3,3,-2,-2,3,1,-15,-80,-1,-6,1,4,3,-2,-2,4,0,-11,-111,-2,-7,1,5,2,-2,-3,4,-1,-7,-139,-2,-8,1,6,1,-2,-4,3,-1,-6,-157,-1,-9,2,6,0,-3,-3,3,0,-10,-161,-1,-9,2,7,1,-3,-1,5,1,-17,-150,-1,-10,3,7,3,-3,0,6,2,-27,-129,-1,-10,4,8,5,-3,2,6,4,-36,-107,-1,-10,5,7,4,-3,3,5,6,-42,-87,-1,-9,6,7,3,-3,5,5,8,-44,-69,-1,-9,7,7,3,-3,6,5,10,-44,-51,-1,-9,7,7,3,-3,6,5,10,-41,-34,-1,-9,6,7,3,-2,6,5,10,-38,-19,-2,-10,6,7,2,-2,5,4,10,-34,-5,-2,-11,5,7,2,-1,4,3,10,-30,8,-2,-11,5,7,3,0,4,-1,9,-26,14,-2,-11,4,8,2,0,3,-7,8,-22,15,-2,-11,3,9,1,0,2,-12,7,-18,15,-3,-11,3,9,1,0,1,-15,6,-15,14,-3,-11,2,9,1,0,1,-18,6,-12,13,-3,-10,2,9,0,0,1,-19,5,-10,14,-2,-10,1,9,0,0,1,-17,5,-8,17,-2,-10,0,8,1,-1,0,-14,4,-6,19,-2,-11,0,8,2,-1,-2,-13,4,-5,20,-2,-11,-1,8,2,-1,-3,-14,3,-5,21,-3,-11,-1,8,2,-1,-2,-14,3,-5,23,-3,-11,-1,8,3,-1,-1,-15,4,-5,24,-2,-11,-1,8,3,-1,-1,-15,4,-6,26,-1,-11,-1,8,2,-1,0,-13,4,-8,30,-1,-11,0,7,2,-1,-1,-10,5,-10,34,0,-11,1,7,4,-2,0,-7,5,-12,38,0,-11,2,7,5,-2,0,-7,6,-14,41,0,-11,3,8,5,-2,1,-6,6,-17,46,0,-12,4,7,4,-2,2,-5,7,-21,51,0,-12,5,7,4,-3,2,-3,8,-26,56,0,-12,6,6,4,-3,2,-1,8,-29,61,0,-12,6,7,3,-2,0,5,9,-31,68,0,-12,7,7,3,-2,-5,13,10,-31,76,0,-11,7,7,4,-1,-9,18,10,-29,84,0,-10,7,7,7,0,-11,17,9,-26,90,0,-10,7,6,7,1,-10,13,7,-20,94,-1,-10,7,6,7,1,-8,9,6,-13,97,-2,-11,7,6,7,2,-5,6,5,-6,101,-2,-11,6,6,8,3,-4,3,4,1,103,-2,-11,5,7,7,4,-3,3,3,7,105,-1,-11,5,6,7,4,-3,5,3,10,108,-1,-10,4,6,8,4,-3,7,3,10,109,-1,-10,4,5,10,4,-2,3,3,6,107,-1,-10,3,5,10,4,-1,-5,3,2,103,-1,-10,3,5,9,4,2,-13,3,-3,99,-1,-11,2,5,9,3,5,-20,4,-6,96,-1,-10,2,4,8,3,7,-23,4,-7,94,-1,-10,1,4,7,3,8,-19,4,-8,96,-2,-9,1,3,8,2,6,-10,4,-7,99,-2,-8,1,3,10,2,3,-1,3,-4,101,-2,-6,0,3,11,2,1,4,2,1,101,-3,-5,0,3,11,2,-1,7,1,6,99,-3,-4,1,3,10,2,-2,4,0,12,94,-3,-3,1,3,10,2,-4,-1,-1,17,88,-2,-2,2,3,11,2,-5,-4,-2,21,84,-2,-2,3,3,10,2,-5,-5,-3,24,81,-1,-3,3,4,10,2,-5,-4,-3,25,80,-1,-3,3,3,11,2,-5,-3,-4,25,77,-1,-3,4,3,12,2,-5,-4,-4,24,71,-2,-3,4,3,12,2,-5,-7,-4,24,63,-2,-3,5,3,11,2,-5,-8,-5,24,58,-2,-3,6,3,11,2,-6,-9,-6,26,53,-2,-3,6,3,10,2,-7,-9,-7,28,49,-2,-2,7,3,10,2,-7,-8,-7,29,46,-2,-2,8,3,10,2,-8,-5,-7,31,45,-2,-1,8,3,12,2,-9,-3,-7,31,44,-2,0,8,3,12,3,-9,-2,-7,30,41,-2,1,8,4,12,3,-8,-4,-6,27,38,-2,1,8,4,11,3,-6,-6,-5,21,34,-3,1,8,4,12,2,-3,-9,-3,16,28,-3,1,7,4,12,2,-1,-11,-2,10,21,-3,0,7,4,9,1,0,-11,-2,6,14,-4,1,6,3,8,0,0,-7,-2,2,8,-4,1,6,3,9,-1,0,-4,-1,-1,1,-4,2,5,4,11,-2,1,-3,-1,-5,-8,-4,3,4,4,10,-2,2,-4,-1,-8,-18,-4,3,4,4,8,-3,3,-4,-1,-9,-26,-4,3,4,4,8,-3,3,-2,-2,-7,-33,-3,2,4,4,9,-3,2,-2,-2,-4,-42,-3,2,5,5,9,-3,0,-2,-3,1,-51,-2,2,5,5,8,-3,-3,-1,-5,8,-60,-3,2,6,5,7,-4,-5,2,-6,16,-67,-3,3,6,5,8,-4,-6,2,-8,24,-74,-3,4,7,6,8,-4,-7,1,-8,30,-79,-3,4,7,6,8,-4,-7,1,-9,33,-81,-3,4,7,5,7,-4,-7,1,-10,35,-82,-4,4,7,5,6,-4,-6,1,-10,35,-84,-4,4,7,4,3,-4,-5,1,-9,33,-84,-4,4,7,4,2,-4,-3,3,-8,29,-82,-4,5,6,4,3,-3,-2,5,-7,22,-78,-4,6,6,4,3,-2,-1,5,-6,16,-74,-4,6,5,4,1,-2,1,3,-5,11,-70,-4,6,5,4,-2,-1,2,2,-4,6,-65,-5,6,4,4,-2,0,3,2,-3,3,-61,-5,6,4,4,-1,1,3,3,-3,2,-59,-5,6,4,4,-1,2,2,3,-4,3,-59,-5,6,4,4,0,2,1,5,-4,4,-60,-4,7,5,4,2,3,-1,6,-4,5,-60,-4,7,5,4,4,3,-2,6,-5,6,-61,-4,8,5,4,4,3,-2,6,-5,6,-63,-5,8,5,4,3,3,-2,6,-5,6,-66,-5,8,5,4,1,3,0,6,-5,5,-67,-5,8,5,4,-1,3,1,6,-5,3,-66,-4,8,6,3,-2,3,1,8,-4,2,-63,-4,7,6,3,-1,2,1,9,-4,1,-59,-4,7,7,3,0,2,0,8,-4,2,-56,-3,7,7,3,1,2,-1,7,-5,6,-55,-3,7,7,3,-1,2,-3,7,-6,11,-54,-4,8,7,3,-2,2,-5,6,-7,18,-52,-5,9,7,3,-3,2,-7,6,-8,25,-53,-5,10,7,3,-4,2,-8,4,-9,31,-54,-5,11,6,2,-5,1,-8,4,-10,34,-53,-6,11,6,2,-4,1,-8,5,-9,34,-49,-6,12,5,3,-1,1,-7,7,-8,31,-45,-5,13,5,3,0,1,-5,8,-7,26,-43,-5,14,5,3,0,1,-3,7,-5,20,-40,-6,15,5,3,-2,1,0,7,-4,13,-35,-6,15,5,2,-1,1,3,6,-2,6,-30,-6,15,5,2,0,2,5,5,0,0,-26,-5,15,6,2,0,2,6,4,1,-4,-23,-5,15,6,2,-1,3,6,5,1,-6,-18,-5,15,7,2,-1,3,5,6,1,-6,-14,-4,15,7,2,0,3,3,6,0,-5,-13,-4,15,7,2,1,3,1,5,-1,-2,-13,-4,15,7,1,2,3,-1,4,-2,3,-13,-5,15,7,2,4,3,-2,5,-4,8,-13,-5,14,7,2,4,3,-4,5,-5,12,-15,-5,13,6,1,3,3,-4,5,-6,16,-17,-5,13,5,0,2,3,-4,7,-6,19,-17,-5,12,4,-1,3,3,-4,8,-6,21,-17,-5,12,3,-1,5,2,-6,9,-4,22,-17,-6,12,3,-1,6,2,-7,8,-3,20,-17,-6,13,4,-2,5,3,-4,6,-2,17,-16,-6,12,4,-2,4,3,-1,4,-2,13,-15,-5,12,5,-2,5,3,0,3,-1,8,-16,-4,11,6,-2,5,3,1,2,0,3,-18,-5,11,6,-2,6,3,0,4,1,-2,-18,-5,11,7,-2,6,3,-1,7,2,-7,-17,-5,11,7,-1,6,3,-5,9,3,-13,-17,-6,11,7,-1,4,2,-9,10,5,-19,-15,-6,11,7,-1,3,2,-11,11,6,-24,-13,-6,10,6,-1,3,2,-9,10,7,-27,-11,-6,9,5,-1,2,2,-4,7,7,-29,-10,-5,7,4,0,1,2,1,5,7,-29,-11,-4,6,3,0,3,1,3,5,7,-29,-11,-3,5,2,0,4,1,3,6,7,-27,-13,-2,5,2,0,5,1,2,4,6,-24,-15,-1,4,1,0,4,1,2,2,5,-21,-19,-1,4,1,0,4,1,1,1,4,-17,-23,-1,3,1,0,3,1,0,-1,3,-14,-25,-1,1,0,0,2,0] };
/* W0, W1, W2: what Logan, Mia and Nick wear and the places behind the men. Most of the time nobody wears anything: then the short program without all of it does the work */
var FS = ['precision highp float;uniform sampler2D uV,uK,uO,uS,uH,uC,uG;uniform vec2 uM[3],uN;uniform vec3 uF[3],uP;uniform vec4 uQ[2];uniform vec2 uR;uniform float uD,uT,uW;uniform vec4 uB[3],uE[3];uniform vec3 uA[3];', NOISE,
/* uB: eye x, eye y, head height, light. uE: front, blur, rim side, warmth. uA: eye x, eye y, head height inside the 600x860 tile */
'float msk(float i,vec2 t){if(t.x<.003||t.x>.997||t.y<.0015||t.y>.998)return 0.;return texture2D(uK,vec2((i+t.x)/3.,t.y)).r*smoothstep(0.,.035,t.x)*smoothstep(1.,.965,t.x)*smoothstep(1.,.8,t.y);}',
'vec3 tx(float i,vec2 t){t=clamp(t,vec2(.004,.002),vec2(.996,.998));return texture2D(uV,vec2((i+t.x)/3.,t.y)).rgb;}',
'vec4 per(float i,vec2 f,vec4 b,vec4 e,vec3 a){vec2 q=(f-b.xy)/b.z;vec2 t=(a.xy+q*a.z)/vec2(600.,860.);if(t.x<0.||t.x>1.||t.y<0.||t.y>1.)return vec4(0.);',
' float m=msk(i,t);m=m*m*(3.-2.*m);if(m<.004)return vec4(0.);vec3 c=tx(i,t);',
' if(e.y>.02){vec2 r=vec2(.0085,.006)*e.y;c=(c*1.4+tx(i,t+r)+tx(i,t-r)+tx(i,t+vec2(r.x,-r.y))+tx(i,t+vec2(-r.x,r.y)))/5.4;}',
' c=pow(c,vec3(mix(1.02,.9,e.w)));c*=vec3(1.07,.985,.93);',
' float sd=.84+.2*smoothstep(-.45,.45,-q.x*e.z);c*=sd;',                                         /* light from the centre of the scene */
' c*=b.w;',
' return vec4(c,1.)*m;}',
/* what they wear is painted for their very pose: it surfaces from the dark in pieces and a gleam runs over it. R: place in the tile, m: shown and gleam, P: head, n: neck */
'vec4 wear(sampler2D S,vec4 R,vec2 m,vec3 P,vec2 n,float z,vec2 f,vec4 b,vec4 e,vec3 a){if(m.x<.004)return vec4(0.);vec2 q=(f-b.xy)/b.z,U=a.xy+q*a.z,V=U-a.xy-P.xy;float C=cos(P.z),Z=sin(P.z);V=vec2(C*V.x+Z*V.y,C*V.y-Z*V.x)+a.xy;vec2 t=(mix(V,U-n,z*smoothstep(517.,608.,U.y))-R.xy)/R.zw;if(t.x<0.||t.x>1.||t.y<0.||t.y>1.)return vec4(0.);',
' vec4 s=texture2D(S,t);float o=ns(t*vec2(9.,17.))*.6+ns(t*vec2(26.,50.))*.4,k=smoothstep(0.,.45,m.x*1.45-(abs(t.y-.5)*.9+o*.55));s*=k;',
' float l=dot(s.rgb,vec3(.33)),g=exp(-pow((t.x*.8+t.y*.5-m.y)*6.5,2.));s.rgb*=1.+g*.9;s.rgb+=vec3(1.,.9,.84)*g*.09*s.a*smoothstep(.015,.12,l);s.rgb*=vec3(1.07,.985,.93)*(.88+.16*smoothstep(-.45,.45,-q.x*e.z))*min(b.w,1.12);return s;}',
/* the place behind a man: comes up out of the smoke */
'vec4 place(sampler2D S,vec4 R,float k,vec2 f,vec4 m){if(k<.004)return vec4(0.);vec2 t=(f-R.xy)/R.zw;if(t.x<0.||t.x>1.||t.y<0.||t.y>1.)return vec4(0.);float a=smoothstep(0.,m.x,t.x)*smoothstep(1.,1.-m.y,t.x)*smoothstep(0.,m.z,t.y)*smoothstep(1.,1.-m.w,t.y);',
' a*=smoothstep(0.,.5,k*1.5-(1.-t.y)*.35-fb(t*vec2(3.,4.)+uT*.03)*.65);vec3 c=texture2D(S,t).rgb;c*=vec3(1.05,.97,.94)*(.55+.45*k)*(1.+1.25*smoothstep(.56,.84,t.y));return vec4(c,1.)*a;}',
/* on a tall screen the car and the motorcycle stand before the man: v is where they come out of the picture */
'vec4 fore(sampler2D S,vec4 R,float k,vec2 f,vec4 m,vec2 v){return place(S,R,k,f,m)*smoothstep(v.x,v.y,(f.y-R.y)/R.w);}',
'vec4 ov(vec4 d,vec4 s,float k){return s*k+d*(1.-s.a*k);}',
'void main(){vec2 f=gl_FragCoord.xy/uD;f.y=uR.y-f.y;',
'vec4 L=per(0.,f,uB[0],uE[0],uA[0])*uP.x,M=per(1.,f,uB[1],uE[1],uA[1])*uP.y,N=per(2.,f,uB[2],uE[2],uA[2])*uP.z;',
'\n#ifdef W0\nL=ov(L,wear(uS,vec4(40.,0.,540.,800.),uM[0],uF[0],vec2(0.),0.,f,uB[0],uE[0],uA[0]),1.);\n#endif\n#ifdef W2\nvec2 hq=uA[2].xy+(f-uB[2].xy)/uB[2].z*uA[2].z;N*=1.-smoothstep(.45,.85,uM[2].x)*smoothstep(.9,1.,length((hq-vec2(313.,400.))/vec2(215.,290.)))*smoothstep(583.,517.,hq.y);N=ov(N,wear(uH,vec4(50.,60.,530.,750.),uM[2],uF[2],vec2(0.),0.,f,uB[2],uE[2],uA[2]),1.);\n#endif\n',
'vec4 c=vec4(0.);\n#ifdef W0\nc=place(uC,uQ[0],uM[0].x,f,vec4(.05,.4,.1,.16));\n#endif\n#ifdef W2\nif(uW>.5)c=ov(c,vec4(.0004,.0001,.0002,.97)*uM[2].x*smoothstep(uQ[1].y*.1,uQ[1].y+uQ[1].w*.15,f.y),1.);c=ov(c,place(uG,uQ[1],uM[2].x,f,vec4(.22,.1,.22,.16)),1.);\n#endif\n#ifdef W0\nif(uW>.5){vec2 s=(f-uB[0].xy-vec2(0.,uB[0].z*.5))/(uB[0].z*vec2(.56,.34));c.rgb*=1.-.9*uM[0].x*exp(-dot(s,s));}\n#endif\nc=ov(c,L,1.);c=ov(c,N,1.);c=ov(c,M,1.);\n#ifdef W1\nc=ov(c,wear(uO,vec4(66.667,-283.333,483.333,1033.333),uM[1],uF[1],uN,1.,f,uB[1],uE[1],uA[1]),1.);\n#endif\nc=ov(c,L,uE[0].x);c=ov(c,N,uE[2].x);\n#ifdef W0\nif(uW>.5)c=ov(c,fore(uC,uQ[0],uM[0].x,f,vec4(.07,.07,.01,.07),vec2(.575,.625)),1.);\n#endif\n#ifdef W2\nif(uW>.5)c=ov(c,fore(uG,uQ[1],uM[2].x,f,vec4(.1,.1,.01,.05),vec2(.03,.2)),1.);\n#endif\ngl_FragColor=c;}'].join('\n');
function fs(m) { return [0, 1, 2].map(function (i) { return m >> i & 1 ? '#define W' + i + '\n' : ''; }).join('') + FS; }

var TILE = [[313, 400, 690], [311, 325, 595], [323, 400, 622]]; /* eye line and head height in each tile */

/* flat: the same living scene without the video card, on a plain canvas. It takes over while the browser gives no 3D */
var KEYS = {};
function keys(u, m) { /* the cut-out of every portrait, once */
  if (KEYS[u]) return KEYS[u]; var r = [], i;
  for (i = 0; i < 3; i++) { var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = CW; c.height = CH; x.drawImage(m, m.width / 3 * i, 0, m.width / 3, m.height, 0, 0, CW, CH);
    var d = x.getImageData(0, 0, CW, CH), p = d.data, X, Y, n = 0;
    for (Y = 0; Y < CH; Y++) for (X = 0; X < CW; X++, n += 4) { var a = p[n] / 255 * Math.min(1, X / 21) * Math.min(1, (CW - 1 - X) / 21) * Math.min(1, (CH - 1 - Y) / 171); p[n + 3] = 255 * a * a * (3 - 2 * a); }
    x.putImageData(d, 0, 0); r.push(c); }
  return KEYS[u] = r;
}
var HOW = { alpha: false, antialias: (window.devicePixelRatio || 1) < 1.5 }; /* on a fine screen the edges of the petals are smooth by themselves */
var CW = 600, CH = 860; /* one portrait of the spare drawing, in dots */
window.MiaTrio = function (o) {
  var cv = o.canvas, reduce = o.reduce, self = this, flat = !!o.flat, X2 = flat && cv.getContext('2d', { alpha: false });
  var gl = flat ? null : cv.getContext('webgl', HOW); if (!gl && !X2) return; this.flat = flat;
  function prog(f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, QV], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    gl.linkProgram(p); var c = {}; return { p: p, a: gl.getAttribLocation(p, 'aP'), u: function (k) { return k in c ? c[k] : c[k] = gl.getUniformLocation(p, k); } };
  }
  var B, P, X, petals, many = {}, par = gl && gl.getExtension('KHR_parallel_shader_compile'); if (gl) try { B = prog(BG); X = prog(UP); many[7] = prog(fs(7)); petals = new MiaPetals(gl); } catch (e) { if (window.console) console.warn(e.message); return; }
  /* one person dressed: a program only for that one, prepared aside. Until it is ready the full one is used */
  var half = {}; function side(m) { if (many[m] || half[m] || !par) return; var p = half[m] = gl.createProgram(); [[gl.VERTEX_SHADER, QV], [gl.FRAGMENT_SHADER, fs(m)]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(p, x); }); gl.linkProgram(p); }
  function which(m) { if (many[m]) return many[m]; var p = half[m]; if (p && gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(p, gl.LINK_STATUS)) { var c = {}; return many[m] = { p: p, a: gl.getAttribLocation(p, 'aP'), u: function (k) { return k in c ? c[k] : c[k] = gl.getUniformLocation(p, k); } }; } return many[7]; }
  this.ok = true;
  var qb = gl && gl.createBuffer(); if (gl) gl.bindBuffer(gl.ARRAY_BUFFER, qb), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  function tex(src, al) { if (flat) return src; var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k[0]], gl[k[1]]); }); if (al) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); al = al ? gl.RGBA : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, al, al, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); return t; }
  /* sizes of a power of two: smaller copies for a smaller head, so that thin edges stay smooth */
  function mip(m) {
    if (flat) return m; function p2(v) { return Math.pow(2, Math.ceil(Math.log(v / 1.28) / Math.LN2)); }
    var c = document.createElement('canvas'); c.width = p2(m.width); c.height = p2(m.height); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
    var t = tex(c, true); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); c.width = c.height = 1; return t;
  }
  var small = { t: tex(new ImageData(4, 4)), f: gl && gl.createFramebuffer(), w: 0, h: 0 };
  var img = window.MiaKit.img;

  var w = 0, h = 0, dpr = 1, tall = false, cur = -1, now = null, T = 0, last = 0, run = false, vis = true, ready = false, tV, tK, vid = null, vt = -1, mx = 0, my = 0, sx = 0, sy = 0, back, front, n = 0, slow = 0, worn = [null, null, null], spots = [null, null], rv = [0, 0, 0], gl3 = [9, 9, 9], pose = POSE.still, mt = -1, wear = false, linger = false, way = 1, pull = 0, off = 0; /* way: the side the next one comes from; pull: how far the finger has drawn the people; linger: the pointer came to her from one of the men */
  var touch = matchMedia('(hover: none)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function dressed(i) { return i === 1 ? !!worn[1] : !!(worn[i] && spots[i ? 1 : 0]); }
  function layout(act) { var r = plan(act), k; if (!tall && touch && h < 520) { k = 1 - 104 / h; r.forEach(function (q) { q[0] = w / 2 + (q[0] - w / 2) * Math.max(k, .88); q[1] = 68 + q[1] * k; q[2] *= k; }); } return r; } /* a phone on its side: the faces stand lower than its header */
  function plan(act) { /* [x, y, head, light, front, blur, presence] for Logan, Mia, Nick */
    var r, u, on = act >= 0 && dressed(act);
    if (tall) {
      u = Math.min(h, w * 2.1); var c = w / 2, H = Math.min(w * .8, h * .365), S = Math.min(w * .66, h * .31), yt = h * .083 + S * .47, yc = yt + S * .31 + H * .41;
      r = [[w * .215, yt, S, .9, 0, .2], [c, yc, H, 1, 0, 0], [w * .785, yt, S * .97, 1.08, 0, .2]];
      if (act < 0 && wear) r = [[w * .2, yt, S * .96, .5, 0, .7], [c, h * .07 + Math.min(w * .72, h * .335) * .97, Math.min(w * .72, h * .335), 1.04, 0, 0], [w * .8, yt, S * .93, .6, 0, .7]];
      if (act === 0) r = [[c, yc - H * .02, H * 1.06, 1.06, 1, 0], [w * .24, yt + S * .03, S * .94, .5, 0, 1], [w * .82, yt, S * .94, .52, 0, 1]];
      if (act === 2) r = [[w * .18, yt, S * .94, .46, 0, 1], [w * .76, yt + S * .03, S * .94, .5, 0, 1], [c, yc - H * .02, H * 1.06, 1.3, 1, 0]];
      if (on) { /* alone in the middle, the others have gone aside */ var q = stand(); r = [0, 1, 2].map(function (i) { return i === act ? [c, q.y, q.H, i ? 1.3 : 1.08, 1, 0, 1] : [c - way * w * .8, q.y, q.H * .9, .5, 0, .6, 0]; }); }
      return r;
    }
    var d = Math.min(w * .285, h * .565), m = w / 2, e = h * .378, k = h * .63;
    r = [[m - d, h * .368, k * .9, .84, 0, .22], [m, e, k, 1, 0, 0], [m + d, h * .368, k * .88, 1.02, 0, .22]];
    if (act < 0 && wear) r = [[m - d * 1.04, h * .368, k * .86, .46, 0, .8], [m, h * .43, h * .405, 1.05, 0, .13], [m + d * 1.04, h * .368, k * .84, .56, 0, .8]]; /* a step back: the ears fit in */
    if (act === 0) r = [[m - d * .62, h * .4, k * 1.03, 1.08, 1, 0], [m + d * .3, h * .365, k * .8, .46, 0, 1], [m + d * 1.12, h * .36, k * .78, .42, 0, 1.1]];
    if (act === 2) r = [[m - d * 1.12, h * .36, k * .8, .38, 0, 1.1], [m - d * .3, h * .365, k * .8, .46, 0, 1], [m + d * .62, h * .4, k * 1.0, 1.32, 1, 0]];
    /* dressed, he leaves room for the place behind him */
    if (on) r = act ? [[m - d * 1.38, h * .36, k * .76, .3, 0, 1.2], [m - d * .68, h * .365, k * .78, .4, 0, 1.1], [m + d * .18, h * .375, k * .85, 1.32, 1, 0]] : [[m - d * .2, h * .372, k * .95, 1.08, 1, 0], [m + d * .7, h * .365, k * .78, .4, 0, 1.1], [m + d * 1.4, h * .36, k * .76, .34, 0, 1.2]];
    if (on && touch && w / h < 1.7) { r[act][2] *= .82; r[act][1] = h * .34; r.forEach(function (q) { q[0] += act ? -d * .46 : d * .24; }); } /* a tablet on its side: the head gives way to the car and the motorcycle */
    return r;
  }
  /* a tall screen: the head above, the car or the motorcycle under it, the words at the bottom */
  function stand() { var H = Math.min(w * .6, h * .277), y = Math.max(80, h * .1) + H * .55; return { H: H, y: y, t: y + H * .43, b: h - (132 + w * .235) }; }
  function places() { /* where the city and the motorcycle stand: x, y, width, height */
    var a, b;
    if (tall) { var q = stand(), z = q.b - q.t; a = Math.min(w * 1.52, z * 3.05); b = Math.min(w * 1.3, z * 1.95); return [[w / 2 - a * .395 + off * .6, q.b - a * .9, a * .7895, a], [w / 2 - b * .505 + off * .6, q.b - b * .7778 * .925, b, b * .7778]]; }
    a = Math.min(h * .96, w * .62); b = Math.min(h * .9, w * .5);
    var x0 = Math.max(-a * .05, w / 2 - h * 1.1); return [[x0 - sx * 10, h * -.045 + sy * 5, a * .7895, a], [Math.min(w + b * .03, w / 2 + h * 1.12) - b - sx * 10, h * .83 - b * .7778 * .93 + sy * 5, b, b * .7778]];
  }
  this.anchor = function (i) { return now ? now[i] : null; };

  function seed() {
    var X = w / 2, Y = h / 2, s = Math.min(1, Math.max(.62, w / 1500));
    /* behind the people */
    back = new MiaFall(tall ? 3 : 5, [38 * s, 60 * s], function (f) { return { x: rnd(-X, X), y: f ? rnd(-Y * .2, Y) : Y + 60, z: rnd(-260, -80), end: -Y * (tall ? .1 : .5) }; });
    /* in front: only along the outer edges, never across a face */
    front = new MiaFall(tall ? 2 : 4, [74 * s, 118 * s], function (f) {
      var side = Math.random() < .5 ? -1 : 1;
      if (tall) return { x: side * rnd(X * .62, X * .9), y: f ? rnd(-Y * .8, -Y * .2) : -Y * .16, z: rnd(0, 120), end: -Y - 50 };
      return { x: side * (X - rnd(10, Math.max(30, X * .13))), y: f ? rnd(-Y, Y) : Y + 80, z: rnd(20, 160), end: -Y - 80 };
    });
  }
  function size(force) {
    var r = cv.getBoundingClientRect(), was = tall, ow = w; if (!r.width || !r.height) return; w = r.width; h = r.height; tall = w / h < .8;
    dpr = window.MiaKit.dpr(2, w, h, flat ? 3.2 : 5.2); var a = Math.round(w * dpr), b = Math.round(h * dpr);
    if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; }
    if (force || was !== tall || Math.abs(ow - w) > 2) { now = layout(cur).map(function (x) { return x.slice(); }); seed(); }
    if (ready) draw(); /* a resized canvas is empty: paint it at once */
  }
  this.resize = function () { size(); };

  function approach(a, b, k, dt) { return b + (a - b) * Math.exp(-k * dt); }
  function step(dt) {
    T += dt; var t = layout(cur); off = approach(off, pull, 16, dt); sx = approach(sx, mx, 2.6, dt); sy = approach(sy, my, 2.6, dt);
    for (var i = 0; i < 3; i++) for (var j = 0; j < 7; j++) now[i][j] = approach(now[i][j] === undefined ? 1 : now[i][j], t[i][j] === undefined ? 1 : t[i][j], j === 4 ? (t[i][4] ? 4.6 : 3.4) : 3.1, dt);
    for (i = 0; i < 3; i++) { var on = (i === 1 ? wear && cur < 0 : cur === i) && dressed(i), g = on ? 1 : 0; rv[i] = approach(rv[i], g, on ? (i === 1 ? 2.7 : 2.2) : 3.8, dt); if (Math.abs(rv[i] - g) < .005) rv[i] = g; gl3[i] += dt * .95; }
    back.step(dt); front.step(dt);
  }
  function quad(p) { gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(p.a); gl.vertexAttribPointer(p.a, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function pres(i) { return now[i][6] === undefined ? 1 : now[i][6]; }
  /* the clip has a new frame: the heads in it have moved as well */
  function pass() { vt = vid.currentTime; var n5 = Math.floor((mt < 0 ? vt : mt) * 24 + .02) % (POSE.clip.length / 11) * 11; pose = POSE.clip.slice(n5, n5 + 11); }
  var cards = [], fades = [];
  function card(i) { /* one portrait, cut out and lit */
    var c = cards[i], x, s = now[i], src = vid && vid.readyState > 1 ? vid : tV, W = src.videoWidth || src.width, H = src.videoHeight || src.height; if (!c) { c = cards[i] = document.createElement('canvas'); c.width = CW; c.height = CH; } x = c.getContext('2d');
    x.globalCompositeOperation = 'copy'; x.drawImage(src, W / 3 * i, 0, W / 3, H, 0, 0, CW, CH); x.globalCompositeOperation = 'destination-in'; x.drawImage(tK[i], 0, 0);
    if (i === 2 && rv[2] > .6) { x.fillStyle = '#000'; x.beginPath(); x.ellipse(CW * .5214, CH * .4651, CW * .3476, CH * .3256, 0, 0, 7); x.rect(0, CH * .6395, CW, CH * .3605); x.fill(); } /* no hair beside the helmet */
    x.globalCompositeOperation = 'source-atop'; if (s[3] < 1) { x.fillStyle = 'rgba(4,1,2,' + (1 - s[3]) + ')'; x.fillRect(0, 0, CW, CH); } x.globalCompositeOperation = 'source-over'; return c;
  }
  function fade(j, m, f) { /* the place behind a man has soft edges */
    if (fades[j]) return fades[j]; var c = fades[j] = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), w = c.width = 640, h = c.height = Math.round(640 * m.height / m.width); x.drawImage(m, 0, 0, w, h); x.globalCompositeOperation = 'destination-in';
    [[w, 0, f[0], f[1]], [0, h, f[2], f[3]]].forEach(function (k) { var g = x.createLinearGradient(0, 0, k[0], k[1]); g.addColorStop(k[0] ? 0 : f[4] || 0, 'rgba(0,0,0,0)'); g.addColorStop(k[2], '#000'); g.addColorStop(1 - k[3], '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); return c;
  }
  function draw2() {
    var x = X2, i, g, R = places(), at = []; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalAlpha = 1; x.fillStyle = '#060203'; x.fillRect(0, 0, w, h); if (vid && vid.readyState > 1 && vid.currentTime !== vt) pass();
    g = x.createRadialGradient(w / 2, h * .36, 0, w / 2, h * .36, Math.max(w * .5, h * .62)); g.addColorStop(0, 'rgba(112,16,28,.62)'); g.addColorStop(.55, 'rgba(52,7,13,.5)'); g.addColorStop(1, 'rgba(6,2,3,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (i = 0; i < 3; i++) { var s = now[i], fr = i === 1 ? 1 - Math.max(now[0][4], now[2][4]) : s[4], k = (tall ? 0 : 1) * (5 + 9 * fr) * (w / 1500), b = at[i] = [s[0] + sx * k + off, s[1] - sy * k * .6, s[2]]; x.globalAlpha = pres(i); g = x.createRadialGradient(b[0], b[1], b[2] * .3, b[0], b[1], b[2] * .84); g.addColorStop(0, 'rgba(5,1,2,.95)'); g.addColorStop(1, 'rgba(5,1,2,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    if (tall && rv[2] > .01) { var v = R[1]; x.globalAlpha = rv[2]; g = x.createLinearGradient(0, v[1] * .1, 0, v[1] + v[3] * .15); g.addColorStop(0, 'rgba(4,2,3,0)'); g.addColorStop(1, 'rgba(4,2,3,.97)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } /* no edges round the motorcycle */
    [[0, 0, [.05, .4, .1, .16]], [1, 2, [.22, .1, .22, .16]]].forEach(function (j) { if (!spots[j[0]] || rv[j[1]] < .01) return; var r = R[j[0]]; x.globalAlpha = rv[j[1]]; x.drawImage(fade(j[0], spots[j[0]], j[2]), r[0], r[1], r[2], r[3]); });
    if (tall && rv[0] > .01) { var e = at[0]; x.save(); x.globalAlpha = rv[0]; x.translate(e[0], e[1] + e[2] * .5); x.scale(1, .62); g = x.createRadialGradient(0, 0, 0, 0, 0, e[2] * .9); g.addColorStop(0, 'rgba(4,2,3,.9)'); g.addColorStop(.45, 'rgba(4,2,3,.55)'); g.addColorStop(1, 'rgba(4,2,3,0)'); x.fillStyle = g; x.fillRect(-e[2], -e[2], e[2] * 2, e[2] * 2); x.restore(); } /* his shoulders go into the shade */
    function one(i, al) {
      var b = at[i], T3 = TILE[i], z = b[2] / T3[2], H = [[pose[5], pose[6], pose[7]], [pose[0], pose[1], pose[2]], [pose[8], pose[9], pose[10]]][i], r = [[40, 0, 540, 800], [66.667, -283.333, 483.333, 1033.333], [50, 60, 530, 750]][i]; al *= pres(i); if (al < .01) return;
      x.globalAlpha = al; x.drawImage(cards[i], b[0] - T3[0] * z, b[1] - T3[1] * z, 600 * z, 860 * z);
      if (worn[i] && rv[i] > .01) { x.save(); x.globalAlpha = al * rv[i]; x.translate(b[0], b[1]); x.scale(z, z); x.translate(H[0] / 10, H[1] / 10); x.rotate(H[2] / 1000); x.drawImage(worn[i], r[0] - T3[0], r[1] - T3[1], r[2], r[3]); x.restore(); }
    }
    x.imageSmoothingQuality = 'high'; for (i = 0; i < 3; i++) card(i); one(0, 1); one(2, 1); one(1, 1); one(0, now[0][4]); one(2, now[2][4]);
    if (tall) [[0, 0, [.07, .07, .625, .07, .575]], [1, 2, [.1, .1, .2, .05, .03]]].forEach(function (j) { if (!spots[j[0]] || rv[j[1]] < .01) return; var r = R[j[0]]; x.globalAlpha = rv[j[1]]; x.drawImage(fade(j[0] + 2, spots[j[0]], j[2]), r[0], r[1], r[2], r[3]); }); x.globalAlpha = 1;
  }
  function draw() {
    if (flat) return draw2(); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    var D = 1500, a = D * .25, b = D * 2.6, PM = new Float32Array([2 * D / w, 0, 0, 0, 0, 2 * D / h, 0, 0, 0, 0, (b + a) / (a - b), -1, 0, 0, 2 * b * a / (a - b), 0]);
    var bw = Math.ceil(w / 4), bh = Math.ceil(h / 4); gl.activeTexture(gl.TEXTURE0);
    if (small.w !== bw || small.h !== bh) { small.w = bw; small.h = bh; gl.bindTexture(gl.TEXTURE_2D, small.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, bw, bh, 0, gl.RGB, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, small.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small.t, 0); }
    gl.bindTexture(gl.TEXTURE_2D, tV); gl.bindFramebuffer(gl.FRAMEBUFFER, small.f); gl.viewport(0, 0, bw, bh);
    gl.useProgram(B.p); gl.uniform2f(B.u('uR'), w, h); gl.uniform1f(B.u('uT'), T); gl.uniform1f(B.u('uD'), .25); gl.uniform2f(B.u('uG'), -sx * .02, tall ? .68 : .62);
    for (var j = 0; j < 3; j++) gl.uniform4f(B.u('uB[' + j + ']'), now[j][0], now[j][1], now[j][2], 1); quad(B);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, small.t);
    gl.useProgram(X.p); gl.uniform1i(X.u('uS'), 0); gl.uniform2f(X.u('uR'), w, h); gl.uniform1f(X.u('uD'), dpr); quad(X);
    if (!reduce) petals.draw(PM, D, back.list);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (vid && vid.readyState > 1 && vid.currentTime !== vt) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tV); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid); pass(); }
    var need = 0; for (var n0 = 0; n0 < 3; n0++) if (rv[n0] > .004) need |= 1 << n0; if (window.MiaKit.live && !half[0]) side(0); /* the light program is prepared after the entrance: two at once kept a phone four seconds longer at the door */ P = which(need);
    gl.useProgram(P.p); gl.uniform3fv(P.u('uF[0]'), [pose[5] / 10, pose[6] / 10, pose[7] / 1000, pose[0] / 10, pose[1] / 10, pose[2] / 1000, pose[8] / 10, pose[9] / 10, pose[10] / 1000]); gl.uniform2f(P.u('uN'), pose[3] / 10, pose[4] / 10); var R = places(), fl = [];
    [['uO', worn[1]], ['uS', worn[0]], ['uH', worn[2]], ['uC', spots[0]], ['uG', spots[1]]].forEach(function (v, j) { gl.activeTexture(gl.TEXTURE2 + j); gl.bindTexture(gl.TEXTURE_2D, v[1] || tK); gl.uniform1i(P.u(v[0]), 2 + j); });
    for (var j = 0; j < 3; j++) fl.push(rv[j], gl3[j]); gl.uniform2fv(P.u('uM[0]'), fl); gl.uniform4f(P.u('uQ[0]'), R[0][0], R[0][1], R[0][2], R[0][3]); gl.uniform4f(P.u('uQ[1]'), R[1][0], R[1][1], R[1][2], R[1][3]);
    gl.uniform3f(P.u('uP'), pres(0), pres(1), pres(2)); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tK); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tV);
    gl.uniform1i(P.u('uV'), 0); gl.uniform1i(P.u('uK'), 1); gl.uniform2f(P.u('uR'), w, h); gl.uniform1f(P.u('uD'), dpr); gl.uniform1f(P.u('uW'), tall ? 1 : 0);
    var bx = [1e9, 1e9, -1e9, -1e9]; function room(a, b, c, e) { bx = [Math.min(bx[0], a), Math.min(bx[1], b), Math.max(bx[2], c), Math.max(bx[3], e)]; }
    for (var i = 0; i < 3; i++) {
      var s = now[i], fr = i === 1 ? 1 - Math.max(now[0][4], now[2][4]) : s[4], k = (tall ? 0 : 1) * (5 + 9 * fr) * (w / 1500), f = Math.min(1, Math.max(0, fr)); f = f * f * (3 - 2 * f);
      gl.uniform4f(P.u('uB[' + i + ']'), s[0] + sx * k + off, s[1] - sy * k * .6, s[2], s[3]);
      gl.uniform4f(P.u('uE[' + i + ']'), i === 1 ? 0 : f, s[5], i === 0 ? -1 : i === 2 ? 1 : .35, i === 2 ? 1 : .25);
      gl.uniform3f(P.u('uA[' + i + ']'), TILE[i][0], TILE[i][1], TILE[i][2]);
      var z = s[2] / TILE[i][2], X0 = s[0] + sx * k + off - TILE[i][0] * z, Y0 = s[1] - sy * k * .6 - TILE[i][1] * z; if (pres(i) > .004) room(X0, Y0 - (i === 1 && need & 2 ? 300 * z : 0), X0 + 600 * z, Y0 + 860 * z);
    }
    [0, 2].forEach(function (m, j) { if (need >> m & 1) room(R[j][0], R[j][1], R[j][0] + R[j][2], R[j][1] + R[j][3]); });
    /* only where somebody is: the empty places at the sides cost nothing */
    if (!(tall && need)) { var l = Math.max(0, Math.floor(bx[0] * dpr)), b0 = Math.max(0, Math.floor((h - bx[3]) * dpr)); gl.enable(gl.SCISSOR_TEST); gl.scissor(l, b0, Math.max(0, Math.min(cv.width, Math.ceil(bx[2] * dpr)) - l), Math.max(0, Math.min(cv.height, Math.ceil((h - bx[1]) * dpr)) - b0)); }
    quad(P); gl.disable(gl.SCISSOR_TEST);
    if (!reduce) petals.draw(PM, D, front.list);
  }
  var raf = 0, bad = 0, dead = false; /* one loop only: a new start always cancels the old request. A single failed frame never stops it */
  function die() { if (dead) return; dead = true; run = ready = false; window.MiaKit.caf(raf); if (o.onlost) o.onlost(); }
  function restless() { var y = layout(cur); return !!pull || Math.abs(off - pull) > .5 || !tall && Math.abs(sx - mx) + Math.abs(sy - my) > .05 || now.some(function (x, i) { return Math.abs(x[0] - y[i][0]) + Math.abs(x[2] - y[i][2]) > 2.5; }); } /* somebody is stepping forward */
  function frame(t) {
    if (!run) return; var gap = flat ? 28 : window.MiaKit.gap('trio'); if (gap && t - last < gap) { raf = window.MiaKit.raf(frame); return; } var dt = Math.min((t - last) / 1000 || 0, .12); last = t; /* a busy computer shows fewer pictures, but the people move as fast as always */
    try { step(dt); if (!window.MiaKit.weak || restless()) window.MiaKit.hot(); /* only a card inside the processor rests between the movements */ draw(); bad = 0; } catch (e) { if (window.console) console.warn(e.message); if (++bad > 20) { die(); return; } }
    if (reduce && !now.some(function (x, i) { var y = layout(cur)[i]; return Math.abs(x[0] - y[0]) + Math.abs(x[4] - y[4]) * 50 > .5; }) && rv.every(function (v, i) { return v === ((i === 1 ? wear && cur < 0 : cur === i) && dressed(i) ? 1 : 0); })) { run = false; return; }
    raf = window.MiaKit.raf(frame);
  }
  function wake() { if (ready && vis && !run) { run = true; last = performance.now(); window.MiaKit.caf(raf); raf = window.MiaKit.raf(frame); } }
  this.pause = function (p) { vis = !p; if (p) { run = false; window.MiaKit.caf(raf); } else wake(); if (vid) { if (p) vid.pause(); else vid.play().catch(function () {}); } };
  /* built, but still waiting behind the gate: not a frame is painted in vain */
  this.load = function () { var k = 'assets/trio-' + (o.small ? 'm' : 'd'); return Promise.all([img(k + '.webp'), img(k + '-a.webp')]).then(function (m) { if (dead) throw new Error('lost'); tV = tex(m[0]); tK = flat ? keys(k, m[1]) : tex(m[1]); vis = false; ready = true; size(true); draw(); }); };
  this.paint = function () { if (ready) draw(); };
  /* takes over from another scene exactly where that one stood */
  this.like = function (b) { var s = b.pose(); if (now && s.now) now = s.now; cur = s.cur; wear = s.wear; rv = s.rv; gl3 = s.gl3; sx = mx = s.mx; sy = my = s.my; T = Math.max(T, .1); if (ready) draw(); };
  this.pose = function () { return { now: now && now.map(function (r) { return r.slice(); }), cur: cur, wear: wear, rv: rv.slice(), gl3: gl3.slice(), mx: mx, my: my }; };
  this.end = function () { dead = true; run = ready = false; vid = null; window.MiaKit.caf(raf); var e = gl && gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); cv.remove(); };
  this.snap = function (plain) { var a = [back, front], e = { list: [] }; if (plain) back = front = e; draw(); var u = cv.toDataURL('image/png'); back = a[0]; front = a[1]; return u; };
  var tok = 0;
  this.video = function (v) { vid = v; vt = mt = -1; var my = ++tok; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function seen(t, m) { if (dead || my !== tok) return; mt = m.mediaTime; v.requestVideoFrameCallback(seen); }); };
  this.look = function (x, y) { mx = x; my = y; };
  this.pull = function (x) { pull = x; if (x) wake(); };
  this.pick = function (i, d) { /* d: 1 the next one comes from the right, -1 from the left */
    if (i === cur) return; way = d || (i === 2 ? 1 : i === 0 ? -1 : cur === 2 ? -1 : 1);
    if (tall && now) now.forEach(function (r, k) { if (r[6] === undefined || r[6] > .06) return; r[0] = k === (i < 0 ? 1 : i) ? w / 2 + way * w * .8 : i < 0 ? (k ? w * 1.35 : w * -.35) : r[0]; }); /* the unseen ones change their side */
    cur = i; if (i >= 0) { self.dress(); gl3[i] = -.6; } wake(); };
  /* the mask: on while the pointer rests on her face */
  this.dress = function () { /* hers first, then the men's */
    if (self.busy) return self.busy; if (gl) [1, 2, 4].forEach(side); var z = '-' + (o.small ? 'm' : 'd') + '.webp';
    function get(n, al, put) { return img('assets/' + n + (al ? z : '-d.webp')).then(function (m) { return m.decode ? m.decode().then(function () { return m; }, function () { return m; }) : m; }).then(function (m) { if (dead) throw new Error('lost'); put(al ? mip(m) : tex(m)); wake(); }); }
    return self.busy = get('zayka', true, function (t) { worn[1] = t; }).then(function () { return Promise.all([get('misto', false, function (t) { spots[0] = t; }), get('cherep', true, function (t) { worn[0] = t; gl3[0] = -.3; })]); }).then(function () { return Promise.all([get('moto', false, function (t) { spots[1] = t; }), get('sholom', true, function (t) { worn[2] = t; gl3[2] = -.3; })]); }).catch(function () { self.busy = null; });
  };
  this.wear = function (v) { v = !!v; if (v === wear) return; wear = v; if (v) { self.dress(); gl3[1] = -.55; } wake(); };
  this.worn = function () { return wear; };
  this.face = function (x, y) { /* her own zone, apart from the men's */
    if (tall) { var s = now && now[1]; return !!s && cur < 0 && Math.abs(x - s[0]) < s[2] * .42 && y > s[1] - s[2] * (wear ? .7 : .5) && y < s[1] + s[2] * .62; }
    return cur < 0 && Math.abs(x - w / 2) < (linger ? Math.min(w * .285, h * .565) * .82 : h * .63 * (wear ? .42 : .38)) && y > h * .04 && y < h * .665;
  };
  this.current = function () { return cur; };
  this.hit = function (x, y) { /* who is under the pointer */
    if (!now) return -1; var a = now;
    if (tall) { /* the one in front wins */
      var fr = cur < 0 ? 1 : cur, f = a[fr], best = -1;
      if (Math.abs(x - f[0]) < f[2] * .36 && Math.abs(y - f[1]) < f[2] * .52) return fr === 1 ? -1 : fr;
      if (y > f[1] + f[2] * .7) return -2;
      [0, 2].forEach(function (i) { if (i !== fr && Math.abs(x - a[i][0]) < a[i][2] * .5 && Math.abs(y - a[i][1]) < a[i][2] * .62) best = i; });
      return best;
    }
    var d = Math.min(w * .285, h * .565), v = x - w / 2;
    if (y > h * .86) return -1; /* the buttons are nobody's place */
    var on = cur >= 0 && dressed(cur); /* dressed, he stands nearer to the middle */
    var c0 = cur, res = zone(); if (c0 >= 0 && res === -1) linger = true; else if (res >= 0 || Math.abs(v) < d * .4) linger = false; return res;
    function zone() {
    if (cur === 0) return v < d * (on ? .24 : -.1) ? 0 : v > d * (on ? 1.05 : .56) ? 2 : -1;
    if (cur === 2) return v > -d * (on ? .24 : -.1) ? 2 : v < -d * (on ? 1.05 : .56) ? 0 : -1;
    var lim = linger ? .82 : .56; return v < -d * lim ? 0 : v > d * lim ? 2 : -1;
    }
  };
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); die(); });
};
window.MiaTrio.warm = function (cv) { return window.MiaKit.warm(cv, HOW, [[QV, BG], [QV, UP], [QV, fs(7)], window.MiaPetals.src]); };
})();
