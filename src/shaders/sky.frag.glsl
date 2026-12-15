#include "./noise.glsl"

uniform vec3 uZenith;           // linear RGB 0..1, sky colour straight up
uniform vec3 uHorizon;          // linear RGB 0..1, sky colour at the horizon
uniform vec3 uBelow;            // linear RGB 0..1, colour below the horizon (fog colour)
uniform vec3 uMoonDir;          // unit vector, world direction to the moon
uniform vec3 uMoonColor;        // linear RGB 0..1, moonlight tint
uniform float uMoonRadius;      // radians, angular radius of the disc (0.005..0.03)
uniform float uMoonBrightness;  // multiplier 0..3, scales disc and halo
uniform float uMoonDisc;        // multiplier 0.5..3, disc brightness before uMoonBrightness
uniform float uHalo;            // 0..2, halo strength
uniform vec3 uMilkyNormal;      // unit vector, normal of the Milky Way great circle
uniform vec3 uMilkyColor;       // linear RGB 0..1
uniform float uMilkyStrength;   // 0..0.2, band brightness (linear radiance)
uniform float uMilkyWidth;      // radians-ish 0.05..0.3, band half-width (gaussian sigma on dot)

varying vec3 vDir;

void main() {
  vec3 dir = normalize(vDir);
  float h = dir.y;

  // Base gradient: horizon -> zenith, then down to the fog colour below the horizon.
  vec3 col = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.45));
  col = mix(col, uBelow, smoothstep(0.0, -0.06, h));

  // Milky Way: gaussian band around a great circle, broken up by two fbm layers and a dark rift.
  float band = dot(dir, uMilkyNormal);
  float bandMask = exp(-band * band / (2.0 * uMilkyWidth * uMilkyWidth));
  float clouds = fbm(dir * 3.5 + 1.7);
  float dust = fbm(dir * 9.0 - 4.0);
  float mw = bandMask * smoothstep(0.3, 0.8, clouds) * (0.55 + 0.45 * dust);
  mw *= 1.0 - 0.8 * exp(-band * band / (2.0 * 0.012 * 0.012)) * smoothstep(0.4, 0.65, dust);
  mw *= smoothstep(0.02, 0.3, h);
  col += uMilkyColor * mw * uMilkyStrength;

  // Moon: soft halo + disc with subtle maria and limb darkening.
  float ang = atan(length(cross(dir, uMoonDir)), dot(dir, uMoonDir));
  float halo = 0.4 * exp(-ang / (uMoonRadius * 2.0)) + 0.015 * exp(-ang / 0.18);
  col += uMoonColor * halo * uHalo * uMoonBrightness * smoothstep(-0.02, 0.02, h);

  float disc = 1.0 - smoothstep(uMoonRadius * 0.9, uMoonRadius, ang);
  float r = clamp(ang / uMoonRadius, 0.0, 1.0);
  float limb = sqrt(1.0 - r * r);
  float maria = smoothstep(0.35, 0.7, fbm(dir * 220.0 + 3.0));
  vec3 moon = uMoonColor * uMoonDisc * (1.0 - 0.25 * maria) * (0.8 + 0.2 * limb);
  col = mix(col, moon * uMoonBrightness, disc);

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  // Dither to hide 8-bit banding in the dark gradient.
  gl_FragColor.rgb += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
}
