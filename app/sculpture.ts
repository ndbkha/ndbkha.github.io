import {
  CatmullRomCurve3,
  TubeGeometry,
  Vector3,
  BufferAttribute,
} from "three";

const tau = Math.PI * 2;
// All forms share a grid so transitions can interpolate in a single draw.
function path(t: number, shape: number) {
  const s = Math.sin,
    c = Math.cos;
  switch (shape) {
    case 0:
      return new Vector3(
        (s(t) + 2 * s(2 * t)) * 0.94,
        c(t) - 2 * c(2 * t),
        -1.25 * s(3 * t),
      );
    case 1:
      return new Vector3(2.65 * c(t), 1.78 * s(2 * t), 1.24 * s(t));
    case 2:
      return new Vector3(2.25 * c(t), 2 * s(t), 1.38 * c(4 * t));
    case 3:
      return new Vector3(2.5 * c(t), 1.25 * s(t) + 0.62 * c(3 * t), 1.8 * s(t));
    case 4:
      return new Vector3(2.45 * c(t), 1.75 * s(t), 1.18 * s(3 * t));
    case 5:
      return new Vector3(2.12 * c(t), 1.95 * s(t), 1.28 * s(2 * t));
    default:
      return new Vector3(2.48 * c(t), 1.85 * s(2 * t), 1.2 * s(3 * t));
  }
}
export function buildForms(small: boolean) {
  const forms = Array.from({ length: 7 }, (_, index) => {
    const curve = new CatmullRomCurve3(
      Array.from({ length: 160 }, (_, i) => path((i * tau) / 160, index)),
      true,
    );
    const geometry = new TubeGeometry(
      curve,
      small ? 144 : 256,
      0.79,
      small ? 48 : 96,
      true,
    );
    geometry.center();
    return geometry;
  });
  const geometry = forms[0].clone();
  for (const name of ["position", "normal"]) {
    geometry.setAttribute("target" + name, geometry.getAttribute(name).clone());
  }
  function retarget(index: number, phase: number) {
    // Resume an interrupted morph from the exact shape displayed by the shader.
    for (const name of ["position", "normal"]) {
      const start = geometry.getAttribute(name) as BufferAttribute;
      const target = geometry.getAttribute("target" + name) as BufferAttribute;
      if (phase === 1) {
        start.copyArray(target.array);
      } else {
        for (let i = 0; i < start.array.length; i++) {
          start.array[i] += (target.array[i] - start.array[i]) * phase;
        }
      }
      target.copyArray(forms[index].getAttribute(name).array);
      start.needsUpdate = true;
      target.needsUpdate = true;
    }
  }
  return {
    geometry,
    retarget,
    dispose() {
      geometry.dispose();
      forms.forEach((f) => f.dispose());
    },
  };
}
export const vertexShader = `
attribute vec3 targetposition, targetnormal;
uniform float phase, time, spread;
varying vec3 vNormal,vWorld;
varying vec2 vUv;
void main(){
  vUv=uv;
  vec3 n=normalize(mix(normal,targetnormal,phase));
  float w=6.283185*(uv.y+uv.x*2.);
  float wave=sin(w*3.+time)*.048+sin(uv.x*37.7-time)*.06;
  vec3 p=mix(position,targetposition,phase)+n*(wave+spread*.19*cos(w*9.));
  vNormal=normalMatrix*n;
  vWorld=(modelViewMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*vec4(vWorld,1.);
}`;
export const fragmentShader = `
varying vec3 vNormal,vWorld;
varying vec2 vUv;
uniform float time;
float band(float x,float width){return exp(-x*x/width);}
void main(){
  float strand=vUv.y+vUv.x+sin(vUv.x*12.566+time*.4)*.055;
  float rib=strand*72.;
  float a=fract(rib)-.5;
  float strength=1.-smoothstep(.32,1.2,fwidth(rib));
  vec3 n=normalize(vNormal);
  vec3 tangent=normalize(dFdx(vWorld)*dFdy(strand)-dFdy(vWorld)*dFdx(strand));
  vec3 side=cross(n,tangent);
  vec3 r=reflect(vec3(0.,0.,-1.),normalize(n+side*a*1.55*strength));
  float y=r.y+.26*r.x;
  float light=.07+.58*smoothstep(-.34,.62,y)+.42*band(y+.57,.04);
  light+=.62*band(y-.39,.018)+.48*band(r.x+.68,.032);
  light*=1.-.88*band(r.z+.18,.065);
  light*=1.-.89*band(y-.05,.024);
  float edge=1.-smoothstep(.37,.51,abs(a));
  float occlusion=smoothstep(-2.,1.6,vWorld.z+10.);
  vec3 color=vec3(.94,.96,1.)*light;
  float wire=min(abs(fract(strand*3.)-.5),abs(fract(strand*3.+.087)-.5));
  float orange=1.-smoothstep(.012,.019+fwidth(wire),wire);
  color=mix(color,vec3(1.,.235,.012)*(.88+light*.42)+vec3(.6,.45,.24)*band(sin(vUv.x*18.85-time),.016),orange);
  color*=mix(.76, .22+.78*edge,strength)*(.45+.65*occlusion);
  gl_FragColor=vec4(color,1.);
}`;
