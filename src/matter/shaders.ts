export const vertexShader = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosA;
layout(location = 1) in vec3 aNormalA;
layout(location = 2) in float aToneA;
layout(location = 3) in vec3 aPosB;
layout(location = 4) in vec3 aNormalB;
layout(location = 5) in float aToneB;
layout(location = 6) in vec4 aRandom;

uniform vec2 uView;      // canvas size in device pixels
uniform vec2 uCentre;    // shape centre in device pixels from the canvas centre, y up
uniform float uRadius;   // pixels per shape unit
uniform float uGrain;    // grain diameter in shape units
uniform float uMix;      // 0 = shape A, 1 = shape B
uniform float uIntro;    // 0 = scattered, 1 = gathered
uniform float uPresence; // 0 = gone, 1 = fully there
uniform float uTime;
uniform mat3 uTurn;
uniform vec3 uSpinAxis;
uniform vec2 uPointer;
uniform float uPush;
uniform vec3 uPaletteA[6];
uniform vec3 uPaletteB[6];
uniform vec4 uFxA;
uniform vec4 uFxB;
uniform vec2 uStack;     // how much A and B are the service stack
uniform float uFocus;    // active slab, below zero for none
uniform vec3 uSlide;     // direction a slab slides in

out vec3 vColor;
out float vSoft;

const vec3 LIGHT = vec3(-0.424, 0.707, 0.566);

vec3 spin(vec3 p, vec3 axis, float angle) {
  float c = cos(angle);
  return p * c + cross(axis, p) * sin(angle) + axis * dot(axis, p) * (1.0 - c);
}

vec3 drift(vec3 p, float t) {
  return vec3(
    sin(p.y * 2.1 + t) + cos(p.z * 1.7 - t * 0.8),
    sin(p.z * 2.3 + t * 0.9) + cos(p.x * 1.9 + t),
    sin(p.x * 2.0 - t) + cos(p.y * 2.2 + t * 1.1)
  ) * 0.5;
}

float focused() {
  return clamp(uFocus + 1.0, 0.0, 1.0);
}

float slab(float tone) {
  return focused() * (1.0 - smoothstep(0.0, 1.0, abs(tone - uFocus)));
}

void place(inout vec3 p, inout vec3 n, float tone, vec4 fx, float stacked) {
  if (fx.y > 0.0) {
    p = spin(p, uSpinAxis, uTime * 0.11);
    n = spin(n, uSpinAxis, uTime * 0.11);
    p += drift(p * 1.5, uTime * 0.5) * 0.05;
  }
  if (fx.w > 0.0 && tone > 0.5) {
    p.y += max(0.0, sin(uTime * 3.2 - p.x * 4.2)) * 0.09;
  }
  p += uSlide * slab(tone) * stacked;
}

vec3 shade(vec3 base, vec3 n, float thin, float stacked, float tone) {
  if (thin > 0.5 && n.z < 0.0) n = -n;
  float lit = 0.5 + 0.5 * dot(n, LIGHT);
  vec3 c = mix(base * vec3(0.36, 0.4, 0.54), base, smoothstep(0.1, 0.7, lit));
  c += (1.0 - c) * 0.32 * pow(lit, 7.0);
  float rest = stacked * focused() * (1.0 - slab(tone));
  return mix(c, vec3(0.93, 0.95, 0.96), rest * 0.62);
}

void main() {
  vec3 pa = aPosA;
  vec3 pb = aPosB;
  vec3 na = aNormalA;
  vec3 nb = aNormalB;
  place(pa, na, aToneA, uFxA, uStack.x);
  place(pb, nb, aToneB, uFxB, uStack.y);

  // Each grain leaves at its own moment, so shapes pour into each other.
  float delay = aRandom.x * 0.42;
  float e = smoothstep(delay, delay + 0.58, uMix);
  float flight = 4.0 * e * (1.0 - e);
  vec3 scatter = aRandom.yzw * 2.0 - 1.0;

  vec3 p = mix(pa, pb, e);
  p += (scatter * 0.42 + drift(p * 1.4, uTime * 0.6) * 0.34) * flight;
  p = spin(p, vec3(0.0, 1.0, 0.0), flight * (aRandom.x - 0.35) * 1.5);

  float gather = smoothstep(delay, delay + 0.58, uIntro);
  p = spin(p, vec3(0.0, 0.0, 1.0), (1.0 - gather) * 1.4) + scatter * (1.0 - gather) * 1.7;

  vec3 n = normalize(mix(na, nb, e) + vec3(0.0001));
  p += n * sin(uTime * 1.1 + aRandom.y * 6.283) * 0.006;

  // A line of light passes over shapes that analyse an image.
  float scanY = 1.25 - 2.5 * fract(uTime * 0.14);
  float scan = mix(uFxA.z, uFxB.z, e) * exp(-abs(p.y - scanY) * 26.0) * (1.0 - flight);
  p += n * scan * 0.035;

  p = uTurn * p;
  n = uTurn * n;

  vec3 ca = shade(uPaletteA[int(aToneA + 0.5)], n, uFxA.x, uStack.x, aToneA);
  vec3 cb = shade(uPaletteB[int(aToneB + 0.5)], n, uFxB.x, uStack.y, aToneB);
  vColor = mix(ca, cb, smoothstep(0.25, 0.75, e));
  vColor = mix(vColor, vec3(1.0), scan * 0.8);

  float persp = 5.0 / max(5.0 - p.z, 1.0);
  vec2 s = uCentre + p.xy * uRadius * persp;

  vec2 away = s - uPointer;
  float d = length(away);
  float reach = uRadius * 0.34;
  float push = exp(-(d * d) / (reach * reach)) * uPush;
  s += away / max(d, 1.0) * push * uRadius * 0.2;

  float size = uGrain * uRadius * persp * (0.72 + 0.56 * aRandom.z) * (1.0 + scan * 0.5) * uPresence;
  gl_PointSize = clamp(size, 1.0, 64.0);
  vSoft = clamp(2.2 / max(size, 1.0), 0.06, 0.9);
  gl_Position = vec4(s / (uView * 0.5), clamp(-p.z * 0.2, -0.99, 0.99), 1.0);
}
`;

export const fragmentShader = `#version 300 es
precision mediump float;

in vec3 vColor;
in float vSoft;
out vec4 outColor;

void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = dot(q, q);
  if (r > 1.0) discard;
  float alpha = 1.0 - smoothstep(1.0 - vSoft, 1.0, sqrt(r));
  if (alpha < 0.4) discard; // keeps the gaps between beads free of pale outlines
  // Shade each grain like a tiny bead.
  float bead = dot(vec3(q.x, -q.y, sqrt(1.0 - r)), vec3(-0.424, 0.707, 0.566));
  vec3 color = clamp(vColor * (0.84 + 0.24 * bead), 0.0, 1.0);
  outColor = vec4(color * alpha, alpha);
}
`;
