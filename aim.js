import { drawMarks, inSight } from './hud.js'
import { game, labels, selectedCity, selectedUnit, tips } from './page.js'
import { drawHover } from './panels.js'
import { neighbours, order, plot } from './play.js'
import { trace } from './way.js'

const show = (hex) => {
  game.hover = hex;
  drawHover();
  drawMarks();
  plot();
  trace();
};

export const aimAt = (hex) => {
  game.aim = hex;
  if (hex >= 0 && !inSight(hex)) game.world.focus(hex);
  show(hex);
};

export const aimable = () => {
  const unit = selectedUnit();
  if (game.state.ending || game.busy) return null;
  if (unit)
    return unit.owner === 0
      ? { from: unit.hex, targets: game.drop?.hexes ?? (unit.targets ?? []).map(([hex]) => hex) }
      : null;
  const city = selectedCity();
  return city?.strikes?.length
    ? { from: city.hex, targets: city.strikes }
    : game.drop ? { from: game.sel.hex, targets: game.drop.hexes } : null;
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

export const dragStart = (e, key) => {
  game.dragging = false;
  const unit = selectedUnit();
  if (e.pointerType !== 'mouse' || unit?.owner !== 0 || game.drop || game.state.ending) return;
  if (e.button === 2 || e.button === 0 && (labels.get(key)?.hex ?? game.world.pick(e.clientX, e.clientY)) === unit.hex) return unit.id;
};

export const dragOn = (e) => {
  game.dragging = true;
  const hex = game.world.pick(e.clientX, e.clientY);
  tips.map(hex, e);
  if (hex !== game.hover) show(hex);
};

export const dragEnd = (e, id) => {
  game.dragging = false;
  const unit = selectedUnit();
  const hex = game.world.pick(e.clientX, e.clientY);
  if (unit?.id === id && hex !== unit.hex && document.elementFromPoint(e.clientX, e.clientY)?.closest('#map')) order(hex);
};
