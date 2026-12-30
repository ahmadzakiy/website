import type { Color, Style, Texture } from "@/lib/appearance"

// Draws the Home hero: dunes under an open sky, a galaxy among stars, or a
// robot in still water.
// Every pixel first gets a place on a six-color ramp; grain and dither move
// that place before it becomes a color, ASCII turns it into a
// character, and Film adds light and mist to the color itself. Technique: https://www.sujin.tech/prompts/gradients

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
// Film is soft and drawn twice, so it needs fewer pixels.
const FILM_SCALE = 1.5
const DITHER_CELL = 4
// CSS pixels per dot of a character.
const ASCII_DOT = 1
const VERTEX_COUNT = 3
// Every frame of a 60, 90 or 100 Hz screen, and every second one of a faster screen.
const FRAME_MS = 9
// Below 20 frames a second for this many frames in a row, the scene stops moving.
const SLOW_FRAME_MS = 50
const MAX_SLOW_FRAMES = 10
// When frames come later than this on average, the scene is drawn with fewer pixels.
const LATE_FRAME_MS = 24
const LATE_WINDOWS = 2
const WINDOW_FRAMES = 40
const SOFT = 0.6
const WORTH_IT = 0.85
// These draw on the processor. One frame then blocks the page for a third of a second.
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|basic render/i
const MAX_STEP_MS = 50
const MS_PER_SECOND = 1000
const CHANNEL_MAX = 255
// The wind over the dunes. A gust follows the pointer, gets stronger as it moves faster,
// and dies down in about three seconds.
const WIND_SPEED = 0.22
const GUST_SPEED = 1.5
const GUST_STRENGTH = 5
const GUST_FOLLOW_MS = 900
const GUST_EASE_MS = 700
// Far enough from 0 that the wind can blow back to the left.
const WIND_START = 500
// The galaxy turns once in about 16 seconds under the pointer, and takes a moment to get there.
const SPIN_SPEED = 0.34
const SPIN_EASE_MS = 900
// A moving pointer touches the water twice a second. The shader fades each ring in 3 seconds,
// so 6 are enough.
const DROP_COUNT = 6
const DROP_EVERY_MS = 500
const LONG_AGO = -100
// Where the tallest dune ends, in the shader's own units.
const DUNE_TOP = 0.47
// Where the rock alien floats: below the navbar, at the right, in CSS pixels.
const NAVBAR_BOTTOM = 88
const ALIEN_SIZE = { min: 50, phone: 110, max: 190 }
// As parts of the width of the hero.
const ALIEN_SHARE = 0.15
const ALIEN_MARGIN = 0.035
// The line with the name, and some air around it.
const IDENTITY_WIDTH = 272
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
#ifdef DITHER
const bool isDither = true;
#else
const bool isDither = false;
#endif
#ifdef ASCII
const bool isAscii = true;
#else
const bool isAscii = false;
#endif
#ifdef GALAXY
const bool isGalaxy = true;
#else
const bool isGalaxy = false;
#endif
#ifdef OCEAN
const bool isOcean = true;
#else
const bool isOcean = false;
#endif
out vec4 color;
vec2 spot; // the canvas pixel to draw: this one, or in ASCII the middle of its character
uniform vec2 uSize;
uniform float uScale; // dune units per canvas height
uniform float uGrain;
uniform bool uDark;
uniform float uTime;
flat in vec3 vRamp[6];
uniform vec3 uPerch; // where the rock alien floats, and how large it is
uniform vec2 uWind; // how far the wind has carried the sand: always, and under the pointer
uniform vec3 uGust; // where the pointer stirs up the sand, and how strongly
uniform float uSpin; // how far the pointer has turned the galaxy
uniform vec3 uDrops[6]; // where the pointer touched the water, and when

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

// Characters as 5 x 5 dots in the bits of a number. A cell is 6 dots wide and 7 high, so
// there is a gap between them.
const vec2 CELL = vec2(6.0, 7.0);
// . : - + = * % # @ from light to dense, for surfaces.
const int SHADES[9] = int[9](4, 131200, 14336, 145536, 459200, 703136, 27070835, 11512810, 15589135);
// | / - \\ for edges, by the direction they run in.
const int EDGES[4] = int[4](4329604, 1118480, 31744, 17043521);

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
vec2 inDisc(vec2 p, float width) {
  return turned((p - vec2(width * 0.5, 0.33)) / clamp(width * 0.70, 0.46, 1.20), -0.16) / vec2(1.0, 0.36);
}

// How bright the star at this place is.
float starlight = 0.0;

