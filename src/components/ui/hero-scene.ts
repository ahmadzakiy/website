import type { Color, Style, Texture } from "@/lib/appearance"

// Draws the Home hero: dunes under an open sky, a galaxy among stars, or a
// robot in still water.
// Every pixel first gets a place on a six-color ramp; the glass, grain or dither
// moves that place, and only then does it become a color. Technique: https://www.sujin.tech/prompts/gradients

type Ramp = readonly [string, string, string, string, string, string]

// From the sky to the deepest shadow. The first color is --page, or the hero shows
// up as a box once it scrolls away from the edges.
export const RAMPS: Record<Color, { light: Ramp; dark: Ramp }> = {
  mono: {
    light: ["#fbfbfd", "#dcdce0", "#b9b9be", "#8b8b91", "#55555b", "#2a2a2e"],
    dark: ["#101113", "#26272b", "#4b4c52", "#7d7e85", "#2d2e32", "#121316"],
  },
  spice: {
    light: ["#f0e7d3", "#f4cfa4", "#e79a55", "#cc5a26", "#8a2c12", "#3f130b"],
    dark: ["#140a07", "#4a160c", "#8f2c14", "#c9551f", "#5a1a0e", "#170907"],
  },
  sea: {
    light: ["#eef3f1", "#c6dedd", "#82b6bd", "#3a7f92", "#174a62", "#0b2536"],
    dark: ["#07131a", "#0d3041", "#17586d", "#4597a6", "#103a4e", "#06121a"],
  },
}

// Stars are small, so the galaxy needs every pixel the screen has.
const MAX_SCALE = { dune: 1.5, galaxy: 2, ocean: 2 }
const DITHER_CELL = 4
const VERTEX_COUNT = 3
const FRAME_MS = 15
// Below 20 frames a second for this many frames in a row, the scene stops moving.
const SLOW_FRAME_MS = 50
const MAX_SLOW_FRAMES = 10
// These draw on the processor. One frame then blocks the page for a third of a second.
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|basic render/i
const MAX_STEP_MS = 50
const MS_PER_SECOND = 1000
const CHANNEL_MAX = 255
// How slowly the push follows the pointer, and how far it goes at most.
const PUSH_FOLLOW_MS = 900
const PUSH_EASE_MS = 700
const PUSH_STRENGTH = 0.3
const PUSH_MAX = 0.06
const PUSH_SETTLED = 0.0003
// Where the tallest dune ends, in the shader's own units.
const DUNE_TOP = 0.47
const DUNE_AREA = { min: 0.2, max: 0.5 }

