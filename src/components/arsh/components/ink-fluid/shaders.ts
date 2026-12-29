// WebGL2 shader sources for the stable-fluids ink simulation.
// Velocity lives in RG, dye in RG too: R = neutral ink, G = accent-tinted
// ink. Tinted ink hands its share to the neutral channel as it spreads.

export const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 frag;
uniform sampler2D uTex;
uniform vec2 uTexel;
`;

export const SPLAT = HEAD + `
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
uniform float uAspect;
void main(){
  vec2 d = vUv - uPoint;
  d.x *= uAspect;
  float fall = exp(-dot(d, d) / uRadius);
  frag = vec4(texture(uTex, vUv).rgb + fall * uValue, 1.0);
}`;

export const ADVECT = HEAD + `
uniform sampler2D uVel;
uniform float uDt;
uniform float uDissipation;
uniform float uTintDecay;
uniform float uMax;
void main(){
  vec2 vel = texture(uVel, vUv).xy;
  vec2 coord = vUv - uDt * vel * uTexel;
  vec4 src = texture(uTex, coord);
  float keep = exp(-uDissipation * uDt);
  vec2 dye = src.xy * keep;
  float handed = dye.y * (1.0 - exp(-uTintDecay * uDt));
  dye.x += handed;
  dye.y -= handed;
  frag = vec4(clamp(dye, vec2(-uMax), vec2(uMax)), src.z * keep, 1.0);
}`;

export const CURL = HEAD + `
void main(){
  float l = texture(uTex, vUv - vec2(uTexel.x, 0.0)).y;
  float r = texture(uTex, vUv + vec2(uTexel.x, 0.0)).y;
  float b = texture(uTex, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uTex, vUv + vec2(0.0, uTexel.y)).x;
  frag = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`;

export const VORTICITY = HEAD + `
uniform sampler2D uCurl;
uniform float uStrength;
uniform float uDt;
void main(){
  float l = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float c = texture(uCurl, vUv).x;
  vec2 grad = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
  grad /= length(grad) + 0.0001;
  vec2 force = uStrength * c * vec2(grad.y, -grad.x);
  vec2 vel = texture(uTex, vUv).xy + force * uDt;
  frag = vec4(clamp(vel, vec2(-1000.0), vec2(1000.0)), 0.0, 1.0);
}`;

export const DIVERGENCE = HEAD + `
void main(){
  float l = texture(uTex, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uTex, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uTex, vUv - vec2(0.0, uTexel.y)).y;
  float t = texture(uTex, vUv + vec2(0.0, uTexel.y)).y;
  vec2 c = texture(uTex, vUv).xy;
  if (vUv.x - uTexel.x < 0.0) l = -c.x;
  if (vUv.x + uTexel.x > 1.0) r = -c.x;
  if (vUv.y - uTexel.y < 0.0) b = -c.y;
  if (vUv.y + uTexel.y > 1.0) t = -c.y;
  frag = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`;

export const PRESSURE = HEAD + `
uniform sampler2D uDiv;
void main(){
  float l = texture(uTex, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uTex, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uTex, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uTex, vUv + vec2(0.0, uTexel.y)).x;
  float div = texture(uDiv, vUv).x;
  frag = vec4((l + r + b + t - div) * 0.25, 0.0, 0.0, 1.0);
}`;

export const GRADIENT = HEAD + `
uniform sampler2D uPressure;
void main(){
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 vel = texture(uTex, vUv).xy - 0.5 * vec2(r - l, t - b);
  frag = vec4(vel, 0.0, 1.0);
}`;

export const DISPLAY = HEAD + `
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uIntensity;
uniform float uAlphaCap;
void main(){
  vec2 dye = texture(uTex, vUv).xy;
  float total = dye.x + dye.y;
  float share = total > 0.0001 ? dye.y / total : 0.0;
  vec3 color = mix(uInk, uAccent, pow(share, 0.55));
  float alpha = (1.0 - exp(-pow(total, 1.35) * uIntensity)) * uAlphaCap;
  // Soft light from the ink gradient so wisps read silky, not flat.
  float gx = texture(uTex, vUv + vec2(uTexel.x, 0.0)).x
           + texture(uTex, vUv + vec2(uTexel.x, 0.0)).y - total;
  float gy = texture(uTex, vUv + vec2(0.0, uTexel.y)).x
           + texture(uTex, vUv + vec2(0.0, uTexel.y)).y - total;
  float light = clamp((gx - gy) * 1.1, -0.22, 0.22);
  color = clamp(color + light * (1.0 - color) * step(0.0, light)
                      + light * color * step(light, 0.0), 0.0, 1.0);
  frag = vec4(color, alpha);
}`;
