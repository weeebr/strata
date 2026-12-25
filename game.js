import { createTips } from "./tips.js";
import { actions } from "./actions.js";
import { draw } from "./hud.js";
import { joinByLink } from "./input.js";
import { beat, begin, request, say } from "./link.js";
import { listen, showMoment } from "./moments.js";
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
import { drawHint, drawNews, levelsUp } from "./panels.js";
import { choose, coming } from "./play.js";
import { wayTo } from "./way.js";
import {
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

drawSwitches();
$("volume").value = localStorage.volume ?? 0.8;
sound.volume(+$("volume").value);
$("volume").addEventListener("input", (e) =>
  sound.volume(+(localStorage.volume = e.target.value)),
);
setInterval(listen, 600);

navigator.serviceWorker?.register("sw.js").catch(() => {});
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
    levelsUp,
    fine: () => fine.matches,
  }),
);
begin(state);
requestAnimationFrame(() =>
  setTimeout(() =>
    import("./sound.js").then((module) => {
      const made = module.createSound();
      bindSound(made);
      if (localStorage.audio !== "off") made.prepare();
      sound.volume(+$("volume").value);
      if ($("home").open) sound.bed("menu");
    }),
  ),
);
if (location.hash.startsWith("#join=")) joinByLink();
else {
  const alive = await request("/alive").catch(() => null);
  if (alive?.pair !== undefined) {
    $("home-multi").hidden = false;
    pairing(alive.pair);
  }
  const fresh = state.turn === 1 && !state.cities.length;
  if (!sessionStorage.playing || fresh) await openHome();
  if (fresh) {
    game.hint = null;
    draw();
  }
}