// Also turns the ramp into OKLab, where the middle of a blend stays bright.
const VERTEX = `#version 300 es
uniform vec3 uRamp[6];
flat out vec3 vRamp[6];

vec3 toOklab(vec3 c) {
  c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  vec3 l = pow(vec3(
    dot(c, vec3(0.4122214708, 0.5363325363, 0.0514459929)),
    dot(c, vec3(0.2119034982, 0.6806995451, 0.1073969566)),
    dot(c, vec3(0.0883024619, 0.2817188376, 0.6299787005))), vec3(1.0 / 3.0));
  return vec3(
    dot(l, vec3(0.2104542553, 0.7936177850, -0.0040720468)),
    dot(l, vec3(1.9779984951, -2.4285922050, 0.4505937099)),
    dot(l, vec3(0.0259040371, 0.7827717662, -0.8086757660)));
}

void main() {
  for (int i = 0; i < 6; i++) vRamp[i] = toOklab(uRamp[i]);
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uSize;
uniform float uScale; // dune units per canvas height
uniform bool uDither;
uniform float uGrain;
uniform bool uGlass;
uniform bool uGalaxy;
uniform bool uOcean;
uniform bool uDark;
uniform float uTime; // the dunes only move with the pointer
flat in vec3 vRamp[6];
uniform vec4 uPush; // where the pointer pushes, and which way

float hash(vec2 p) {
  uvec2 v = uvec2(p) * uvec2(1597334673u, 3812015801u);
  uint n = (v.x ^ v.y) * 1597334673u;
  n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return float(n) / 4294967295.0;
}

float bayer(uvec2 p) {
  uint x = p.x ^ p.y, y = p.y, v = 0u;
  for (uint i = 0u; i < 3u; i++) {
    v = (v << 2) | (((x >> i) & 1u) << 1) | ((y >> i) & 1u);
  }
  return (float(v) + 0.5) / 64.0;
}

vec3 toRgb(vec3 lab) {
  vec3 l = vec3(
    lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
    lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
    lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z);
  l = l * l * l;
  vec3 c = clamp(vec3(
    dot(l, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(l, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(l, vec3(-0.0041960863, -0.7034186147, 1.7076147010))), 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

float hill(float x, float peak, float height, float width) {
  float d = (x - peak) / width;
  return height * exp(-d * d * (d > 0.0 ? 1.5 : 0.7));
}

// The crest that winds down from a peak: lit sand on one side, shadow on the other.
float crest(float y, float peak, float top, float width) {
  float drop = max(top - y, 0.0);
  return peak + width * drop * (1.2 * sin(drop * 7.5) + 0.55);
}

float cloud(vec2 p) {
  float sum = 0.0, part = 0.5;
  for (int i = 0; i < 4; i++) {
    vec2 cell = floor(p) + 512.0, f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    sum += part * mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), f.x), f.y);
    p = p * 2.03 + 17.0;
    part *= 0.5;
  }
  return sum;
}

vec2 turned(vec2 p, float angle) {
  return vec2(p.x * cos(angle) - p.y * sin(angle), p.x * sin(angle) + p.y * cos(angle));
}

// At most one star per square of sky, never smaller than a canvas pixel.
float star(vec2 p, float square) {
  vec2 cell = floor(p / square) + 64.0;
  if (hash(cell) < 0.7) return 0.0;
  vec2 at = (cell - 64.0 + 0.2 + 0.6 * vec2(hash(cell + 200.0), hash(cell + 400.0))) * square;
  float radius = max(0.0011 + 0.0016 * pow(hash(cell + 900.0), 4.0), 0.75 * uScale / uSize.y);
  return (0.35 + 0.65 * hash(cell + 700.0)) * smoothstep(radius, radius * 0.4, distance(p, at));
}

// A disc seen from the side. Two arms wind out of a bright core, with dust between them.
float galaxy(vec2 p, float width) {
  vec2 q = turned((p - vec2(width * 0.5, 0.33)) / clamp(width * 0.70, 0.46, 1.20), -0.16);
  q.y /= 0.36;
  float r = length(q);
  vec2 disc = turned(q, uTime * 0.06);
  vec2 along = turned(disc, 4.2 * log(r + 0.16));
  float dust = cloud(disc * 6.0);
  float streaks = cloud(along * 7.0 + 40.0);
  float arm = 0.5 + 0.5 * cos(2.0 * atan(along.y, along.x) + (dust - 0.5) * 1.6);
  arm = smoothstep(0.25, 1.0, arm);
  float light = exp(-r * 1.9) * (0.10 + 1.9 * arm * (0.35 + 1.2 * streaks * streaks));
  light *= 1.0 - 0.45 * smoothstep(0.48, 0.70, dust) * smoothstep(0.10, 0.30, r);
  light += 3.2 * exp(-r * r * 90.0) + 0.9 * exp(-r * 9.0);
  light += 1.6 * star(disc + 2.0, 0.045) * (0.3 + arm) * smoothstep(0.1, 0.3, r);
  return light * smoothstep(1.15, 0.65, r);
}

// x is the place on the ramp, y is extra glow in dark mode. Light on the water is pale
// on a light page and bright on a dark one.
vec2 lit(float t, float shine) {
  return vec2(mix(t, uDark ? 0.6 : 0.03, shine), shine);
}

// "TARS" in dots, reading upwards. p runs from the foot of the T, in dots.
float label(vec2 p) {
  if (p.x < 0.0 || p.x >= 5.0 || p.y < 0.0 || p.y >= 15.0) return 0.0;
  int row = int(p.x), column = int(p.y);
  if (column % 4 == 3) return 0.0;
  int letter = int[4](29842, 11245, 27565, 14478)[column / 4];
  return float((letter >> (14 - row * 3 - column % 4)) & 1);
}

// One slab of the robot, leaning around its own middle. The middle slab carries the
// screen. Paints over what is there: x and y as in lit(), z is how much it covers.
vec3 slab(vec3 behind, vec2 p, float x, float lean, float wide, bool middle, float pixel) {
  const float SIDE = 0.045;
  vec2 q = turned(p - vec2(x, 0.5), lean);
  float edge = max(abs(q.x + SIDE * 0.5) - wide - SIDE * 0.5, abs(q.y) - 0.5);
  float cover = uDither ? step(edge, 0.0) : smoothstep(0.7 * pixel, -0.7 * pixel, edge);
  if (cover == 0.0) return behind;

  // Steel, black glass and gaps. Dither gets tones that need no dots, or the robot
  // dissolves into the water.
  float steel = uDark ? (uDither ? 0.601 : 0.47 + 0.10 * q.y) : (uDither ? 0.601 : 0.66 - 0.12 * q.y);
  float black = uDark ? 0.03 : 1.0;
  float shade = uDark ? 0.201 : 0.801;

  float gap = min(abs(q.y + 0.10), min(abs(q.y - 0.36), abs(q.y + 0.40)));
  if (middle) gap = min(gap, abs(q.x));
  else gap = min(gap, abs(q.y - 0.13));
  float thin = max(0.009, 0.5 * pixel);
  float line = uDither ? 0.0 : smoothstep(thin + 0.5 * pixel, thin - 0.5 * pixel, gap);
  // The plates have finer ones between them.
  float fine = abs(abs(q.x) - wide * (middle ? 0.5 : 0.0));
  if (!uDither) line = max(line, 0.45 * smoothstep(thin + 0.5 * pixel, thin - 0.5 * pixel, fine));

  float t = mix(steel, shade, line);
  float glow = uDark ? 0.30 * (1.0 - line) : 0.0;
  if (middle && (abs(q.y - 0.265) < 0.075 || abs(q.y + 0.29) < 0.055)) {
    t = black;
    glow = 0.0;
  }
  if (middle && !uDither) {
    float dot_ = label((q - vec2(-wide + 0.004, -0.010)) / 0.0115);
    t = mix(t, uDark ? 0.0 : 0.05, dot_);
    glow *= 1.0 - dot_;
  }
  if (q.x < -wide) {
    t = shade;
    glow = 0.0;
  }
  return vec3(mix(behind.xy, vec2(t, glow), cover), max(behind.z, cover));
}

// A nod to TARS from Interstellar, wading: the outer slabs step one way, the middle
// one the other. 0 is where it stands, 1 its top.
vec3 robot(vec2 p, float tall) {
  float pixel = uScale / uSize.y / tall;
  vec3 parts = slab(vec3(0.0), p, -0.196, -0.075, 0.070, false, pixel);
  parts = slab(parts, p, 0.0, 0.060, 0.128, true, pixel);
  return slab(parts, p, 0.212, -0.075, 0.070, false, pixel);
}

// An empty room with still water for a floor. raw is the place before the glass bends
// it: the robot stands in front of the glass, or the ribs would cut it to pieces.
// z is 1 on the robot.
vec3 ocean(vec2 raw, vec2 sky, vec2 push, float width) {
  const float LEVEL = 0.37;
  vec2 stand = vec2(width * 0.78, 0.250);
  float tall = 0.150;
  vec2 at = (raw - stand) / tall;
  bool close = abs(at.x) < 0.5 && abs(at.y) < 1.1;
  vec3 body = close && at.y > 0.0 ? robot(at + vec2(0.0, 0.05), tall) : vec3(0.0);

  float d = LEVEL - sky.y;
  float mist = (uDark ? 0.30 : 0.20) * exp(-abs(d) / 0.055) - (uDither ? 0.012 : 0.0);
  if (d < 0.0) return vec3(mix(vec2(mist, 0.0), body.xy, body.z), step(0.5, body.z));

  float near = smoothstep(0.0, 0.30, d);
  float ripple = cloud(vec2((sky.x + push.x) * 2.4 + uTime * 0.03, 2.4 / (d + 0.06) - push.y * 9.0 + uTime * 0.18)) - 0.47;

  // Rings run out over the flat water from where the robot stands.
  float far = 1.0 / max(d, 0.004);
  float foot = 1.0 / (LEVEL - stand.y);
  float away = 0.18 * length(vec2((sky.x + push.x * near - stand.x) * far / 0.75, far - foot));
  float ring = sin(away * 30.0 - uTime * 1.1) * exp(-away * 2.6) * smoothstep(0.03, 0.12, away) * smoothstep(0.01, 0.05, d);

  // Pale and bright far away, deeper where you look down into it.
  float deep = uDark ? mix(0.16, 0.05, near) : mix(0.14, 0.60, near);
  float t = mix(mist, deep, mix(0.25, 0.70, near));
  t += ripple * (uDark ? 0.22 : 0.42) * smoothstep(0.0, 0.12, d) + ring * (uDark ? 0.16 : 0.26);
  float shine = 0.75 * smoothstep(0.35, 0.80, ring) + 0.45 * exp(-d / 0.0035);
  vec2 water = lit(t, shine);

  if (close && at.y <= 0.0) {
    // Thin slices slide sideways, further apart the closer they are to you.
    float slip = cloud(vec2(raw.x * 9.0, raw.y * 85.0 + uTime * 0.9)) - 0.47;
    vec2 under = vec2(at.x + (slip * 0.42 + ripple * 0.25) * smoothstep(0.0, 0.7, -at.y), -at.y * 1.05 + 0.05);
    vec3 mirrored = robot(under, tall);
    water = mix(water, mirrored.xy * vec2(1.0, 0.4), mirrored.z * mix(0.85, 0.20, -at.y) * (1.0 - 0.6 * shine));
  }
  return vec3(mix(water, body.xy, body.z), step(0.5, body.z));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float aspect = uSize.x / uSize.y;
  vec2 raw = uv * vec2(aspect, 1.0) * uScale;

  // Ribbed glass: every rib shows a wider piece of the picture than it covers.
  float rib = clamp(aspect * uScale / 28.0, 0.028, 0.06) / uScale / aspect;
  float across = fract(uv.x / rib);
  if (uGlass) uv.x += (across - 0.5) * rib * 2.2;

  // The pointer drags the picture along, and it settles back. The sky, the sun and the stars stay put.
  vec2 sky = uv * vec2(aspect, 1.0) * uScale;
  vec2 away = (uv - uPush.xy) * vec2(aspect, 1.0);
  bool wide = uGalaxy || uOcean;
  uv -= uPush.zw * (wide ? 1.6 : 1.0) * exp(-dot(away, away) * (wide ? 6.0 : 16.0));

  vec2 p = uv * vec2(aspect, 1.0) * uScale;
  float width = aspect * uScale;
  float noise = uGrain * (hash(gl_FragCoord.xy) - 0.5);

  // Dither cells are easy to see, so its sky is plain where the text is.
  float t = 0.27 * exp(-max(sky.y - 0.40, 0.0) * (uDither ? 20.0 : 2.6)) + (uDither ? -0.012 : 0.02);
  // On a narrow screen the text is above the sun, so the sun is smaller and lower.
  float room = clamp(width / 1.8, 0.4, 1.0);
  float sun = distance(sky, vec2(width * 0.8, 0.475 - 0.09 * (1.0 - room))) / room;
  t += 0.07 * exp(-sun * sun * (uDither ? 60.0 : 12.0));
  t += 0.17 * smoothstep(0.1315, 0.1285, sun);
  t += noise * 0.12;

  for (int i = 0; i < 4 && !wide; i++) {
    float layer = float(i);
    float x = p.x + layer * 0.63;
    float a = x * 1.5 + layer * 2.1;
    float b = x * 3.3 + layer * 4.0;
    float top = 0.40 - 0.095 * layer + 0.045 * sin(a) + 0.028 * sin(b);
    top += i == 1 ? hill(p.x, width * 0.86, 0.13, 0.38) : 0.0;
    top += i == 2 ? hill(p.x, width * 0.24, 0.20, 0.42) : 0.0;
    float depth = top - p.y;
    if (depth <= 0.0) continue;

    float soft = 0.02 + 0.25 * depth;
    float shade = clamp(-0.15 * cos(a) - 0.2 * cos(b), -0.06, 0.2);
    if (i == 1) shade = mix(-0.08, 0.24, smoothstep(-soft, soft, p.x - crest(p.y, width * 0.86, 0.44, 0.38)));
    if (i == 2) shade = mix(-0.12, 0.26, smoothstep(-soft, soft, p.x - crest(p.y, width * 0.24, 0.41, 0.42)));
    t = 0.36 + 0.10 * layer + shade + 0.35 * depth * exp(-depth * 5.0) - 0.10 * exp(-depth * 70.0);
    t += noise * (0.14 + 0.04 * layer);
  }

  // The sand runs out into the page below.
  float fade = p.y / 0.17;
  float glow = 0.0;
  bool inFront = false;
  if (uOcean) {
    vec3 sea = ocean(raw, sky, p - sky, width);
    inFront = sea.z > 0.5;
    fade = p.y / 0.09;
    t = sea.x + noise * (inFront ? 0.08 : 0.20) * smoothstep(0.0, 0.2, sea.x);
    if (uDark) glow = 0.26 * sea.y;
  }
  if (uGalaxy) {
    // Stars keep away from the text and the navbar.
    float open = 1.0 - smoothstep(0.86, 0.89, gl_FragCoord.y / uSize.y);
    vec2 text = (gl_FragCoord.xy / uSize - vec2(0.5, 0.64)) / vec2(0.42 / clamp(aspect, 0.5, 1.0), 0.30);
    // The disc passes behind the text, so it is fainter there.
    vec2 lines = (sky - vec2(width * 0.5, 0.63)) / vec2(clamp(width * 0.45, 0.27, 0.68), 0.23);
    float calm = (uDark ? 0.6 : uDither ? 1.0 : 0.92) * exp(-pow(dot(lines, lines), 3.0));
    float light = galaxy(p, width) * (1.0 - calm) + 1.8 * star(sky, 0.05) * open * smoothstep(1.0, 1.3, length(text)) * (1.0 - calm);
    // Dark ramps are brightest at 0.6, light ramps are deepest at 1.
    t = (uDark ? 0.60 : 0.88) * (1.0 - exp(-1.7 * light));
    // The core and the stars shine brighter than the ramp goes.
    if (uDark) glow = 0.30 * smoothstep(0.9, 3.0, light);
    t += noise * 0.22 * smoothstep(0.0, 0.25, t);
  }
  // Each rib has a bright side and a shaded side. Plain sky shows neither.
  if (uGlass && !inFront) {
    float shine = 0.10 * smoothstep(0.5, 1.0, across) - 0.07 * smoothstep(0.35, 0.0, across);
    t += shine * smoothstep(0.08, 0.40, t);
  }
  t = clamp(t, 0.0, 1.0) * 5.0;
  if (uDither) {
    float cell = bayer(uvec2(gl_FragCoord.xy));
    int index = int(clamp(floor(t + cell), 0.0, 5.0));
    color = vec4(toRgb(vRamp[index] + vec3(glow, 0.0, 0.0)), 1.0) * step(cell, fade);
    return;
  }
  int index = int(min(floor(t), 4.0));
  float alpha = smoothstep(0.0, 1.0, fade + noise * 0.5);
  color = vec4(toRgb(mix(vRamp[index], vRamp[index + 1], smoothstep(0.0, 1.0, t - float(index))) + vec3(glow, 0.0, 0.0)), 1.0) * alpha;
}`

