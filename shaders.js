import { head, light } from './shaders-common.js'
const motion = `
layout(location=0) in vec4 a_pos; layout(location=1) in vec4 a_norm; layout(location=2) in vec4 a_colour;
layout(location=3) in vec4 i_place; layout(location=4) in vec4 i_act; layout(location=5) in vec4 i_tint; layout(location=6) in vec4 i_from;
float dull, flash, swing;
vec3 leafUv(int code) { int c = code - 116; return code < 116 || code > 131 ? vec3(0.) : vec3(float(c / 4 % 2 + c % 2) * .5, float(c / 8 + c / 2 % 2) * .5, 1.); }
vec3 animate(out vec3 n) {
vec3 p = a_pos.xyz, place = i_place.xyz; n = a_norm.xyz;
int part = int(a_norm.w * 127. + .5), mode = int(i_act.z + .001);
float lever = a_pos.w, ph = i_act.y, r = i_act.w, t = u_time + ph * 61., turn = i_place.w, go = 0., wind = sin(u_time * .8 + place.x * .9 + place.z * .6) * .6 + sin(u_time * 1.4 + place.x * 2.1 + ph * 6.) * .4;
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
float contact = lasts - .06, wound = contact * .55;
float rush = clamp((since - wound) / (contact - wound), 0., 1.), home = smoothstep(0., .18, since - lasts);
float k = since < wound ? -.16 * sin(clamp(since / wound, 0., 1.) * 3.1416) : rush * rush * (1. - home);
place = mix(place, i_from.xyz, k); go = since > wound && (since < contact || (since > lasts && home < 1.)) ? 1. : 0.;
place.y += sin(clamp(rush, 0., 1.) * 3.1416) * .035 * (1. - home); float raise = smoothstep(0., .8, since / wound); swing = mix(1.25 * raise, -1.9, rush * rush * rush) * (1. - home);
if (mod(floor(r / 2.), 2.) > .5) { swing = -.75 * min(1., since / wound + step(wound, since)) * (1. - home) * step(0., since); if (part == 10) p.x += (since < wound ? -.035 * clamp(since / wound, 0., 1.) : mix(-.035, .085, rush * rush)) * (1. - home); } tip = max(k, 0.) * .3 + min(k, 0.) * .9 + (mod(floor(r / 2.), 2.) > .5 ? 0. : (.34 * rush - .2 * raise * (1. - rush)) * (1. - home) * step(0., since)); place.y -= .014 * raise * (1. - rush) * step(0., since);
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
p.x += k * .034; tip = k * .14; float back = since - lasts * .45; back = back < 0. ? 0. : back < .05 ? back / .05 : max(0., 1. - (back - .05) / .3); if (mounted > .5) { p.x -= back * .075; tip -= back * .13; } if (mod(floor(r / 2.), 2.) > .5) { swing = since < .1 ? .65 * smoothstep(0., .08, since) : since < .14 ? mix(.65, -1.25, (since - .1) / .04) : -1.25 * (1. - smoothstep(.24, .6, since)); float kick = step(.13, since) * max(0., 1. - (since - .13) / .16); place.y += .018 * sin(kick * 3.1416); tip = -.12 * kick; } else if (part == 10) p.x -= .032 * (since < .1 ? clamp(since / .1, 0., 1.) : max(0., 1. - (since - .1) / .04));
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
else if (mode == 8) { place.y += sin(t * 1.7) * .006; p.y += p.x * sin(t * .9) * .025 + p.z * sin(t * 1.2) * .04; }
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
if (part == 1) p.xz += vec2(.8, .45) * wind * min(lever * .18, .02);
else if (part == 2) { p.x += sin(t * step2) * lever * .34 * go; p.y += max(cos(t * step2), 0.) * lever * .18 * go; }
else if (part == 3) { p.x -= sin(t * step2) * lever * .34 * go; p.y += max(-cos(t * step2), 0.) * lever * .18 * go; }
else if (part == 4) p.y -= mode == 1 ? lever * 1.15 * smoothstep(.45, .08, go) * (.8 + .2 * sin(t * 2.3)) : 0.;
else if (part == 5) { p.z += sin(u_time * 2.2 - lever * 30. + ph * 6.) * lever * .13; float grow = 1. + .9 * smoothstep(12., 26., distance(u_eye, i_place.xyz)); p.xy = vec2(p.x * grow, .34 + (p.y - .34) * grow); }
else if (part == 6) { float a = t * .9, c = cos(a), s = sin(a); p.yz = vec2((p.y - lever) * c - p.z * s + lever, (p.y - lever) * s + p.z * c); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c); }
else if (part == 7) p.y += sin(t * 9.) * lever * .7 * smoothstep(-.4, .5, sin(t * .5));
else if (part == 9 && fract(ph * 13.7) > .34) p = a_pos.xyz * 0.;
else if (part == 8 || part == 9) { float c = fract(u_time * .13 + lever + ph); p += n * .022 * (mix(.2, 2.4, c) * (1. - smoothstep(.55, 1., c)) - 1.); p.y += c * .3; p.x += c * c * .2; p.z += sin(c * 7. + ph * 9.) * .02 * c; }
float cs = cos(turn), sn = sin(turn);
n = vec3(n.x * cs + n.z * sn, n.y, n.z * cs - n.x * sn);
float stands = mode == 2 || mode >= 11 && mode <= 15 ? 1. + .15 * smoothstep(7., 11., distance(u_eye, i_place.xyz)) : 1.;
return place + i_act.x * stands * smoothstep(.55, .95, known(i_place.xz).r) * vec3(p.x * cs + p.z * sn, p.y, p.z * cs - p.x * sn);
}`

