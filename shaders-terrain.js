import { head, light } from './shaders-common.js'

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

const sea = `    float depth = -p.y, edge = .5 + .5 * sin(u_time * .9 + p.y * 95. + soft.r * 9.);
float crest = smoothstep(.82, 1., sin(depth * 75. + u_time * 1.7 + mid.r * 5.)) * smoothstep(.2, .07, depth) * smoothstep(.015, .04, depth) * smoothstep(.35, .6, soft.g + .2 * sin(u_time * .37 + p.x * .8));
float cap = .0 * smoothstep(.84, .93, texture(u_noise, p.xz * 2.1 + u_time * vec2(.06, .03)).r) * smoothstep(.68, .8, texture(u_noise, p.xz * .31 - u_time * vec2(.013, .009)).g);
float inland = smoothstep(-.012, .04, bank);
c = seaColour(at, depth + .09 * (1. - inland), inland * max(max(smoothstep(-.012, -.002, p.y) * .55, smoothstep(-.05, -.035, p.y) * smoothstep(-.02, -.034, p.y) * edge * .55), max(crest * .16, cap) * (.25 + .75 * close)), shadow, vec2(0.));
c *= mix(vec3(.70, .84, .94), vec3(1.), inland);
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
`

const dry = `    float wall = smoothstep(.9, .66, v_norm.y);
vec3 n = normalize(v_norm + (vec3(mid.r, .5, mid.g) - .5) * (.11 + .09 * close + 1.1 * max(v_other.y, 0.)) * (1. - .75 * max(v_other.x, 0.)) * (1. - .85 * wall) + (vec3(fine.g, .5, fine.b) - .5) * .2 * close);
float steep = smoothstep(.81, .73, v_norm.y + (fine.r - .5) * .07), grain = .88 + .24 * mix(.5, fine.g, close);
vec4 a = pow(max(v_ground, 0.) * (.35 + mix(soft.gbrg, vec4(mid.r, soft.g, mid.b, soft.r), .3 + .7 * close) * 1.3), vec4(2.4)), b = pow(max(v_other, 0.) * (vec4(.75, .35, .35, .35) + vec4(soft.b * .35, mid.g, mid.r, soft.g) * vec4(1., 1.3, 1.3, 1.3)), vec4(2.4));
float bare = steep * max(smoothstep(.01, .06, v_other.y), smoothstep(.46, .6, p.y));
b.y += bare * 3. * (v_other.y + .25); a *= 1. - bare * .85;
vec2 side = vec2(p.x + p.z * .6, p.y);
float bed = side.y * 15. + texture(u_noise, side * vec2(.55, .9)).g * 4., layer = fract(sin(floor(bed) * 12.9898) * 437.5);
float split = 1. - smoothstep(.012, .06, abs(texture(u_noise, side * vec2(2.1, .9) + layer).g - .5));
float strata = (.76 + .42 * layer) * (1. - .34 * (1. - smoothstep(.04, .2, fract(bed)))) * (1. - .28 * split) * (.84 + .32 * texture(u_noise, side * vec2(4.3, 8.7)).b);
vec3 grass = mix(vec3(.155, .215, .075), vec3(.265, .315, .115), mix(soft.r, soft.r * .7 + mid.g * .4, close) * .5 + .25) * grain;
vec3 plains = mix(vec3(.37, .29, .085), vec3(.58, .47, .17), soft.g * .6 + mid.r * .5) * grain;
plains = mix(plains, grass * 1.05, smoothstep(.56, .74, soft.b) * .55);
float ripple = sin(p.x * 13. + p.z * 7. + soft.g * 24. + mid.r * 6.);
vec3 desert = mix(vec3(.57, .37, .155), vec3(.68, .48, .23), smoothstep(.25, .75, soft.r)) * (.95 + .07 * ripple * smoothstep(.3, .6, soft.b));
vec3 tundra = mix(vec3(.23, .23, .15), vec3(.42, .38, .27), mid.r) * grain;
tundra = mix(tundra, vec3(.50, .53, .54), .3 * smoothstep(.45, .85, soft.b * .6 + mid.g * .45));
float total = dot(a, vec4(1.)) + dot(b, vec4(1.)) + 1e-4, frost = b.x / total;
vec2 q = p.xz * vec2(.34, .72) + soft.rg * .18; float h0 = texture(u_noise, q).b;
vec2 lean = vec2(texture(u_noise, q + vec2(.018, 0.)).b - h0, texture(u_noise, q + vec2(0., .018)).b - h0);
vec3 snow = mix(vec3(.66, .73, .84), vec3(.80, .83, .87), smoothstep(.18, .8, h0)) * (.97 + .05 * mid.g) + .16 * step(.86, fine.r) * step(.6, fine.g) * close;
vec3 rock = mix(vec3(.19, .165, .145), vec3(.47, .41, .35), mid.r * .6 + fine.r * .5) * (.9 + .12 * sin(p.y * 34. + soft.r * 22. + mid.g * 9.)) * (.72 + .5 * mix(.5, fine.b, .4 + .6 * close));
float warm = smoothstep(.02, .1, a.z / total), cold = smoothstep(.02, .1, (a.w + b.x) / total), stony = smoothstep(.1, .4, b.y / total), high = stony * smoothstep(.3, .6, p.y);
float crack = 1. - smoothstep(.008, .05, abs(texture(u_noise, (p.xz + p.y * vec2(1.6, 1.3)) * 1.9).g - .5));
rock *= 1. - .2 * crack * (.4 + .6 * close) * (1. - wall);
rock = mix(rock, vec3(.36, .31, .26) * strata, wall);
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
vec4 patchy = texture(u_noise, p.xz * .23 + soft.gb * .12, 1.5);
float sharp = 1. - smoothstep(14., 34., away);
grass = mix(grass, vec3(.075, .15, .036), smoothstep(.34, .88, patchy.r) * .12);
grass = mix(grass, vec3(.27, .32, .09), smoothstep(.34, .9, patchy.g) * .1);
grass *= mix(vec3(.91, .92, .92), vec3(1.2, 1.15, 1.08), smoothstep(12., 6.5, away)) * vec3(.95, 1.03, .96);
plains = mix(plains, vec3(.66, .50, .17), smoothstep(.38, .86, patchy.r) * .18);
plains = mix(plains, vec3(.30, .21, .075), smoothstep(.4, .86, patchy.g) * .15);
tundra = mix(tundra, vec3(.21, .16, .11), smoothstep(.53, .68, patchy.r) * .45);
desert = mix(desert, vec3(.34, .21, .11) * (.85 + .3 * fine.g), smoothstep(.46, .7, patchy.g) * .4);
rock = mix(rock, mix(moss, litter, mid.r) * .9, (1. - warm) * (1. - cold) * smoothstep(.7, .3, p.y + (soft.r - .5) * .4) * smoothstep(.4, .62, mid.g + fine.r * .3) * .85 * (1. - .7 * max(tanned, pale)));
a *= 1. - high; b.xzw *= 1. - high; total = dot(a, vec4(1.)) + dot(b, vec4(1.)) + 1e-4;
c = (grass * a.x + plains * a.y + desert * a.z + tundra * a.w + snow * b.x + rock * b.y + marsh * b.z + litter * b.w) / total;
float rise = (1. - stony) * smoothstep(.15, .26, p.y);
c *= 1. + rise * (.3 * smoothstep(.3, .52, p.y) - .2 * (1. - smoothstep(.2, .4, p.y)));
c = mix(c, rock * .9, rise * bare * .7);
float sandy = a.z / total, dunes = sandy * smoothstep(.82, .34, patchy.g) * (1. - rise);
float phase = dot(p.xz, vec2(5.6, 2.5)) + soft.g * 1.6 + patchy.r;
n = normalize(n + vec3(.91, 0., .41) * (cos(phase) + .45 * cos(phase * 2.)) * .22 * dunes);
c *= 1. - vec3(.07, .12, .19) * dunes * smoothstep(-.2, 1., sin(phase + 1.3));
c = mix(c, mix(vec3(.47, .42, .18), vec3(.66, .45, .21), min(sandy * 3., 1.)) * grain, rise * smoothstep(.26, .48, p.y) * .6);
float face = dot(v_norm.xz, normalize(u_light.xz)) / max(v_norm.y, .4);
c *= 1. + rise * clamp(face * .8, -.36, .34);
c *= mix(vec3(1.), vec3(.86, .95, 1.08), rise * smoothstep(0., -.4, face));
shadow = mix(shadow, 1., .25 + .55 * rise); n = normalize(mix(n, vec3(0., 1., 0.), .15 * rise));
vec2 sunward = normalize(u_light.xz) * .07, lay = p.xz * .62 + (mid.rg - .5) * .05;
float knob = texture(u_noise, lay).g, stone = smoothstep(.65, .69, knob) * rise * smoothstep(.26, .36, p.y) * smoothstep(.96, .86, v_norm.y) * (1. - a.z / total);
float lit = clamp((knob - texture(u_noise, lay + sunward).g) * 7., -1., 1.);
c = mix(c, vec3(.33, .29, .21) * (1. + .45 * lit) * (.85 + .3 * fine.r), stone * .8);
float chalk = around(u_chalk, p.xz) * smoothstep(.9, .7, v_norm.y) * smoothstep(0., .03, p.y);
c = mix(c, vec3(.80, .79, .72) * (.3 + .72 * strata), chalk);
float scarp = 0.;
if (v_norm.y < .94 && p.y > .015) {
float all = 0., cut = 0.;
for (int i = 0; i < 7; i++) {
vec2 hex = k.xy + vec2(ivec2[](ivec2(0, 0), ivec2(1, 0), ivec2(0, 1), ivec2(-1, 1), ivec2(-1, 0), ivec2(0, -1), ivec2(1, -1))[i]), from = p.xz - vec2(1.73205 * (hex.x + hex.y * .5), 1.5 * hex.y);
float near_ = pow(max(1. - dot(from, from) / 3., 0.), 3.);
all += near_; if ((hexData(hex).a & 8u) > 0u) cut += near_;
}
scarp = smoothstep(.2, .8, cut / all + (mid.r - .5) * .3) * smoothstep(.94, .78, v_norm.y) * smoothstep(.015, .07, p.y);
}
c = mix(c, vec3(.44, .36, .26) * strata, scarp);
float worked = step(.5, float(here.b)) * smoothstep(0., .28, -hexGap(l));
vec4 speck = texture(u_noise, p.xz * 2.9 + .37);
c = mix(c, mix(vec3(.80, .60, .09), vec3(.74, .70, .55), step(.5, mid.r)), smoothstep(.55, .7, speck.r) * smoothstep(.72, .86, texture(u_noise, p.xz * 11.).r) * smoothstep(.55, .65, patchy.b) * (a.x / total) * (1. - worked) * close * .45);
float meadow = (a.x + a.y) / total, wide = max(length(dFdx(p.xz)), .0004), step_ = log2(1. / (150. * wide)), fold = fract(step_);
vec2 fineness = exp2(floor(step_)) * vec2(1., .55), q0 = p.xz * fineness, q1 = mat2(1.6, 1.2, -1.2, 1.6) * q0 + .37;
float blade = mix(texture(u_noise, q0).a - texture(u_noise, q0, 3.).a, texture(u_noise, q1).a - texture(u_noise, q1, 3.).a, fold);
c *= 1. + clamp(blade * (1.4 + 1.6 * mid.b), -.18, .22) * vec3(1.1, 1., .8) * meadow * (1. - worked) * smoothstep(17., 8., away);
vec2 swell = vec2(texture(u_noise, p.xz * .47 + vec2(.035, 0.), 1.5).a - patchy.a, texture(u_noise, p.xz * .47 + vec2(0., .035), 1.5).a - patchy.a);
n = normalize(n + vec3(-swell.x, 0., -swell.y) * .2 * (1. - frost) * (1. - worked));
n = normalize(n + vec3(-lean.x, 0., -lean.y) * 3.2 * frost);
float wild = (1. - frost) * (1. - worked) * (1. - .9 * a.z / total), lush = texture(u_noise, p.xz * .17, 2.5).g * .65 + patchy.b * .35;
c *= mix(vec3(1.), mix(vec3(.92, .97, .93), vec3(1.09, 1.04, .91), smoothstep(.24, .76, lush)), wild * .8);
c *= 1. + (.015 + .035 * close) * meadow * sin(dot(p.xz, vec2(.82, .46)) * 3.4 - u_time * .8 + soft.r * 11.) * smoothstep(.35, .65, mid.b);
c = mix(mix(vec3(.74, .60, .36), vec3(.5, .41, .27), smoothstep(.012, .0, p.y)), c, smoothstep(.018, .052, p.y + (mid.r - .5) * .03));
`

