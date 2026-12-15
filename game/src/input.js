// Mouse + keyboard input. Mouse: click either picture to mark a difference, hover
// for the magnifier lens, click HUD/footer/overlay buttons. Keyboard: arrows move
// the reticle, Tab swaps picture, Enter/Space marks, H hint, Z lens, P pause,
// M mute, N next puzzle, Esc closes overlays. Coordinates are converted from window
// pixels to the 1280x480 logical view, whatever the canvas CSS size.

import { VIEW_W, VIEW_H, PANELS, buttonAt } from './render.js';
import { PANEL_W, PANEL_H } from './scenes.js';

/** Which panel (0/1) and panel-local point a view point falls in, or null. */
export function panelPoint(x, y) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x < p.x + PANEL_W && y >= p.y && y < p.y + PANEL_H) {
      return { panel: i, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

export function attachInput(canvas, handlers) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toView(event);
    handlers.onHover(x, y, panelPoint(x, y), buttonAt(x, y));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toView(event);
    const button = buttonAt(x, y);
    if (button) { handlers.onButton(button.id); return; }
    const point = panelPoint(x, y);
    if (point) handlers.onPanelClick(point.panel, point.x, point.y);
  });
  globalThis.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(key)) event.preventDefault();
    handlers.onKey(key, event.shiftKey);
  });
}
