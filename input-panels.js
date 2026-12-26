import { showIntro } from './intro.js'
import { drawPedia, warmPedia } from './pedia.js'
import { actions } from './actions.js'
import { advance, drawSide } from './hud.js'
import { adopt, catchUp, request } from './link.js'
import { $, beside, fill, game, paint, selectedCity, selectedUnit, sound, tips } from './page.js'
import { leave, note, order, press } from './play.js'
import { confirmThen, drawPair, load, openHome, pairAsk, partner, standings, wayDetail } from './screens.js'
import { culture, findTech, fits, layCard, markEra, pointTree, warmTrees } from './tree.js'

$('pedia-find').addEventListener('input', () => {
delete $('pedia').dataset.entry
drawPedia()
})
$("tree").addEventListener("scroll", () => markEra(), { passive: true });
$("tree-find").addEventListener("input", () =>
findTech()[0]?.scrollIntoView({ block: "center" }),
);
$("tree-find").addEventListener("keydown", (e) => {
if (e.key !== "Enter") return;
const hits = findTech(),
next =
hits.find(
(node) =>
node.offsetTop > $("tree").scrollTop + $("tree").clientHeight / 2,
) ?? hits[0];
next?.scrollIntoView({ block: "center" });
});
setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => warmTrees()), 2500);
const warmFaces = ([[style, family], ...rest]) => {
const pen = document.createElement("canvas").getContext("2d");
pen.font = `${style} 16px ${getComputedStyle(document.documentElement).getPropertyValue(family)}`;
pen.measureText("Aa 1 \u2192 \u2605");
if (rest.length) (window.requestIdleCallback ?? setTimeout)(() => warmFaces(rest), { timeout: 500 });
};
setTimeout(() => warmFaces(["400", "700", "italic 400", "italic 700"].flatMap((style) => [[style, "--sans"], [style, "--serif"]]).concat([["600", "--sans"]])), 800);
setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => {
for (const sheet of [$("research"), $("government")]) {
if (sheet.open) continue;
sheet.style.cssText = "visibility: hidden; transition: none; --painting: none; --painting-t: none";
sheet.setAttribute("open", "");
sheet.offsetWidth;
sheet.removeAttribute("open");
sheet.offsetWidth;
sheet.style.cssText = "";
}
}), 1500);
$("menu").addEventListener("toggle", () => warmPedia(), { once: true });
for (const type of ["pointerover", "focusin"])
$("tree-sheet").addEventListener(type, (e) => pointTree(e));

$("tree-sheet").addEventListener("click", (e) => {
if (e.target.closest(".band > span")) $("research").classList.toggle("eras");
});

$("tree-eras").addEventListener("click", () =>
$("research").classList.remove("eras"),
);

$("tree-search").addEventListener("click", () => {
if ($("research").classList.toggle("finding")) return $("tree-find").focus();
$("tree-find").value = "";
findTech();
});

$("government-body").addEventListener("dragstart", (e) =>
e.dataTransfer.setData("text", e.target.closest("[data-b]")?.dataset.b ?? ""),
);
$("government-body").addEventListener(
"dragover",
(e) => e.target.closest(".holder") && e.preventDefault(),
);
$("government-body").addEventListener("drop", (e) => {
const holder = e.target.closest(".holder"),
card = e.dataTransfer.getData("text");
if (!holder || !card) return;
e.preventDefault();
game.slot = +holder.dataset.b;
if (
game.draft[game.slot] !== +card &&
fits(culture().slots[game.slot][0], +card)
)
layCard(+card, holder);
});
$("government").addEventListener("close", () => {
if (game.draft && culture()?.slots.some((slot, i) => slot[1] !== game.draft[i]))
confirmThen("Your cards are not confirmed yet. Without that they are lost.", "Confirm cards", actions.seat, undefined, "", "Discard");
});
for (const id of ["research", "government", "war", "confirm", "deal"])
$(id).addEventListener("close", () => (game.due = performance.now() + 250));
$("side").addEventListener(
"click",
(e) => performance.now() - game.glided < 300 && e.stopPropagation(),
true,
);
setInterval(() => advance(), 100);
for (const panel of document.querySelectorAll("dialog, #menu"))
panel.addEventListener("toggle", (e) =>
sound.play(
e.newState === "open"
? panel.id === "government"
? "council"
: panel.id === "research" && game.branch === "civics"
? "culture"
: "open"
: "close",
),
);

export const leaveSim = async () => {
for (const dialog of document.querySelectorAll("dialog[open]"))
dialog.close();
await adopt(await request("/game"));
openHome();
};