const town = `    float city = float(here.b);
if (city > 109.) {
float kind = floor(city * .1) - 11., inside = smoothstep(.80, .68, length(l) + (mid.r - .5) * .18), ring = length(l);
c *= 1. - .24 * smoothstep(.5, .66, ring) * smoothstep(.88, .7, ring + (mid.r - .5) * .14);
if (kind < .5) {
vec3 field = mix(vec3(.17, .34, .055), vec3(.30, .43, .085), smoothstep(.4, .6, mid.g)) * (.9 + .2 * fine.g);
field = mix(field, vec3(.33, .23, .10), smoothstep(.55, .68, texture(u_noise, p.xz * 1.3).r));
c = mix(c, field, inside * (.9 - .7 * smoothstep(.25, .5, c.b)));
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
c *= 1. - .2 * step(99.5, city) * smoothstep(.5, .66, length(l)) * smoothstep(.86, .7, length(l) + (mid.r - .5) * .12);
vec2 w = mat2(.93, .37, -.37, .93) * (p.xz + (soft.rg - .5) * .1);
float row = floor(w.y * 1.05); w.x += fract(row * .618) * 5.;
vec2 g = vec2(w.x * .72, w.y * 1.05), plot = floor(g);
float pick = fract(sin(dot(plot, vec2(12.99, 78.23))) * 437.5), inside = city > 99. ? (here.a & 16u) > 0u ? 1. : smoothstep(.95, .74, length(l) + (mid.r - .5) * .3) * smoothstep(0., .22, (mid.g - .5) * .16 - hexGap(l)) : 0.;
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
vec3 earth = era < 1. ? vec3(.52, .38, .19) : era < 2. ? vec3(.38, .30, .19) : era < 3. ? vec3(.27, .23, .17) : vec3(.23, .22, .215);
c *= 1. - .56 * smoothstep(reach - .04, reach + .08, r) * smoothstep(reach + .46, reach + .14, r + (mid.r - .5) * .12);
c = mix(c, earth * mix(1.05, .82 + .36 * fine.g, close), ground * (era < 1. ? .84 : .9));
float garden = smoothstep(.65, .72, texture(u_noise, p.xz * 1.15).b) * step(.42, r);
c = mix(c, grass * 1.1, garden * ground * (size < 3. ? .6 : .35));
float road = (1. - smoothstep(.026, .062, arm + (fine.r - .5) * .03)) * (l.y > 0. && abs(l.x) < .07 ? 1. : .55);
road = max(road, (1. - smoothstep(.024, .044, abs(r - .385 + (mid.g - .5) * .09))) * step(.5, size) * smoothstep(.42, .6, fine.r * .5 + soft.r * .5) * .6);
road = max(road, (1. - smoothstep(.026, .046, abs(r - .60 + (soft.g - .5) * .14))) * step(1.5, size) * smoothstep(.4, .6, mid.r) * .7);
road = max(road, 1. - smoothstep(.16 + .02 * size, .29 + .02 * size, r + (fine.g - .5) * .1));
road *= smoothstep(reach + .17, reach - .04, r + (fine.g - .5) * .12) * (size < 1. ? .4 : 1.);
vec3 paving = era < 1. ? vec3(.66, .55, .34) : era < 2. ? vec3(.55, .46, .31) : era < 3. ? vec3(.42, .37, .31) : vec3(.085, .09, .10);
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
`

