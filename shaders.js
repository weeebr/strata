const head = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2DShadow;
uniform mat4 u_view, u_sun; uniform vec3 u_eye, u_light; uniform float u_time, u_reveal, u_extent;
uniform sampler2D u_noise, u_maskOld, u_maskNew; uniform sampler2DShadow u_shadow;
vec2 known(vec2 p) { vec2 at = p / u_extent * .5 + .5; return mix(texture(u_maskOld, at).rg, texture(u_maskNew, at).rg, u_reveal); }
`
const light = `
float sunlit(vec3 p, float bias) { vec4 s = u_sun * vec4(p, 1.); vec3 q = vec3(s.xy * .5 + .5, s.z * .5 + .5 - bias); float d = .00045; return .25 * (texture(u_shadow, q + vec3(-d, -d * .5, 0.)) + texture(u_shadow, q + vec3(d * .5, -d, 0.)) + texture(u_shadow, q + vec3(d, d * .5, 0.)) + texture(u_shadow, q + vec3(-d * .5, d, 0.))); }
float cloudShade(vec2 p) { return 1. - .18 * smoothstep(.48, .72, texture(u_noise, p * .021 + u_time * vec2(.0024, .0011)).r); }
vec3 shade(vec3 colour, vec3 n, float sun) {
vec3 sky = mix(vec3(.24, .235, .25), vec3(.33, .45, .70), n.y * .5 + .5);
return colour * (sky + vec3(1.95, 1.44, .93) * max(dot(n, u_light), 0.) * sun);
}
const vec3 veil = vec3(.80, .85, .89);
vec3 finish(vec3 c, float seen, float away, float most) {
float grey = dot(c, vec3(.3, .59, .11));
c = mix(mix(vec3(grey) * vec3(.78, .84, .95), c, .42) * .52, c, seen);
c = mix(c, vec3(.27, .37, .52), smoothstep(14., 70., away) * .34);
c = c * (1.02 * c + .05) / (c * (.9 * c + .42) + .11);
c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
float top = max(c.r, max(c.g, c.b)), rich = (top - min(c.r, min(c.g, c.b))) / max(top, .001), calm = min(rich, .3) + max(rich - .3, 0.) * (most - .3) / .7;
return top - (top - c) * (calm / max(rich, .001));
}`
const water = `
vec3 seaColour(vec3 p, float depth, float foam, float sun, vec2 flow) {
vec2 a = texture(u_noise, p.xz * .23 + flow * u_time + u_time * vec2(.012, .007)).rg, b = texture(u_noise, p.xz * .61 + flow * u_time * 2. - u_time * vec2(.011, .017)).rg;
vec3 n = normalize(vec3((a.x + b.x - 1.) * .34, 1., (a.y + b.y - 1.) * .34)), eye = normalize(u_eye - p);
vec3 c = mix(vec3(.12, .27, .25), vec3(.04, .14, .215), smoothstep(.02, .22, depth));
c = mix(c, vec3(.016, .066, .135), smoothstep(.2, .55, depth));
float rim = pow(1. - max(dot(n, eye), 0.), 4.);
c = c * (.42 + .75 * sun) + vec3(.5, .62, .72) * rim * .6 + vec3(1., .9, .7) * pow(max(dot(reflect(-u_light, n), eye), 0.), 90.) * .8 * sun;
return mix(c, vec3(.86, .93, .93) * (.5 + .5 * sun), foam * smoothstep(.36, .62, b.x + a.y * .35));
}`

export const terrain = [head + `
layout(location=0) in vec3 a_pos; layout(location=1) in vec4 a_norm; layout(location=2) in vec4 a_ground; layout(location=3) in vec4 a_other;
out vec3 v_pos; out vec3 v_norm; out vec4 v_ground, v_other;
void main() { v_pos = a_pos; v_norm = a_norm.xyz; v_ground = a_ground; v_other = a_other; float y = max(a_pos.y, 0.) * smoothstep(.5, .92, known(a_pos.xz).r); gl_Position = u_view * vec4(a_pos.x, y, a_pos.z, 1.); }`,
head + light + water + `
uniform usampler2D u_hexes; uniform sampler2D u_river; uniform vec3 u_colours[40]; uniform float u_radius, u_grid; uniform vec3 u_mark, u_karst; uniform vec4 u_reef, u_brine, u_tanstone, u_palestone, u_chalk, u_horn; uniform vec2 u_ocean; uniform float u_shimmer;
in vec3 v_pos; in vec3 v_norm; in vec4 v_ground, v_other; out vec4 o;
float around(vec4 s, vec2 at) { return smoothstep(1.2, .95, min(distance(at, s.xy), distance(at, s.zw))); }
uvec4 hexData(vec2 h) { return texelFetch(u_hexes, ivec2(h + u_radius + 1.), 0); }
float hexGap(vec2 q) { return max(abs(q.x), max(abs(q.x * .5 + q.y * .866), abs(q.y * .866 - q.x * .5))) - .866; }
void main() {
vec3 p = v_pos; vec2 mask = known(p.xz); float accent = 0.;
if (mask.r < .02) discard;
vec3 at = vec3(p.x, max(p.y, 0.), p.z);
vec3 soft = texture(u_noise, p.xz * .17).rgb, mid = texture(u_noise, p.xz * .83).rgb, fine = texture(u_noise, p.xz * 3.7).rgb;
float shadow = sunlit(at, .0016) * cloudShade(p.xz), away = distance(u_eye, at), close = smoothstep(17., 6., away);
vec2 f = vec2(p.x * .57735 - p.z / 3., p.z * .66667), cell = round(f); vec3 cube = vec3(f, -f.x - f.y), k = round(cube), d = abs(k - cube);
if (d.x > d.y && d.x > d.z) k.x = -k.y - k.z; else if (d.y > d.z) k.y = -k.x - k.z;
vec2 l = p.xz - vec2(1.73205 * (k.x + k.y * .5), 1.5 * k.y);
uvec4 here = hexData(k.xy);
if ((here.g & 128u) > 0u) mask = vec2(1., max(mask.g, .75));
vec4 stream = texture(u_river, p.xz / u_extent * .5 + .5);
float bank = (stream.r - .5) * .6 + (mid.g - .5) * .022;
vec3 c;
if (p.y < 0.) {
float depth = -p.y, edge = .5 + .5 * sin(u_time * .9 + p.y * 95. + soft.r * 9.);
float crest = smoothstep(.82, 1., sin(depth * 75. + u_time * 1.7 + mid.r * 5.)) * smoothstep(.2, .07, depth) * smoothstep(.015, .04, depth) * smoothstep(.35, .6, soft.g + .2 * sin(u_time * .37 + p.x * .8));
float cap = .0 * smoothstep(.84, .93, texture(u_noise, p.xz * 2.1 + u_time * vec2(.06, .03)).r) * smoothstep(.68, .8, texture(u_noise, p.xz * .31 - u_time * vec2(.013, .009)).g);
c = seaColour(at, depth, max(max(smoothstep(-.012, -.002, p.y) * .8, smoothstep(-.05, -.035, p.y) * smoothstep(-.02, -.034, p.y) * edge * .55), max(crest * .16, cap) * (.25 + .75 * close)), shadow, vec2(0.));
float reefD = min(hexGap(p.xz - u_reef.xy), hexGap(p.xz - u_reef.zw)) + (soft.g - .5) * .3 + (mid.g - .5) * .1;
float barrier = 1. - smoothstep(-.08, .34, reefD), patchy = here.a == 4u ? 1. - smoothstep(.2, .7, length(l) + (soft.b - .5) * .35) : 0.;
float reefed = max(barrier, patchy * .5);
if (reefed > 0.) {
vec2 q = p.xz + (texture(u_noise, p.xz * .9 + u_time * vec2(.006, .004)).rg - .5) * .07;
float deep = barrier > 0. ? smoothstep(-.62, -.1, reefD + (soft.b - .5) * .3) : .6;
vec3 bed = mix(vec3(.27, .49, .42), vec3(.085, .33, .35), deep);
bed = mix(bed, vec3(.075, .24, .22), smoothstep(.56, .76, texture(u_noise, q * .85).r) * (.45 + .5 * deep));
c = mix(c, vec3(.03, .17, .22), smoothstep(0., .5, reefed) * .85);
c = mix(c, bed * (.62 + .52 * shadow), smoothstep(.3, .95, reefed));
float seaward = smoothstep(.05, .45, dot(p.xz - (u_reef.xy + u_reef.zw) * .5, u_ocean));
float surf = (1. - smoothstep(.028, .07, abs(reefD - .09 + (soft.r - .5) * .12 + .018 * sin(u_time * .7 + p.x * 7. + p.z * 5.)))) * seaward * (.75 + .25 * smoothstep(.35, .6, mid.g));
c = mix(c, vec3(.88, .95, .94) * (.55 + .48 * shadow), surf);
}
vec2 pan = u_brine.zw - u_brine.xy;
float brine = 1. - smoothstep(1., 1.3, length(p.xz - u_brine.xy - pan * clamp(dot(p.xz - u_brine.xy, pan) / max(dot(pan, pan), .001), 0., 1.)));
if (brine > 0.) {
float cloudy = texture(u_noise, p.xz * .8 + u_time * vec2(.003, .002)).g, floe = texture(u_noise, p.xz * 2.6).r;
c = mix(c, mix(vec3(.13, .42, .40), vec3(.25, .52, .45), smoothstep(.25, .82, cloudy)) * (.6 + .55 * shadow), brine * .85);
c = mix(c, vec3(.83, .82, .75) * (.55 + .5 * shadow), brine * smoothstep(.13, .03, depth + (floe - .5) * .18 + (cloudy - .5) * .1));
}
c += vec3(.010, .022, .026) * sin(dot(p.xz, vec2(1.7, 1.05)) * 2.4 + u_time * 1.1 + soft.r * 7.) * (.4 + shadow);
} else {
vec3 n = normalize(v_norm + (vec3(mid.r, .5, mid.g) - .5) * (.35 + 1.1 * max(v_other.y, 0.)) * (1. - .75 * max(v_other.x, 0.)) + (vec3(fine.g, .5, fine.b) - .5) * .5 * close);
float steep = smoothstep(.86, .62, v_norm.y), grain = .74 + .52 * mix(.5, fine.g, .35 + .65 * close);
vec4 a = pow(max(v_ground, 0.) * (.35 + vec4(mid.r, soft.g, mid.b, soft.r) * 1.3), vec4(2.4)), b = pow(max(v_other, 0.) * (vec4(.75, .35, .35, .35) + vec4(soft.b * .35, mid.g, mid.r, soft.g) * vec4(1., 1.3, 1.3, 1.3)), vec4(2.4));
b.y += steep * .8 * (v_other.y + .25); a *= 1. - steep * .5;
vec3 grass = mix(vec3(.085, .145, .048), vec3(.215, .265, .095), soft.r * .7 + mid.g * .4) * grain;
vec3 plains = mix(vec3(.37, .29, .085), vec3(.58, .47, .17), soft.g * .6 + mid.r * .5) * grain;
plains = mix(plains, grass * 1.05, smoothstep(.56, .74, soft.b) * .55);
float ripple = sin(p.x * 13. + p.z * 7. + soft.g * 24. + mid.r * 6.);
vec3 desert = mix(vec3(.50, .32, .135), vec3(.70, .50, .25), soft.r) * (.93 + .11 * ripple * smoothstep(.3, .6, soft.b));
vec3 tundra = mix(vec3(.23, .23, .15), vec3(.42, .38, .27), mid.r) * grain;
tundra = mix(tundra, vec3(.50, .53, .54), .3 * smoothstep(.45, .85, soft.b * .6 + mid.g * .45));
float total = dot(a, vec4(1.)) + dot(b, vec4(1.)) + 1e-4, frost = b.x / total;
vec2 q = p.xz * vec2(.34, .72) + soft.rg * .18; float h0 = texture(u_noise, q).b;
vec2 lean = vec2(texture(u_noise, q + vec2(.018, 0.)).b - h0, texture(u_noise, q + vec2(0., .018)).b - h0);
vec3 snow = mix(vec3(.66, .73, .84), vec3(.80, .83, .87), smoothstep(.18, .8, h0)) * (.97 + .05 * mid.g) + .16 * step(.86, fine.r) * step(.6, fine.g) * close;
vec3 rock = mix(vec3(.19, .165, .145), vec3(.47, .41, .35), mid.r * .6 + fine.r * .5) * (.9 + .12 * sin(p.y * 34. + soft.r * 22. + mid.g * 9.)) * (.72 + .5 * mix(.5, fine.b, .4 + .6 * close));
float warm = smoothstep(.02, .1, a.z / total), cold = smoothstep(.02, .1, (a.w + b.x) / total), stony = smoothstep(.1, .4, b.y / total), high = stony * smoothstep(.3, .6, p.y);
float crack = 1. - smoothstep(.008, .05, abs(texture(u_noise, (p.xz + p.y * vec2(1.6, 1.3)) * 1.9).g - .5));
rock *= 1. - .2 * crack * (.4 + .6 * close);
rock *= mix(vec3(1.), vec3(1.55, 1.04, .66), warm) * mix(vec3(1.), vec3(.86, 1., 1.2), cold);
float tanned = around(u_tanstone, p.xz), pale = around(u_palestone, p.xz), seam = texture(u_noise, vec2((p.x + p.z * .6) * 2.3, p.y * .35)).g;
rock *= mix(vec3(1.), vec3(1.5, 1.22, .98), tanned) * mix(vec3(1.), vec3(1.9, 1.9, 1.92), pale) * (1. - max(tanned, pale) * steep * .5 * (1. - smoothstep(.34, .6, seam)));
float line = mix(mix(1.0, .66, cold), 3., warm) + pale * .4 + tanned * .6 + around(u_horn, p.xz) * .1;
rock = mix(rock, vec3(.82, .85, .90), smoothstep(line, line + .26, p.y + mid.g * .22 + fine.r * .12) * smoothstep(.3, .66, v_norm.y));
rock = mix(rock, vec3(.82, .85, .90), around(u_horn, p.xz) * smoothstep(.46, .66, seam + (mid.r - .5) * .2) * smoothstep(.7, 1.15, p.y));
vec3 moss = mix(vec3(.085, .15, .045), vec3(.19, .24, .07), mid.g * .7 + fine.r * .3);
float wet = texture(u_noise, p.xz * .55 + .3).g * .72 + mid.b * .34;
vec3 marsh = mix(mix(moss, vec3(.07, .075, .045), smoothstep(.49, .555, wet)), vec3(.022, .065, .07) + vec3(.07, .12, .17) * smoothstep(.52, .68, texture(u_noise, p.xz * 1.7 + u_time * .008).r), smoothstep(.555, .6, wet));
vec3 litter = mix(vec3(.05, .088, .03), vec3(.125, .135, .048), mid.g) * grain;
vec4 patchy = texture(u_noise, p.xz * .47 + soft.gb * .12);
float sharp = 1. - smoothstep(14., 34., away);
grass = mix(grass, vec3(.055, .135, .028), smoothstep(.52, .7, patchy.r) * .6);
grass = mix(grass, vec3(.36, .40, .085), smoothstep(.53, .72, patchy.g) * .5);
plains = mix(plains, vec3(.66, .50, .17), smoothstep(.52, .72, patchy.r) * .45);
plains = mix(plains, vec3(.30, .21, .075), smoothstep(.54, .72, patchy.g) * .4);
tundra = mix(tundra, vec3(.21, .16, .11), smoothstep(.53, .68, patchy.r) * .45);
float dune = sin(dot(p.xz, vec2(5.2, 2.1)) + patchy.r * 11. + soft.g * 5.);
desert = mix(desert, vec3(.40, .235, .10), smoothstep(.54, .76, patchy.g) * .45) * (1. + .12 * dune);
rock = mix(rock, mix(moss, litter, mid.r) * .9, (1. - warm) * (1. - cold) * smoothstep(.7, .3, p.y + (soft.r - .5) * .4) * smoothstep(.4, .62, mid.g + fine.r * .3) * .85 * (1. - .7 * max(tanned, pale)));
a *= 1. - high; b.xzw *= 1. - high; total = dot(a, vec4(1.)) + dot(b, vec4(1.)) + 1e-4;
c = (grass * a.x + plains * a.y + desert * a.z + tundra * a.w + snow * b.x + rock * b.y + marsh * b.z + litter * b.w) / total;
float rise = (1. - stony) * smoothstep(.15, .26, p.y);
c *= 1. + rise * (.42 * smoothstep(.3, .52, p.y) - .36 * (1. - smoothstep(.24, .36, p.y)));
c = mix(c, rock * .9, rise * smoothstep(.86, .66, v_norm.y) * .5);
float chalk = around(u_chalk, p.xz) * smoothstep(.9, .7, v_norm.y) * smoothstep(0., .03, p.y);
c = mix(c, vec3(.80, .79, .72) * (.72 + .34 * smoothstep(.3, .65, texture(u_noise, vec2((p.x + p.z * .6) * 3.1, p.y * .4)).g)) * (.93 + .09 * sin(p.y * 46. + mid.r * 4.)), chalk);
float scarp = (here.a & 8u) > 0u ? smoothstep(.94, .78, v_norm.y) * smoothstep(.015, .07, p.y) : 0.;
c = mix(c, vec3(.30, .235, .165) * (.66 + .66 * smoothstep(.3, .65, texture(u_noise, vec2((p.x + p.z * .6) * 2.6, p.y * .8)).g)) * (.9 + .14 * sin(p.y * 62. + mid.r * 6.)), scarp);
float open = (a.x + a.y + a.w) / total * (1. - step(.5, float(here.b))), dry = (a.y + a.z + a.w) / total;
vec4 speck = texture(u_noise, p.xz * 2.9 + .37);
c = mix(c, mix(vec3(.80, .60, .09), vec3(.74, .70, .55), step(.5, mid.r)), smoothstep(.66, .74, speck.r) * smoothstep(.55, .65, patchy.b) * (a.x / total) * (1. - step(.5, float(here.b))) * sharp * (.45 - .25 * close));
c = mix(c, vec3(.33, .245, .15), .6 * smoothstep(.69, .76, speck.g) * smoothstep(.5, .66, patchy.a) * (open * .8 + .7 * dry * (1. - step(.5, float(here.b)))) * sharp);
float track = 1. - smoothstep(.006, .022, abs(texture(u_noise, p.xz * .105 + .61).g - .5));
c = mix(c, mix(vec3(.46, .31, .14), vec3(.62, .44, .22), dry), track * smoothstep(.42, .56, soft.b) * open * .7);
vec2 swell = vec2(texture(u_noise, p.xz * .47 + vec2(.035, 0.)).a - patchy.a, texture(u_noise, p.xz * .47 + vec2(0., .035)).a - patchy.a);
n = normalize(n + vec3(-swell.x, 0., -swell.y) * .4 * (1. - frost) * (1. - step(.5, float(here.b))));
n = normalize(n + vec3(-lean.x, 0., -lean.y) * 3.2 * frost);
float meadow = (a.x + a.y) / total;
c *= 1. + .11 * meadow * sin(dot(p.xz, vec2(.82, .46)) * 3.4 - u_time * 2.1 + soft.r * 11.) * smoothstep(.35, .65, mid.b);
c = mix(mix(vec3(.74, .60, .36), vec3(.5, .41, .27), smoothstep(.012, .0, p.y)), c, smoothstep(.018, .052, p.y + (mid.r - .5) * .03));
float city = float(here.b);
if (city > 109.) {
float kind = floor(city * .1) - 11., inside = smoothstep(.80, .68, length(l) + (mid.r - .5) * .18), ring = length(l);
if (kind < .5) {
vec3 field = mix(vec3(.17, .34, .055), vec3(.30, .43, .085), smoothstep(.4, .6, mid.g)) * (.9 + .2 * fine.g);
field = mix(field, vec3(.33, .23, .10), smoothstep(.55, .68, texture(u_noise, p.xz * 1.3).r));
c = mix(c, field, inside * .9);
} else if (kind < 1.5) {
vec3 spoil = mix(vec3(.20, .15, .11), vec3(.38, .30, .21), smoothstep(.35, .65, mid.r)) * (.8 + .4 * fine.b);
c = mix(c, spoil, smoothstep(.70, .45, ring + (mid.g - .5) * .35));
} else if (kind > 3.5) {
float patchy = texture(u_noise, p.xz * 1.6).g, spread = smoothstep(.82, .45, ring + (mid.r - .5) * .45);
vec3 ash = mix(vec3(.075, .06, .048), vec3(.21, .17, .12), smoothstep(.38, .66, patchy)) * (.8 + .4 * fine.g);
c = mix(c, ash, spread * (.55 + .4 * smoothstep(.3, .6, mid.g)));
} else if (kind < 2.5) {
float step2 = floor(clamp(.75 - ring + (mid.g - .5) * .15, 0., .6) * 7.);
vec3 pit = vec3(.46, .34, .18) * (1. - .13 * step2) * (.9 + .2 * fine.r);
c = mix(c, pit, smoothstep(.72, .66, ring + (mid.r - .5) * .14));
} else {
vec3 trodden = vec3(.36, .25, .13) * (.82 + .36 * fine.g);
c = mix(c, trodden, smoothstep(.62, .42, ring + (mid.r - .5) * .3));
}
} else if (city > 99. || (here.a & 32u) > 0u) {
vec2 w = mat2(.93, .37, -.37, .93) * (p.xz + (soft.rg - .5) * .1);
float row = floor(w.y * 1.05); w.x += fract(row * .618) * 5.;
vec2 g = vec2(w.x * .72, w.y * 1.05), plot = floor(g);
float pick = fract(sin(dot(plot, vec2(12.99, 78.23))) * 437.5), inside = city > 99. ? (here.a & 16u) > 0u ? 1. : smoothstep(.95, .74, length(l) + (mid.r - .5) * .3) : 0.;
if ((here.a & 32u) > 0u) for (int i = 0; i < 6; i++) { ivec2 o = ivec2[](ivec2(1, 0), ivec2(0, 1), ivec2(-1, 1), ivec2(-1, 0), ivec2(0, -1), ivec2(1, -1))[i]; vec2 h = k.xy + vec2(o); if ((hexData(h).a & 16u) > 0u) inside = max(inside, smoothstep(1.3, .92, length(p.xz - vec2(1.73205 * (h.x + h.y * .5), 1.5 * h.y)) + (mid.r - .5) * .34)); }
float machine = step(105.5, city);
if (machine > .5) { g = p.xz * 1.15 + vec2(.5, .3); plot = floor(g); pick = fract(sin(dot(plot, vec2(12.99, 78.23))) * 437.5); }
float across = pick > .55 ? g.x * 1.45 : g.y, strip = across * 5. + pick * 3., own = fract(sin(dot(plot, vec2(39.35, 11.13)) + floor(strip) * 4.71) * 913.7);
vec3 field = own < .34 ? vec3(.44, .34, .11) : own < .6 ? vec3(.21, .29, .07) : own < .74 ? vec3(.25, .175, .09) : own < .9 ? vec3(.34, .33, .10) : vec3(.48, .40, .18);
if (machine > .5) field = pick < .4 ? vec3(.55, .43, .10) : pick < .75 ? vec3(.17, .34, .055) : vec3(.40, .30, .14);
else field = mix(vec3(.34, .31, .11), field, .6 + .35 * close);
float lines = across * 34., keen = 1. - smoothstep(.25, .6, fwidth(lines));
field *= (.9 + .2 * fine.g) * (1. + .13 * sin(lines * 6.2832) * keen) * (1. - .16 * smoothstep(.42, .5, abs(fract(strip) - .5)) * keen * (1. - machine));
vec2 edge = abs(fract(g) - .5) * vec2(1.39, .95);
field = machine > .5 ? mix(field, vec3(.52, .44, .28), smoothstep(.455, .475, max(abs(fract(g.x) - .5), abs(fract(g.y) - .5)))) : mix(field, grass * 1.1, max(smoothstep(.655, .68, edge.x), smoothstep(.44, .47, edge.y)) * .85);
c = mix(c, field, inside * .93);
} else if (city > 0.) {
float code = city - 1., era = mod(code, 4.), size = floor(code / 4.), reach = .42 + size * .12;
float r = length(l), turn = atan(l.y, l.x), arm = r * abs(sin(mod(turn + .5236, 1.0472) - .5236));
float ground = smoothstep(reach + .12, reach - .06, r + (mid.r - .5) * .2);
vec3 earth = era < 1. ? vec3(.33, .23, .12) : era < 2. ? vec3(.50, .41, .27) : era < 3. ? vec3(.34, .29, .21) : vec3(.27, .26, .25);
c = mix(c, earth * (.82 + .36 * fine.g), ground * (era < 1. ? .6 : .88));
float garden = smoothstep(.58, .63, texture(u_noise, p.xz * 1.15).b) * step(.3, r);
c = mix(c, grass * 1.1, garden * ground * (size < 3. ? .85 : .45));
float road = (1. - smoothstep(.026, .062, arm + (fine.r - .5) * .03)) * (l.y > 0. && abs(l.x) < .07 ? 1. : .55);
road = max(road, (1. - smoothstep(.024, .044, abs(r - .385 + (mid.g - .5) * .09))) * step(.5, size) * smoothstep(.42, .6, fine.r * .5 + soft.r * .5) * .6);
road = max(road, (1. - smoothstep(.026, .046, abs(r - .60 + (soft.g - .5) * .14))) * step(1.5, size) * smoothstep(.4, .6, mid.r) * .7);
road = max(road, 1. - smoothstep(.16 + .02 * size, .29 + .02 * size, r + (fine.g - .5) * .1));
road *= smoothstep(reach + .17, reach - .04, r + (fine.g - .5) * .12) * (size < 1. ? .4 : 1.);
vec3 paving = era < 1. ? vec3(.52, .40, .23) : era < 2. ? vec3(.55, .46, .31) : era < 3. ? vec3(.42, .37, .31) : vec3(.085, .09, .10);
float joints = step(.14, fract(p.x * 19. + floor(p.z * 19.) * .5)) * step(.14, fract(p.z * 19.));
paving *= era < 1. ? .85 + .3 * fine.r : era < 3. ? 1. - .22 * (1. - joints) * close + .12 * (fine.b - .5) : 1. + .2 * (fine.b - .5);
if (era > 2.) paving = mix(paving, vec3(.8, .66, .28), (1. - smoothstep(.004, .012, arm)) * step(.26 + .02 * size, r) * step(.5, fract(r * 14.)));
c = mix(c, paving, clamp(road, 0., 1.));
if (here.r > 0u) {
float remote = smoothstep(11., 23., away), wide = mix(.022, .012, close) + .032 * remote, off = abs(r - reach - .07), band = 1. - smoothstep(wide - .012, wide + .012, off);
c = mix(c, vec3(.05, .04, .03), .45 * remote * (1. - smoothstep(wide + .02, wide + .05, off)));
c = mix(c, u_colours[here.r - 1u], .2 * remote * step(size, .5) * (1. - smoothstep(reach - .1, reach + .07, r)));
band *= smoothstep(12., 19., away); accent = band; c = mix(c, u_colours[here.r - 1u], band * mix(.75, .86, remote));
}
n = normalize(mix(n, vec3(0., 1., 0.), clamp(road, 0., 1.)));
}
float lane = stream.a * .4 + (mid.r - .5) * .03 + (fine.r - .5) * .016;
if (lane < .11 && bank > .012) {
c = mix(c, c * .7, (1. - smoothstep(.07, .11, lane)) * .6);
c = mix(c, vec3(.60, .47, .28) * (.84 + .32 * fine.g), 1. - smoothstep(.05, .078, lane));
c = mix(c, c * .8, (1. - smoothstep(.004, .016, abs(lane - .026))) * .7);
n = normalize(mix(n, vec3(0., 1., 0.), (1. - smoothstep(.05, .08, lane)) * .7));
}
if (bank < .085) {
c = mix(c, mix(vec3(.62, .50, .28), vec3(.17, .25, .06), smoothstep(.012, .06, bank)), smoothstep(.085, .03, bank) * .85);
c = mix(c, vec3(.17, .12, .06), smoothstep(.024, .006, bank) * .75);
}
float karst = u_karst.z > 0. ? smoothstep(u_karst.z, u_karst.z - .3, distance(p.xz, u_karst.xy) + (mid.r - .5) * .24) : 0.;
if (karst > 0.) {
vec3 slab = texture(u_noise, p.xz * vec2(3.1, 1.3) + p.y * .45).rgb, grit = texture(u_noise, p.xz * 6.3 + p.y * 1.1).rgb;
float bare = karst * smoothstep(.24, .4, p.y + (grit.b - .5) * .12), fissure = 1. - smoothstep(.012, .05, abs(slab.g - .5));
vec3 lime = mix(vec3(.27, .27, .26), vec3(.57, .56, .51), smoothstep(.34, .66, slab.r * .5 + grit.r * .5)) * (1. - .34 * fissure);
c = mix(mix(c, vec3(.045, .085, .03) * (.7 + .8 * grit.g), karst * (1. - bare) * .8), lime, bare);
n = normalize(n + (vec3(slab.b, .5, grit.g) - .5) * 1.7 * bare);
}
if ((here.a & 2u) > 0u) c = mix(c, vec3(.78, .83, .90) * (.94 + .1 * mid.g), (1. - max(around(u_palestone, p.xz), max(around(u_tanstone, p.xz), around(u_horn, p.xz)))) * smoothstep(.7, .95, p.y + (mid.r - .5) * .5 + (fine.g - .5) * .2) * (.45 + .55 * smoothstep(.25, .7, v_norm.y + (soft.b - .5) * .6)));
c = shade(c, n, shadow);
if (bank < .012) {
vec2 flow = stream.gb * 2. - 1.;
float fall = smoothstep(.9, .6, v_norm.y), streak = smoothstep(.56, .72, texture(u_noise, p.xz * 1.6 - flow * u_time * .16).g);
vec3 w = seaColour(at, .035 + max(-bank, 0.) * 1.5, clamp(fall * 1.1 + smoothstep(-.012, .008, bank) * .35, 0., 1.), shadow, -flow * .085);
w += vec3(.10, .15, .17) * streak * (.4 + shadow);
c = mix(c, w, smoothstep(.01, -.006, bank) * smoothstep(.004, .022, p.y));
}
}
vec3 sides = vec3(l.x, l.x * .5 + l.y * .866, -l.x * .5 + l.y * .866); vec3 s = abs(sides);
float inner; vec2 step1;
if (s.x > s.y && s.x > s.z) { inner = s.x; step1 = vec2(sign(sides.x), 0.); } else if (s.y > s.z) { inner = s.y; step1 = vec2(0., sign(sides.y)); } else { inner = s.z; step1 = vec2(-1., 1.) * sign(sides.z); }
float gap = .866 - inner, thin = fwidth(gap) + .004;
c = mix(c, c * .62, (1. - smoothstep(0., thin * 1.6, gap)) * u_grid * (p.y < 0. ? .35 : 1.));
if (here.r > 0u && hexData(k.xy + step1).r != here.r) {
vec3 ink = u_colours[here.r - 1u];
float line = 1. - smoothstep(.016, .016 + thin, gap), casing = (1. - smoothstep(.03, .03 + thin, gap)) - line;
accent = max(accent, .6 * line);
c = mix(c, vec3(.82, .76, .62), casing * .7 * (p.y < 0. ? .4 : 1.));
c = mix(c, ink * .9, max(line * .9, .12 * (1. - smoothstep(.03, .12, gap))) * (p.y < 0. ? .5 : 1.));
}
if ((here.a & 2u) > 0u) {
float sum = 0.;
for (int i = 0; i < 6; i++) {
float way = i % 2 == 0 ? 1. : -1.;
vec2 next = (i < 2 ? vec2(1., 0.) : i < 4 ? vec2(0., 1.) : vec2(-1., 1.)) * way;
if ((hexData(k.xy + next).a & 2u) == 0u) sum += exp(-26. * (.866 - way * (i < 2 ? sides.x : i < 4 ? sides.y : sides.z)));
}
float rim = sum > 0. ? -log(sum) / 26. : 1.;
float rule = 1. - smoothstep(.009, .009 + thin, abs(rim - .036));
float glint = .5 + .5 * sin(atan(l.x, l.y) * 2. - u_time * u_shimmer * .9 + (p.x + p.z) * 1.3);
c += vec3(.20, .11, .01) * (1. - smoothstep(.04, .32, rim)) * step(.036, rim) * (.4 + .6 * mask.g);
c = mix(c, c * .55, 1. - smoothstep(.0, .034, abs(rim - .012)));
c = mix(c, mix(vec3(.92, .55, .11), vec3(1.25, .92, .4), glint * glint * glint), rule * (.75 + .25 * mask.g));
accent = max(accent, rule);
}
float drawn = clamp((u_time - u_mark.z - length(p.xz - l - u_mark.xy) * .025) / .07, 0., 1.);
if ((here.g & 1u) > 0u && (hexData(k.xy + step1).g & 5u) == 0u) c = mix(c, vec3(.93, .95, .97), .5 * drawn * (1. - smoothstep(0., thin * 1.3, gap)));
if ((here.g & 1u) > 0u) c = mix(c, vec3(.92, .97, 1.), .11 * drawn);
if ((here.g & 64u) > 0u) {
float near_ = (here.g & 8u) > 0u ? 1. : 0., rim = 1. - smoothstep(.055 + .04 * near_, .055 + .04 * near_ + thin, abs(gap - .085));
c = mix(c, vec3(1.15, .86, .28), (.2 + .25 * near_ + .06 * sin(u_time * 4.)) * drawn);
c = mix(c, mix(vec3(1.3, .9, .12), vec3(1.4, 1.35, 1.1), near_), rim * drawn);
accent = max(accent, rim);
}
if ((here.g & 2u) > 0u) {
float out_ = abs(length(l) - .58 - .025 * sin(u_time * 4.)), arc = smoothstep(.3, .42, abs(sin(2. * atan(l.y, l.x))));
float cross_ = max(abs(l.x), abs(l.y)), tick = (1. - smoothstep(.028, .028 + thin, min(abs(l.x), abs(l.y)))) * step(.44, cross_) * step(cross_, .74);
float target = max((1. - smoothstep(.034, .034 + thin, out_)) * arc, tick);
c = mix(c, vec3(.75, .08, .05), .14);
c = mix(c, vec3(.05, .01, .01), (1. - smoothstep(.065, .065 + thin, out_)) * arc * .65);
c = mix(c, vec3(1.15, .05, .03), target);
accent = max(accent, target);
}
if ((here.g & 4u) > 0u) c = mix(c, vec3(1., .9, .6) * 1.15, .85 * step(fract(atan(l.x, l.y) / 6.2832), clamp((u_time - u_mark.z) / .12, 0., 1.)) * (1. - smoothstep(.009, .009 + thin, abs(gap - .075 - .008 * sin(u_time * 3.)))));
if ((here.g & 8u) > 0u) c = c * 1.14 + .02;
if ((here.g & 16u) > 0u) c = mix(c, vec3(1., .85, .4), .5 * (1. - smoothstep(.1, .1 + thin, length(l))));
if ((here.g & 128u) > 0u) { c = mix(c, vec3(.14, .08, .01), .7 * (1. - smoothstep(.13, .13 + thin, gap))); c = mix(c, vec3(1.3, .84, .16), 1. - smoothstep(.095, .095 + thin, gap)); }
if ((here.g & 32u) > 0u) { float d = length(l), spot = min(d - .085, abs(d - .19) - .028); c = mix(mix(c, vec3(.16, .09, .0), .55 * (1. - smoothstep(.022, .022 + thin, spot))), vec3(1.3, .74, .015), 1. - smoothstep(0., thin, spot)); }
o = vec4(mix(veil, finish(c, mask.g, away, .5 + .22 * accent), smoothstep(.56, .94, mask.r + (soft.g - .5) * .24 + (mid.r - .5) * .1)), 1.);
}`]

const motion = `
layout(location=0) in vec4 a_pos; layout(location=1) in vec4 a_norm; layout(location=2) in vec4 a_colour;
layout(location=3) in vec4 i_place; layout(location=4) in vec4 i_act; layout(location=5) in vec4 i_tint; layout(location=6) in vec4 i_from;
float dull, flash, swing;
vec3 animate(out vec3 n) {
vec3 p = a_pos.xyz, place = i_place.xyz; n = a_norm.xyz;
int part = int(a_norm.w * 127. + .5), mode = int(i_act.z + .001);
float lever = a_pos.w, ph = i_act.y, r = i_act.w, t = u_time + ph * 61., turn = i_place.w, go = 0., wind = sin(u_time * 1.3 + place.x * .9 + place.z * .6) * .6 + sin(u_time * 2.7 + place.x * 2.1 + ph * 6.) * .4;
float since = u_time - i_from.w, lasts = fract(i_act.z) * 4., mounted = mod(r, 2.), tip = 0., shown = 1.;
dull = 0.; flash = 0.; swing = 0.;
if (mode >= 12 && mode <= 15) turn += (floor(r / 8.) / 255. - .5) * 6.2832 * step(.5, floor(r / 8.)) * (1. - clamp(since / .07, 0., 1.));
if (mode == 2) {
float done = mod(floor(r / 2.), 2.), rest = mod(floor(r / 4.), 2.), sleeps = mod(floor(r / 8.), 2.), goes = mod(floor(r / 16.), 2.), hip = .0995;
bool leg = part != 10 && p.y < hip && abs(p.z) < .032;
dull = done;
if (mounted > .5) p.y *= 1. - .12 * max(rest, sleeps);
else if (sleeps > .5) {
if (leg) { float u = max(p.y, 0.) / hip; p.x += (1. - u) * .075; p.y = p.y * .34 + sin(u * 3.1416) * .042; }
else { float a = -.32 - .04 * sin(t * 1.1), c = cos(a), s = sin(a), h = p.y - hip; p.xy = vec2(p.x * c - h * s, p.x * s + h * c + .036); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
} else if (rest > .5) {
if (leg) { float u = max(p.y, 0.) / hip; p.x += sin(u * 3.1416) * (part == 2 ? .05 : -.04); p.y *= .66; }
else { p.x += (p.y - hip) * .12; p.y -= hip * .34; }
} else if (done > .5) {
if (!leg) { float a = -.2, c = cos(a), s = sin(a), h = p.y - hip; p.xy = vec2(p.x * c - h * s, p.x * s + h * c + hip * .9); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
else p.y *= .9;
} else if (goes > .5) {
if (leg) p.x += (hip - p.y) * (part == 2 ? .55 : -.55);
else p.x += (p.y - hip) * .24;
}
p.y *= 1. + sin(t * mix(1.9, 1.1, sleeps)) * .012 - .05 * done * (1. - max(rest, sleeps));
}
else if (mode == 11) {
float leg = mod(floor(r / 2.), 32.), legs = mod(floor(r / 64.), 32.), old = mod(floor(r / 2048.), 256.), waits = floor(r / 524288.);
float lag = min(.14, lasts * .3) * smoothstep(.02, .1, abs(old / 255. - .5)), x = clamp((since - lag) / (lasts - lag), 0., 1.), w = (1. - pow(1. - x, 2.2)) * legs - leg;
if (w < 0. && (leg > 0. || (waits > .5 && since < 0.)) || w >= 1. && leg < legs - 1.) shown = 0.;
place = mix(i_from.xyz, place, clamp(w, 0., 1.)); go = since > lag && x < 1. ? 1. : 0.;
if (leg < .5) turn += (old / 255. - .5) * 6.2832 * (1. - smoothstep(-.02, lag + .01, since));
float stride = sin(since * 19. + ph * 6.); if (part == 2 || part == 3) p.x += (part == 2 ? 1. : -1.) * stride * lever * (mounted > .5 ? .45 : p.y < .0995 ? .7 : -.3) * go; p.x += p.y * .2 * go * (1. - mounted); p.y += (.6 - stride * stride) * (.02 + .012 * mounted) * go; p.z += stride * .006 * go * (1. - mounted);
}
else if (mode == 12) {
float contact = lasts - .06, wound = min(.08, contact * .4);
float rush = clamp((since - wound) / (contact - wound), 0., 1.), home = smoothstep(0., .18, since - lasts);
float k = since < wound ? -.16 * sin(clamp(since / wound, 0., 1.) * 3.1416) : rush * rush * (1. - home);
place = mix(place, i_from.xyz, k); go = since > wound && (since < contact || (since > lasts && home < 1.)) ? 1. : 0.;
place.y += sin(clamp(rush, 0., 1.) * 3.1416) * .035 * (1. - home); swing = mix(.8 * clamp(since / wound, 0., 1.), -1.25, rush * rush) * (1. - home);
if (mod(floor(r / 2.), 2.) > .5) { swing = -.75 * min(1., since / wound + step(wound, since)) * (1. - home) * step(0., since); if (part == 10) p.x += (since < wound ? -.035 * clamp(since / wound, 0., 1.) : mix(-.035, .085, rush * rush)) * (1. - home); } tip = max(k, 0.) * .3 + min(k, 0.) * .9;
}
else if (mode == 13) {
float k = since < 0. ? 0. : since < .05 ? since / .05 : max(0., 1. - (since - .2) / .16);
k = min(k, 1.); place = mix(place, i_from.xyz, k); tip = -.5 * k; flash = step(0., since) * max(0., 1. - since / .12) * .5;
}
else if (mode == 14) {
float waits = mod(floor(r / 2.), 2.), k = max(since - ph * .06, 0.);
if (waits > .5 && since < 0.) shown = 0.;
float give = smoothstep(0., .12, k), lay = smoothstep(.05, .27, k); lay *= lay;
float way = fract(ph * 7.31) < .28 ? -1. : 1.;
if (mounted > .5) {
float a = lay * (fract(ph * 3.7) < .5 ? -1.45 : 1.45), c = cos(a), s = sin(a);
if (part == 2 || part == 3) { p.y += lever * .65 * lay; p.x += (part == 2 ? -.45 : .45) * lever * lay; }
p.yz = vec2(p.y * c - p.z * s, p.y * s + p.z * c); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c);
place.y += .025 * lay;
} else {
float hip = .0995;
if (part == 10) { float a = -way * 1.9 * lay, c = cos(a), s = sin(a); vec2 q = vec2(p.x, p.y - .1605); p.xy = vec2(q.x * c - q.y * s, q.x * s + q.y * c + .1605); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
if (part != 10 && p.y < hip && abs(p.z) < .032) {
float flat_ = part == 2 ? .5 * lay : lay;
p.x += sin(p.y / hip * 3.1416) * .045 * give * (1. - flat_) - way * p.y * .85 * lay;
p.y = mix(p.y * (1. - .42 * give), p.y * .12 + .008, flat_);
} else {
float a = way * 1.5 * lay, c = cos(a), s = sin(a), h = p.y - hip;
p.xy = vec2(p.x * c - h * s - way * hip * .85 * lay, p.x * s + h * c + mix(hip * (1. - .42 * give), .03, lay));
n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c);
}
}
place.xz -= vec2(cos(turn), -sin(turn)) * .09 * min(k * 7., 1.) * (1. - waits * .5);
place.y -= max(k - .68, 0.) * .4; if (k > .84) shown = 0.; flash = step(0., since) * max(0., 1. - since / .12) * .5; dull = .7 * clamp(k * 5. - .8, 0., 1.);
}
else if (mode == 15) {
float k = since < 0. ? 0. : since < .1 ? -since / .1 : since < .14 ? -1. + (since - .1) / .02 : max(0., 1. - (since - .14) / .12);
p.x += k * .022; tip = k * .14; if (part == 10) p.x -= .032 * (since < .1 ? clamp(since / .1, 0., 1.) : max(0., 1. - (since - .1) / .04));
}
else if (mode == 16) {
float c = since / lasts; vec3 way = place - i_from.xyz; float span = max(length(way.xz), .001), a = atan(way.y + cos(c * 3.1416) * 3.1416 * r, span);
place = i_from.xyz + way * c + vec3(0., sin(c * 3.1416) * r, 0.); p.xy = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
if (c < 0. || c > 1.) shown = 0.;
}
else if (mode == 17) { float c = since / lasts; shown = c < 0. || c > 1. ? 0. : (.45 + .75 * sqrt(c)) * (1. - c * c * c); place.y += clamp(c, 0., 1.) * .05; }
else if (mode == 18) {
float c = clamp(since / lasts, 0., 1.);
if (r < .5) { place.y -= c * c * .34; if (since >= lasts) shown = 0.; }
else if (r < 1.5) { place.y -= (1. - c) * (1. - c) * .34; if (since < 0.) shown = 0.; }
else { shown = since < 0. || since > lasts ? 0. : 1. + .4 * sin(c * 3.1416); flash = sin(c * 3.1416) * .5; }
}
else if (mode == 8) { place.y += sin(t * 1.7) * .006; p.y += p.x * sin(t * 1.3) * .05 + p.z * sin(t * 1.9) * .09; }
else if (mode == 19) { float walk = mod(u_time * .55, ph * 2.), q = min(abs(walk - ph), ph - .001); shown = floor(q) == r ? 1. : 0.; vec2 way = i_from.zw - i_from.xy; place.xz = i_from.xy + way * (q - r); turn = atan(-way.y, way.x) + step(walk, ph) * 3.14159; }
else if (mode == 1) { float w = t * .22, q = w + sin(w); go = .5 + .5 * cos(w); vec2 move = r * vec2(cos(q), sin(q * 2.) * .5); place.xz += move; place.y += dot(i_from.xy, move); turn = atan(-cos(q * 2.), -sin(q)); }
else if (mode == 3) { float q = t * .13; vec2 move = r * vec2(cos(q), sin(q)); place.xz += move; turn = atan(-cos(q), -sin(q)); place.y += sin(t * 1.4) * .008; p.y += p.x * sin(t * 1.1) * .06; }
else if (mode == 4) { float q = t * .35; place += vec3(r * cos(q), sin(t * .6) * .05, r * sin(q)); turn = atan(-cos(q), -sin(q)); p.y += p.z * .35; }
else if (mode == 5) { float c = fract(t * .07) * 9.; float k = clamp(c, 0., 1.), a = (k - .5) * 2.4; p.xy = vec2(p.x * cos(a) + p.y * sin(a), p.y * cos(a) - p.x * sin(a)); p.x += (k - .5) * r * 3.; p.y += sin(k * 3.1416) * r - .12; if (c > 1.) p.y -= 1.; turn = ph * 6.28 + floor(t * .07); }
if (mode >= 12 && mode <= 15 && mode != 14 && mod(floor(r / 4.), 2.) > .5 && since < 0.) shown = 0.;
if (mode >= 11 && mode <= 15 && i_tint.a < .999 && since >= i_tint.a * 2.55) shown = 0.;
p.xy = vec2(p.x * cos(tip) + p.y * sin(tip), p.y * cos(tip) - p.x * sin(tip)); p *= shown;
float step2 = mode >= 11 ? 30. : 9.;
if (part == 10 && swing != 0.) { float c = cos(swing), s = sin(swing); vec2 q = vec2(p.x, p.y - lever); p.xy = vec2(q.x * c - q.y * s, q.x * s + q.y * c + lever); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
if (part == 1) p.xz += vec2(.8, .45) * wind * min(lever * .3, .035);
else if (part == 2) { p.x += sin(t * step2) * lever * .34 * go; p.y += max(cos(t * step2), 0.) * lever * .18 * go; }
else if (part == 3) { p.x -= sin(t * step2) * lever * .34 * go; p.y += max(-cos(t * step2), 0.) * lever * .18 * go; }
else if (part == 4) p.y -= mode == 1 ? lever * 1.15 * smoothstep(.45, .08, go) * (.8 + .2 * sin(t * 2.3)) : 0.;
else if (part == 5) { p.z += sin(u_time * 5. - lever * 30. + ph * 6.) * lever * .24; float grow = 1. + .9 * smoothstep(12., 26., distance(u_eye, i_place.xyz)); p.xy = vec2(p.x * grow, .34 + (p.y - .34) * grow); }
else if (part == 6) { float a = t * .9, c = cos(a), s = sin(a); p.yz = vec2((p.y - lever) * c - p.z * s + lever, (p.y - lever) * s + p.z * c); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c); }
else if (part == 7) p.y += sin(t * 9.) * lever * .7 * smoothstep(-.4, .5, sin(t * .5));
else if (part == 9 && fract(ph * 13.7) > .34) p = a_pos.xyz * 0.;
else if (part == 8 || part == 9) { float c = fract(u_time * .13 + lever + ph); p += n * .022 * (mix(.2, 2.4, c) * (1. - smoothstep(.55, 1., c)) - 1.); p.y += c * .3; p.x += c * c * .2; p.z += sin(c * 7. + ph * 9.) * .02 * c; }
float cs = cos(turn), sn = sin(turn);
n = vec3(n.x * cs + n.z * sn, n.y, n.z * cs - n.x * sn);
return place + i_act.x * smoothstep(.55, .95, known(i_place.xz).r) * vec3(p.x * cs + p.z * sn, p.y, p.z * cs - p.x * sn);
}`

export const model = [head + motion + `
out vec3 v_pos; out vec3 v_norm; out vec3 v_colour; out float v_seen; flat out int v_kind;
void main() {
v_pos = animate(v_norm);
int code = int(a_colour.a * 255. + .5);
v_kind = code < 16 ? 1 : code < 64 ? 2 : code < 104 ? 3 : code < 112 ? 15 : code < 144 ? 4 : code < 184 ? 5 : code < 232 ? 6 : code < 254 ? 7 + (code - 232) / 3 : 0;
vec3 c = v_kind == 1 || v_kind == 2 ? i_tint.rgb * a_colour.rgb : v_kind == 4 ? a_colour.rgb * mix(vec3(.80, .86, .85), vec3(1.22, 1.08, .92), fract(i_act.y * 7.31)) * i_tint.rgb * 1.25 : v_kind == 5 || v_kind == 3 ? a_colour.rgb * (v_kind == 5 ? vec3(1.16, 1.05, .9) : vec3(1.)) * (.88 + .24 * fract(i_act.y * 5.17)) : a_colour.rgb;
c = mix(mix(c, vec3(dot(c, vec3(.3, .59, .11))), .7 * dull) * (1. - .22 * dull), vec3(1., .95, .85), flash);
bool mote = int(i_act.z + .001) == 17;
if (mote && v_kind == 0) { c = mix(c, vec3(.93, .87, .72), .3); v_kind = 16; }
if (mote && v_kind == 6) v_kind = 17;
v_colour = pow(c, vec3(2.2)) * (mote ? 1. : mix(.46, 1., smoothstep(-.01, .09, a_pos.y))); v_seen = known(v_pos.xz).g; gl_Position = u_view * vec4(v_pos, 1.);
}`, head + light + `
in vec3 v_pos; in vec3 v_norm; in vec3 v_colour; in float v_seen; flat in int v_kind; out vec4 o;
void main() {
vec3 g = texture(u_noise, v_pos.xz * 1.9 + v_pos.y * vec2(1.3, 2.1)).rgb, n = normalize(v_norm), colour = v_colour;
float away = distance(u_eye, v_pos), close = smoothstep(13., 6., away), leaf = v_kind == 4 ? 1. : 0.;
colour *= 1. + (g.r - .5) * (.3 + leaf * .9);
if (v_kind == 2 || v_kind == 5) colour *= 1. + (smoothstep(.1, .75, fract(v_pos.y * 58.)) - .6) * .5 * close;
if (v_kind == 3) { float row = v_pos.y * 34.; colour *= 1. - .34 * close * max(step(fract(row), .14), step(fract((v_pos.x + v_pos.z) * 15. + floor(row) * .5), .09)); }
n = normalize(n + (g.gbr - .5) * (leaf * 1.5));
float fray = 0.;
if (v_kind >= 16) { fray = texture(u_noise, v_pos.xz * 5.3 + v_pos.y * vec2(3.7, 2.9) + u_time * .02).g; if (abs(dot(n, normalize(u_eye - v_pos))) < (v_kind == 17 ? .05 + .45 : .15 + .75) * smoothstep(.3, .7, fray)) discard; n = normalize(mix(n, vec3(0., 1., 0.), .45)); }
float sun = sunlit(v_pos + v_norm * .02, .0012) * cloudShade(v_pos.xz);
vec3 c = shade(colour, n, sun);
if (v_kind == 15) {
float run = v_pos.x * .8 + v_pos.z * .6, streak = texture(u_noise, vec2(run * 5.5, v_pos.y * .9)).g, pit = texture(u_noise, vec2(run * 9. + .3, v_pos.y * 2.6)).b;
float crack = 1. - smoothstep(.012, .06, abs(texture(u_noise, vec2(run * 3.3 + .7, v_pos.y * .5 + v_pos.z * .4)).g - .5));
vec3 rock = v_colour * (.62 + .8 * smoothstep(.3, .7, streak)) * (.82 + .36 * pit) * mix(.6, 1.18, smoothstep(.16, .62, v_pos.y)) * (1. - .55 * crack);
rock = mix(rock, rock * vec3(.62, .78, .5), smoothstep(.34, .12, v_pos.y));
c = shade(rock, n, sun) * mix(.45, 1., smoothstep(.1, .3, v_pos.y));
}
if (v_kind >= 7 && v_kind < 15) {
float weave = sin(v_pos.y * 900.) * sin((v_pos.x + v_pos.z) * 900.), grain = sin((v_pos.x + v_pos.z) * 420. + g.g * 9.), glint = max(dot(reflect(normalize(v_pos - u_eye), n), u_light), 0.);
if (v_kind == 7) c += colour * vec3(.12, .03, .0) * (1. - max(dot(n, u_light), 0.));
else if (v_kind == 8) c *= 1. + .06 * weave * close;
else if (v_kind == 9) c += vec3(.10, .07, .05) * pow(glint, 8.) * sun;
else if (v_kind == 10 || v_kind == 13) c *= 1. + .16 * grain * close;
else c += (v_kind == 11 ? vec3(.75, .80, .88) : v_kind == 12 ? vec3(.85, .55, .25) : vec3(1.1, .80, .25)) * (pow(glint, 18.) * sun + .08 * glint);
}
if (v_kind == 4) c += colour * vec3(.5, .55, .1) * pow(max(dot(normalize(v_pos - u_eye), u_light) * .5 + .5, 0.), 3.) * sun;
float rim = pow(1. - abs(dot(n, normalize(u_eye - v_pos))), 3.);
c += vec3(.10, .13, .18) * rim * (.3 + colour.g);
if (v_kind == 6) c = v_colour * (1.55 + .3 * sin(u_time * 2.3 + v_pos.x * 31. + v_pos.z * 17.));
if (v_kind == 17) c = v_colour * mix(vec3(1.15, .6, .3), vec3(1.9, 1.75, 1.4), smoothstep(.38, .66, fray));
o = vec4(finish(c, v_seen, away, v_kind == 1 || v_kind == 2 || v_kind == 6 || v_kind == 17 ? .72 : .5), 1.);
}`]

export const shade = [head + motion + `out float v_far; void main() { vec3 n, p = animate(n); v_far = length(a_pos.xz) / .09; gl_Position = u_view * vec4(p, 1.); }`,
head + `in float v_far; out vec4 o; void main() { o = vec4(0., .01, .03, .36 * max(1. - v_far * v_far, 0.)); }`]

export const plume = [head + `
layout(location=0) in vec4 a_pos; layout(location=3) in vec4 i_place; layout(location=4) in vec4 i_act;
out vec2 v_corner; out vec3 v_pos; out float v_age; out float v_steam;
void main() {
v_steam = i_act.w;
float c = fract(u_time * .11 + a_pos.w + i_act.y), size = i_act.x;
vec3 at = i_place.xyz + vec3(c * c * .2 + sin(c * 6. + i_act.y * 9.) * .014, c * .3, c * c * .08) * size;
float wide = mix(.016, .075, sqrt(c)) * size * smoothstep(.55, .95, known(i_place.xz).r);
vec3 right = vec3(u_view[0][0], u_view[1][0], u_view[2][0]), up = vec3(u_view[0][1], u_view[1][1], u_view[2][1]);
v_pos = at + (normalize(right) * a_pos.x + normalize(up) * a_pos.y) * wide; v_corner = a_pos.xy; v_age = c;
gl_Position = u_view * vec4(v_pos, 1.);
}`, head + light + `
in vec2 v_corner; in vec3 v_pos; in float v_age; in float v_steam; out vec4 o;
void main() {
float ragged = texture(u_noise, v_pos.xz * 3.1 + v_pos.y * 2.3 - u_time * .02).g;
float body = 1. - smoothstep(.2, 1., length(v_corner) + (ragged - .5) * .9);
float alpha = body * smoothstep(0., .12, v_age) * (1. - v_age) * .9;
if (alpha < .01) discard;
vec3 c = mix(mix(vec3(.05, .045, .045), vec3(.22, .23, .26), v_age), mix(vec3(.72, .75, .78), vec3(.9, .91, .93), v_age), v_steam) * (1. + mix(.3, .1, v_steam) * v_corner.y);
o = vec4(finish(c, known(v_pos.xz).g, distance(u_eye, v_pos), .5), alpha);
}`]

export const terrainDepth = [head + `layout(location=0) in vec3 a_pos; void main() { gl_Position = u_sun * vec4(a_pos.x, max(a_pos.y, 0.), a_pos.z, 1.); }`, `${head}out vec4 o; void main() { o = vec4(1.); }`]
export const modelDepth = [head + motion + `void main() { vec3 n; gl_Position = u_sun * vec4(animate(n), 1.); }`, `${head}out vec4 o; void main() { o = vec4(1.); }`]

export const mist = [head + `
layout(location=0) in vec2 a_pos; out vec3 v_pos; uniform vec3 u_target;
void main() { v_pos = vec3(a_pos.x * 90. + u_target.x, .42, a_pos.y * 90. + u_target.z); gl_Position = u_view * vec4(v_pos, 1.); }`, head + light + `
in vec3 v_pos; out vec4 o;
void main() {
vec2 p = v_pos.xz, inside = abs(p) / u_extent; float open = max(inside.x, inside.y) < 1. ? known(p).r : 0.;
float a = texture(u_noise, p * .045 + u_time * vec2(.0016, .0009)).r, b = texture(u_noise, p * .13 - u_time * vec2(.0021, -.0013)).g, puff = a * .65 + b * .35;
float cover = 1. - smoothstep(.34, .86, open + (puff - .5) * .35);
if (cover < .01) discard;
vec3 c = mix(vec3(.47, .56, .64), vec3(.93, .95, .96), smoothstep(.3, .7, puff)) * (.94 + .12 * b);
o = vec4(mix(c, vec3(.72, .79, .84), smoothstep(26., 80., distance(u_eye, v_pos))), cover);
}`]