addEventListener("click", async (e) => {
const button = e.target.closest("button");
if (
!button ||
!(game.state ?? game.arriving) ||
(game.busy &&
button.closest("#side, #feed, nav, #status, #government-body"))
)
return;
if (!game.state && button.closest("#home") && button.dataset.act !== "home-new") await game.ready;
if (e.detail) button.blur();
sound.play("button");
if (button.id === "main")
return (
performance.now() - game.glided < 300 ||
button.getAnimations().some((a) => a.transitionProperty === "bottom") ||
press()
);
if (button.getAttribute("aria-disabled") === "true" && button.dataset.why) {
const box = button.getBoundingClientRect();
return tips.show("label", button, box.x + box.width / 2, box.y);
}
const act = button.dataset.act;
// A refresh or a completed order can invalidate the panel before the click.
if (["order", "disband"].includes(act) && !selectedUnit() && game.sel?.kind !== "tile") return drawSide();
if (
[
"offer",
"land",
"produce",
"buy",
"buyrow",
"focus",
"then",
"move",
"route",
].includes(act) &&
!selectedCity()
)
return drawSide();
if (
(act === "border" || act === "buytile") &&
game.sel?.kind !== (act === "border" ? "offer" : "land")
)
return drawSide();
actions[act]?.(button.dataset, button, e);
});

$("new-form").addEventListener("submit", (e) => {
e.preventDefault();
if (game.busy) return;
const form = new FormData(e.target), go = e.target.querySelector("button.act");
localStorage.level = form.get("level");
localStorage.rivals = form.get("rivals");
localStorage.speed = form.get("speed");
const start = async () => {
go.disabled = true;
const nation = +form.get("nation") < 0 ? Math.floor(Math.random() * game.rules.nations.length) : +form.get("nation");
showIntro(nation);
await load("/new", {
seed: +form.get("seed") || 0,
nation,
world: +form.get("world"),
level: +form.get("level"),
rivals: +form.get("rivals"),
picks: form.getAll("pick").map(Number),
speed: +form.get("speed"),
options:
+!form.get("raiders") |
((7 & ~form.getAll("way").reduce((all, way) => all | +way, 0)) << 1) |
((form.get("towns") ? +form.get("towns") + 1 : 0) << 4) |
(+form.get("era") << 20) |
["age", "temperature", "rainfall", "sea", "resources"].reduce((all, name, at) => all | (+form.get(name) << (10 + at * 2)), 0),
});
go.disabled = false;
$("new").close();
};
if (["playing", "lost"].includes(game.pair?.phase))
return confirmThen(
`Leave your game with ${partner()} and start a new one?`,
"Start new game",
start,
);
start();
});

$("new-form").addEventListener(
"change",
(e) =>
e.target.name === "nation" && sound.play("nation theme " + e.target.value),
);

$("new-form").addEventListener("pointerdown", (e) => {
const more = $("new-form").querySelector("details.more");
if (!more.contains(e.target)) more.open = false;
});

export const joinByLink = async () => {
const code = new URLSearchParams(location.hash.slice(1)).get("join");
history.replaceState(null, "", location.pathname);
await pairAsk({ do: "peek" });
const join = () => {
$("pair-title").textContent = "Play together";
$("pair").showModal();
pairAsk({ do: "code", code });
};
if (!["playing", "lost"].includes(game.pair?.phase)) return join();
const leave = async () => {
await pairAsk({ do: "leave" });
await catchUp();
join();
};
if (game.state.ending) return leave();
confirmThen(
`Leave your game with ${partner()} and join this one?`,
"Leave and join",
leave,
);
};

addEventListener(
"hashchange",
() => location.hash.startsWith("#join=") && joinByLink(),
);

$("pair").addEventListener("submit", (e) => {
e.preventDefault();
const form = new FormData(e.target);
pairAsk({ do: "code", code: form.get("code").trim() });
});

$("pair").addEventListener("change", (e) => {
const key = { nation: "pairNation", world: "pairWorld", level: "level" }[
e.target.name
];
if (!key) return;
localStorage[key] = e.target.value;
pairAsk({ do: "peek" }).then(drawPair);
});

$("pair").addEventListener("close", () => {
if (game.pair?.phase !== "lobby") return;
pairAsk({ do: "close" });
openHome();
});

$("import-file").addEventListener("change", async (e) => {
const file = e.target.files[0];
if (!file) return;
e.target.value = "";
try {
note((await request("/import", { file: await file.text() })).text);
} catch (error) {
note(error.message);
}
});

export const card = (e) => {
const row =
["pointerover", "focusin"].includes(e.type) &&
beside.matches &&
e.target.closest?.(".way[aria-expanded=false]");
const way = row && standings().ways.find((w) => w.key === row.dataset.b);
$("way-card").hidden = !way;
if (!way) return;
paint(
$("way-card"),
fill("way-card", { name: way.name, detail: wayDetail(way) }),
);
$("way-card").style.left =
$("nations").getBoundingClientRect().right + 8 + "px";
$("way-card").style.top =
Math.max(
8,
Math.min(
row.getBoundingClientRect().top,
innerHeight - $("way-card").offsetHeight - 8,
),
) + "px";
};

for (const type of ["pointerover", "focusin", "focusout", "close"])
$("nations").addEventListener(type, card);
