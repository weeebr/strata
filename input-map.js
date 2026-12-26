import { pauseSim } from './sim-watch.js';
import { openPedia } from './pedia.js'
import { aimable, aimAt, aimStep, dragEnd, dragOn, dragStart } from './aim.js'
import './edge.js'
import { actions, unitKey } from './actions.js'
import { draw, drawLabels, drawMarks, drawSide, inSight } from './hud.js'
import { spot } from './minimap.js'
import { catchUp } from './link.js'
import { wake } from './moments.js'
import { lensKeys, nextLens } from './lens.js'
import { $, game, labels, markTouched, narrow, nationName, ownCities, picking, selectedCity, selectedUnit, tips } from './page.js'
import { drawHint, drawHover, drawNews } from './panels.js'
import { choose, leave, marked, neighbours, nextIdle, order, plot, press, refuse, select, tap } from './play.js'
import { trace } from './way.js'
import { openLog, openRoll } from './screens.js'
import { culture, openResearch } from './tree.js'

export const pointers = new Map();
export let drag = null;

for (const type of ["pointerover", "focusin"])
$("side").addEventListener(type, (e) => {
const hex = +(e.target.closest("[data-hex]")?.dataset.hex ?? -1);
if (hex === game.hover) return;
game.hover = hex;
drawMarks();
});

for (const type of ["pointerdown", "pointermove"])
$("minimap").addEventListener(type, (e) => {
const { hexes } = game.world;
const map = e.currentTarget;
const px = (e.offsetX * 220) / map.clientWidth,
py = (e.offsetY * 150) / map.clientHeight;
let near = -1,
best = Infinity;
for (let h = 0; h < hexes; h++) {
const [x, y] = spot(h),
away = Math.hypot(x - px, y - py);
if (away < best) [near, best] = [h, away];
}
if (e.buttons & 1) {
e.currentTarget.setPointerCapture(e.pointerId);
return game.world.focus(near);
}
const town = game.state.cities.find(
(c) => Math.hypot(spot(c.hex)[0] - px, spot(c.hex)[1] - py) < 7,
);
e.currentTarget.title = town
? `${town.name}, ${town.owner ? nationName(town.owner) : "yours"}`
: game.tiles[near]
? ""
: "Not explored";
});

$("map").addEventListener("pointerdown", (e) => {
clearTimeout(game.glide);
$("map").setPointerCapture(e.pointerId);
pointers.set(e.pointerId, [e.clientX, e.clientY]);
if (pointers.size > 1) drag.moved = true;
else
drag = {
x: e.clientX,
y: e.clientY,
early: performance.now() - game.glided < 400,
button: e.button,
key: e.target.closest("[data-key]")?.dataset.key,
moved: false,
};
drag.aim = pointers.size > 1 ? undefined : dragStart(e, drag.key);
});

$("map").addEventListener("pointermove", (e) => {
const was = pointers.get(e.pointerId);
if (!was) {
if (!game.world) return;
const hex =
e.pointerType === "mouse" && game.world
? game.world.pick(e.clientX, e.clientY)
: game.hover;
tips.map(hex, e);
if (hex === game.hover) return;
game.hover = hex;
game.aim = -1;
drawHover();
drawMarks();
plot();
trace();
return;
}
const now = [e.clientX, e.clientY];
drag.moved ||=
Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >
(e.pointerType === "touch" ? 12 : 5);
if (pointers.size === 2) {
const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
const before = Math.hypot(was[0] - other[0], was[1] - other[1]),
after = Math.hypot(now[0] - other[0], now[1] - other[1]);
if (before && after) game.world.zoom(before / after);
} else if (drag.moved) {
if (drag.aim >= 0) dragOn(e);
else if (drag.button === 2) game.world.spin((now[0] - was[0]) * 0.006);
else game.world.pan(now[0] - was[0], now[1] - was[1]);
}
pointers.set(e.pointerId, now);
});

$("map").addEventListener("pointerup", (e) => {
const mouse = e.pointerType === "mouse";
if (
!pointers.delete(e.pointerId) ||
pointers.size ||
drag.moved && !(drag.aim >= 0) ||
drag.early ||
!game.state ||
tips.held() ||
shut
)
return;
if (drag.button !== 0 && !(mouse && drag.button === 2)) return;
if (game.allNews) {
leave();
if (!mouse) return;
}
if (drag.moved) return dragEnd(e, drag.aim);
const held = drag.key && labels.has(drag.key) ? drag.key : null;
const key = held?.startsWith("advice") ? null : held;
const hex = held ? labels.get(held).hex : game.world.pick(e.clientX, e.clientY);
if (held && !key && !mouse && game.advice !== hex) {
game.advice = hex;
drawSide();
return drawLabels();
}
if (game.drop || drag.button === 2) order(hex);
else if (!mouse) tap(hex, key);
else if (game.nudged === game.sel || !marked(hex)) select(hex, key);
else {
game.nudged = game.sel;
const unit = selectedUnit(),
line = document.querySelector(
unit ? "#side .state" : "#side [data-order]",
);
if (!line) return;
line.lastChild.textContent = ` Right-click to ${!unit || unit.targets?.some(([h]) => h === hex) ? "attack" : "move"} here.`;
line.animate(
[
{ backgroundColor: "rgb(255 205 80 / .55)" },
{ backgroundColor: "rgb(255 205 80 / .55)", offset: 0.5 },
{ backgroundColor: "transparent" },
],
1600,
);
}
});

