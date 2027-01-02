// The sunken reef in Three.js: procedural rock, coral, kelp, fish and light.
// Static scenery is merged, living things are instanced and animate on the
// GPU, so four split-screen views stay cheap. Everything follows match time,
// which keeps host, guests and killcams in step. All scene data is generated locally.
import { layouts } from './layouts/index.js'
import { lanes } from './lanes.js'
import { walls, platforms } from './world.js'

const tau = Math.PI * 2
export const surfaceHeight = 13
export const landmark = [0, 6.6, 0]

// Colours are written straight to the screen, so skip colour management.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const random = (seed) => () => (seed = (16807 * seed) % 2147483647) / 2147483647

const hash = (x, y, z) => {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0
  n = Math.imul(n ^ (n >>> 13), 1103515245)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}
function noise(x, y, z) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z)
  const smooth = (t) => t * t * (3 - 2 * t)
  const u = smooth(x - i),
    v = smooth(y - j),
    w = smooth(z - k)
  const mix = (a, b, t) => a + (b - a) * t
  const plane = (c) =>
    mix(mix(hash(i, j, c), hash(i + 1, j, c), u), mix(hash(i, j + 1, c), hash(i + 1, j + 1, c), u), v)
  return mix(plane(k), plane(k + 1), w)
}

const common = /* glsl */ `
uniform float uTime;
const vec3 SUN = vec3(0.31, 0.90, 0.31);
float cellHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cellHash(i), cellHash(i + vec2(1, 0)), f.x),
             mix(cellHash(i + vec2(0, 1)), cellHash(i + vec2(1, 1)), f.x), f.y);
}
// Bright web where two drifting noise fields cross.
float web(vec2 p, float t) {
  p += 0.32 * vec2(sin(p.y * 1.7 + t * 0.6), cos(p.x * 1.5 - t * 0.5));
  float a = valueNoise(p + vec2(t * 0.23, t * 0.11));
  float b = valueNoise(p * 1.31 - vec2(t * 0.17, -t * 0.21) + 7.3);
  return pow(1.0 - abs(a - b), 11.0);
}
// Light net projected along the sun: crisp near the surface, soft on the floor.
float caustic(vec3 world, float t) {
  float below = max(0.0, 13.0 - world.y);
  float depth = min(1.0, below / 13.0);
  float w = web((world.xz + SUN.xz / SUN.y * below) * 0.6, t);
  return pow(w, mix(1.5, 0.85, depth)) * mix(1.5, 0.8, depth);
}
vec3 waterColor(vec3 dir) {
  float up = clamp(dir.y, -1.0, 1.0);
  vec3 c = mix(vec3(0.012, 0.11, 0.20), vec3(0.05, 0.39, 0.53), smoothstep(-0.35, 0.16, up));
  c = mix(c, vec3(0.36, 0.79, 0.85), smoothstep(0.10, 0.90, up));
  c *= mix(0.88, 1.12, clamp(cameraPosition.y / 13.0, 0.0, 1.0));
  float toSun = max(dot(dir, SUN), 0.0);
  vec3 east = normalize(cross(SUN, vec3(0.0, 0.0, 1.0)));
  vec2 ring = normalize(vec2(dot(dir, east), dot(dir, cross(SUN, east))) + 0.00001);
  float fan = 0.65 * valueNoise(ring * 4.0 + uTime * 0.07) + 0.35 * valueNoise(ring * 11.0 - uTime * 0.09);
  c *= 1.0 + (fan - 0.5) * 0.85 * smoothstep(0.05, 0.75, toSun) * smoothstep(-0.15, 0.35, up);
  return c + vec3(0.28, 0.35, 0.27) * pow(toSun, 3.0) * 0.6 + vec3(0.30, 0.30, 0.22) * pow(toSun, 14.0);
}
// Red light fades first, then everything dissolves into the blue.
vec3 deepen(vec3 col, vec3 world) {
  vec3 v = world - cameraPosition;
  float d = length(v);
  col *= exp(-vec3(0.012, 0.004, 0.002) * d);
  col *= 1.12 * exp(-vec3(0.030, 0.008, 0.003) * max(0.0, 13.0 - world.y));
  return mix(col, waterColor(v / max(d, 0.001)), 1.0 - exp(-d * d * mix(0.00068, 0.00046, clamp(world.y / 13.0, 0.0, 1.0))));
}
`

