import { createTips } from "./tips.js";
import { actions } from "./actions.js";
import { draw } from "./hud.js";
import "./fade.js";
import { joinByLink } from "./input.js";
import { beat, begin, request, say } from "./link.js";
import { listen, showMoment, soundOn, wake } from "./moments.js";
import { dropTip } from "./war.js";
import {
$,
bindSound,
bindTips,
fill,
fine,
game,
paint,
sound,
unitWord,
verbs,
} from "./page.js";
import { drawHint, drawNews } from "./panels.js";
import { versusAt } from "./versus-view.js";
import { choose, coming } from "./play.js";
import { wayTo } from "./way.js";
import {
drawSound,
drawSwitches,
openEnd,
openHome,
openLog,
openNations,
openNew,
openSaves,
pairing,
} from "./screens.js";
import { openResearch } from "./tree.js";
import "./input.js";
import "./options.js";
import "./new-rivals.js";
import "./bar.js";

drawSwitches();
sound.volume(+(localStorage.volume ?? 0.8));
let former = localStorage.volume ?? 0.8;
for (const slider of document.querySelectorAll(".loud input")) {
for (const type of ["focus", "pointerdown"])
slider.addEventListener(type, () => (former = +localStorage.volume || former));
slider.addEventListener("input", () => {
const level = +slider.value;
if (level > 0) sound.volume((localStorage.volume = level));
if (level > 0 !== soundOn()) {
localStorage.audio = level > 0 ? "on" : "off";
if (level > 0) wake();
else sound.stop();
}
drawSound();
});
slider.addEventListener("change", () => {
if (+slider.value === 0) localStorage.volume = former;
});
}
setInterval(listen, 600);

beat();
const [rules, state] = await Promise.all([
request("/rules"),
request("/game"),
]).catch((error) => {
$("news").hidden = false;
paint($("news"), fill("load-error", { text: error.message }));
$("main").textContent = "Try again";
$("main").disabled = false;
$("main").onclick = () => location.reload();
return new Promise(() => {});
});
game.rules = rules;
bindTips(
createTips({
dropTip,
fill,
rules,
coming,
state: () => game.state,
tiles: () => game.tiles,
sel: () => game.sel,
place: (h, up) => game.world.place(h, up),
pick: (x, y) => game.world.pick(x, y),
way: wayTo,
word: unitWord,
versusAt,
fine: () => fine.matches,
}),
);
const joining = location.hash.startsWith("#join=");
const fresh = state.turn === 1 && !state.cities.length;
let arrived;
game.ready = new Promise((done) => (arrived = done));
const gesture = new Promise((done) => {
for (const type of ["pointerdown", "keydown"]) addEventListener(type, done, { once: true, capture: true });
});
setTimeout(async () => {
for (const sheet of document.querySelectorAll("link[data-href]")) sheet.href = sheet.dataset.href;
await game.ready;
const probe = document.createElement("div");
probe.style.cssText = "position:fixed;left:-2000px;top:0;visibility:hidden";
probe.innerHTML = [12, 14, 16, 18, 22, 28].flatMap((size) => ["var(--serif)", "var(--sans)"].flatMap((face) => ["400", "600", "700", "italic 400"].map((weight) => `<span style="font:${weight} ${size}px ${face}">Ag 0 \u00b7</span>`))).join("");
document.body.append(probe);
probe.offsetWidth;
probe.remove();
await Promise.race([gesture, new Promise((done) => setTimeout(done, 4000))]);
const made = (await import("./sound.js")).createSound();
if (localStorage.audio !== "off") made.prepare();
await gesture;
await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
bindSound(made);
if (soundOn() && !navigator.webdriver) made.warm();
sound.volume(+(localStorage.volume ?? 0.8));
if ($("home").open) sound.bed("menu");
wake();
}, 1500);
if (!joining) {
game.arriving = state;
const alive = await request("/alive").catch(() => null);
if (alive?.pair !== undefined) {
$("home-multi").hidden = false;
pairing(alive.pair);
}
if (!sessionStorage.playing || fresh) {
await openHome();
await new Promise((done) => setTimeout(done, 30));
}
}
await begin(state);
arrived();
if (joining) joinByLink();
else if (fresh) {
game.hint = null;
await new Promise((done) => setTimeout(done));
draw();
}
navigator.serviceWorker?.register("sw.js").catch(() => {});