$("map").addEventListener("pointercancel", (e) => pointers.delete(e.pointerId));

$("map").addEventListener("pointerleave", () => {
if (game.armed >= 0 || game.hover < 0) return;
game.hover = -1;
drawHover();
drawMarks();
plot();
trace();
});

$("map").addEventListener("contextmenu", (e) => e.preventDefault());
$("news").addEventListener("contextmenu", (e) => {
e.preventDefault();
const text = e.target.closest("li")?.querySelector("button")?.textContent;
if (!text) return;
if (text === game.error) game.error = "";
else game.dropped.add(text);
drawNews();
});

export let beyond = false,
shut = false;
setInterval(() => drawHint(), 200);
for (const move of ["pointermove", "pointerdown", "pointerup", "pointercancel"])
addEventListener(
move,
(e) =>
(game.pointer =
(move === "pointerup" || move === "pointercancel") && e.pointerType !== "mouse" ? null
: [e.clientX, e.clientY]),
true,
);
addEventListener(
"pointerdown",
(e) => {
const box =
e.target.matches("dialog:not(#home)") && e.target.getBoundingClientRect();
beyond =
box &&
(e.clientX < box.left ||
e.clientX > box.right ||
e.clientY < box.top ||
e.clientY > box.bottom);
shut =
!!document.querySelector('[popover=""]:popover-open') &&
!e.target.closest('[popover=""], [popovertarget]');
if (game.allNews && !e.target.closest("#news, #map")) leave();
},
true,
);
addEventListener(
"click",
(e) => {
if (!shut || !e.detail) return;
e.preventDefault();
e.stopImmediatePropagation();
},
true,
);
addEventListener("click", (e) => {
if (beyond && e.target.matches("dialog")) e.target.close();
});
$("war").addEventListener("close", () => {
if (
game.sel?.kind === "pick" &&
game.state.picks?.[game.sel.id]?.kind === "nation"
)
choose(null, -1);
});
$("map").addEventListener(
"wheel",
(e) => {
e.preventDefault();
game.world.zoom(Math.exp(e.deltaY * 0.0012));
},
{ passive: false },
);

export let leaving = false;
for (const gesture of ["pointerup", "keydown"])
addEventListener(
gesture,
() => {
leaving = false;
for (let n = history.state?.guard ?? 0; n < 3; n++)
history.pushState({ guard: n + 1 }, "");
},
true,
);
addEventListener("popstate", () => {
if (leaving) return;
const top = [
...document.querySelectorAll('dialog[open]:not(#home), [popover=""]:popover-open'),
].at(-1);
if (top) return top.popover === "auto" ? top.hidePopover() : top.close();
if (game.moment || game.allNews || game.armed >= 0 || game.full || game.sel)
return leave(true);
if (!$("home").open) refuse("Go back once more to leave the game.");
leaving = true;
if (history.state?.guard) history.go(-history.state.guard);
});

for (const type of ["error", "unhandledrejection"])
addEventListener(type, (e) => {
localStorage.pageErrors = JSON.stringify(
[
...JSON.parse(localStorage.pageErrors ?? "[]"),
{
at: new Date().toISOString(),
seed: game.state?.seed,
turn: game.state?.turn,
stack: (e.error ?? e.reason)?.stack ?? e.message,
},
].slice(-5),
);
});