float galaxy(vec2 p, float width) {
  vec2 q = inDisc(p, width);
  float r = length(q);
  if (r > 1.15) return 0.0;
  vec2 disc = turned(q, uTime * 0.06 + uSpin);
  vec2 along = turned(disc, 4.2 * log(r + 0.16));
  float dust = cloud(disc * 6.0);
  float streaks = cloud(along * 7.0 + 40.0);
  float arm = 0.5 + 0.5 * cos(2.0 * atan(along.y, along.x) + (dust - 0.5) * 1.6);
  arm = smoothstep(0.25, 1.0, arm);
  float light = exp(-r * 1.9) * (0.10 + 1.9 * arm * (0.35 + 1.2 * streaks * streaks));
  light *= 1.0 - 0.45 * smoothstep(0.48, 0.70, dust) * smoothstep(0.10, 0.30, r);
  light += 3.2 * exp(-r * r * 90.0) + 0.9 * exp(-r * 9.0);
  starlight = 1.6 * star(disc + 2.0, 0.045) * (0.3 + arm) * smoothstep(0.1, 0.3, r);
  light += starlight;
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
  float cover = isDither ? step(edge, 0.0) : smoothstep(0.7 * pixel, -0.7 * pixel, edge);
  if (cover == 0.0) return behind;

  // Steel, black glass and gaps. Dither gets tones that need no dots, or the robot
  // dissolves into the water.
  float steel = uDark ? (isDither ? 0.601 : 0.47 + 0.10 * q.y) : (isDither ? 0.601 : 0.66 - 0.12 * q.y);
  float black = uDark ? 0.03 : 1.0;
  float shade = uDark ? 0.201 : 0.801;

  float gap = min(abs(q.y + 0.10), min(abs(q.y - 0.36), abs(q.y + 0.40)));
  if (middle) gap = min(gap, abs(q.x));
  else gap = min(gap, abs(q.y - 0.13));
  float thin = max(0.009, 0.5 * pixel);
  float line = isDither ? 0.0 : smoothstep(thin + 0.5 * pixel, thin - 0.5 * pixel, gap);
  // The plates have finer ones between them.
  float fine = abs(abs(q.x) - wide * (middle ? 0.5 : 0.0));
  if (!isDither) line = max(line, 0.45 * smoothstep(thin + 0.5 * pixel, thin - 0.5 * pixel, fine));

  float t = mix(steel, shade, line);
  float glow = uDark ? 0.30 * (1.0 - line) : 0.0;
  if (middle && (abs(q.y - 0.265) < 0.075 || abs(q.y + 0.29) < 0.055)) {
    t = black;
    glow = 0.0;
  }
  if (middle && !isDither) {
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

float coverOf(float d, float aa) {
  return isDither ? step(d, 0.0) : 1.0 - smoothstep(-aa, aa, d);
}

// Brightness to ramp place. Dither gets flat tones, or fine detail dissolves.
float tone(float shade) {
  float s = clamp(shade, 0.0, 1.0);
  float t = uDark ? mix(0.05, 0.60, pow(s, 0.75)) : mix(0.94, 0.22, s);
  if (isDither) t = floor(t * 3.0 + 0.5) / 3.0;
  return t;
}

// Paints one part over what is there: x and y as in lit(), z is how much it covers.
vec3 paint(vec3 behind, float shade, float cover) {
  return vec3(mix(behind.xy, vec2(tone(shade), 0.0), cover), max(behind.z, cover));
}

// Thin streaks of sand on the wind, along the slope of a dune. phase only grows to the
// right, and stays positive, or the noise breaks.
float blown(float x, float depth, float phase) {
  return smoothstep(0.47, 0.74, cloud(vec2(phase - x * 3.0, depth * (isDither || isAscii ? 16.0 : 64.0) + x * 1.5)));
}

// The middle of the sandworm's body, from under the sand up to the mouth.
vec2 spine(float s) {
  return mix(mix(vec2(1.02, -0.22), vec2(0.70, 0.40), s), mix(vec2(0.70, 0.40), vec2(0.04, 0.34), s), s);
}

// The top of the sand that the worm pushes up: highest where the body goes under, lower
// beside the mouth, and flat again further out.
float heap(float x, float height, float seed) {
  float d = (x - 0.25) / 0.80, left = (x + 0.44) / 0.17, right = (x - 0.90) / 0.27;
  float piled = height * exp(-d * d) + 0.12 * exp(-left * left) + 0.25 * exp(-right * right);
  return piled - 0.16 + 0.07 * (cloud(vec2(x * 8.0 + seed, seed)) - 0.47);
}

// Sand on the heap: the slopes of the dune behind it, steeper. Far from the worm and
// deep below the top it is the dune itself, so the heap has no edge.
float heaped(float sand, vec2 q, float top) {
  float d = (q.x - 0.25) / 0.80;
  float depth = max(top - q.y, 0.0);
  float slope = clamp(d, -1.0, 1.0) * 0.20 - (uDark ? -0.12 : 0.13) * exp(-depth * 16.0);
  return sand + slope * exp(-d * d * 1.4) * exp(-depth * 5.0);
}

// How far the ragged lip sticks out at an angle around the mouth.
float ragged(float angle) {
  float tips = 0.0;
  for (int i = 0; i < 4; i++) {
    float at = float[4](1.75, 3.05, 4.55, 0.35)[i];
    tips += float[4](1.0, 0.7, 0.8, 0.4)[i] * pow(max(cos(angle - at), 0.0), 22.0);
  }
  return 0.415 + 0.062 * tips + 0.05 * (cloud(vec2(cos(angle), sin(angle)) * 4.0 + 9.0) - 0.47);
}

#ifdef FILM
// What film() has to know about the picture: which dune shows here (-1 is none), how far
// below its crest, and whether the worm, the alien or the robot covers it.
float dune = -1.0, below = 0.0, object = 0.0;
// How far the closest hard edge is: the crest of the big dune, or anything on the worm.
// The lens blurs the other crests.
float hard = 1e3;
// How far out of focus this place is: 0 is sharp, 1 is far behind, -1 is close to you.
float focus = 0.0;
#endif

// A nod to Shai-hulud from Dune: a sandworm that breaks out of the big dune, with a
// mouth wider than its body. sand is the dune behind it. x is the place on the ramp, y
// is 1 on the worm. The light comes from the side that lights the dunes.
vec2 worm(float sand, vec2 p, float width, float noise) {
  // Smaller on a narrow screen, or the mouth fills half of it.
  float tall = 0.30 * clamp(width / 0.75, 0.6, 1.0);
  const vec2 MOUTH = vec2(0.0, 0.335);
  const float OPEN = 0.350;
  vec2 q = (p - vec2(width * 0.10 + 0.40 * tall, 0.185)) / tall;
  if (abs(q.x - 0.25) > 2.0 || q.y < -1.0 || q.y > 1.1) return vec2(sand, 0.0);
  float pixel = uScale / uSize.y / tall;
  float side = uDark ? 1.0 : -1.0;
  vec3 sun = normalize(vec3(0.60 * side, 0.62, 0.50));
  float t = sand;

  // Its shadow on the sand, then the far edge of the hole.
  vec2 shadow = (q - vec2(0.25 - 0.95 * side, -0.02)) / vec2(0.45, 0.13);
  t += (uDark ? -0.14 : 0.20) * exp(-dot(shadow, shadow) * 1.6);
  float back = heap(q.x, 0.12, 3.0);
  float around = (q.x - 0.25) / 0.85;
  t += (uDark ? -0.10 : 0.13) * exp(-around * around * 1.2) * exp(-max(q.y - back, 0.0) * 9.0);
  t = mix(t, heaped(sand, q, back), smoothstep(-pixel, pixel, back - q.y));

  // Most of the sand around it has no worm on it, only the heap.
  if (q.x < -0.55 || q.x > 1.35 || q.y > 0.90) {
    float low = heap(q.x, 0.09, 0.0);
    return vec2(mix(t, heaped(sand, q, low), smoothstep(-0.035, 0.0, low - q.y + 0.03 * noise)), 0.0);
  }

  // The closest place on the spine.
  float s = 0.0, away = 1e3;
  vec2 middle = vec2(0.0), from = spine(0.0);
  for (int i = 1; i <= 12; i++) {
    vec2 to = spine(float(i) / 12.0), along = to - from;
    float h = clamp(dot(q - from, along) / dot(along, along), 0.0, 1.0);
    float d = distance(q, from + along * h);
    if (d < away) {
      away = d;
      middle = from + along * h;
      s = (float(i) - 1.0 + h) / 12.0;
    }
    from = to;
  }

  // The hide lies in rings, and every ring hangs over the one behind it.
  const float RINGS = 11.0;
  float hide = isDither ? 0.47 : cloud(q * 9.0 + 5.0);
  float thick = mix(0.21, 0.385, smoothstep(0.1, 1.0, s)) + 0.014 * (1.0 - fract(s * RINGS)) + 0.02 * (hide - 0.47);
  vec2 n = (q - middle) / thick;
  float facing = sqrt(max(1.0 - dot(n, n), 0.0));
  float ring = fract(s * RINGS + 0.9 * facing);
  float light = 0.14 + 0.78 * max(dot(vec3(n, facing), sun), 0.0);
  light *= 0.72 + 0.60 * hide;
  light *= 1.0 - 0.60 * smoothstep(0.55, 1.0, ring);
  light += 0.12 * smoothstep(0.30, 0.02, ring);
  vec3 shape = paint(vec3(t, 0.0, 0.0), light, coverOf(away - thick, pixel));

  // The lip: a ragged edge around a round mouth. It faces inwards, so the part
  // across from the sun catches the light.
  vec2 m = q - MOUTH;
  float r = length(m);
  float angle = atan(m.y, m.x);
  vec2 outward = m / max(r, 1e-4);
  float edge = ragged(angle);
  float rim = smoothstep(0.75, 1.0, (r - OPEN) / (edge - OPEN));
#ifdef FILM
  hard = min(hard, tall * min(away - thick, r - edge));
#endif
  float fold = cloud(vec2(outward * 9.0 + 20.0));
  light = mix(0.44 - 0.26 * dot(outward, sun.xy), 0.48 + 0.34 * dot(outward, sun.xy), rim);
  light *= isDither ? 1.0 : (0.62 + 0.45 * fold + 0.35 * hide);
  shape = paint(shape, light, coverOf(r - edge, pixel));

  // Thin teeth stand close together all around, and point into a black throat.
  float mouth = coverOf(r - OPEN, pixel);
  float deep = (OPEN - r) / OPEN;
  shape = paint(shape, 0.13 * smoothstep(0.45, 0.0, deep), mouth);
  float lower = 0.72 - 0.40 * dot(outward, sun.xy);
  // You look in from the left, so more of the teeth shows on that side.
  float seen = 0.26 + 0.17 * max(dot(outward, vec2(-0.75, -0.66)), 0.0);
  for (int i = 1; i >= 0; i--) {
    float row = float(i);
    float count = 74.0 - 10.0 * row;
    float at = (angle / 6.28319 + 0.5) * count + 0.5 * row + 5.0 * deep * (hash(vec2(row, 3.0)) - 0.5);
    float size = 0.75 + 0.40 * hash(vec2(mod(floor(at), count), 40.0 + row));
    float reach = (deep - 0.13 * row) / (seen * size);
    float tooth = smoothstep(0.05, 0.45, 1.0 - 0.85 * reach - abs(fract(at) - 0.5) * 2.0);
    if (isDither) tooth = 1.0 - row;
    light = lower * (1.0 - 0.45 * row) * (0.80 + 0.30 * reach);
    shape = paint(shape, light, mouth * tooth * step(0.0, reach) * step(reach, 1.0));
  }

  // Sand falls off the upper lip, and runs off the body close to the ground.
  float front = heap(q.x, 0.09, 0.0);
  float fall = smoothstep(0.56, 0.72, cloud(vec2(q.x * 34.0, q.y * 1.6 + 7.0 + uTime * 0.55)));
  fall *= mouth * smoothstep(-0.25, 0.30, m.y) * (isDither ? 0.0 : 0.55);
  float spill = smoothstep(0.30, 0.0, q.y - front) * smoothstep(0.34, 0.62, cloud(vec2(q.x * 26.0, q.y * 3.0 + uTime * 0.30)));
  shape.x = mix(shape.x, sand, max(fall, 0.75 * spill * (1.0 - mouth)));
  // It is darkest where it goes into the ground.
  shape.x += (uDark ? -0.10 : 0.14) * smoothstep(0.14, 0.0, q.y - front) * (1.0 - mouth);

  t = mix(t, shape.x + noise * 0.16, shape.z);
  float buried = smoothstep(-0.035, 0.0, front - q.y + 0.03 * noise);
  t = mix(t, heaped(sand, q, front), buried);
  float covered = step(0.5, shape.z * (1.0 - buried));
#ifdef FILM
  // The mouth is sharp, and the body runs out of focus towards its end.
  if (covered > 0.5) focus = r < edge ? 0.0 : 0.45 * (1.0 - s);
#endif
  return vec2(t, covered);
}

// Distance to a shape without dents, negative inside. Its corners go around clockwise.
float hull(vec2 p, vec2 corners[11], int count) {
  float d = -1e3;
  for (int i = 0; i < count; i++) {
    vec2 a = corners[i], along = corners[(i + 1) % count] - a;
    d = max(d, dot(p - a, normalize(vec2(-along.y, along.x))));
  }
  return d;
}

// One round piece of stone between two joints.
vec3 bone(vec3 behind, vec2 q, vec2 a, vec2 b, float r, float bright, float pixel) {
  vec2 along = b - a;
  vec2 away = q - a - along * clamp(dot(q - a, along) / dot(along, along), 0.0, 1.0);
  float facing = sqrt(max(1.0 - dot(away, away) / (r * r), 0.0));
  float light = 0.08 + 1.10 * max(dot(vec3(away / r, facing), vec3(-0.50, 0.62, 0.60)), 0.0);
  light *= 0.55 + 0.45 * smoothstep(0.0, 0.7, facing);
  light *= isDither ? 1.0 : 0.80 + 0.42 * cloud(q * 26.0);
  return paint(behind, bright * light, coverOf(length(away) - r, pixel));
}

// Three thick fingers around a palm. They point along dir.
vec3 hand(vec3 behind, vec2 q, vec2 palm, vec2 dir, float size, float bright, float pixel) {
  vec2 across = vec2(-dir.y, dir.x);
  for (int i = 0; i < 3; i++) {
    float turn = float(i) - 1.0;
    vec2 root = palm + (across * turn * 0.030 + dir * 0.012) * size;
    vec2 tip = palm + (across * turn * 0.062 + dir * (0.092 - 0.016 * abs(turn))) * size;
    behind = bone(behind, q, root, tip, 0.0200 * size, bright, pixel);
  }
  return bone(behind, q, palm - dir * 0.012 * size, palm + dir * 0.014 * size, 0.036 * size, bright, pixel);
}

vec3 leg(vec3 behind, vec2 q, vec2 hip, vec2 knee, vec2 palm, float size, float bright, float pixel) {
  vec2 foot = vec2(palm.x, palm.y - 0.075 * size);
  float under = length((q - foot) / vec2(0.085, 0.026) / size);
  behind.x = mix(behind.x, tone(0.10), 0.6 * smoothstep(1.2, 0.3, under) * behind.z);
  behind = hand(behind, q, palm, vec2(0.0, -1.0), size, bright, pixel);
  behind = bone(behind, q, knee, palm + vec2(0.0, 0.030 * size), 0.031 * size, bright, pixel);
  return bone(behind, q, hip, knee, 0.036 * size, bright, pixel);
}

// A hollow in the stone: its near wall is dark, its far wall catches the light.
float crater(float light, vec2 q, vec2 at, vec2 size) {
  vec2 d = (q - at) / size;
  float r = length(d);
  float inside = smoothstep(1.10, 0.85, r);
  return light * mix(1.0, 0.52 + 0.34 * dot(d, normalize(vec2(0.6, -0.8))), inside);
}

// A narrow slit in the shell.
float slit(float light, vec2 q, vec2 at, float angle, float size) {
  vec2 d = turned(q - at, -angle) / vec2(size, size * 0.17 + 0.002);
  return light * mix(1.0, 0.22, smoothstep(1.15, 0.75, length(d)));
}

// A jagged crack that runs upwards from one point to another.
float crack(float light, vec2 q, vec2 from, vec2 to) {
  float h = (q.y - from.y) / (to.y - from.y);
  if (isDither || h < 0.0 || h > 1.0) return light;
  float d = abs(q.x - mix(from.x, to.x, h) - 0.07 * (cloud(vec2(q.y * 34.0, from.x * 50.0)) - 0.47));
  return light * mix(0.45, 1.0, smoothstep(0.002, 0.008, d));
}

// A nod to Rocky from Project Hail Mary: a friendly alien made of stone, five legs
// around a shell with no face. It stands on four of them on a small asteroid, and
// waves with the fifth. uPerch holds its middle and its size, as parts of the canvas.
// behind is the sky there. x and y are as in lit(), z is how much it covers.
vec3 alien(float behind) {
  vec2 q = (spot / uSize - uPerch.xy) * vec2(uSize.x / uSize.y, 1.0) / uPerch.z;
  // It floats up and down. Dither moves it by whole cells, or its dots would flicker.
  float lift = 0.05 * sin(uTime);
  if (isDither) lift = round(lift * uSize.y * uPerch.z) / (uSize.y * uPerch.z);
  q.y -= lift;
  if (!isDither) q = turned(q, 0.030 * sin(uTime * 0.6));
  q += 0.5;
  vec3 stone = vec3(behind, 0.0, 0.0);
  if (abs(q.x - 0.5) > 0.56 || abs(q.y - 0.5) > 0.56) return stone;
  float pixel = 0.75 / (uSize.y * uPerch.z);
  float rough = isDither ? 0.47 : cloud(q * 22.0);
  float bumps = isDither ? 0.47 : cloud(q * 9.0 + 5.0);

  // The asteroid: a flat top in the light, and a broken underside.
  float d = hull(q, vec2[11](
    vec2(0.064, 0.322), vec2(0.191, 0.414), vec2(0.415, 0.442), vec2(0.686, 0.430),
    vec2(0.841, 0.370), vec2(0.857, 0.306), vec2(0.825, 0.230), vec2(0.622, 0.107),
    vec2(0.482, 0.055), vec2(0.335, 0.079), vec2(0.159, 0.179)), 11);
  float brink = 0.235 + 0.40 * (q.x - 0.49) * (q.x - 0.49) + 0.10 * max(q.x - 0.49, 0.0) + 0.05 * (bumps - 0.47);
  float top = smoothstep(-0.006, 0.006, q.y - brink);
  float side = 0.46 - 0.40 * q.x + 0.60 * (bumps - 0.47);
  float light = mix(side, 0.90 - 0.26 * q.x, top);
  light = crater(light, q, vec2(0.229, 0.290), vec2(0.036, 0.023));
  light = crater(light, q, vec2(0.510, 0.352), vec2(0.026, 0.011));
  light = crater(light, q, vec2(0.800, 0.366), vec2(0.026, 0.011));
  light = crater(light, q, vec2(0.287, 0.214), vec2(0.023, 0.024));
  light = crater(light, q, vec2(0.644, 0.206), vec2(0.052, 0.047));
  light = crater(light, q, vec2(0.423, 0.140), vec2(0.014, 0.014));
  light *= 0.76 + 0.50 * rough;
  stone = paint(stone, light, coverOf(d + 0.030 * (bumps - 0.47), pixel));

  // The two legs at the back, the shell, then the legs in front of it.
  stone = leg(stone, q, vec2(0.330, 0.590), vec2(0.262, 0.560), vec2(0.252, 0.452), 0.74, 0.56, pixel);
  stone = bone(stone, q, vec2(0.690, 0.652), vec2(0.790, 0.648), 0.034, 0.80, pixel);
  stone = hand(stone, q, vec2(0.852, 0.790), normalize(vec2(0.16, 1.0)), 1.0, 0.95, pixel);
  stone = bone(stone, q, vec2(0.790, 0.648), vec2(0.842, 0.756), 0.031, 0.88, pixel);

  d = hull(q, vec2[11](
    vec2(0.243, 0.725), vec2(0.467, 0.859), vec2(0.686, 0.761), vec2(0.699, 0.697),
    vec2(0.666, 0.609), vec2(0.558, 0.561), vec2(0.447, 0.553), vec2(0.375, 0.565),
    vec2(0.275, 0.625), vec2(0.241, 0.693), vec2(0.241, 0.693)), 10);
  // Three lit planes meet at the top. Below the ridge three more turn away.
  float ridge = q.x < 0.375 ? mix(0.725, 0.657, (q.x - 0.243) / 0.132)
    : q.x < 0.590 ? 0.655 : mix(0.653, 0.761, (q.x - 0.590) / 0.096);
  float down = (0.859 - q.y) / 0.204;
  float blur = 1.5 * pixel;
  float left = 0.467 - 0.092 * down, right = 0.467 + 0.123 * down;
  float roof = mix(1.02, 0.82, smoothstep(-blur, blur, q.x - left));
  roof = mix(roof, 0.54, smoothstep(-blur, blur, q.x - right));
  float wall = mix(0.52, 0.34, smoothstep(-blur, blur, q.x - 0.375));
  wall = mix(wall, 0.17, smoothstep(-blur, blur, q.x - 0.590));
  light = mix(wall, roof, smoothstep(-blur, blur, q.y - ridge - 0.02 * (bumps - 0.47)));
  light = slit(light, q, vec2(0.343, 0.766), 0.17, 0.052);
  light = slit(light, q, vec2(0.437, 0.697), 0.96, 0.040);
  light = slit(light, q, vec2(0.610, 0.718), -0.61, 0.046);
  light = slit(light, q, vec2(0.628, 0.773), -0.24, 0.044);
  light = slit(light, q, vec2(0.481, 0.834), -1.05, 0.024);
  light = crack(light, q, vec2(0.350, 0.655), vec2(0.432, 0.775));
  light = crack(light, q, vec2(0.480, 0.565), vec2(0.548, 0.752));
  light *= 0.76 + 0.50 * rough;
  stone = paint(stone, light, coverOf(d + 0.012 * (bumps - 0.47), pixel));

  stone = leg(stone, q, vec2(0.272, 0.660), vec2(0.158, 0.600), vec2(0.132, 0.444), 1.0, 0.92, pixel);
  stone = leg(stone, q, vec2(0.363, 0.596), vec2(0.331, 0.515), vec2(0.392, 0.368), 1.0, 0.92, pixel);
  return leg(stone, q, vec2(0.606, 0.598), vec2(0.668, 0.532), vec2(0.676, 0.384), 1.0, 0.84, pixel);
}

// A ring that runs out over the water from each place the pointer touched. far is
// how far away the water is at this height of the picture.
float drops(vec2 sky, float far, float level) {
  float sum = 0.0;
  for (int i = 0; i < 6; i++) {
    float age = uTime - uDrops[i].z;
    if (age <= 0.0 || age >= 3.0) continue;
    vec2 at = uDrops[i].xy * vec2(uSize.x / uSize.y, 1.0) * uScale;
    if (at.y > level) continue;
    float there = 1.0 / max(level - at.y, 0.03);
    float behind = 0.18 * length(vec2((sky.x - at.x) * far / 0.75, far - there)) - 0.13 * age;
    sum += sin(behind * 42.0) * exp(-behind * behind * 160.0) * smoothstep(0.0, 0.3, age) * smoothstep(3.0, 0.6, age);
  }
  // Rings that cross would add up to a bright patch.
  return sum / (1.0 + 0.9 * abs(sum));
}

// An empty room with still water for a floor.
// z is 1 on the robot.
const float LEVEL = 0.37; // the horizon
vec3 ocean(vec2 sky, float width) {
  vec2 stand = vec2(width * 0.78, 0.250);
  float tall = 0.150;
  vec2 at = (sky - stand) / tall;
  bool close = abs(at.x) < 0.8 && abs(at.y) < 1.1;
  vec3 body = close && at.y > 0.0 ? robot(at + vec2(0.0, 0.05), tall) : vec3(0.0);

  float d = LEVEL - sky.y;
  float mist = (uDark ? 0.30 : 0.20) * exp(-abs(d) / 0.055) - (isDither ? 0.012 : 0.0);
  if (d < 0.0) return vec3(mix(vec2(mist, 0.0), body.xy, body.z), step(0.5, body.z));

  float near = smoothstep(0.0, 0.30, d);
  float ripple = cloud(vec2(sky.x * 2.4 + uTime * 0.03, 2.4 / (d + 0.06) + uTime * 0.18)) - 0.47;

  // Rings run out over the flat water from where the robot stands.
  float far = 1.0 / max(d, 0.004);
  float foot = 1.0 / (LEVEL - stand.y);
  float away = 0.18 * length(vec2((sky.x - stand.x) * far / 0.75, far - foot));
  float ring = sin(away * 30.0 - uTime * 1.1) * exp(-away * 2.6) * smoothstep(0.03, 0.12, away) * smoothstep(0.01, 0.05, d);
  float touched = drops(sky, far, LEVEL);
  ring += 0.9 * touched * smoothstep(0.01, 0.05, d);

  // Pale and bright far away, deeper where you look down into it.
  float deep = uDark ? mix(0.16, 0.05, near) : mix(0.14, 0.60, near);
  float t = mix(mist, deep, mix(0.25, 0.70, near));
  t += ripple * (uDark ? 0.22 : 0.42) * smoothstep(0.0, 0.12, d) + ring * (uDark ? 0.16 : 0.26);
  float shine = 0.75 * smoothstep(0.35, 0.80, ring) + 0.45 * exp(-d / 0.0035);
  vec2 water = lit(t, shine);

  if (close && at.y <= 0.0) {
    // Thin slices slide sideways, further apart the closer they are to you.
    float slip = cloud(vec2(sky.x * 9.0, sky.y * 85.0 + uTime * 0.9)) - 0.47;
    vec2 under = vec2(at.x + (slip * 0.42 + ripple * 0.25 + touched * 0.28) * smoothstep(0.0, 0.7, -at.y), -at.y * 1.05 + 0.05);
    vec3 mirrored = robot(under, tall);
    water = mix(water, mirrored.xy * vec2(1.0, 0.4), mirrored.z * mix(0.85, 0.20, -at.y) * (1.0 - 0.6 * shine));
  }
  return vec3(mix(water, body.xy, body.z), step(0.5, body.z));
}

// The picture at spot: its place on the ramp from 0 to 5, extra light, and how much of
// it is left where it runs out into the page.

// How far from the middle of the sun. Its edge is at 0.13. On a narrow screen the text
// is above the sun, so the sun is smaller and lower.
float fromSun(vec2 p, float width) {
  float room = clamp(width / 1.8, 0.4, 1.0);
  return distance(p, vec2(width * 0.8, 0.475 - 0.09 * (1.0 - room))) / room;
}

vec3 scene() {
#ifdef FILM
  dune = -1.0;
  hard = 1e3;
  focus = 1.0;
#endif
  vec2 uv = spot / uSize;
  float aspect = uSize.x / uSize.y;

  vec2 p = uv * vec2(aspect, 1.0) * uScale;
  float width = aspect * uScale;
  float noise = uGrain * (hash(spot) - 0.5);

  // Dither cells and characters are easy to see, so their sky is plain where the text is.
  bool plain = isDither || isAscii;
  float t = 0.27 * exp(-max(p.y - 0.40, 0.0) * (plain ? 20.0 : 2.6)) + (plain ? -0.012 : 0.02);
  float sun = fromSun(p, width);
  t += 0.07 * exp(-sun * sun * (plain ? 60.0 : 12.0));
  t += 0.17 * smoothstep(0.1315, 0.1285, sun);
  t += noise * 0.12;

  // The dune that shows here: how far below its crest, and which one.
  float slope = -1.0;
  float shown = 0.0;
  vec2 fromGust = (uv - uGust.xy) * vec2(aspect, 1.0);
  float gust = uGust.z * exp(-dot(fromGust, fromGust) * 14.0);
  bool wormInFront = false;
  for (int i = 0; i < 4 && !(isGalaxy || isOcean); i++) {
    float layer = float(i);
    float x = p.x + layer * 0.63;
    float a = x * 1.5 + layer * 2.1;
    float b = x * 3.3 + layer * 4.0;
    float top = 0.40 - 0.095 * layer + 0.045 * sin(a) + 0.028 * sin(b);
    top += i == 1 ? hill(p.x, width * 0.86, 0.13, 0.38) : 0.0;
    top += i == 2 ? hill(p.x, width * 0.24, 0.20, 0.42) : 0.0;
    float depth = top - p.y;

    // The worm stands on the big dune, behind the closest one.
    if (i == 3) {
      vec2 shape = worm(t, p, width, noise);
      t = shape.x;
      wormInFront = shape.y > 0.5 && depth <= 0.0;
    }
    // The wind takes some sand off the two highest crests.
    if (depth <= 0.0 && depth > -0.12 && (i == 1 || i == 2) && !isDither) {
      float plume = blown(p.x, depth, uWind.x + 9.0 * layer) * exp(depth * 55.0);
      plume += 5.0 * gust * blown(p.x, depth * 0.7, uWind.y + 9.0 * layer) * exp(depth * 24.0);
      t = mix(t, uDark ? 0.52 : 0.40, min(plume, 0.75));
    }
#ifdef FILM
    if (i == 2) hard = abs(depth);
    else if (depth > 0.0) hard = 1e3;
#endif
    if (depth <= 0.0) continue;
    slope = depth;
    shown = layer;

    float soft = 0.02 + 0.25 * depth;
    float shade = clamp(-0.15 * cos(a) - 0.2 * cos(b), -0.06, 0.2);
    if (i == 1) shade = mix(-0.08, 0.24, smoothstep(-soft, soft, p.x - crest(p.y, width * 0.86, 0.44, 0.38)));
    if (i == 2) shade = mix(-0.12, 0.26, smoothstep(-soft, soft, p.x - crest(p.y, width * 0.24, 0.41, 0.42)));
    t = 0.36 + 0.10 * layer + shade + 0.35 * depth * exp(-depth * 5.0) - 0.10 * exp(-depth * 70.0);
    t += noise * (0.14 + 0.04 * layer);
  }

  float glow = 0.0;
#ifdef FILM
  object = float(wormInFront);
  if (slope > 0.0 && !wormInFront) {
    dune = shown;
    below = slope;
    // The big dune with the worm is in focus. The one in front of it is very close.
    focus = shown < 1.5 ? 0.95 - 0.35 * shown : shown < 2.5 ? 0.22 * exp(-slope * 12.0) : -0.45 - 2.5 * slope;
    // Soft hollows, ripples in the sand, and light on the crest.
    float near = 0.35 + 0.22 * shown;
    t += 0.16 * near * (cloud(vec2(p.x * 3.0 + shown * 7.0, slope * 9.0 + p.x * 2.0)) - 0.47);
    float ripple = sin(slope * (330.0 - 60.0 * shown) + p.x * 26.0 + 9.0 * cloud(p * vec2(7.0, 16.0) + shown * 5.0));
    t += 0.022 * near * ripple * smoothstep(0.01, 0.06, slope) * (0.4 + 0.6 * cloud(p * 5.0 + 30.0));
    t += (uDark ? 0.10 : -0.13) * exp(-slope * 85.0);
  }
#endif
  // Blown sand catches the light: pale on a light page, bright on a dark one.
  if (slope > 0.0 && !wormInFront) {
    float sand = 0.55 * blown(p.x, slope, uWind.x + 9.0 * shown) * exp(-slope * 5.0);
    sand += 1.9 * gust * blown(p.x, slope * 0.7, uWind.y + 9.0 * shown);
    t = mix(t, uDark ? 0.60 : 0.16, min(0.36 * sand, 0.55));
    if (uDark) glow = 0.05 * min(sand, 1.6);
  }

  // The sand runs out into the page below.
  float fade = p.y / 0.17;
  if (isOcean) {
    vec3 sea = ocean(p, width);
    fade = p.y / 0.09;
    t = sea.x + noise * (sea.z > 0.5 ? 0.08 : 0.20) * smoothstep(0.0, 0.2, sea.x);
    if (uDark) glow = 0.26 * sea.y;
#ifdef FILM
    object = sea.z;
    // Sharp where the robot stands, softer towards the horizon and towards you.
    float off = LEVEL - p.y - 0.12;
    focus = sea.z > 0.5 ? 0.0 : off < 0.0 ? min(-6.0 * off, 0.75) : -5.0 * max(off - 0.03, 0.0);
#endif
  }
  if (isGalaxy) {
    // Stars keep away from the text and the navbar.
    float open = 1.0 - smoothstep(0.86, 0.89, spot.y / uSize.y);
    vec2 text = (spot / uSize - vec2(0.5, 0.64)) / vec2(0.42 / clamp(aspect, 0.5, 1.0), 0.30);
    // The disc passes behind the text, so it is fainter there.
    vec2 lines = (p - vec2(width * 0.5, 0.63)) / vec2(clamp(width * 0.45, 0.27, 0.68), 0.23);
    float calm = (uDark ? 0.6 : plain ? 1.0 : 0.92) * exp(-pow(dot(lines, lines), 3.0));
    float distant = 1.8 * star(p, 0.05) * open * smoothstep(1.0, 1.3, length(text));
    float light = (galaxy(p, width) + distant) * (1.0 - calm);
    // Dark ramps are brightest at 0.6, light ramps are deepest at 1.
    t = (uDark ? 0.60 : 0.88) * (1.0 - exp(-1.7 * light));
    // The core and the stars shine brighter than the ramp goes.
    if (uDark) glow = 0.30 * smoothstep(0.9, 3.0, light);
    t += noise * 0.22 * smoothstep(0.0, 0.25, t);
    vec3 shape = alien(t);
    t = mix(t, shape.x + noise * 0.14, shape.z);
    glow *= 1.0 - shape.z;
#ifdef FILM
    object = shape.z;
    // The core is sharp. The near side of the disc is closest to you.
    float behind = inDisc(p, width).y;
    focus = (behind < 0.0 ? 1.0 : 0.55) * sign(behind) * smoothstep(0.12, 0.62, abs(behind)) * (1.0 - shape.z);
    // Stars stay sharp. Out of focus, such a small point falls apart into specks.
    focus *= 1.0 - smoothstep(0.0, 0.10, starlight + distant);
#endif
  }
  return vec3(clamp(t, 0.0, 1.0) * 5.0, glow, fade + (isDither ? 0.0 : noise * 0.5));
}

vec3 toLab(vec3 seen) {
  int index = int(min(floor(seen.x), 4.0));
  return mix(vRamp[index], vRamp[index + 1], smoothstep(0.0, 1.0, seen.x - float(index))) + vec3(seen.y, 0.0, 0.0);
}

#ifdef FILM
// The look of a movie: light that spreads, mist far away, deeper contrast, and darker
// corners. The lens adds the grain. Where the scene is empty the color stays that of the page.
vec3 film(vec3 lab) {
  vec2 uv = spot / uSize;
  vec2 p = uv * vec2(uSize.x / uSize.y, 1.0) * uScale;
  float width = uSize.x / uSize.y * uScale;
  vec2 tint = vRamp[uDark ? 3 : 2].yz;
  float bare = 1.0 - object;
  if (isGalaxy) {
    float r = length(inDisc(p, width));
    lab.x += (uDark ? 1.0 : -0.18) * bare * (0.34 * exp(-r * 5.4) + 0.13 * exp(-r * 2.0));
  } else if (isOcean) {
    float d = LEVEL - p.y;
    vec3 air = uDark ? vec3(0.62, tint * 0.8) : vec3(0.965, tint * 0.25);
    lab = mix(lab, air, (uDark ? 0.55 : 0.60) * exp(-abs(d) / 0.035) * (1.0 - 0.75 * object));
    if (d > 0.0) {
      float spark = cloud(vec2(p.x * 26.0 + uTime * 0.10, 9.0 / (d + 0.05) + uTime * 0.25));
      lab = mix(lab, air, 0.45 * smoothstep(0.60, 0.78, spark) * exp(-d * 7.0) * bare);
    }
  } else {
    float sun = fromSun(p, width);
    vec3 hot = vec3(uDark ? 0.86 : 0.985, tint * (uDark ? 0.75 : 0.45));
    float halo = 0.55 * exp(-max(sun - 0.12, 0.0) * 13.0) + 0.20 * exp(-max(sun - 0.12, 0.0) * 4.0);
    if (dune < 0.0) {
      halo = max(0.85 * halo, 0.92 * smoothstep(0.133, 0.122, sun));
    } else {
      vec3 mist = toLab(vec3(uDark ? 1.9 : 1.15, 0.0, 1.0));
      lab = mix(lab, mist, (0.62 - 0.19 * dune) * exp(-below * 5.0));
      halo *= 0.42;
    }
    lab = mix(lab, hot, halo * bare);
  }
  float drawn = clamp(distance(lab, vRamp[0]) / 0.16, 0.0, 1.0);
  lab.x = mix(lab.x, smoothstep(0.02, 0.98, lab.x), 0.45 * drawn);
  lab.x -= (uDark ? 0.05 : 0.10) * drawn * smoothstep(0.35, 0.80, length((uv - vec2(0.5, 0.45)) * vec2(1.15, 0.9)));
  return lab;
}

// The color, and in the alpha how far out of focus it is. 0.5 is sharp.
vec4 filmed() {
  vec3 seen = scene();
  vec3 seenOnPage = mix(toRgb(vRamp[0]), toRgb(film(toLab(seen))), smoothstep(0.0, 1.0, seen.z));
  return vec4(seenOnPage, 0.5 + 0.5 * clamp(focus, -1.0, 1.0));
}
#endif

void main() {
#ifdef ASCII
  // Like a terminal: one character per cell on an empty page, nothing behind it.
  vec3 page = vRamp[0], strong = vRamp[uDark ? 3 : 5];
  color = vec4(toRgb(page), 1.0);
  ivec2 dots = ivec2(mod(gl_FragCoord.xy, CELL));
  if (dots.x > 4 || dots.y > 4) return;

  // Look at the four corners of the cell. The further a color is from the page, the more
  // ink it needs.
  vec3 lab = page;
  vec4 ink;
  float most = -1.0;
  for (int i = 0; i < 4; i++) {
    spot = (floor(gl_FragCoord.xy / CELL) + 0.25 + 0.5 * vec2(i & 1, i >> 1)) * CELL;
    vec3 seen = scene();
    vec3 corner = mix(page, toLab(seen), smoothstep(0.0, 1.0, seen.z));
    ink[i] = pow(clamp((corner.x - page.x) / (strong.x - page.x), 0.0, 1.0), 0.6);
    if (ink[i] > most) {
      most = ink[i];
      lab = corner;
    }
  }
  // Where the ink changes a lot within one cell there is an edge, so draw its direction.
  vec2 change = vec2(ink.y + ink.w - ink.x - ink.z, ink.z + ink.w - ink.x - ink.y);
  int shade = int(floor(dot(ink, vec4(0.25)) * 10.0)) - 1;
  int bits = shade < 0 ? 0 : SHADES[min(shade, 8)];
  if (length(change) > 0.55) {
    bits = EDGES[int(floor(atan(change.y, change.x) / 0.7853982 + 4.5)) & 3];
  }
  if (((bits >> (4 - dots.x + 5 * dots.y)) & 1) == 1) {
    color = vec4(toRgb(mix(lab, strong, uDark ? 0.6 : 0.4)), 1.0);
  }
#elif defined(FILM)
  spot = gl_FragCoord.xy;
  color = filmed();
#ifdef DUNE
  // No coarse grain hides a jagged edge here, so look four times more where one is close.
  if (hard < 1.5 * uScale / uSize.y) {
    const vec2 LOOKS[4] = vec2[4](vec2(0.125, 0.375), vec2(-0.375, 0.125), vec2(-0.125, -0.375), vec2(0.375, -0.125));
    for (int i = 0; i < 4; i++) {
      spot = gl_FragCoord.xy + LOOKS[i];
      color += filmed();
    }
    color /= 5.0;
  }
#endif
#else
  spot = gl_FragCoord.xy;
  vec3 seen = scene();
  if (isDither) {
    float cell = bayer(uvec2(gl_FragCoord.xy));
    int index = int(clamp(floor(seen.x + cell), 0.0, 5.0));
    color = vec4(toRgb(vRamp[index] + vec3(seen.y, 0.0, 0.0)), 1.0) * step(cell, seen.z);
    return;
  }
  color = vec4(toRgb(toLab(seen)), 1.0) * smoothstep(0.0, 1.0, seen.z);
#endif
}`

// The lens of Film. It blurs the picture by how far out of focus each place is, so near and
// far things go soft while the subject stays sharp. Then it adds fine moving grain.
const LENS = `#version 300 es
precision highp float;
out vec4 color;
uniform sampler2D uPicture;
uniform vec3 uPage;
uniform float uTime;

const int LOOKS = 32;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 size = vec2(textureSize(uPicture, 0));
  float widest = 0.017 * size.y;
  vec4 middle = texture(uPicture, gl_FragCoord.xy / size);
  float own = middle.a * 2.0 - 1.0;
  // Where everything around has one color, a blur changes nothing.
  float change = 0.0;
  for (int i = 0; i < 6; i++) {
    float angle = float(i) * 1.047198;
    vec2 at = gl_FragCoord.xy + widest * vec2(cos(angle), sin(angle));
    change = max(change, distance(middle.rgb, textureLod(uPicture, at / size, 0.0).rgb));
  }
  int looks = change < 0.012 ? 0 : LOOKS;
  // Squares are close to real light, where bright places win over dark ones.
  vec3 sum = middle.rgb * middle.rgb;
  float total = 1.0;
  float turn = 6.28319 * hash(gl_FragCoord.xy);
  for (int i = 1; i <= looks; i++) {
    float part = float(i) / float(LOOKS);
    float reach = part * widest;
    float angle = turn + float(i) * 2.399963;
    vec4 seen = textureLod(uPicture, (gl_FragCoord.xy + reach * vec2(cos(angle), sin(angle))) / size, 0.0);
    float off = seen.a * 2.0 - 1.0;
    // What is further away never spreads over something sharp in front of it.
    float blur = off > own ? min(abs(off), 2.0 * abs(own)) : abs(off);
    float reached = smoothstep(reach - 0.7, reach + 0.7, blur * widest);
    // The looks lie closer together in the middle, so the outer ones count for more.
    float weight = reach;
    sum += mix(sum / total, seen.rgb * seen.rgb, reached) * weight;
    total += weight;
  }
  vec3 rgb = sqrt(sum / total);
  float drawn = distance(rgb, uPage);
  float grain = hash(gl_FragCoord.xy + mod(floor(uTime * 12.0), 64.0) * 37.0) - 0.5;
  rgb += 0.035 * grain * (0.35 * smoothstep(0.0, 0.02, drawn) + 0.65 * smoothstep(0.0, 0.4, drawn));
  color = vec4(rgb, 1.0);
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

function createProgram(gl: WebGL2RenderingContext, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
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

// Every scene and texture gets only its own code. Merely having the code for ASCII in the
// shader made the other textures more than twice as slow to draw.
const fragmentFor = (texture: Texture, style: Style) =>
  FRAGMENT.replace("\n", `\n#define ${texture.toUpperCase()}\n#define ${style.toUpperCase()}\n`)

// Film draws the scene into a texture first, and then looks at that through the lens.
function createLens(gl: WebGL2RenderingContext, page: number[]) {
  const program = createProgram(gl, LENS)
  if (!program) {
    return
  }
  const time = gl.getUniformLocation(program, "uTime")
  const picture = gl.createTexture()
  const buffer = gl.createFramebuffer()
  gl.bindTexture(gl.TEXTURE_2D, picture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program)
  gl.uniform3fv(gl.getUniformLocation(program, "uPage"), page)
  return {
    resize(width: number, height: number) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0)
    },
    // Shows what is in the texture, and leaves the texture ready for the next frame.
    show(seconds: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.useProgram(program)
      gl.uniform1f(time, seconds)
      gl.drawArrays(gl.TRIANGLES, 0, VERTEX_COUNT)
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    },
  }
}

const limitGust = (value: number) => Math.min(1, Math.max(-1, value))

// The wind always blows to the right. The pointer adds a gust in the direction it moves.
function createWind() {
  const wind = { always: WIND_START, gust: WIND_START }
  const gust = { x: 0, y: 0, dx: 0, dy: 0 }
  let pointer: { x: number; y: number } | undefined
  return {
    move(x: number, y: number) {
      if (!pointer) {
        gust.x = x
        gust.y = y
      }
      pointer = { x, y }
    },
    step(elapsed: number) {
      const seconds = elapsed / MS_PER_SECOND
      wind.always += WIND_SPEED * seconds
      wind.gust += (WIND_SPEED + GUST_SPEED * gust.dx) * seconds
      if (!pointer) {
        return
      }
      const follow = 1 - Math.exp(-elapsed / GUST_FOLLOW_MS)
      const ease = 1 - Math.exp(-elapsed / GUST_EASE_MS)
      gust.x += (pointer.x - gust.x) * follow
      gust.y += (pointer.y - gust.y) * follow
      gust.dx += (limitGust((pointer.x - gust.x) * GUST_STRENGTH) - gust.dx) * ease
      gust.dy += (limitGust((pointer.y - gust.y) * GUST_STRENGTH) - gust.dy) * ease
    },
    toWind: () => [wind.always, wind.gust] as const,
    toGust: () => [gust.x, gust.y, Math.min(1, Math.hypot(gust.dx, gust.dy))] as const,
  }
}

// Turns the galaxy faster while the pointer is over the hero, then lets it slow down.
function createSpin() {
  const spin = { over: false, speed: 0, angle: 0 }
  return {
    hover(over: boolean) {
      spin.over = over
    },
    step(elapsed: number) {
      const ease = 1 - Math.exp(-elapsed / SPIN_EASE_MS)
      spin.speed += ((spin.over ? SPIN_SPEED : 0) - spin.speed) * ease
      spin.angle += (spin.speed * elapsed) / MS_PER_SECOND
    },
    toUniform: () => spin.angle,
  }
}

// The last places where the pointer touched the water: x, y and the second it happened.
function createDrops() {
  const drops = Array.from({ length: DROP_COUNT }, () => [0, 0, LONG_AGO])
  let last = 0
  return {
    move(x: number, y: number) {
      const now = performance.now()
      if (now - last > DROP_EVERY_MS) {
        last = now
        drops.shift()
        drops.push([x, y, now / MS_PER_SECOND])
      }
    },
    toUniform: () => drops.flat(),
  }
}

// Draws with fewer pixels when frames keep coming late, once. If that does not help, it
// goes back: some phones hold every page at 30 frames a second to save power.
function createSharpness() {
  // before is the average frame time that made it soften, until the effect is judged.
  const state = { sharpness: 1, softened: false, late: 0, frames: 0, total: 0, before: 0 }
  const soften = (pace: number) => {
    if (state.softened) {
      return false
    }
    Object.assign(state, { sharpness: SOFT, softened: true, frames: 0, total: 0, before: pace })
    return true
  }
  return {
    soften,
    // Returns true when the sharpness has changed.
    step(elapsed: number) {
      state.frames += 1
      state.total += elapsed
      if (state.frames < WINDOW_FRAMES) {
        return false
      }
      const pace = state.total / state.frames
      state.frames = 0
      state.total = 0
      if (state.before > 0) {
        const helped = pace < state.before * WORTH_IT
        state.before = 0
        state.sharpness = helped ? SOFT : 1
        return !helped
      }
      // One late window can be the page that is still loading.
      state.late = pace > LATE_FRAME_MS ? state.late + 1 : 0
      return state.late >= LATE_WINDOWS && soften(pace)
    },
    toDensity: () => state.sharpness,
  }
}

// The middle and the size of the rock alien, as parts of the canvas. It fits above the
// text or beside the line with the name, whichever leaves more room.
function alienPlace(box: DOMRect, text: DOMRect) {
  // The pictures in the appearance menu have no text and no navbar.
  const top = text.height === 0 ? 0 : NAVBAR_BOTTOM
  const room = Math.max(text.top - box.top - top, (box.width - IDENTITY_WIDTH) / 2)
  const most = Math.min(ALIEN_SIZE.max, Math.max(ALIEN_SIZE.phone, box.width * ALIEN_SHARE))
  const size = Math.max(ALIEN_SIZE.min, Math.min(room, most))
  const right = box.width * ALIEN_MARGIN
  return [
    1 - (right + size / 2) / box.width,
    1 - (top + size / 2) / box.height,
    size / box.height,
  ] as const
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
  const ascii = texture === "ascii"
  const canvas = document.createElement("canvas")
  const gl = createContext(canvas, still)
  const program = gl ? createProgram(gl, fragmentFor(texture, style)) : undefined
  if (!(gl && program)) {
    return
  }
  const ramp = RAMPS[color][dark ? "dark" : "light"].map(toChannels)
  const lens = texture === "film" ? createLens(gl, ramp[0]) : undefined
  if (texture === "film" && !lens) {
    return
  }
  if (dither || ascii) {
    canvas.style.imageRendering = "pixelated"
  }
  parent.append(canvas)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const size = uniform("uSize")
  const time = uniform("uTime")
  const scale = uniform("uScale")
  const perch = uniform("uPerch")
  const windUniform = uniform("uWind")
  const gustUniform = uniform("uGust")
  const spinUniform = uniform("uSpin")
  const dropsUniform = uniform("uDrops")
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program)
  gl.uniform1f(uniform("uGrain"), texture === "grain" ? 1 : 0)
  gl.uniform1i(uniform("uDark"), dark ? 1 : 0)
  gl.uniform3fv(uniform("uRamp"), ramp.flat())

  // One of these answers the pointer, depending on the scene.
  const wind = createWind()
  const spin = createSpin()
  const drops = createDrops()
  // The dots of Dither and ASCII have a fixed size, so those two always stay sharp.
  const sharpness = dither || ascii ? undefined : createSharpness()
  let visible = true
  let frame = 0
  let previous = 0
  let slowFrames = 0
  const draw = (now: number) => {
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program)
    gl.uniform1f(time, now / MS_PER_SECOND)
    gl.uniform2f(windUniform, ...wind.toWind())
    gl.uniform3f(gustUniform, ...wind.toGust())
    gl.uniform1f(spinUniform, spin.toUniform())
    gl.uniform3fv(dropsUniform, drops.toUniform())
    gl.drawArrays(gl.TRIANGLES, 0, VERTEX_COUNT)
    lens?.show(now / MS_PER_SECOND)
  }

  const resize = () => {
    const box = parent.getBoundingClientRect()
    if (box.width === 0 || box.height === 0) {
      return
    }
    // One canvas pixel per dither cell, or per dot of a character. The browser scales
    // it up with hard edges.
    let density = Math.min(window.devicePixelRatio, lens ? FILM_SCALE : MAX_SCALE[style])
    if (ascii) {
      // Whole screen pixels, or some dots come out wider than others.
      density = window.devicePixelRatio / Math.round(ASCII_DOT * window.devicePixelRatio)
    } else if (dither) {
      density = 1 / DITHER_CELL
    }
    density *= sharpness?.toDensity() ?? 1
    canvas.width = Math.ceil(box.width * density)
    canvas.height = Math.ceil(box.height * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    lens?.resize(canvas.width, canvas.height)
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program)
    gl.uniform2f(size, canvas.width, canvas.height)
    const text = content.getBoundingClientRect()
    const below = (box.bottom - text.bottom) / box.height
    gl.uniform3f(perch, ...alienPlace(box, text))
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
    const step = Math.min(elapsed, MAX_STEP_MS)
    spin.step(step)
    wind.step(step)
    if (sharpness?.step(step) || (slowFrames === MAX_SLOW_FRAMES && sharpness?.soften(step))) {
      slowFrames = 0
      resize()
    } else {
      draw(now)
    }
    frame = slowFrames < MAX_SLOW_FRAMES ? requestAnimationFrame(loop) : 0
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
    const x = (event.clientX - box.left) / box.width
    const y = 1 - (event.clientY - box.top) / box.height
    const over = y >= 0 && y <= 1
    if (style === "dune") {
      wind.move(x, y)
    } else if (style === "galaxy") {
      spin.hover(over)
    } else if (over) {
      drops.move(x, y)
    }
    wake()
  }
  // The pointer has left the window, so no more moves arrive.
  const onPointerLeave = () => spin.hover(false)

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
    document.documentElement.addEventListener("pointerleave", onPointerLeave)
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
    document.documentElement.removeEventListener("pointerleave", onPointerLeave)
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
