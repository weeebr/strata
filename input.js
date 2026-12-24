import { drawPedia } from './pedia.js'
import { actions } from "./actions.js";
import { advance, draw, drawMarks, drawSide, inSight, spot } from "./hud.js";
import { adopt, catchUp, request } from "./link.js";
import { wake } from "./moments.js";
import {
  $,
  beside,
  fill,
  game,
  labels,
  markTouched,
  narrow,
  nationName,
  paint,
  selectedCity,
  selectedUnit,
  sound,
  tips,
} from "./page.js";
import { drawHint, drawHover } from "./panels.js";
import {
  choose,
  leave,
  marked,
  neighbours,
  nextIdle,
  note,
  order,
  plot,
  press,
  refuse,
  select,
  tap,
  trace,
} from "./play.js";
import {
  confirmThen,
  drawPair,
  load,
  openHome,
  openLog,
  pairAsk,
  partner,
  standings,
  wayDetail,
} from "./screens.js";
import {
  culture,
  findTech,
  fits,
  layCard,
  markEra,
  openResearch,
  pointTree,
  warmTrees,
} from "./tree.js";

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
setTimeout(() => (window.requestIdleCallback ?? setTimeout)(warmTrees), 1500);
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
for (const id of ["research", "government", "war", "confirm"])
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

addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (
    !button ||
    !game.state ||
    (game.busy &&
      button.closest("#side, #feed, nav, #status, #government-body"))
  )
    return;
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
  if (["order", "disband"].includes(act) && !selectedUnit()) return drawSide();
  if (
    [
      "offer",
      "land",
      "produce",
      "buy",
      "buyrow",
      "focus",
      "then",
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
  actions[act]?.(button.dataset, button);
});

$("new-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  $("new").close();
  localStorage.level = form.get("level");
  const start = () =>
    load("/new", {
      seed: +form.get("seed") || 0,
      nation: +form.get("nation"),
      world: +form.get("world"),
      level: +form.get("level"),
      rivals: game.state.nations.length - 1,
    });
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
    if (!game.world) return;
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
});

$("map").addEventListener("pointermove", (e) => {
  const was = pointers.get(e.pointerId);
  if (!was) {
    const hex =
      e.pointerType === "mouse"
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
    if (drag.button === 2) game.world.spin((now[0] - was[0]) * 0.006);
    else game.world.pan(now[0] - was[0], now[1] - was[1]);
  }
  pointers.set(e.pointerId, now);
});

$("map").addEventListener("pointerup", (e) => {
  const mouse = e.pointerType === "mouse";
  if (
    !pointers.delete(e.pointerId) ||
    pointers.size ||
    drag.moved ||
    drag.early ||
    !game.state ||
    tips.held() ||
    shut
  )
    return;
  if (drag.button !== 0 && !(mouse && drag.button === 2)) return;
  if (game.moment || game.allNews) {
    leave();
    if (!mouse) return;
  }
  const key = drag.key && labels.has(drag.key) ? drag.key : null;
  const hex = key ? labels.get(key).hex : game.world.pick(e.clientX, e.clientY);
  if (!mouse) tap(hex, key);
  else if (drag.button === 2) order(hex);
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

export let beyond = false,
  shut = false,
  pull = null;
setInterval(() => drawHint(), 200);
for (const move of ["pointermove", "pointerdown", "pointerup"])
  addEventListener(
    move,
    (e) =>
      (game.pointer =
        move === "pointerup" && e.pointerType !== "mouse"
          ? null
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
      !!document.querySelector("#menu:popover-open") &&
      !e.target.closest("#menu, [popovertarget]");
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
    ["demand", "plea", "nation"].includes(game.state.picks?.[game.sel.id]?.kind)
  )
    choose(null, -1);
});
$("side").addEventListener(
  "touchstart",
  (e) => {
    const list = e.target.closest(".scroll");
    pull = {
      y: e.touches[0].clientY,
      list: !!list,
      top: !list?.scrollTop && !$("side").scrollTop,
    };
  },
  { passive: true },
);
$("side").addEventListener(
  "touchend",
  (e) => {
    const moved = e.changedTouches[0].clientY - pull.y;
    if (moved > 60 && pull.top) leave();
    else if (
      moved < -40 &&
      narrow.matches &&
      !pull.list &&
      $("side").classList.contains("city") &&
      !game.full
    )
      actions.grow();
  },
  { passive: true },
);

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
    ...document.querySelectorAll("dialog[open]:not(#home), #menu:popover-open"),
  ].at(-1);
  if (top) return top.id === "menu" ? top.hidePopover() : top.close();
  if (game.moment || game.allNews || game.armed >= 0 || game.full || game.sel)
    return leave();
  if (!$("home").open) refuse("Go back once more to leave the game.");
  leaving = true;
  if (history.state?.guard) history.go(-history.state.guard);
});