const HEX_CHANNEL = /[\da-f]{2}/gi
const toChannels = (hex: string) =>
  (hex.match(HEX_CHANNEL) ?? []).map((channel) => Number.parseInt(channel, 16) / CHANNEL_MAX)

// The browser flag alone misses some software renderers, so look at the name as well.
function createContext(canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    failIfMajorPerformanceCaveat: true,
    preserveDrawingBuffer: still,
  })
  const info = gl?.getExtension("WEBGL_debug_renderer_info")
  const renderer = gl?.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  return SOFTWARE_RENDERER.test(renderer) ? null : gl
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      return
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : undefined
}

const limitPush = (value: number) => Math.min(PUSH_MAX, Math.max(-PUSH_MAX, value))

// A slow follower of the pointer. It pushes while it catches up, then lets go.
function createPush() {
  const push = { x: 0, y: 0, dx: 0, dy: 0 }
  let pointer: { x: number; y: number } | undefined
  return {
    move(x: number, y: number) {
      if (!pointer) {
        push.x = x
        push.y = y
      }
      pointer = { x, y }
    },
    // Returns false once the picture is back in place.
    step(elapsed: number) {
      if (!pointer) {
        return false
      }
      const follow = 1 - Math.exp(-elapsed / PUSH_FOLLOW_MS)
      const ease = 1 - Math.exp(-elapsed / PUSH_EASE_MS)
      push.x += (pointer.x - push.x) * follow
      push.y += (pointer.y - push.y) * follow
      push.dx += (limitPush((pointer.x - push.x) * PUSH_STRENGTH) - push.dx) * ease
      push.dy += (limitPush((pointer.y - push.y) * PUSH_STRENGTH) - push.dy) * ease
      return (
        Math.hypot(pointer.x - push.x, pointer.y - push.y) * PUSH_STRENGTH > PUSH_SETTLED ||
        Math.hypot(push.dx, push.dy) > PUSH_SETTLED
      )
    },
    toUniform: () => [push.x, push.y, push.dx, push.dy] as const,
  }
}