const solidVertex = /* glsl */ `
uniform float uTime;
attribute vec3 aColor;
attribute float aGlow;
#ifdef TINT
attribute vec3 aTint;
#endif
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vColor;
varying float vGlow;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  n = mat3(instanceMatrix) * n;
  #endif
  vec4 world = modelMatrix * p;
  #ifdef SWAY
  float bend = position.y * position.y * SWAY;
  world.x += sin(uTime * 1.15 + world.z * 0.6 + position.y * 0.9) * bend;
  world.z += cos(uTime * 0.85 + world.x * 0.5 + position.y * 0.7) * bend * 0.7;
  #endif
  vWorld = world.xyz;
  vNormal = mat3(modelMatrix) * n;
  vColor = aColor;
  #ifdef TINT
  vColor *= aTint;
  #endif
  vGlow = aGlow;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const solidFragment = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vColor;
varying float vGlow;
float relief(vec2 r) {
  return valueNoise(r * 2.3) * 0.6 + valueNoise(r * 6.1) * 0.3 + valueNoise(r * 15.0) * 0.1;
}
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  #ifdef LEAF
  float eyeGap = length(vWorld - cameraPosition);
  float keep = smoothstep(2.4, 4.6, eyeGap);
  vec2 cell = mod(floor(gl_FragCoord.xy), 4.0);
  vec2 coarse = floor(cell * 0.5);
  float grid = fract(coarse.x * 0.5 + coarse.y * coarse.y * 0.75) * 0.25 + fract(cell.x * 0.5 + cell.y * cell.y * 0.75) + 0.03125;
  if (keep < 0.2 || grid > keep) discard;
  vec3 look = normalize(vWorld - cameraPosition);
  float across = abs(vGlow);
  float direct = abs(dot(n, SUN));
  float high = smoothstep(0.0, 9.0, vWorld.y);
  float through = pow(max(dot(look, SUN), 0.0), 2.0);
  float mottle = valueNoise(vWorld.xz * 2.1 + vWorld.y * 1.3);
  vec3 blade = vColor * (vec3(0.16, 0.30, 0.40) + vec3(0.75, 0.88, 0.55) * direct * (0.2 + 0.6 * high));
  blade *= (0.62 + 0.76 * mottle) * (0.70 + 0.30 * smoothstep(0.02, 0.35, across));
  blade += mix(vec3(0.04, 0.30, 0.28), vec3(0.46, 0.40, 0.07), mottle) * (0.10 + through) * (0.25 + 0.75 * high) * (0.35 + 0.65 * across);
  blade += vec3(0.20, 0.40, 0.30) * caustic(vWorld, uTime) * direct * 0.2;
  gl_FragColor = vec4(deepen(blade, vWorld), 1.0);
  return;
  #endif
  // Pitted stone without textures.
  vec2 q = vWorld.xz * 2.3 + vWorld.y * vec2(1.7, -1.9);
  float grain = valueNoise(q);
  float pits = valueNoise(q * 2.7 + 11.0);
  vec3 bumped = normalize(n + vec3(grain - 0.5, pits - 0.5, valueNoise(q.yx * 1.9) - 0.5) * 0.45);
  float sun = max(dot(bumped, SUN), 0.0);
  vec3 ambient = mix(vec3(0.22, 0.30, 0.48), vec3(0.54, 0.76, 0.80), bumped.y * 0.5 + 0.5);
  vec3 base = vColor * (0.86 + 0.28 * pits);
  float floorShade = mix(0.58, 1.0, smoothstep(0.0, 1.7, vWorld.y));
  // Raking light catches strata and eroded ridges without a texture fetch.
  float strata = sin(vWorld.y * 13.0 + 6.0 * valueNoise(vWorld.xz * 0.6) + 2.2 * grain);
  float bands = 0.08;
  #ifdef ROCK
  bands = 0.04;
  #endif
  base *= 1.0 + bands * strata - 0.09 * smoothstep(0.65, 0.85, pits);
  #ifdef ROCK
  vec3 axis = abs(n);
  vec2 r = axis.y > 0.6 ? vWorld.xz : (axis.x > axis.z ? vWorld.zy : vWorld.xy);
  float h = relief(r);
  vec2 slope = vec2(relief(r + vec2(0.06, 0.0)) - h, relief(r + vec2(0.0, 0.06)) - h) * 7.0;
  vec3 tilt = axis.y > 0.6 ? vec3(slope.x, 0.0, slope.y) : (axis.x > axis.z ? vec3(0.0, slope.y, slope.x) : vec3(slope, 0.0));
  bumped = normalize(n - tilt);
  sun = max(dot(bumped, SUN), 0.0);
  ambient = mix(vec3(0.22, 0.30, 0.48), vec3(0.54, 0.76, 0.80), bumped.y * 0.5 + 0.5);
  float crack = abs(valueNoise(r * 1.7 + valueNoise(r * 4.1) * 1.9) - 0.5);
  float gap = smoothstep(0.50, 0.78, valueNoise(r * 1.1 + 53.0));
  float crevice = (1.0 - smoothstep(0.0, 0.015 + 0.06 * gap, crack)) * gap;
  float growth = smoothstep(0.46, 0.72, valueNoise(r * 0.8 + 31.0) * 0.65 + valueNoise(r * 4.3) * 0.35);
  growth = min(1.0, growth * mix(0.5, 1.3, smoothstep(0.0, 0.8, n.y)));
  base = mix(base, mix(vec3(0.12, 0.30, 0.17), vec3(0.38, 0.22, 0.30), valueNoise(r * 0.35)), growth * 0.75);
  base *= (1.0 - 0.45 * crevice) * (0.74 + 0.34 * valueNoise(r * 6.0) + 0.20 * valueNoise(r * 17.0));
  #endif
  vec3 col = base * (ambient + vec3(0.88, 0.90, 0.70) * sun * 0.75) * floorShade * mix(0.68, 1.0, smoothstep(0.0, 2.2, vWorld.y));
  float facing = smoothstep(-0.15, 0.85, n.y);
  col += vec3(0.48, 0.92, 0.78) * caustic(vWorld, uTime) * facing * 0.28;
  float rim = pow(max(0.0, 1.0 - abs(dot(n, normalize(cameraPosition - vWorld)))), 3.0);
  col += (vColor * 0.35 + vec3(0.03, 0.12, 0.13)) * rim * 0.24;
  float pulse = 0.82 + 0.3 * sin(uTime * 1.9 + vWorld.x * 1.7 + vWorld.z * 1.3);
  col = mix(col, vColor * 1.35 * pulse, clamp(vGlow, 0.0, 1.0));
  gl_FragColor = vec4(deepen(col, vWorld), 1.0);
}
`

const sandFragment = /* glsl */ `
uniform sampler2D uShade;
varying vec3 vWorld;
void sandColor() {
  vec2 p = vWorld.xz;
  float warp = valueNoise(p * 0.23) * 5.0;
  float ripple = sin(p.x * 3.1 + p.y * 1.2 + warp * 1.7);
  float patches = valueNoise(p * 0.17 + 3.0);
  vec3 sand = mix(vec3(0.66, 0.57, 0.40), vec3(0.87, 0.79, 0.57), patches);
  float fine = 1.0 - smoothstep(9.0, 28.0, length(vWorld - cameraPosition));
  float crest = sin(p.x * 9.0 + p.y * 3.5 + warp * 1.7);
  sand *= 0.82 + 0.12 * ripple + 0.30 * fine * smoothstep(-0.2, 0.7, crest) + 0.18 * (valueNoise(p * 9.0) - 0.5);
  sand = mix(sand, vec3(0.28, 0.43, 0.40), smoothstep(0.62, 0.85, valueNoise(p * 0.31 + 19.0)) * 0.6);
  // Contact shadows and sun occlusion baked from the actual collision hulls.
  float shade = texture2D(uShade, p / 60.0 + 0.5).r;
  vec3 col = sand * mix(vec3(0.70, 0.88, 0.94), vec3(0.15, 0.43, 0.61), shade);
  float light = caustic(vWorld, uTime) + 0.45 * web(p * 0.93 + 4.0, -uTime * 0.8);
  col += vec3(0.50, 0.93, 0.76) * light * 0.26 * (1.0 - 0.78 * shade);
  gl_FragColor = vec4(deepen(col, vWorld), 1.0);
}
`

const plainVertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const domeFragment = /* glsl */ `
varying vec3 vWorld;
void main() {
  gl_FragColor = vec4(waterColor(normalize(vWorld - cameraPosition)), 1.0);
}
`

// The moving surface seen from below: a bright window straight up, mirrored
// blue towards the horizon, and drifting crests.
const surfaceFragment = /* glsl */ `
void surfaceColor() {
  vec3 v = vWorld - cameraPosition;
  vec3 dir = normalize(v);
  vec2 p = vWorld.xz;
  vec2 wave = vec2(valueNoise(p * 0.31 + vec2(uTime * 0.35, 0.0)), valueNoise(p * 0.29 - vec2(0.0, uTime * 0.3))) - 0.5;
  float ripple = valueNoise(p * vec2(0.9, 1.5) + wave * 3.0 + vec2(uTime * 0.5, -uTime * 0.35));
  float chop = valueNoise(p * vec2(2.7, 1.9) - wave * 4.0 - vec2(uTime * 0.4, uTime * 0.55));
  float swell = valueNoise(p * 0.24 + wave * 1.5 - vec2(uTime * 0.12, 0.0));
  float sunward = max(dot(normalize(dir + vec3(wave.x, 0.0, wave.y) * 0.3), SUN), 0.0);
  vec3 col = waterColor(dir);
  float opening = smoothstep(0.35, 0.95, dir.y + (swell - 0.5) * 0.35);
  col = mix(col, vec3(0.50, 0.86, 0.90), opening * 0.55);
  col *= 0.70 + 0.20 * swell + 0.26 * ripple + 0.18 * chop;
  col += vec3(0.16, 0.24, 0.22) * smoothstep(0.55, 0.85, ripple * 0.6 + chop * 0.4) * (0.35 + opening);
  col += vec3(0.50, 0.58, 0.46) * pow(sunward, 6.0) * (0.25 + 0.6 * ripple);
  col += vec3(0.45, 0.42, 0.32) * pow(sunward, 40.0) * smoothstep(0.3, 0.8, chop);
  float fade = 1.0 - exp(-dot(v, v) * 0.0007);
  gl_FragColor = vec4(mix(col, waterColor(dir), fade), 1.0);
}
`