export const model = [head + motion + `
out vec3 v_pos; out vec3 v_norm; out vec3 v_colour; out float v_seen; flat out int v_kind; out vec3 v_uv; flat out float v_unit;
void main() {
v_pos = animate(v_norm);
int code = int(a_colour.a * 255. + .5);
v_uv = leafUv(code);
v_kind = code < 16 ? 1 : code < 64 ? 2 : code < 104 ? 3 : code < 112 ? 15 : code < 144 ? 4 : code < 184 ? 5 : code < 232 ? 6 : code < 254 ? 7 + (code - 232) / 3 : 0;
vec3 c = v_kind == 1 || v_kind == 2 ? i_tint.rgb * a_colour.rgb : v_kind == 4 ? a_colour.rgb * mix(vec3(.80, .86, .85), vec3(1.22, 1.08, .92), fract(i_act.y * 7.31)) * i_tint.rgb * 1.25 : v_kind == 5 || v_kind == 3 ? a_colour.rgb * (v_kind == 5 ? vec3(1.16, 1.05, .9) : vec3(1.)) * (.88 + .24 * fract(i_act.y * 5.17)) : a_colour.rgb;
c = mix(mix(c, vec3(dot(c, vec3(.3, .59, .11))), .7 * dull) * (1. - .22 * dull), vec3(1., .95, .85), flash);
int mode = int(i_act.z + .001); bool mote = mode == 17;
float off = smoothstep(7., 11., distance(u_eye, i_place.xyz)); v_unit = mode == 2 || (mode >= 11 && mode <= 15) ? off : 0.;
if (mode == 0 && v_kind != 4) c *= vec3(1.1, 1.04, .95) * mix(vec3(1.), i_act.w > 1.5 ? vec3(.86) : i_act.w > .5 ? vec3(1.42, 1.3, 1.12) : vec3(1.), off);
if (mode == 2 || (mode >= 11 && mode <= 15)) c *= 1.18;
if (mote && v_kind == 0) { c = mix(c, vec3(.93, .87, .72), .3); v_kind = 16; }
if (mote && v_kind == 6) v_kind = 17;
v_colour = pow(c, vec3(2.2)) * (mote || v_kind == 1 && a_pos.y < .05 && (mode == 2 || mode >= 11 && mode <= 15) ? 1. : mix(.46, 1., smoothstep(-.01, .09, a_pos.y))); v_seen = known(v_pos.xz).g; gl_Position = u_view * vec4(v_pos, 1.);
}`, head + light + `
in vec3 v_pos; in vec3 v_norm; in vec3 v_colour; in float v_seen; flat in int v_kind; in vec3 v_uv; flat in float v_unit; uniform sampler2D u_leaves; out vec4 o;
void main() {
vec2 card = texture(u_leaves, v_uv.xy).ra;
float cover = v_uv.z > .5 ? clamp((card.y - .4) / max(fwidth(card.y), .02) + .5, 0., 1.) * smoothstep(.08, .34, abs(dot(normalize(cross(dFdx(v_pos), dFdy(v_pos))), normalize(u_eye - v_pos)))) : 1.;
vec3 g = texture(u_noise, v_pos.xz * 1.9 + v_pos.y * vec2(1.3, 2.1)).rgb, n = normalize(v_norm), colour = v_colour;
float away = distance(u_eye, v_pos), close = smoothstep(13., 6., away), leaf = v_kind == 4 ? 1. : 0.;
colour *= 1. + (g.r - .5) * (.3 + leaf * .9 * (1. - v_uv.z));
if (v_uv.z > .5) colour *= pow(card.x * 1.5, 2.2);
if (u_look > 1.5 && leaf > .5) colour *= mix(.6, 1.16, smoothstep(-.5, .9, v_norm.y));
if (v_kind == 2 || v_kind == 5) colour *= 1. + (smoothstep(.1, .75, fract(v_pos.y * 58.)) - .6) * .5 * close;
if (v_kind == 3) { float row = v_pos.y * 34.; colour *= 1. - .34 * close * max(step(fract(row), .14), step(fract((v_pos.x + v_pos.z) * 15. + floor(row) * .5), .09)); }
n = normalize(n + (g.gbr - .5) * (leaf * 1.5 * (1. - v_uv.z)));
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
c += vec3(.22, .24, .27) * pow(1. - abs(dot(n, normalize(u_eye - v_pos))), 2.) * v_unit * .4;
if (v_kind == 6) c = v_colour * (1.55 + .14 * sin(u_time * 1.1 + v_pos.x * 31. + v_pos.z * 17.));
if (v_kind == 17) c = v_colour * mix(vec3(1.15, .6, .3), vec3(1.9, 1.75, 1.4), smoothstep(.38, .66, fray));
o = vec4(finish(c, v_seen, away, v_kind == 1 || v_kind == 2 || v_kind == 6 || v_kind == 17 ? .72 : .5), cover);
if (cover < .02) discard;
}`]