const rest = `    float lane = stream.a * .4 + (mid.r - .5) * .03 + (fine.r - .5) * .016;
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
vec3 w = seaColour(at, .11 + max(-bank, 0.) * 2., clamp(fall * 1.1 + smoothstep(-.012, .008, bank) * .16, 0., 1.), shadow, -flow * .085);
w = w * vec3(.56, .74, .88) + vec3(.07, .11, .13) * streak * (.4 + shadow);
c = mix(c, w, smoothstep(.014, -.004, bank) * smoothstep(-.001, .01, p.y));
}
`

const whole = (ground) => [head + `
layout(location=0) in vec3 a_pos; layout(location=1) in vec4 a_norm; layout(location=2) in vec4 a_ground; layout(location=3) in vec4 a_other;
out vec3 v_pos; out vec3 v_norm; out vec4 v_ground, v_other;
void main() { v_pos = a_pos; v_norm = a_norm.xyz; v_ground = a_ground; v_other = a_other; float y = max(a_pos.y, 0.) * smoothstep(.5, .92, known(a_pos.xz).r); gl_Position = u_view * vec4(a_pos.x, y, a_pos.z, 1.); }`,
head + light + water + `
uniform usampler2D u_hexes; uniform sampler2D u_river, u_lens; uniform vec3 u_colours[40]; uniform float u_radius, u_grid; uniform vec3 u_mark, u_karst; uniform vec4 u_reef, u_brine, u_tanstone, u_palestone, u_chalk, u_horn; uniform vec2 u_ocean; uniform float u_shimmer;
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
` + ground + `  vec3 sides = vec3(l.x, l.x * .5 + l.y * .866, -l.x * .5 + l.y * .866); vec3 s = abs(sides);
float inner; vec2 step1;
if (s.x > s.y && s.x > s.z) { inner = s.x; step1 = vec2(sign(sides.x), 0.); } else if (s.y > s.z) { inner = s.y; step1 = vec2(0., sign(sides.y)); } else { inner = s.z; step1 = vec2(-1., 1.) * sign(sides.z); }
float gap = .866 - inner, thin = fwidth(gap) + .004;
c = mix(c, c * .62, (1. - smoothstep(0., thin * 1.6, gap)) * u_grid * (p.y < 0. ? .35 : 1.));
vec4 tone = texelFetch(u_lens, ivec2(k.xy + u_radius + 1.), 0);
if (tone.a > 0.) {
vec3 wash = pow(tone.rgb, vec3(2.2));
float rim = tone.a > .75 ? 1. - smoothstep(.022, .022 + thin, abs(gap - .075)) : 0.;
c = mix(mix(c, wash, tone.a > .75 ? .26 : .45), wash * 1.25, rim * .95);
accent = max(accent, rim);
}
if (here.r > 0u && hexData(k.xy + step1).r != here.r) {
vec3 ink = u_colours[here.r - 1u];
float band = 1. - smoothstep(.052, .052 + thin, gap), seam = 1. - smoothstep(.012, .012 + thin, gap), water = p.y < 0. ? .5 : 1.;
accent = max(accent, .6 * band);
c = mix(c, ink, .34 * (1. - smoothstep(.052, .26, gap)) * (1. - band) * water);
c = mix(c, mix(ink * .92, ink * .4, seam), band * .93 * water);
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
c = mix(c, vec3(1.15, .86, .28), (.2 + .25 * near_ + .03 * sin(u_time * 1.5)) * drawn);
c = mix(c, mix(vec3(1.3, .9, .12), vec3(1.4, 1.35, 1.1), near_), rim * drawn);
accent = max(accent, rim);
}
if ((here.g & 2u) > 0u) {
float out_ = abs(length(l) - .58 - .012 * sin(u_time * 1.5)), arc = smoothstep(.3, .42, abs(sin(2. * atan(l.y, l.x))));
float cross_ = max(abs(l.x), abs(l.y)), tick = (1. - smoothstep(.028, .028 + thin, min(abs(l.x), abs(l.y)))) * step(.44, cross_) * step(cross_, .74);
float target = max((1. - smoothstep(.034, .034 + thin, out_)) * arc, tick);
c = mix(c, vec3(.75, .08, .05), .14);
c = mix(c, vec3(.05, .01, .01), (1. - smoothstep(.065, .065 + thin, out_)) * arc * .65);
c = mix(c, vec3(1.15, .05, .03), target);
accent = max(accent, target);
}
if ((here.g & 4u) > 0u) c = mix(c, vec3(1., .9, .6) * 1.15, .85 * step(fract(atan(l.x, l.y) / 6.2832), clamp((u_time - u_mark.z) / .12, 0., 1.)) * (1. - smoothstep(.009, .009 + thin, abs(gap - .075 - .004 * sin(u_time * 1.4)))));
if ((here.g & 8u) > 0u) c = c * 1.14 + .02;
if ((here.g & 16u) > 0u) c = mix(c, vec3(1., .85, .4), .5 * (1. - smoothstep(.1, .1 + thin, length(l))));
if ((here.g & 128u) > 0u) { c = mix(c, vec3(.14, .08, .01), .7 * (1. - smoothstep(.13, .13 + thin, gap))); c = mix(c, vec3(1.3, .84, .16), 1. - smoothstep(.095, .095 + thin, gap)); }
if ((here.g & 32u) > 0u) { float d = length(l), spot = min(d - .085, abs(d - .19) - .028); c = mix(mix(c, vec3(.16, .09, .0), .55 * (1. - smoothstep(.022, .022 + thin, spot))), vec3(1.3, .74, .015), 1. - smoothstep(0., thin, spot)); }
o = vec4(mix(veil, finish(c, mask.g, away, .5 + .22 * accent), smoothstep(.56, .94, mask.r + (soft.g - .5) * .24 + (mid.r - .5) * .1)), 1.);
}`]

export const terrain = whole(`  if (p.y < 0.) {
` + sea + `  } else {
` + dry + town + rest + `  }
`)
export const terrainLand = whole(`  if (p.y < 0.) discard;
{
` + dry + rest + `  }
`)
export const terrainWater = whole(`  if (p.y >= 0.) discard;
{
` + sea + `  }
`)
