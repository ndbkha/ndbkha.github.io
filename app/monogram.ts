import { ExtrudeGeometry, Shape } from "three";

import { outline } from "./letter-outline";

export function buildLetter() {
  const contour = new Shape();
  outline.forEach(([x, y], i) => {
    const left = (x - 50) * 0.058;
    const up = (50 - y) * 0.062;
    if (i === 0) contour.moveTo(left, up);
    else contour.lineTo(left, up);
  });
  contour.closePath();
  const solid = new ExtrudeGeometry(contour, {
    depth: 1.08,
    bevelThickness: 0.085,
    bevelSize: 0.075,
    bevelSegments: 5,
    steps: 1,
  });
  solid.center();
  return solid;
}

export const letterVertex = `
varying vec3 local, surface;
void main() {
  local = position;
  surface = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;

export const letterFragment = `
varying vec3 local, surface;
float highlight(float x, float width) {
  return exp(-x*x/width);
}
void main() {
  vec3 n = normalize(surface);
  vec3 r = reflect(vec3(0.,0.,-1.), n);
  float axis = local.x*.31 + local.y*.52 + r.x*1.5 + r.y;
  float shine = .56 + .23*sin(axis*2.1) + .09*local.y;
  shine += .53*highlight(axis+.95,.24)+.35*highlight(axis-1.5,.15);
  float grain = fract(sin(dot(floor(local.xy*vec2(9.,360.)),vec2(27.3,81.7)))*3951.);
  vec3 face = vec3(.94,.97,1.)*(shine+.045*grain);
  float rim = .34+.48*highlight(r.x+r.y*.6,.09)+.17*cos(axis*4.);
  float distanceToEdge = abs(local.z);
  float groove = smoothstep(.12,.25,abs(fract(local.z*8.)-.5));
  groove = mix(groove, .62, smoothstep(.28, .65, fwidth(local.z*8.)));
  vec3 side = vec3(.88,.93,1.)*rim*(.21+.79*groove);
  side = mix(side,vec3(1.,.28,.025),1.-smoothstep(.063,.078,abs(local.z-.06)));
  vec3 bevel = vec3(.93,.96,1.)*(.16+.92*highlight(r.y+.3*r.x,.32)+.38*cos(7.*r.x));
  vec3 metal = mix(side,bevel,smoothstep(.535,.548,distanceToEdge));
  gl_FragColor = vec4(mix(metal,face,smoothstep(.617,.625,distanceToEdge)),1.);
}`;