addEventListener("keydown", (e) => {
if (!game.world || e.ctrlKey || e.metaKey || e.altKey) return;
const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
const open = document.querySelector("dialog[open], #menu:popover-open");
if (game.sim && key === " " && !open) {
e.preventDefault();
return e.repeat || pauseSim();
}
const screen = {
t: () => openResearch(),
c: culture() && (() => openResearch("civics")),
g: () => { localStorage.grid = localStorage.grid === "on" ? "" : "on"; },
v: actions.nations,
l: openLog, p: openRoll,
F1: actions.pedia,
F7: culture()?.governments.length && (() => actions.tab({ b: "government" })),
y: actions.yields, o: nextLens, k: actions.flat, ...lensKeys,
i: () => openPedia(tips.entry()),
F9: () => openPedia(tips.entry()),
"?": () => $("keys").showModal(),
}[key];
const id = {
t: "research",
c: "research",
g: "lens",
v: "nations",
F1: "pedia", F7: "government", F9: "pedia",
l: "empire", p: "empire",
y: "lens", o: "lens", k: "lens", 4: "lens", 5: "lens", 6: "lens", i: "pedia",
"?": "keys",
}[key];
if (
screen &&
!e.repeat &&
!game.sim &&
!e.target.closest("input, select") &&
(!open ||
open.id === id ||
open.id === "menu" ||
(["research", "government"].includes(open.id) &&
["research", "government"].includes(id)))
) {
e.preventDefault();
if (
open?.id === id &&
(id !== "research" || game.branch === (key === "c" ? "civics" : "techs"))
)
return open.close();
if (["research", "government"].includes(open?.id))
return actions.tab({
b: { t: "techs", c: "civics", F7: "government" }[key],
});
open?.hidePopover();
return screen();
}
if (open || (e.target.closest("input, select") && key !== "Escape")) return;
if (key === "m" || key === "r") {
const who = aimable();
if (!who) return refuse("Select a unit first. N takes the next one.");
game.column =
who.targets[(who.targets.indexOf(game.aim) + 1) % who.targets.length] ??
(game.aim >= 0 ? game.aim : who.from);
return aimAt(game.column);
}
if (game.aim >= 0) {
const way = {
ArrowLeft: [-1, 0],
ArrowRight: [1, 0],
ArrowUp: [0, -1],
ArrowDown: [0, 1],
}[key];
if (way) {
e.preventDefault();
return aimStep(...way);
}
if (key === "Enter" || key === " ") {
e.preventDefault();
const hex = game.aim;
aimAt(-1);
document.activeElement?.blur();
return order(hex);
}
if (key === "Escape") return aimAt(-1);
}
if (key === "Escape") {
if (game.watcher) return;
if (game.moment || game.allNews || game.armed >= 0 || game.full || game.sel)
return leave(true);
e.preventDefault();
if (localStorage.flat === "on") return actions.flat();
return $("menu").showPopover();
}
if (picking.includes(game.sel?.kind) && (key === "ArrowUp" || key === "ArrowDown")) {
e.preventDefault();
const rows = [...$("side").querySelectorAll("button.row[data-hex]")], at = rows.indexOf(document.activeElement), way = key === "ArrowUp" ? -1 : 1;
return rows.at(at < 0 ? Math.min(way, 0) : (at + way) % rows.length)?.focus();
}
const onControl = e.target.closest("button, input, select");
if (key === "Enter" || key === " ") {
if (onControl && !e.shiftKey) return;
e.preventDefault();
const skip = key === " " && $("side").querySelector("[data-verb=skip]");
if (!e.repeat) skip ? skip.click() : press(e.shiftKey && key === "Enter", key === "Enter");
return;
}
switch (key) {
case "Tab":
if (e.shiftKey || e.target.matches(":focus-visible:not(canvas, body)")) return;
nextIdle();
break;
case "ArrowLeft":
case "a":
game.world.pan(60, 0);
break;
case "ArrowRight":
case "d":
game.world.pan(-60, 0);
break;
case "ArrowUp":
case "w":
game.world.pan(0, 60);
break;
case "ArrowDown":
case "s":
game.world.pan(0, -60);
break;
case "q":
game.world.spin(e.shiftKey ? 0.25 : -0.25);
break;
case "+":
case "=":
game.world.zoom(0.85);
break;
case "-":
game.world.zoom(1.18);
break;
case "n":
case ".":
nextIdle();
break;
case ",":
nextIdle(-1);
break;
case "Home": {
const capital = game.state.cities.find((c) => !c.owner && c.capital);
if (capital) choose({ kind: "city", id: capital.id }, capital.hex);
break;
}
case "PageDown":
case "PageUp": {
const mine = ownCities(), at = mine.findIndex((c) => c.id === selectedCity()?.id);
const city = mine.at((at < 0 ? (key === "PageDown" ? 0 : -1) : at + (key === "PageDown" ? 1 : -1)) % mine.length);
if (city) choose({ kind: "city", id: city.id }, city.hex);
break;
}
case "b":
case "f":
case "x":
case "z":
case "h":
case "e":
case "u":
case "Delete":
if (!e.repeat) unitKey(key);
break;
default:
return;
}
e.preventDefault();
});

addEventListener("resize", () => game.world?.pan(0, 0));
addEventListener("focus", () => catchUp());
narrow.addEventListener("change", () => game.state && draw());

for (const gesture of ["pointerdown", "keydown", "wheel"])
addEventListener(
gesture,
(e) => {
game.hand = performance.now();
const answers = e.target.closest?.("#moment, #studied, #main") || (game.moment && ["Enter", "Escape", " "].includes("key" in e && e.key));
if (gesture === "wheel" || answers) return;
game.touches++;
game.due = 0;
if (!e.target.closest?.("dialog[open]")) game.ordered = false;
},
{ capture: true, passive: true },
);

for (const gesture of ["pointerdown", "keydown"])
addEventListener(
gesture,
() => {
game.world?.finish?.();
markTouched();
wake();
},
true,
);
