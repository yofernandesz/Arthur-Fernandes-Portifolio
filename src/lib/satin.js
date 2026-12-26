// Cetim da abertura do For You, em WebGL.
// T: tempo · P: quanto o tecido já se abriu (0 a 1) · F: quanto as fitas já saíram (0 a 1).
const FRAGMENT = `precision highp float;
uniform vec2 R; uniform float T, P, F;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fold(vec2 p){
  float r=length(p), a=atan(p.x,p.y);
  float w=n(p*1.3+vec2(T*.05,0.))*2.4;
  float ray=sin(a*7.+w*2.2+r*1.1)*smoothstep(.06,.5,r)*.5/(1.+r*.9);
  float drape=sin(p.x*4.2+p.y*1.7+w*2.6+T*.12)*.30*smoothstep(.2,1.4,r);
  float fine=(n(p*vec2(3.2,1.8)+w)-.5)*.5;
  return (ray+drape+fine)*.17;
}
vec3 light(vec3 N, vec3 base, vec3 shine){
  vec3 L=normalize(vec3(-.45,.65,.75)), H=normalize(L+vec3(0,0,1)); float d=max(dot(N,L),0.);
  float s=pow(max(dot(N,H),0.),26.), s2=pow(max(dot(N,normalize(vec3(.6,.2,.9))),0.),60.);
  return base*(.16+.95*d*d)+shine*(s*.55+s2*.22);
}
void main(){
  vec2 p=(gl_FragCoord.xy*2.-R)/R.y; float A=R.x/R.y;
  float side=p.x<0.?-1.:1., x=abs(p.x);
  float edge=P*(A+.35)*(1.+.22*sin(p.y*1.4+1.)*(1.-P))*(1.-.18*p.y*(1.-P));
  if(P>0.&&x<edge){ float s=.55*smoothstep(edge-.22,edge,x)*(1.-P); gl_FragColor=vec4(vec3(.05,.03,.14)*s,s); return; }
  float k=max(A-edge,.02)/A; vec2 e=vec2(.004,0.);
  #define U(q) vec2(side*((q.x*side-edge)/k),q.y)
  float c=fold(U(p)), dx=fold(U((p+e.xy)))-c, dy=fold(U((p+e.yx)))-c;
  vec3 N=normalize(vec3(-dx/e.x,-dy/e.x,1.05));
  vec3 color=light(N,vec3(.40,.22,.80),vec3(.80,.68,1.));
  float w=.085, fv=step(abs(p.x),w)*step(p.y,1.-2.2*F), fh=step(abs(p.y),w)*step(F*A*1.1,abs(p.x));
  float sv=smoothstep(w+.05,w,abs(p.x))*step(p.y,1.-2.2*F), sh=smoothstep(w+.05,w,abs(p.y+.012))*step(F*A*1.1,abs(p.x));
  color*=1.-.5*max(sv,sh);
  if(max(fv,fh)>0.){
    float t=(fv>0.?p.x:p.y)/w, l=fv>0.?p.y:p.x;
    float g=sin(l*3.+n(vec2(l*2.,3.))*4.)*.25;
    vec3 M=normalize(vec3(fv>0.?t*.35+N.x*.5:g+N.x*.4, fv>0.?g+N.y*.4:t*.35+N.y*.5,1.));
    color=light(M,vec3(.86,.13,.44),vec3(1.,.72,.86)*.8)*(1.-.35*smoothstep(.86,1.,abs(t)));
  }
  color*=1.-.22*dot(p,p)/(A*A+1.);
  color*=1.-.45*smoothstep(.10,.0,x-edge)*step(.001,P);
  gl_FragColor=vec4(color,1.);
}`;

const MAX_PIXELS = 700_000;

// Devolve a função que pinta um quadro, ou null quando o aparelho não oferece WebGL.
export function createSatin(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const [size, time, open, ribbon] = ['R', 'T', 'P', 'F'].map((name) => gl.getUniformLocation(program, name));

  return (seconds, opened, untied) => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || gl.isContextLost()) return;
    // O tecido é macio: limitar os pixels poupa bateria sem perda visível.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (clientWidth * clientHeight)));
    const width = Math.round(clientWidth * scale);
    const height = Math.round(clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(size, width, height);
    gl.uniform1f(time, seconds);
    gl.uniform1f(open, opened);
    gl.uniform1f(ribbon, untied);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
