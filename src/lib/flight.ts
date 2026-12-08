/**
 * FLIP flights between places on the table (pile, hand, play slot).
 *
 * A card that changes place is a new element in a new spot. We snapshot
 * where it was, let React move it, then animate it from the old spot to the
 * new one with transform alone. Hand slots are rotated, so screen deltas are
 * turned into the slot's own frame before they become a translate().
 */

export interface Snap {
  cx: number;
  cy: number;
  w: number;
  rot: number;
}

export function snap(el: HTMLElement, rot: number): Snap {
  const r = el.getBoundingClientRect();
  return {
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
    w: el.offsetWidth || r.width,
    rot,
  };
}

/** The transform that makes `el` (sitting in a frame rotated by `elRot`)
 *  look like it is at `target`. */
export function placeAt(
  el: HTMLElement,
  elRot: number,
  target: Snap,
  faceDown = false,
): string {
  const here = snap(el, elRot);
  const dx = target.cx - here.cx;
  const dy = target.cy - here.cy;
  const a = (-elRot * Math.PI) / 180;
  const lx = dx * Math.cos(a) - dy * Math.sin(a);
  const ly = dx * Math.sin(a) + dy * Math.cos(a);
  const s = target.w / here.w;
  const r = target.rot - elRot;
  return `translate(${lx.toFixed(2)}px, ${ly.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})${faceDown ? " rotateY(180deg)" : ""}`;
}

export function clearFlights(el: HTMLElement) {
  for (const a of el.getAnimations()) {
    if (a instanceof CSSTransition || a instanceof CSSAnimation) continue;
    a.cancel();
  }
}

/** Fly `el` in from `from` to where it now stands. */
export function flyFrom(
  el: HTMLElement,
  elRot: number,
  from: Snap,
  opts: { duration: number; delay?: number; easing: string; faceDown?: boolean },
): Animation {
  clearFlights(el);
  const start = placeAt(el, elRot, from, opts.faceDown);
  return el.animate([{ transform: start }, { transform: "none" }], {
    duration: opts.duration,
    delay: opts.delay ?? 0,
    easing: opts.easing,
    fill: "backwards",
  });
}

/** Fly `el` out to `to` and hold it there until cleared. */
export function flyTo(
  el: HTMLElement,
  elRot: number,
  to: Snap,
  opts: { duration: number; delay?: number; easing: string; faceDown?: boolean },
): Animation {
  clearFlights(el);
  const end = placeAt(el, elRot, to, opts.faceDown);
  return el.animate([{ transform: "none" }, { transform: end }], {
    duration: opts.duration,
    delay: opts.delay ?? 0,
    easing: opts.easing,
    fill: "forwards",
  });
}

export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
export const EASE_IN = "cubic-bezier(0.55, 0, 1, 0.45)";
/** the deal lands with a small settle: the one character moment */
export const EASE_DEAL = "cubic-bezier(0.2, 0.9, 0.3, 1.12)";