// Seabed and water surface are both static planes: one mesh, told apart by height.
const boundsFragment =
  sandFragment +
  surfaceFragment +
  /* glsl */ `
void main() {
  if (vWorld.y < 6.5) sandColor();
  else surfaceColor();
}
`

const shaftVertex = /* glsl */ `
attribute float aPhase;
varying vec3 vWorld;
varying vec2 vUv;
varying float vPhase;
uniform float uTime;
void main() {
  vUv = uv;
  vPhase = aPhase;
  vec4 world = modelMatrix * vec4(position, 1.0);
  world.x += sin(uTime * 0.27 + aPhase) * (0.4 + uv.y * 0.8);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const shaftFragment = /* glsl */ `
varying vec3 vWorld;
varying vec2 vUv;
varying float vPhase;
void main() {
  float edge = smoothstep(0.0, 1.0, 1.0 - abs(vUv.x * 2.0 - 1.0));
  edge *= edge;
  float fall = smoothstep(0.0, 0.75, vUv.y) * (1.0 - smoothstep(0.90, 1.0, vUv.y));
  float streak = 0.25 + 0.75 * valueNoise(vec2(vUv.x * 3.0 + vPhase, uTime * 0.14))
                 + 0.18 * valueNoise(vec2(vUv.x * 9.0 + vPhase, uTime * 0.3));
  float breathe = 0.75 + 0.25 * sin(uTime * 0.4 + vPhase * 3.0);
  float d = length(vWorld - cameraPosition);
  // Never wash out a view from inside a shaft.
  float alpha = edge * fall * streak * breathe * smoothstep(2.0, 11.0, d) * exp(-d * 0.015) * 0.27;
  // Fade cards seen edge-on, brighten towards the surface.
  vec3 card = cross(dFdx(vWorld), dFdy(vWorld));
  float face = abs(dot(card, vWorld - cameraPosition)) / max(length(card) * d, 1e-8);
  alpha *= mix(0.6, 1.2, vUv.y) * smoothstep(0.08, 0.55, face);
  gl_FragColor = vec4(mix(vec3(0.20, 0.62, 0.78), vec3(0.70, 0.95, 0.86), vUv.y), alpha);
}
`

// Fish flick their tails, rays beat their wings. Both circle on the GPU.
const swimmerVertex = /* glsl */ `
uniform float uTime;
attribute vec3 aColor;
attribute vec3 aCentre;
attribute vec4 aPath;
attribute vec3 aTint;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vColor;
varying float vGlow;
void main() {
  float angle = aPath.z + uTime * aPath.y / aPath.x;
  vec3 centre = aCentre + vec3(cos(angle) * aPath.x, sin(uTime * 0.7 + aPath.w) * 0.35, sin(angle) * aPath.x * 0.7);
  vec3 ahead = normalize(vec3(-sin(angle), 0.0, cos(angle) * 0.7)) * sign(aPath.y);
  vec3 right = vec3(-ahead.z, 0.0, ahead.x);
  vec3 p = position;
  vec3 n = normal;
  #ifdef FLAP
  float reach = abs(p.z);
  p.y += sin(uTime * 1.7 + aPath.w - reach * 1.6) * reach * reach * 0.22;
  #else
  p.z += sin(uTime * 10.0 + aPath.w + p.x * 9.0) * max(0.0, -p.x) * 0.35;
  #endif
  float size = length(instanceMatrix[0].xyz);
  p *= size;
  vec3 world = centre + ahead * p.x + vec3(0.0, p.y, 0.0) + right * p.z;
  vWorld = world;
  vNormal = ahead * n.x + vec3(0.0, n.y, 0.0) + right * n.z;
  vColor = aColor * aTint;
  vGlow = 0.26;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`

// One point cloud: 0 marine snow, 1 vent bubbles, 2 currents, 3 pearl halo.
const moteVertex = /* glsl */ `
uniform float uTime;
uniform float uHeight;
attribute vec4 aSeed;
attribute vec4 aData;
varying vec3 vWorld;
varying float vKind;
varying float vFade;
void main() {
  vKind = aData.x;
  vec3 p = position;
  float size = 0.035 + 0.04 * aSeed.w;
  vFade = 1.0;
  if (vKind < 0.5) {
    p.x += sin(uTime * 0.21 + aSeed.x * 30.0) * 0.8 + uTime * 0.12;
    p.y += uTime * (0.05 + 0.08 * aSeed.y);
    p.x = mod(p.x + 30.0, 60.0) - 30.0;
    p.y = mod(p.y, 12.5);
    vFade = 0.4 + 1.2 * step(0.9, aSeed.z);
  } else if (vKind < 1.5) {
    float f = fract(aSeed.x + uTime * (0.16 + 0.1 * aSeed.y));
    p.x += sin(f * 17.0 + aSeed.z * 6.3) * (0.15 + f * 0.35);
    p.z += cos(f * 13.0 + aSeed.y * 6.3) * (0.15 + f * 0.35);
    p.y += f * 6.5;
    size = 0.06 + 0.15 * aSeed.w * (0.4 + f);
    vFade = 1.0 - smoothstep(0.75, 1.0, f);
  } else if (vKind < 2.5) {
    float f = fract(aSeed.x + uTime * 0.75);
    vec2 along = aData.yz;
    p.xz += along * (f * 6.0 - 1.5) + vec2(-along.y, along.x) * (aSeed.y - 0.5) * 1.7;
    p.y += 0.12 + aSeed.z * 1.1 + sin(f * 12.0 + aSeed.w * 6.0) * 0.08;
    size = 0.07;
    vFade = sin(f * 3.14159);
  } else {
    size = 3.6 + sin(uTime * 1.6) * 0.35;
  }
  vWorld = p;
  vec4 view = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;
  float limit = vKind > 2.5 ? 420.0 : 22.0;
  gl_PointSize = clamp(size * projectionMatrix[1][1] * uHeight * 0.5 / max(0.1, -view.z), 1.0, limit);
}
`

const moteFragment = /* glsl */ `
varying vec3 vWorld;
varying float vKind;
varying float vFade;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  vec3 col = vec3(0.78, 0.97, 0.90);
  float alpha = (1.0 - r * r) * vFade;
  if (vKind > 0.5 && vKind < 1.5) {
    float glint = 1.0 - smoothstep(0.0, 0.35, length(gl_PointCoord - vec2(0.34, 0.32)));
    alpha = (smoothstep(0.45, 0.85, r) * 0.75 + glint) * (1.0 - smoothstep(0.88, 1.0, r)) * vFade;
  } else if (vKind > 1.5 && vKind < 2.5) {
    col = vec3(0.45, 1.0, 0.85);
    alpha *= 0.85;
  } else if (vKind > 2.5) {
    col = vec3(1.0, 0.86, 0.62);
    alpha = pow(1.0 - r, 2.2) * 0.75;
  }
  alpha *= exp(-length(vWorld - cameraPosition) * 0.022);
  gl_FragColor = vec4(col, alpha);
}
`

export function reefScene(T, scene, arena) {
  const time = { value: 0 }
  const rand = random(48271)
  const material = (vertexShader, fragmentShader, options = {}) =>
    new T.ShaderMaterial({
      uniforms: { uTime: time, uHeight: { value: 720 } },
      vertexShader,
      fragmentShader: common + fragmentShader,
      ...options,
    })
  const stone = material(solidVertex, solidFragment, { side: T.DoubleSide, defines: { ROCK: '' } })
  const shell = material(solidVertex, solidFragment, { side: T.DoubleSide })
  const living = material(solidVertex, solidFragment, {
    side: T.DoubleSide,
    defines: { TINT: '', SWAY: '0.035' },
  })
  const weed = material(solidVertex, solidFragment, {
    side: T.DoubleSide,
    defines: { TINT: '', LEAF: '', SWAY: '0.007' },
  })

  // --- geometry helpers ------------------------------------------------------
  function paint(geometry, color, glow = 0, shade) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry
    if (geo !== geometry) geometry.dispose()
    const { position } = geo.attributes
    const colors = new Float32Array(position.count * 3),
      glows = new Float32Array(position.count)
    for (let i = 0; i < position.count; i++) {
      const light = shade ? shade(position.getY(i)) : 1
      colors.set(
        color.map((c) => c * light),
        i * 3,
      )
      glows[i] = glow
    }
    geo.setAttribute('aColor', new T.BufferAttribute(colors, 3))
    geo.setAttribute('aGlow', new T.BufferAttribute(glows, 1))
    geo.deleteAttribute('uv')
    return geo
  }
  function merge(parts) {
    const geo = new T.BufferGeometry()
    for (const [name, size] of [
      ['position', 3],
      ['normal', 3],
      ['aColor', 3],
      ['aGlow', 1],
    ]) {
      const data = new Float32Array(parts.reduce((n, p) => n + p.attributes[name].array.length, 0))
      let at = 0
      for (const p of parts) {
        data.set(p.attributes[name].array, at)
        at += p.attributes[name].array.length
      }
      geo.setAttribute(name, new T.BufferAttribute(data, size))
    }
    for (const p of parts) p.dispose()
    return geo
  }
  const add = (geometry, mat, name) => {
    const mesh = new T.Mesh(geometry, mat)
    mesh.name = name
    scene.add(mesh)
    return mesh
  }

  // Keep the large faces flat for collision cues and round off exposed corners.
  const strata = [rgb('#36595b'), rgb('#4d6a64'), rgb('#5c5862'), rgb('#716b5b'), rgb('#355261')]
  const crown = [rgb('#8d6b68'), rgb('#647c4e'), rgb('#76607a'), rgb('#8e774f')]
  function rock(x, base, z, w, h, d, roughness = 1) {
    // Distant, rougher rock gets fewer vertices.
    const cell = roughness > 1 ? 1.3 : 0.55
    const cuts = (v) => Math.max(2, Math.min(14, Math.ceil(v / cell)))
    const box = new T.BoxGeometry(w, h, d, cuts(w), cuts(h), cuts(d))
    const geo = box.toNonIndexed()
    box.dispose()
    const { position, normal } = geo.attributes
    const half = [w / 2, h / 2, d / 2]
    const radius = Math.min(1.2, w * 0.36, h * 0.36, d * 0.36)
    const colors = new Float32Array(position.count * 3)
    const tone = Math.floor(rand() * crown.length)
    for (let i = 0; i < position.count; i++) {
      const p = [position.getX(i), position.getY(i), position.getZ(i)]
      const core = p.map((v, k) => Math.max(radius - half[k], Math.min(half[k] - radius, v)))
      const dir = p.map((v, k) => v - core[k])
      const length = Math.hypot(...dir) || 1
      for (let k = 0; k < 3; k++) dir[k] /= length
      const wx = x + p[0],
        wy = base + h / 2 + p[1],
        wz = z + p[2]
      const bump = noise(wx * 1.2, wy * 1.6, wz * 1.2) * 0.65 + noise(wx * 3.1, wy * 3.1, wz * 3.1) * 0.35
      const ledge = Math.sin(wy * 4.2 + noise(wx * 0.5, 0, wz * 0.5) * 5) * 0.06
      // Keep the top flat enough to rest on.
      const offset = ((bump - 0.72) * 0.42 + ledge) * roughness * (dir[1] > 0.9 ? 0.25 : 1)
      const q = core.map((v, k) => v + dir[k] * (radius + Math.max(-0.28, Math.min(0.08, offset))))
      // Only distant rock tapers and bends, playable cover keeps its shape.
      const far = roughness > 1
      const slim = far ? 1 - 0.35 * (q[1] / h + 0.5) : 1
      const bend = far ? Math.sin(wy * 0.6 + x) * 0.35 : 0
      position.setXYZ(i, x + q[0] * slim + bend, base + h / 2 + q[1], z + q[2] * slim)
      normal.setXYZ(i, ...dir)
      const layer = Math.floor(noise(wx * 0.22, wy * 1.15, wz * 0.22) * 9) % strata.length
      let color = strata[layer]
      if (dir[1] > 0.55 && noise(wx * 0.8, wy, wz * 0.8) > 0.4) color = crown[tone]
      const light = 0.84 + bump * 0.34
      colors.set(
        color.map((c) => c * light),
        i * 3,
      )
    }
    geo.setAttribute('aColor', new T.BufferAttribute(colors, 3))
    geo.setAttribute('aGlow', new T.BufferAttribute(new Float32Array(position.count), 1))
    geo.deleteAttribute('uv')
    return geo
  }

  // --- water, surface and sand ----------------------------------------------
  const dome = add(
    new T.SphereGeometry(78, 32, 18),
    material(plainVertex, domeFragment, { side: T.BackSide, depthWrite: false }),
    'water',
  )
  dome.renderOrder = -10
  const flat = (y, size, direction) => {
    const geo = new T.PlaneGeometry(size, size)
    geo.rotateX((direction * Math.PI) / 2)
    geo.translate(0, y, 0)
    return geo
  }
  // One shared shadow atlas for all views. Project the static reef along SUN
  // once at load time, including the overhangs and the bridge over each tunnel.
  const resolution = 256
  const pixels = new Uint8Array(resolution * resolution)
  const scale = resolution / 60
  for (const [x, z, width, depth, top, base = 0] of [...walls.slice(4), ...platforms]) {
    const shift = (top * 0.31) / 0.9
    const radius = 1.4
    const lower = (a) => Math.max(0, Math.floor((a + 30 - shift - radius) * scale))
    const upper = (a) => Math.min(resolution, Math.ceil((a + 30 + radius) * scale))
    for (let j = lower(z - depth / 2); j < upper(z + depth / 2); j++) {
      for (let i = lower(x - width / 2); i < upper(x + width / 2); i++) {
        const a = (i + 0.5) / scale - 30 - x
        const b = (j + 0.5) / scale - 30 - z
        const distance = (offset) => {
          const u = Math.max(0, Math.abs(a + offset) - width / 2 + 0.38)
          const v = Math.max(0, Math.abs(b + offset) - depth / 2 + 0.38)
          return Math.max(0, Math.hypot(u, v) - 0.38)
        }
        let shadow = base ? 0 : Math.max(0, 1 - distance(0) / radius) ** 2
        for (let k = 0; k <= 6; k++) {
          const delta = ((base + ((top - base) * k) / 6) * 0.31) / 0.9
          shadow = Math.max(shadow, 0.79 * Math.max(0, 1 - distance(delta) / 0.85))
        }
        const index = i + j * resolution
        pixels[index] = Math.max(pixels[index], Math.round(shadow * 255))
      }
    }
  }
  const shade = new T.DataTexture(pixels, resolution, resolution, T.RedFormat)
  shade.minFilter = shade.magFilter = T.LinearFilter
  shade.needsUpdate = true
  const sand = material(plainVertex, boundsFragment)
  sand.uniforms.uShade = { value: shade }
  sand.addEventListener('dispose', () => shade.dispose())
  const planes = [flat(-0.01, 150, -1), flat(surfaceHeight, 150, 1)].map((g) => g.toNonIndexed())
  const bounds = new T.BufferGeometry()
  bounds.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      planes.flatMap((g) => Array.from(g.attributes.position.array)),
      3,
    ),
  )
  for (const g of planes) g.dispose()
  add(bounds, sand, 'sand')

  // --- rock: cover, tunnels, arch and the surrounding reef wall -------------
  const rocks = []
  const perches = []
  for (const [x, z, w, d, h] of walls.slice(4)) {
    rocks.push(rock(x, -0.15, z, w, h + 0.15, d))
    perches.push([x, h, z, w, d])
    // Rubble round the foot, low enough to swim over.
    for (let i = 0; i < 5; i++) {
      const a = rand() * tau
      rocks.push(
        rock(
          x + Math.sin(a) * w * 0.52,
          -0.2,
          z + Math.cos(a) * d * 0.52,
          0.7 + rand() * 0.5,
          0.5 + rand() * 0.3,
          0.7,
        ),
      )
    }
  }
  for (const [x, z, w, d, top, base = 0, type] of platforms) {
    if (type === 'shuttle') continue
    rocks.push(rock(x, base, z, w, top - base, d, type === 'bank' || type === 'roof' ? 0.55 : 1))
    if (type !== 'bank') perches.push([x, top, z, w, d])
  }
  for (const [x, z, w] of walls.slice(0, 4)) {
    const along = w === 1
    for (let i = -24; i <= 24; i += 4) {
      const out = Math.sign(along ? x : z) * 0.9
      const h = 3 + rand() * 3.5
      rocks.push(
        rock(along ? x + out : i, -0.3, along ? i : z + out, along ? 2.4 : 4.6, h, along ? 4.6 : 2.4),
      )
      perches.push([along ? x + out : i, h - 0.3, along ? i : z + out, 2, 2])
    }
  }
  // Distant pinnacles give depth beyond the swimmable area.
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * tau + rand() * 0.1
    const r = (33 + rand() * 14) / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)))
    const h = 4 + rand() * 9
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    rocks.push(rock(x, -0.5, z, 5 + rand() * 4, h * 0.6, 5 + rand() * 4, 1.5))
    rocks.push(rock(x + rand() - 0.5, h * 0.5, z + rand() - 0.5, 2.5 + rand() * 2, h * 0.55, 3, 1.5))
  }

  // Glowing seams trace the arch, the pearl marks the centre of the reef.
  const seam = (points, radius, color) => {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    return paint(new T.TubeGeometry(curve, 40, radius, 5, false), color, 1)
  }
  for (const z of [-1.57, 1.57])
    rocks.push(
      seam(
        [
          [-4.5, 1, z],
          [-4.6, 5.2, z],
          [-2.9, 7, z],
          [0, 7.55, z * 0.92],
          [2.9, 7, z],
          [4.6, 5.2, z],
          [4.5, 1, z],
        ],
        0.055,
        rgb('#5dffd9'),
      ),
    )
  const pearl = new T.IcosahedronGeometry(0.55, 2)
  pearl.translate(...landmark)
  rocks.push(paint(pearl, rgb('#ffe6b8'), 1))

  // Tunnel mouths are lit so that they read as ways through.
  for (const [, x, z, alongX, length, width, level] of layouts[arena].tunnels)
    for (const end of [-1, 1]) {
      const arc = []
      for (let i = 0; i <= 8; i++) {
        const u = (i / 8 - 0.5) * (width - 0.1)
        const y = level - 0.75 - (u / width) ** 2 * 3.4
        const v = (end * length) / 2 + end * 0.06
        arc.push(alongX ? [x + v, y, z + u] : [x + u, y, z + v])
      }
      rocks.push(seam(arc, 0.07, rgb(alongX ? '#ff8fb0' : '#6fe8ff')))
    }

  // Floor rings mark bubble vents, chevrons mark currents.
  for (const [x, z] of layouts[arena].pads) {
    const ring = new T.TorusGeometry(1.15, 0.09, 6, 28)
    ring.rotateX(Math.PI / 2)
    ring.translate(x, 0.07, z)
    rocks.push(paint(ring, rgb('#8ff4ff'), 0.9))
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * tau
      rocks.push(rock(x + Math.sin(a) * 1.35, -0.12, z + Math.cos(a) * 1.35, 0.42, 0.32, 0.42))
    }
  }
  for (const [x, z, dx, dz] of lanes[arena].boosts)
    for (let j = 0; j < 3; j++)
      for (const k of [-1, 1]) {
        const bar = new T.BoxGeometry(0.9, 0.025, 0.14)
        bar.rotateY(Math.atan2(-dz, dx) + k * 0.75)
        const u = j * 0.75 - 0.75
        bar.translate(x + dx * u - dz * k * 0.29, 0.03, z + dz * u + dx * k * 0.29)
        rocks.push(paint(bar, rgb('#46e8bd'), 0.75))
      }
  add(merge(rocks), stone, 'rock')

  // --- coral -----------------------------------------------------------------
  const up = new T.Vector3(0, 1, 0)
  const white = [1, 1, 1]
  function branching() {
    const parts = []
    function grow(from, dir, length, radius, depth) {
      const geo = new T.CylinderGeometry(radius * 0.68, radius, length, 5, 1, true)
      geo.translate(0, length / 2, 0)
      geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, dir))
      geo.translate(from.x, from.y, from.z)
      parts.push(paint(geo, white, 0, (y) => 0.55 + y * 0.45))
      const end = from.clone().addScaledVector(dir, length)
      if (!depth) {
        const tip = new T.IcosahedronGeometry(radius * 1.15, 0)
        tip.translate(end.x, end.y, end.z)
        parts.push(paint(tip, [1.25, 1.25, 1.2], 0.85))
        return
      }
      const turn = rand() * tau
      for (let i = 0; i < 2; i++) {
        const a = turn + i * Math.PI
        const next = dir
          .clone()
          .add(new T.Vector3(Math.sin(a) * 0.8, 0.25, Math.cos(a) * 0.8))
          .normalize()
        grow(end, next, length * 0.8, radius * 0.68, depth - 1)
      }
    }
    for (let i = 0; i < 3; i++)
      grow(
        new T.Vector3(),
        new T.Vector3(Math.sin(i * 2.1) * 0.5, 1, Math.cos(i * 2.1) * 0.5).normalize(),
        0.36,
        0.085,
        2,
      )
    return merge(parts)
  }
  function tubes() {
    const parts = []
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        r = 0.09 + i * 0.05,
        h = 0.35 + rand() * 0.6
      const tube = new T.CylinderGeometry(0.11, 0.075, h, 7, 2, true)
      tube.translate(Math.sin(a) * r, h / 2, Math.cos(a) * r)
      parts.push(paint(tube, white, 0, (y) => 0.5 + y * 0.6))
      const rim = new T.TorusGeometry(0.11, 0.022, 3, 8)
      rim.rotateX(Math.PI / 2)
      rim.translate(Math.sin(a) * r, h, Math.cos(a) * r)
      parts.push(paint(rim, [1.3, 1.3, 1.15], 0.7))
    }
    return merge(parts)
  }
  function brain() {
    const geo = new T.SphereGeometry(0.5, 15, 9, 0, tau, 0, Math.PI * 0.6)
    const { position } = geo.attributes
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      const groove = 1 + Math.sin(noise(x * 5, y * 5, z * 5) * 22) * 0.07
      position.setXYZ(i, x * groove, (y + 0.16) * groove * 0.85, z * groove)
    }
    geo.computeVertexNormals()
    return paint(geo, white, 0, (y) => 0.65 + y * 0.6)
  }
  const dummy = new T.Object3D()
  function instances(geometry, mat, places, name) {
    const mesh = new T.InstancedMesh(geometry, mat, places.length)
    const tints = new Float32Array(places.length * 3)
    places.forEach(([x, y, z, size, color, turn], i) => {
      dummy.position.set(x, y, z)
      dummy.rotation.set(0, turn, 0)
      dummy.scale.setScalar(size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      tints.set(color, i * 3)
    })
    geometry.setAttribute('aTint', new T.InstancedBufferAttribute(tints, 3))
    mesh.frustumCulled = false
    mesh.name = name
    scene.add(mesh)
    return mesh
  }
  const hues = ['#c4737a', '#bd8a62', '#a7749f', '#7c74b4', '#4e9a94', '#b9a068', '#b26684'].map(rgb)
  const hue = () => hues[Math.floor(rand() * hues.length)]
  const colonies = [[], [], []]
  const plant = (x, y, z, size) =>
    colonies[Math.floor(rand() * 3)].push([x, y - (y ? 0.16 : 0.04), z, size, hue(), rand() * tau])
  for (const [x, top, z, w, d] of perches)
    for (let i = 0, n = Math.ceil((w * d) / 3); i < Math.min(6, n); i++)
      // Root the colony on the flat crown, away from eroded edges.
      plant(
        x + (rand() - 0.5) * Math.max(w - 2.4, w * 0.32),
        top,
        z + (rand() - 0.5) * Math.max(d - 2.4, d * 0.32),
        0.78 + rand() * 0.71,
      )
  for (const [x, z, w, d] of walls.slice(4))
    for (let i = 0; i < 5; i++) {
      const a = rand() * tau
      plant(
        x + Math.sin(a) * (w * 0.55 + 0.25),
        0,
        z + Math.cos(a) * (d * 0.55 + 0.25),
        0.52 + rand() * 0.54,
      )
    }
  for (let i = 0; i < 110; i++) {
    const a = rand() * tau,
      r = (27.5 + rand() * 9) / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)))
    plant(Math.sin(a) * r, 0, Math.cos(a) * r, 0.9 + rand() * 1.8)
  }
  instances(branching(), living, colonies[0], 'staghorn')
  instances(tubes(), living, colonies[1], 'sponges')
  instances(brain(), living, colonies[2], 'brains')

  // Sea fans and seagrass use their own random stream, so older scenery stays put.
  const sprout = random(9173)
  function seaFan() {
    const parts = []
    const grow = (x, y, angle, length, radius, depth) => {
      const geo = new T.CylinderGeometry(radius * 0.7, radius, length, 3, 1, true)
      geo.translate(0, length / 2, 0)
      geo.rotateZ(-angle)
      geo.translate(x, y, 0)
      parts.push(paint(geo, white, depth ? 0 : 0.35, (v) => 0.55 + v * 0.5))
      if (!depth) return
      for (const k of [-1, 1])
        grow(
          x + Math.sin(angle) * length,
          y + Math.cos(angle) * length,
          angle + k * (0.3 + sprout() * 0.16),
          length * 0.82,
          radius * 0.72,
          depth - 1,
        )
    }
    grow(0, 0, 0, 0.26, 0.032, 4)
    return merge(parts)
  }
  function grass() {
    const parts = []
    for (let i = 0; i < 6; i++) {
      const geo = new T.PlaneGeometry(0.055, 0.5, 1, 4)
      geo.translate(0, 0.25, 0)
      const { position } = geo.attributes
      for (let j = 0; j < position.count; j++) {
        const y = position.getY(j)
        position.setXYZ(j, position.getX(j) * (1 - y * 1.7), y, y * y * 0.7)
      }
      geo.rotateY(i * 2.4)
      geo.translate(Math.sin(i * 2.4) * 0.12, 0, Math.cos(i * 2.4) * 0.12)
      geo.computeVertexNormals()
      parts.push(paint(geo, white, 0, (v) => 0.5 + v))
    }
    return merge(parts)
  }
  const fans = [],
    tufts = []
  const open = (x, z) =>
    layouts[arena].pads.every((p) => Math.hypot(p[0] - x, p[1] - z) > 2.2) &&
    lanes[arena].boosts.every((p) => Math.hypot(p[0] - x, p[1] - z) > 3.5)
  for (const [x, z, w, d] of walls.slice(4))
    for (let i = 0; i < 12; i++) {
      const a = sprout() * tau
      const px = x + Math.sin(a) * (w * 0.55 + 0.3),
        pz = z + Math.cos(a) * (d * 0.55 + 0.3)
      if (!open(px, pz)) continue
      const item = [px, -0.03, pz, 0.65 + sprout() * 0.45]
      if (i % 4) tufts.push([...item, rgb(i % 2 ? '#4fa565' : '#8fae4e'), sprout() * tau])
      else fans.push([...item, hues[Math.floor(sprout() * hues.length)], sprout() * tau])
    }
  instances(seaFan(), living, fans, 'sea-fans')
  const meadow = material(solidVertex, solidFragment, {
    side: T.DoubleSide,
    defines: { TINT: '', SWAY: '0.3' },
  })
  instances(grass(), meadow, tufts, 'seagrass')

  // Kelp forests along the rim and in the corners, clear of the fighting lanes.
  function frond() {
    const bits = random(7717)
    const points = [],
      edges = [],
      normals = []
    const tri = (...corners) => {
      for (const [p, edge, n] of corners) {
        points.push(...p)
        edges.push(edge)
        normals.push(...n)
      }
    }
    const wood = (...corners) => tri(...corners.map((p) => [p, 0, [0.7, 0.2, 0.7]]))
    const shift = (p, axis, k) => p.map((v, j) => (j === axis ? v + k : v))
    // height, bend phase and foot offset of each stem
    for (const [height, phase, ox, oz] of [
      [8, 0, 0, 0],
      [5.6, 2.4, 0.38, -0.25],
      [6.8, 4.5, -0.3, -0.3],
    ]) {
      const stem = (y) => [
        Math.sin(y * 0.55 + phase) * 0.28 + ox + y * y * 0.008,
        y,
        Math.cos(y * 0.45 + phase) * 0.24 + oz,
      ]
      for (let i = 0; i < 6; i++) {
        const a = stem((height * i) / 6),
          b = stem((height * (i + 1)) / 6)
        for (const axis of [0, 2]) {
          wood(shift(a, axis, -0.035), shift(a, axis, 0.035), shift(b, axis, 0.025))
          wood(shift(a, axis, -0.035), shift(b, axis, 0.025), shift(b, axis, -0.025))
        }
      }
      for (let i = 0; i < 64; i++) {
        const t = (i + bits()) / 64
        const from = stem(height * t)
        const turn = i * 2.4 + bits()
        const long = (0.4 + bits() * 0.5) * (1 - 0.35 * t)
        const wide = long * 0.2
        const twist = bits() - 0.5
        const dx = Math.sin(turn),
          dz = Math.cos(turn)
        const rise = 0.4 + bits() * 0.6
        const point = (u, edge, lift = 0) => {
          const s = rise - 0.8 * u
          return [
            [
              from[0] + dx * long * u * 0.8 + dz * edge * wide,
              from[1] + long * (u * rise - u * u * 0.4) + wide * lift,
              from[2] + dz * long * u * 0.8 - dx * edge * wide,
            ],
            edge,
            [-dx * s - dz * edge * 0.5, 0.8, -dz * s + dx * edge * 0.5],
          ]
        }
        const a = point(0, 0),
          b = point(0.4, -1, 0.4 + twist),
          c = point(0.4, 1, 0.4 - twist),
          m = point(0.5, 0, -0.4),
          f = point(1, 0)
        tri(a, b, m)
        tri(a, m, c)
        tri(b, f, m)
        tri(m, f, c)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    const leaves = paint(geo, white, 0, (y) => 0.6 + y * 0.07)
    leaves.attributes.aGlow.array.set(edges)
    return leaves
  }
  const kelp = []
  const greens = ['#638c34', '#367456', '#92862c'].map(rgb)
  const drift = random(5531)
  const clear = (x, z) =>
    open(x, z) &&
    (layouts[arena].items ?? []).every((p) => Math.hypot(p[0] - x, p[1] - z) > 1.8) &&
    [...walls.slice(4), ...platforms].every(
      ([a, b, w, d]) => Math.abs(x - a) > w / 2 + 0.3 || Math.abs(z - b) > d / 2 + 0.3,
    )
  const grove = (x, z, count, spread, least, extra) => {
    for (let i = 0; i < count; i++) {
      const px = x + (drift() - 0.5) * spread,
        pz = z + (drift() - 0.5) * spread
      if (clear(px, pz)) kelp.push([px, 0, pz, least + drift() * extra, greens[i % 3], drift() * tau])
    }
  }
  const ringed = (a, reach) => {
    const r = reach / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)))
    return [Math.sin(a) * r, Math.cos(a) * r]
  }
  for (let i = 0; i < 24; i++)
    grove(...ringed(((i + drift() * 0.6) / 24) * tau, 23.8 + drift() * 1.2), 6, 1.6, 0.7, 0.8)
  for (const [x, z, w, d] of walls.slice(4)) {
    const far = Math.max(Math.abs(x), Math.abs(z)) || 1
    for (const k of [-1, 1])
      grove(x - ((k * z) / far) * (w / 2 + 1.2), z + ((k * x) / far) * (d / 2 + 1.2), 5, 0.9, 0.55, 0.6)
  }
  for (let i = 0; i < 45; i++) grove(...ringed(drift() * tau, 27.2 + drift() * 7), 1, 0, 1, 0.7)
  instances(frond(), weed, kelp, 'kelp')

  // --- fish and rays ---------------------------------------------------------
  function fishShape() {
    const body = new T.OctahedronGeometry(0.5, 1)
    body.scale(1, 0.48, 0.24)
    const tail = new T.ConeGeometry(0.2, 0.3, 4)
    tail.rotateZ(-Math.PI / 2)
    tail.scale(1, 1, 0.16)
    tail.translate(-0.6, 0, 0)
    return merge([paint(body, white), paint(tail, [0.75, 0.75, 0.75])])
  }
  function rayShape() {
    const geo = new T.PlaneGeometry(2, 2, 16, 8)
    const { position } = geo.attributes
    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i),
        v = position.getY(i)
      const chord = Math.max(0.03, 1 - Math.abs(u) ** 0.75)
      position.setXYZ(i, v * chord * 0.75 - u * u * 0.4, (1 - u * u) * (1 - v * v) * 0.1, u)
    }
    geo.computeVertexNormals()
    const wing = paint(geo, white)
    const tail = new T.ConeGeometry(0.045, 1.5, 5)
    tail.rotateZ(Math.PI / 2)
    tail.translate(-1.35, 0, 0)
    return merge([wing, paint(tail, [0.7, 0.7, 0.7])])
  }
  function swimmers(geometry, list, name, flap) {
    const mat = material(swimmerVertex, solidFragment, {
      side: T.DoubleSide,
      defines: flap ? { FLAP: '' } : {},
    })
    const mesh = new T.InstancedMesh(geometry, mat, list.length)
    const centre = new Float32Array(list.length * 3),
      path = new Float32Array(list.length * 4),
      tint = new Float32Array(list.length * 3)
    list.forEach((o, i) => {
      dummy.position.set(0, 0, 0)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(o.size)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      centre.set(o.centre, i * 3)
      path.set(o.path, i * 4)
      tint.set(o.tint, i * 3)
    })
    geometry.setAttribute('aCentre', new T.InstancedBufferAttribute(centre, 3))
    geometry.setAttribute('aPath', new T.InstancedBufferAttribute(path, 4))
    geometry.setAttribute('aTint', new T.InstancedBufferAttribute(tint, 3))
    mesh.frustumCulled = false
    mesh.name = name
    scene.add(mesh)
  }
  // [centre x, y, z, orbit radius, speed]. Small fish stay visibly smaller than ghosts.
  const schools = [
    [0, 5.2, 0, 3.4, 1.5, '#ffd257'],
    [-13, 7.5, -12, 5, -1.9, '#6fe3ff'],
    [15, 8.5, 9, 6, 2.1, '#ff8a5c'],
    [-9, 10.5, 16, 7, -1.6, '#d6f4ff'],
    [12, 11, -15, 8, 1.7, '#c99cff'],
    [0, 12, 0, 19, -2.4, '#8fffd0'],
    [-36, 7, 4, 9, 1.8, '#ffd257'],
  ]
  const fish = []
  for (const [x, y, z, radius, speed, color] of schools)
    for (let i = 0; i < 36; i++)
      fish.push({
        size: 0.28 + rand() * 0.17,
        centre: [x + rand() - 0.5, y + (rand() - 0.5) * 1.6, z + rand() - 0.5],
        path: [radius + (rand() - 0.5) * 1.4, speed, (i / 36) * 2.1 + rand() * 0.2, rand() * tau],
        tint: rgb(color),
      })
  swimmers(fishShape(), fish, 'fish', false)
  const ray = rgb('#39668f')
  swimmers(
    rayShape(),
    [
      { size: 2.6, centre: [0, 11.6, 0], path: [12, 1.5, 0, 0], tint: ray },
      { size: 1.9, centre: [-6, 10.9, 7], path: [17, -1.2, 2.4, 2], tint: rgb('#55618f') },
      { size: 3.4, centre: [5, 12, -6], path: [27, 1.1, 4.4, 4], tint: ray },
    ],
    'rays',
    true,
  )

  // --- slanting light shafts ---------------------------------------------------
  const shaft = { position: [], uv: [], aPhase: [] }
  for (let i = 0; i < 22; i++) {
    const x = i === 0 ? 0 : (rand() - 0.5) * 48,
      z = i === 0 ? 0 : (rand() - 0.5) * 48,
      width = i === 0 ? 7 : 2.5 + rand() * rand() * 6
    const lean = [(0.31 / 0.9) * surfaceHeight, (0.31 / 0.9) * surfaceHeight]
    const phase = rand() * tau
    for (const [ax, az] of [
      [1, 0],
      [0, 1],
    ]) {
      const corner = (u, v) => {
        const spread = width * (1.35 - v * 0.6) * (u - 0.5)
        shaft.position.push(
          x + lean[0] * v + ax * spread,
          v * surfaceHeight,
          z + lean[1] * v + az * spread,
        )
        shaft.uv.push(u, v)
        shaft.aPhase.push(phase)
      }
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ])
        corner(u, v)
    }
  }
  const shafts = new T.BufferGeometry()
  for (const [name, size] of [
    ['position', 3],
    ['uv', 2],
    ['aPhase', 1],
  ])
    shafts.setAttribute(name, new T.Float32BufferAttribute(shaft[name], size))
  const glow = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
  add(
    shafts,
    material(shaftVertex, shaftFragment, { ...glow, side: T.DoubleSide }),
    'shafts',
  ).frustumCulled = false

  // --- particles ---------------------------------------------------------------
  const motes = { position: [], aSeed: [], aData: [] }
  const mote = (x, y, z, kind, dx = 0, dz = 0) => {
    motes.position.push(x, y, z)
    motes.aSeed.push(rand(), rand(), rand(), rand())
    motes.aData.push(kind, dx, dz, 0)
  }
  for (let i = 0; i < 1900; i++) mote((rand() - 0.5) * 60, rand() * 12.5, (rand() - 0.5) * 60, 0)
  for (const [x, z] of layouts[arena].pads) for (let i = 0; i < 42; i++) mote(x, 0.1, z, 1)
  for (const [x, z, dx, dz] of lanes[arena].boosts) for (let i = 0; i < 44; i++) mote(x, 0, z, 2, dx, dz)
  mote(...landmark, 3)
  const points = new T.BufferGeometry()
  points.setAttribute('position', new T.Float32BufferAttribute(motes.position, 3))
  points.setAttribute('aSeed', new T.Float32BufferAttribute(motes.aSeed, 4))
  points.setAttribute('aData', new T.Float32BufferAttribute(motes.aData, 4))
  const dust = material(moteVertex, moteFragment, glow)
  const cloud = new T.Points(points, dust)
  cloud.name = 'particles'
  cloud.frustumCulled = false
  const size = new T.Vector4()
  // Point sizes follow the height of the split-screen view being drawn.
  cloud.onBeforeRender = (renderer) => {
    dust.uniforms.uHeight.value = renderer.getCurrentViewport(size).w
    dust.uniformsNeedUpdate = true
  }
  scene.add(cloud)

  // A giant turtle for each moving platform. The top of its shell is the deck.
  let turtleShape
  function turtle() {
    if (!turtleShape) {
      const parts = []
      const plate = new T.CylinderGeometry(1.22, 1.42, 0.14, 10)
      plate.translate(0, -0.07, 0)
      parts.push(paint(plate, rgb('#7c9a58')))
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * tau
        const scute = new T.CylinderGeometry(0.31, 0.35, 0.03, 6)
        scute.translate(i < 6 ? Math.sin(a) * 0.78 : 0, -0.002, i < 6 ? Math.cos(a) * 0.78 : 0)
        parts.push(paint(scute, rgb(i % 2 ? '#b89c52' : '#9a8445')))
      }
      const blob = (x, y, z, sx, sy, sz, color, glow = 0, turn = 0) => {
        const geo = new T.SphereGeometry(1, 10, 7)
        geo.scale(sx, sy, sz)
        geo.rotateY(turn)
        geo.translate(x, y, z)
        parts.push(paint(geo, rgb(color), glow))
      }
      blob(0, -0.2, 0, 1.25, 0.17, 1.3, '#d8c58c')
      blob(0, -0.25, 1.62, 0.34, 0.23, 0.46, '#6fae88')
      for (const k of [-1, 1]) {
        blob(k * 0.27, -0.1, 1.83, 0.07, 0.07, 0.07, '#10202c')
        blob(k * 1.45, -0.25, 0.65, 0.85, 0.07, 0.3, '#5f9f80', 0, k * 0.5)
        blob(k * 1.1, -0.22, -0.98, 0.52, 0.07, 0.25, '#5f9f80', 0, -k * 0.65)
      }
      turtleShape = merge(parts)
    }
    return new T.Mesh(turtleShape, shell)
  }

  // Give the rounded reef props the same water light as their surroundings.
  const lightProps = (shader) => {
    shader.uniforms.uTime = time
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vReefNormal;
varying vec3 vReefWorld;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec3 reefN = normal;
#ifdef USE_INSTANCING
mat3 reefI = mat3(instanceMatrix);
reefN /= vec3(dot(reefI[0], reefI[0]), dot(reefI[1], reefI[1]), dot(reefI[2], reefI[2]));
reefN = reefI * reefN;
#endif
vReefNormal = mat3(modelMatrix) * reefN;
vec4 reefP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
reefP = instanceMatrix * reefP;
#endif
vReefWorld = (modelMatrix * reefP).xyz;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
${common}
varying vec3 vReefNormal;
varying vec3 vReefWorld;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 reefDir = normalize(vReefNormal);
float reefSun = max(dot(reefDir, normalize(vec3(0.31, 0.90, 0.31))), 0.0);
vec3 reefLight = mix(vec3(0.30, 0.40, 0.50), vec3(0.78, 0.90, 0.90), reefDir.y * 0.5 + 0.5) + vec3(0.35, 0.34, 0.26) * reefSun;
outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.299, 0.587, 0.114))), 0.18) * reefLight;
outgoingLight *= 1.0 + 0.45 * caustic(vReefWorld, uTime) * smoothstep(-0.15, 0.85, reefDir.y);
outgoingLight *= 1.12 * exp(-vec3(0.030, 0.008, 0.003) * max(0.0, 13.0 - vReefWorld.y));
#include <opaque_fragment>`,
      )
  }
  const update = (t) => {
    time.value = t
    for (const o of scene.children || []) {
      if (!o.isInstancedMesh || o.geometry.parameters?.radius !== 0.55 || o.material.userData.reefLit) continue
      for (const part of [o, ...o.children]) {
        const old = part.geometry
        if (part !== o && old.type === 'BoxGeometry') {
          const { width, depth } = old.parameters
          part.geometry = new T.CylinderGeometry(width * 0.53, width * 0.53, depth, 40).rotateX(Math.PI / 2)
          old.dispose()
        }
        part.material.userData.reefLit = true
        part.material.onBeforeCompile = lightProps
        part.material.needsUpdate = true
      }
    }
  }
  return { update, turtle }
}
