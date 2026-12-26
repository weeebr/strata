export const head = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2DShadow;
uniform mat4 u_view, u_sun; uniform vec3 u_eye, u_light; uniform float u_look, u_time, u_reveal, u_extent;
uniform sampler2D u_noise, u_maskOld, u_maskNew; uniform sampler2DShadow u_shadow;
vec2 known(vec2 p) { vec2 at = p / u_extent * .5 + .5; return mix(texture(u_maskOld, at).rg, texture(u_maskNew, at).rg, u_reveal); }
`
export const light = `
float sunlit(vec3 p, float bias) { vec4 s = u_sun * vec4(p, 1.); vec3 q = vec3(s.xy * .5 + .5, s.z * .5 + .5 - bias); if (u_look < .5) return texture(u_shadow, q); float d = .00045; if (u_look > 1.5) { float lit = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * 2.39996, r = .00062 * sqrt((float(i) + .5) / 8.); lit += texture(u_shadow, q + vec3(cos(a) * r, sin(a) * r, 0.)); } return lit / 8.; } return .25 * (texture(u_shadow, q + vec3(-d, -d * .5, 0.)) + texture(u_shadow, q + vec3(d * .5, -d, 0.)) + texture(u_shadow, q + vec3(d, d * .5, 0.)) + texture(u_shadow, q + vec3(-d * .5, d, 0.))); }
float cloudShade(vec2 p) { return 1. - .11 * smoothstep(.48, .72, texture(u_noise, p * .021 + u_time * vec2(.0024, .0011)).r); }
vec3 shade(vec3 colour, vec3 n, float sun) {
vec3 sky = mix(vec3(.24, .235, .25), vec3(.33, .45, .70), n.y * .5 + .5);
return colour * (sky + vec3(1.95, 1.44, .93) * max(dot(n, u_light), 0.) * sun);
}
const vec3 veil = vec3(.80, .85, .89);
vec3 finish(vec3 c, float seen, float away, float most) {
float grey = dot(c, vec3(.3, .59, .11));
c = mix(mix(vec3(grey) * vec3(.78, .84, .95), c, .42) * .52, c, seen);
c = mix(c, vec3(.27, .37, .52), smoothstep(18., 80., away) * .27);
c = c * (1.02 * c + .05) / (c * (.9 * c + .42) + .11);
c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
c = mix(c, min(c, c * c * (3. - 2. * c)), .24);
float top = max(c.r, max(c.g, c.b)), rich = (top - min(c.r, min(c.g, c.b))) / max(top, .001), calm = min(rich, .3) + max(rich - .3, 0.) * (most - .3) / .7;
return top - (top - c) * (calm / max(rich, .001));
}`