type HeroSceneOptions = {
  style: Style
  color: Color
  texture: Texture
  dark: boolean
  // The picture stays below this element, so text never sits on it.
  content: Element
  still: boolean
}

// Returns a function that removes the scene, at once or with a fade. Returns undefined
// without WebGL 2 or without a graphics chip.
export function startHeroScene(
  parent: HTMLElement,
  { style, color, texture, dark, content, still }: HeroSceneOptions,
) {
  const dither = texture === "dither"
  const canvas = document.createElement("canvas")
  const gl = createContext(canvas, still)
  const program = gl ? createProgram(gl) : undefined
  if (!(gl && program)) {
    return
  }
  if (dither) {
    canvas.style.imageRendering = "pixelated"
  }
  parent.append(canvas)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const size = uniform("uSize")
  const time = uniform("uTime")
  const scale = uniform("uScale")
  const pushUniform = uniform("uPush")
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program)
  gl.uniform1i(uniform("uDither"), dither ? 1 : 0)
  gl.uniform1f(uniform("uGrain"), texture === "grain" ? 1 : 0)
  gl.uniform1i(uniform("uGlass"), texture === "glass" ? 1 : 0)
  gl.uniform1i(uniform("uGalaxy"), style === "galaxy" ? 1 : 0)
  gl.uniform1i(uniform("uOcean"), style === "ocean" ? 1 : 0)
  gl.uniform1i(uniform("uDark"), dark ? 1 : 0)
  gl.uniform3fv(uniform("uRamp"), RAMPS[color][dark ? "dark" : "light"].flatMap(toChannels))

  const push = createPush()
  let visible = true
  let frame = 0
  let previous = 0
  let slowFrames = 0

  const draw = (now: number) => {
    gl.uniform1f(time, now / MS_PER_SECOND)
    gl.uniform4f(pushUniform, ...push.toUniform())
    gl.drawArrays(gl.TRIANGLES, 0, VERTEX_COUNT)
  }

  const resize = () => {
    const box = parent.getBoundingClientRect()
    if (box.width === 0 || box.height === 0) {
      return
    }
    // One canvas pixel per dither cell. The browser scales it up with hard edges.
    const density = dither ? 1 / DITHER_CELL : Math.min(window.devicePixelRatio, MAX_SCALE[style])
    canvas.width = Math.ceil(box.width * density)
    canvas.height = Math.ceil(box.height * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(size, canvas.width, canvas.height)
    const below = (box.bottom - content.getBoundingClientRect().bottom) / box.height
    gl.uniform1f(scale, DUNE_TOP / Math.min(DUNE_AREA.max, Math.max(DUNE_AREA.min, below)))
    draw(previous)
  }

  const loop = (now: number) => {
    const elapsed = now - previous
    if (elapsed < FRAME_MS) {
      frame = requestAnimationFrame(loop)
      return
    }
    previous = now
    slowFrames = elapsed > SLOW_FRAME_MS ? slowFrames + 1 : 0
    const moving = push.step(Math.min(elapsed, MAX_STEP_MS)) || (style !== "dune" && !still)
    draw(now)
    frame = moving && slowFrames < MAX_SLOW_FRAMES ? requestAnimationFrame(loop) : 0
  }

  const wake = () => {
    if (frame === 0 && slowFrames < MAX_SLOW_FRAMES) {
      frame = requestAnimationFrame(loop)
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!visible || event.pointerType === "touch") {
      return
    }
    const box = parent.getBoundingClientRect()
    push.move((event.clientX - box.left) / box.width, 1 - (event.clientY - box.top) / box.height)
    wake()
  }

  const sizes = new ResizeObserver(resize)
  sizes.observe(parent)
  sizes.observe(content)
  resize()

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    cancelAnimationFrame(frame)
    frame = 0
    if (entry.isIntersecting) {
      wake()
    }
  })
  if (!still) {
    visibility.observe(parent)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
  }

  const remove = () => {
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    canvas.remove()
  }

  return (fadeMs = 0) => {
    cancelAnimationFrame(frame)
    sizes.disconnect()
    visibility.disconnect()
    window.removeEventListener("pointermove", onPointerMove)
    if (fadeMs === 0) {
      remove()
      return
    }
    // The last frame stays on top of the next scene and fades away.
    canvas.style.zIndex = "1"
    canvas.animate(
      { opacity: 0 },
      { duration: fadeMs, easing: "ease", fill: "forwards" },
    ).onfinish = remove
  }
}