export const aimAt = (hex) => {
  game.aim = game.hover = hex;
  if (hex >= 0 && !inSight(hex)) game.world.focus(hex);
  drawHover();
  drawMarks();
  plot();
  trace();
};

export const aimable = () => {
  const unit = selectedUnit();
  if (game.state.ending || game.busy) return null;
  if (unit)
    return unit.owner === 0
      ? { from: unit.hex, targets: (unit.targets ?? []).map(([hex]) => hex) }
      : null;
  const city = selectedCity();
  return city?.strikes?.length
    ? { from: city.hex, targets: city.strikes }
    : null;
};

export const aimStep = (dx, dy) => {
  const [x, y] = game.world.place(game.aim),
    column = game.world.place(game.column)[0];
  const next = neighbours(game.aim)
    .map((hex) => {
      const [a, b] = game.world.place(hex);
      return {
        hex,
        ahead: Math.round(
          (((a - x) * dx + (b - y) * dy) / Math.hypot(a - x, b - y)) * 10,
        ),
        off: Math.abs(a - column),
      };
    })
    .filter((n) => n.ahead > 4)
    .sort((a, b) => b.ahead - a.ahead || a.off - b.off)[0];
  if (!next) return;
  if (dx) game.column = next.hex;
  aimAt(next.hex);
};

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
  const screen = {
    t: () => openResearch(),
    c: culture() && (() => openResearch("civics")),
    g:
      culture()?.governments.length && (() => actions.tab({ b: "government" })),
    v: actions.nations,
    l: openLog,
    y: actions.yields,
    "?": () => $("keys").showModal(),
  }[key];
  const id = {
    t: "research",
    c: "research",
    g: "government",
    v: "nations",
    l: "log",
    y: "lens",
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
        b: { t: "techs", c: "civics", g: "government" }[key],
      });
    open?.hidePopover();
    return screen();
  }
  if (open) return;
  if (key === "m") {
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
      return order(hex);
    }
    if (key === "Escape") return aimAt(-1);
  }
  if (key === "Escape") {
    if (game.watcher) return;
    if (game.moment || game.allNews || game.armed >= 0 || game.full || game.sel)
      return leave();
    e.preventDefault();
    return $("menu").showPopover();
  }
  const onControl = e.target.closest("button, input, select");
  if (key === "Enter" || key === " ") {
    if (onControl) return;
    e.preventDefault();
    if (!e.repeat) press();
    return;
  }
  if (e.target.closest("input, select")) return;
  switch (key) {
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
      game.world.spin(-0.25);
      break;
    case "e":
      game.world.spin(0.25);
      break;
    case "+":
    case "=":
      game.world.zoom(0.85);
      break;
    case "-":
      game.world.zoom(1.18);
      break;
    case "n":
      nextIdle();
      break;
    case "b":
    case "f":
    case "x":
    case "z":
    case "r":
    case "u":
    case "Delete":
      if (!e.repeat)
        $("side")
          .querySelector(
            {
              b: "[data-verb=found]",
              f: "[data-verb=fortify]",
              x: "[data-verb=skip]",
              z: "[data-verb=sleep]",
              r: "[data-verb=explore]",
              u: "[data-verb=upgrade]",
              Delete: "[data-act=disband]",
            }[key],
          )
          ?.click();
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
    () => {
      game.hand = performance.now();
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
