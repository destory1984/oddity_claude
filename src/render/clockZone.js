// The corner the clock takes on a flat stage (style.css #gazeClock: the logo, the time and the
// sleep line, top left; its date is hidden there), so a stage's top names start under it. Names kept landing on the
// clock (the user, 2026-12-02: "맨날 겹치는데"); build/playtest/stagesweep.cjs reports any name
// that still does.

// The clock's bottom in CSS px for a screen `cssW` wide: top 12 + 92 * 146 / 609 + 6, a time line
// of 1.2 x clamp(48px, 14vw, 76px) and a 13 px sleep line, drifting 3 px (no date on a stage:
// style.css hides it there).
export function clockBottom(cssW) {
  const size = Math.min(76, Math.max(48, cssW * 0.14));
  return 12 + 92 * 146 / 609 + 6 + size * 1.2 + 2 + 13 * 1.2 + 3;
}

// The first line for names at the top of a stage, in canvas px (`dpr` canvas px to a CSS px):
// under the clock with room for a 17 px name, never above `H * least`.
export function topLine(W, H, dpr, least = 0.2) {
  return Math.max(H * least, (clockBottom(W / dpr) + 16) * dpr);
}

// The clock's right edge in CSS px: the time is about 3 clock sizes wide (four 0.6 em cards and
// the colon), the logo 92 px; a little to spare.
export function clockRight(cssW) {
  const size = Math.min(76, Math.max(48, cssW * 0.14));
  return 12 + 3 + Math.max(92, size * 3.2);
}

// A name centred at (x, y), `w` x `h`, on a screen `cssW` x `cssH` (all CSS px), moved the least
// way out of the clock's corner (right or down) and back inside the screen, above the caption
// (main.js #cabinCaption at 76vh); for names that follow a point of a 3D view.
export function keepClear(x, y, w, h, cssW, cssH) {
  const m = 6, right = clockRight(cssW), bottom = clockBottom(cssW);
  x = Math.min(Math.max(x, w / 2 + m), cssW - w / 2 - m);
  y = Math.min(Math.max(y, h / 2 + m), cssH * 0.76 - h / 2 - m);
  if (x - w / 2 < right && y - h / 2 < bottom) {
    const dx = right - (x - w / 2) + m, dy = bottom - (y - h / 2) + m;
    if (dx < dy && x + dx + w / 2 <= cssW - m) x += dx;
    else y += dy;
  }
  return { x, y };
}