export const shade = [head + motion + `out float v_far; out float v_dark; void main() { vec3 n, p = animate(n); v_dark = int(i_act.z + .001) == 0 && i_act.w > -.5 ? .34 : .5; v_far = length(a_pos.xz) / .09; gl_Position = u_view * vec4(p, 1.); }`,
head + `in float v_far; in float v_dark; out vec4 o; void main() { o = vec4(0., .01, .03, v_dark * max(1. - v_far * v_far, 0.)); }`]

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
export const modelDepth = [head + motion + `out vec3 v_uv; void main() { vec3 n; v_uv = leafUv(int(a_colour.a * 255. + .5)); gl_Position = u_sun * vec4(animate(n), 1.); }`, `${head}in vec3 v_uv; uniform sampler2D u_leaves; out vec4 o; void main() { if (v_uv.z > .5 && texture(u_leaves, v_uv.xy).a < .42) discard; o = vec4(1.); }`]

export const mist = [head + `
layout(location=0) in vec2 a_pos; out vec3 v_pos; uniform vec3 u_target;
void main() { v_pos = vec3(a_pos.x * 90. + u_target.x, .42, a_pos.y * 90. + u_target.z); gl_Position = u_view * vec4(v_pos, 1.); }`, head + light + `
in vec3 v_pos; out vec4 o;
void main() {
vec2 p = v_pos.xz, inside = abs(p) / u_extent; float open = max(inside.x, inside.y) < 1. ? known(p).r : 0.;
float a = texture(u_noise, p * .045 + u_time * vec2(.0016, .0009)).r, b = texture(u_noise, p * .13 - u_time * vec2(.0021, -.0013)).g, puff = a * .65 + b * .35;
float cover = 1. - smoothstep(.34, .86, open + (puff - .5) * .35);
if (cover < .01) discard;
vec3 c = mix(vec3(.56, .61, .66), vec3(.84, .85, .84), smoothstep(.24, .76, puff)) * (.96 + .08 * b);
c = mix(c, vec3(.70, .75, .79), smoothstep(26., 80., distance(u_eye, v_pos)));
o = vec4(mix(vec3(.33, .39, .46), c, smoothstep(.1, .9, cover)), smoothstep(0., .86, cover));
}`]
