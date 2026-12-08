import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  cardName,
  projects,
  rankOrder,
  suitOrder,
  type Project,
} from "../content/projects";
import { site } from "../content/site";
import { FlipCard, ProjectFace } from "./Card";
import { motionOn } from "../lib/motion";
import {
  EASE_DEAL,
  EASE_IN,
  EASE_OUT,
  clearFlights,
  flyFrom,
  flyTo,
  snap,
  type Snap,
} from "../lib/flight";
import "../styles/table.css";

/**
 * The hero is the table: who I am on the left, the play area on the right,
 * and the hand of project cards along the foot. Every card can be clicked,
 * dragged onto the table, dragged to reorder, sorted, or shuffled back into
 * the deck and dealt again. Keyboard: arrows move between cards, Shift +
 * arrows move a card, Enter plays it.
 */

const byId = new Map(projects.map((p) => [p.id, p]));
const PILE_ROT = -3;

type Sort = "rank" | "suit" | "custom";

function sortIds(ids: string[], mode: "rank" | "suit"): string[] {
  return [...ids].sort((a, b) => {
    const pa = byId.get(a)!;
    const pb = byId.get(b)!;
    const r = rankOrder.indexOf(pa.rank) - rankOrder.indexOf(pb.rank);
    const s = suitOrder.indexOf(pa.suit) - suitOrder.indexOf(pb.suit);
    return mode === "rank" ? r || s : s || r;
  });
}

function shuffleIds(ids: string[]): string[] {
  if (ids.length < 2) return ids;
  let out = ids;
  while (out.join() === ids.join()) {
    out = [...ids];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
  }
  return out;
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item);
  return out;
}

/** Put the played card back where it sat in the full order. */
function rebuild(hand: string[], played: string | null, previous: string[]): string[] {
  if (!played) return hand;
  const at = Math.min(previous.indexOf(played), hand.length);
  const out = [...hand];
  out.splice(at < 0 ? out.length : at, 0, played);
  return out;
}

interface Slot {
  x: number;
  y: number;
  rot: number;
}

function cardWidthFor(width: number, viewH: number): number {
  if (width < 520) return 84;
  if (width < 900) return 104;
  // short laptop screens keep the whole hand above the fold
  return viewH < 860 ? 112 : 128;
}

function fan(count: number, width: number, cardW: number): Slot[] {
  const mid = (count - 1) / 2;
  const tilt = width < 520 ? 3 : 3.5;
  const arc = width < 520 ? 2 : 4;
  // the outer cards lean out by their height times sin(tilt): keep that
  // inside the hand too, so the fan never spills past the gutter
  const lean = cardW * 1.4 * Math.sin((mid * tilt * Math.PI) / 180);
  const room = Math.max(0, width - cardW - 2 * lean - 8);
  const step = count > 1 ? Math.min(cardW * 0.82, room / (count - 1)) : 0;
  return Array.from({ length: count }, (_, i) => {
    const o = i - mid;
    return { x: o * step, y: o * o * arc, rot: o * tilt };
  });
}

interface Drag {
  id: string;
  dx: number;
  dy: number;
  over: boolean;
}

export function Table({ ready }: { ready: boolean }) {
  const [order, setOrder] = useState<string[]>(() => projects.map((p) => p.id));
  const [played, setPlayed] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("rank");
  const [drag, setDrag] = useState<Drag | null>(null);
  const [width, setWidth] = useState<number | null>(null);
  const [viewH, setViewH] = useState(() => window.innerHeight);
  const [announce, setAnnounce] = useState("");
  const [busy, setBusy] = useState(false);

  const handRef = useRef<HTMLUListElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const pileTopRef = useRef<HTMLDivElement>(null);
  const detailHeadRef = useRef<HTMLHeadingElement>(null);
  const playRef = useRef<HTMLDivElement>(null);
  const handFly = useRef(new Map<string, HTMLDivElement>());
  const handBtn = useRef(new Map<string, HTMLButtonElement>());
  const slotFly = useRef<HTMLDivElement>(null);

  // flights queued before a state change, run after React has moved things
  const pending = useRef<
    Array<{ id: string; from: Snap; to: "hand" | "slot"; delay?: number }>
  >([]);
  const dealQueued = useRef(false);
  const dealtOnce = useRef(false);
  const focusAfter = useRef<{ kind: "detail" } | { kind: "card"; id: string } | null>(
    null,
  );
  const pointer = useRef<{
    id: string;
    x: number;
    y: number;
    dx: number;
    dy: number;
    moved: boolean;
    pointerId: number;
  } | null>(null);
  const suppressClick = useRef(false);

  const hand = order.filter((id) => id !== played);
  const cardW = width ? cardWidthFor(width, viewH) : 0;
  const slots = width ? fan(hand.length, width, cardW) : [];
  const step = hand.length > 1 && slots.length > 1 ? slots[1].x - slots[0].x : 1;

  // where a dragged card would land, by how far it has travelled
  const dropOrder = (id: string, dx: number) => {
    const from = hand.indexOf(id);
    const to = Math.max(0, Math.min(hand.length - 1, Math.round(from + dx / step)));
    return moveItem(hand, from, to);
  };

  // while dragging, the other cards open a gap where the card would land
  const view = drag ? dropOrder(drag.id, drag.dx) : hand;
  const dragFrom = drag ? hand.indexOf(drag.id) : -1;

  const current: Project | null = played ? byId.get(played)! : null;

  /* ---------- measure ---------- */

  useLayoutEffect(() => {
    const el = handRef.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      setViewH(window.innerHeight);
    });
    ro.observe(el);
    const onResize = () => setViewH(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /* ---------- the deal ---------- */

  const slotRot = useCallback(
    (id: string) => {
      const i = hand.indexOf(id);
      return i >= 0 && slots[i] ? slots[i].rot : 0;
    },
    [hand, slots],
  );

  const pileSnap = useCallback((): Snap | null => {
    const el = pileTopRef.current;
    return el ? snap(el, PILE_ROT) : null;
  }, []);

  useLayoutEffect(() => {
    if (!ready || !width || dealtOnce.current) return;
    dealtOnce.current = true;
    dealQueued.current = true;
  }, [ready, width]);

  // runs after every render: play queued flights and deals
  useLayoutEffect(() => {
    if (dealQueued.current && width) {
      dealQueued.current = false;
      const from = pileSnap();
      if (from && motionOn()) {
        hand.forEach((id, i) => {
          const el = handFly.current.get(id);
          if (!el) return;
          flyFrom(el, slotRot(id), from, {
            duration: 560,
            delay: 120 + i * 70,
            easing: EASE_DEAL,
            faceDown: true,
          });
        });
      } else {
        handFly.current.forEach((el) => clearFlights(el));
      }
      const handEl = handRef.current;
      if (handEl) requestAnimationFrame(() => delete handEl.dataset.instant);
    }

    if (pending.current.length) {
      const queue = pending.current;
      pending.current = [];
      if (motionOn()) {
        for (const f of queue) {
          const el = f.to === "slot" ? slotFly.current : handFly.current.get(f.id);
          if (!el) continue;
          flyFrom(el, f.to === "slot" ? 0 : slotRot(f.id), f.from, {
            duration: f.to === "slot" ? 460 : 380,
            delay: f.delay,
            easing: EASE_OUT,
          });
        }
      }
    }

    const focus = focusAfter.current;
    if (focus) {
      focusAfter.current = null;
      if (focus.kind === "detail") {
        detailHeadRef.current?.focus({ preventScroll: true });
        // on phones the play area sits below the hand: bring it up
        const slot = slotRef.current;
        const el = playRef.current;
        if (slot && el) {
          const r = slot.getBoundingClientRect();
          if (r.top < 0 || r.bottom > window.innerHeight) {
            el.scrollIntoView({ behavior: motionOn() ? "smooth" : "auto", block: "start" });
          }
        }
      } else {
        handBtn.current.get(focus.id)?.focus({ preventScroll: true });
      }
    }
  });

  /* ---------- actions ---------- */

  const play = useCallback(
    (id: string, opts: { focus?: boolean } = {}) => {
      if (busy || id === played) return;
      // measure the lifted card (the fly's child) so the flight starts where
      // the eye last saw it
      const lifted = handFly.current.get(id)?.firstElementChild as HTMLElement | null;
      if (lifted) pending.current.push({ id, from: snap(lifted, slotRot(id)), to: "slot" });
      if (played && slotFly.current) {
        pending.current.push({
          id: played,
          from: snap(slotFly.current, 0),
          to: "hand",
          delay: 60,
        });
      }
      setPlayed(id);
      const p = byId.get(id)!;
      setAnnounce(`${p.name}, ${cardName(p.rank, p.suit)}, is on the table.`);
      if (opts.focus) focusAfter.current = { kind: "detail" };
    },
    [busy, played, slotRot],
  );

  const returnCard = useCallback(() => {
    if (!played) return;
    if (slotFly.current) {
      pending.current.push({ id: played, from: snap(slotFly.current, 0), to: "hand" });
    }
    const p = byId.get(played)!;
    focusAfter.current = { kind: "card", id: played };
    setPlayed(null);
    setAnnounce(`${p.name} is back in your hand.`);
  }, [played]);

  const sortBy = useCallback(
    (mode: "rank" | "suit") => {
      if (busy) return;
      setOrder((o) => sortIds(o, mode));
      setSort(mode);
      setAnnounce(`Hand sorted by ${mode}.`);
    },
    [busy],
  );

  const shuffle = useCallback(async () => {
    if (busy) return;
    const next = rebuild(shuffleIds(hand), played, order);
    const to = pileSnap();
    if (!to || !motionOn()) {
      setOrder(next);
      setSort("custom");
      setAnnounce("Hand shuffled.");
      return;
    }
    setBusy(true);
    const flights = hand
      .map((id, i) => {
        const el = handFly.current.get(id);
        if (!el) return null;
        return flyTo(el, slotRot(id), to, {
          duration: 300,
          delay: (hand.length - 1 - i) * 40,
          easing: EASE_IN,
          faceDown: true,
        });
      })
      .filter((a): a is Animation => a !== null);
    await Promise.all(flights.map((a) => a.finished.catch(() => undefined)));
    const handEl = handRef.current;
    if (handEl) handEl.dataset.instant = "true";
    dealQueued.current = true;
    setOrder(next);
    setSort("custom");
    setAnnounce("Hand shuffled and dealt again.");
    window.setTimeout(() => setBusy(false), 120 + hand.length * 70 + 300);
  }, [busy, hand, played, order, pileSnap, slotRot]);

  /* ---------- pointer: tilt, drag, drop ---------- */

  const tilt = (e: ReactPointerEvent<HTMLElement>, target: HTMLElement | null) => {
    if (!target || e.pointerType !== "mouse" || !motionOn()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    target.style.setProperty("--rx", `${(-py * 16).toFixed(2)}deg`);
    target.style.setProperty("--ry", `${(px * 20).toFixed(2)}deg`);
    target.style.setProperty("--foil-x", px.toFixed(3));
    target.style.setProperty("--foil-y", py.toFixed(3));
    target.style.setProperty("--foil-o", "1");
  };

  const untilt = (target: HTMLElement | null) => {
    if (!target) return;
    target.style.removeProperty("--rx");
    target.style.removeProperty("--ry");
    target.style.removeProperty("--foil-x");
    target.style.removeProperty("--foil-y");
    target.style.removeProperty("--foil-o");
  };

  const overSlot = (x: number, y: number) => {
    const r = slotRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const onCardPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (busy || e.button !== 0) return;
    pointer.current = {
      id,
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
      pointerId: e.pointerId,
    };
    // capture now, so a quick flick still reports its moves to this card
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onCardPointerMove = (e: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    const p = pointer.current;
    if (!p || p.id !== id || p.pointerId !== e.pointerId) {
      tilt(e, e.currentTarget.querySelector<HTMLElement>(".hand__tilt"));
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.dx = dx;
    p.dy = dy;
    if (!p.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      p.moved = true;
      untilt(e.currentTarget.querySelector<HTMLElement>(".hand__tilt"));
    }
    setDrag({ id, dx, dy, over: overSlot(e.clientX, e.clientY) });
  };

  const endDrag = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const p = pointer.current;
    pointer.current = null;
    if (!p || !p.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 0);
    // read the pointer record, not drag state: a fast drag can end before
    // React has rendered its first move
    if (cancelled) {
      setDrag(null);
      return;
    }
    if (overSlot(e.clientX, e.clientY)) {
      // the flight starts where the card was let go
      const lifted = handFly.current.get(p.id)?.firstElementChild as HTMLElement | null;
      if (lifted) pending.current.push({ id: p.id, from: snap(lifted, 0), to: "slot" });
      if (played && slotFly.current) {
        pending.current.push({ id: played, from: snap(slotFly.current, 0), to: "hand", delay: 60 });
      }
      setDrag(null);
      setPlayed(p.id);
      const pp = byId.get(p.id)!;
      setAnnounce(`${pp.name}, ${cardName(pp.rank, pp.suit)}, is on the table.`);
      return;
    }
    setDrag(null);
    const next = dropOrder(p.id, p.dx);
    if (next.join() !== hand.join()) {
      setOrder(rebuild(next, played, order));
      setSort("custom");
      setAnnounce(`${byId.get(p.id)!.name} moved to position ${next.indexOf(p.id) + 1}.`);
    }
  };

  /* ---------- keyboard ---------- */

  const onCardKey = (e: ReactKeyboardEvent<HTMLButtonElement>, id: string) => {
    const i = hand.indexOf(id);
    const left = e.key === "ArrowLeft";
    const right = e.key === "ArrowRight";
    if (!left && !right && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    if (e.shiftKey && (left || right)) {
      const to = Math.max(0, Math.min(hand.length - 1, i + (left ? -1 : 1)));
      if (to === i) return;
      const next = moveItem(hand, i, to);
      setOrder(rebuild(next, played, order));
      setSort("custom");
      focusAfter.current = { kind: "card", id };
      setAnnounce(`${byId.get(id)!.name} moved to position ${to + 1}.`);
      return;
    }
    const to =
      e.key === "Home" ? 0 : e.key === "End" ? hand.length - 1 : Math.max(0, Math.min(hand.length - 1, i + (left ? -1 : 1)));
    handBtn.current.get(hand[to])?.focus();
  };

  // Escape returns the card on the table to the hand
  useEffect(() => {
    if (!played) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") returnCard();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [played, returnCard]);

  /* ---------- render ---------- */

  const handHeight = cardW ? Math.round(cardW * 1.4 + (width && width < 520 ? 40 : 56)) : 0;

  return (
    <section id="table" className="table" aria-label="Introduction and projects">
      <div className="container table__grid">
        <div className="intro">
          <h1 className="intro__name">
            <span>{site.firstName}</span> <span>{site.lastName}</span>
          </h1>
          <p className="intro__lede">{site.hero.lede}</p>
          <div className="actions intro__actions">
            <a className="btn" href={site.contact.linkedin} target="_blank" rel="noreferrer">
              Message me
            </a>
            <a className="btn btn--ghost" href={site.contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </div>

        <div className="play" ref={playRef} data-has-card={!!current}>
          <div className="play__deck">
            <button
              type="button"
              className="pile"
              onClick={shuffle}
              disabled={busy}
              aria-label="Shuffle the hand and deal it again"
            >
              <span className="pile__stack" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="pile__card" style={{ "--i": i } as CSSProperties}>
                    <FlipCard front={null} flipped width="var(--pile-w)" />
                  </span>
                ))}
                <span className="pile__card pile__card--top" ref={pileTopRef}>
                  <FlipCard front={null} flipped width="var(--pile-w)" />
                </span>
              </span>
              <span className="pile__label">Shuffle</span>
            </button>

            <div
              className="slot"
              ref={slotRef}
              data-over={drag?.over ?? false}
              data-filled={!!current}
              onPointerMove={(e) => tilt(e, slotFly.current?.querySelector<HTMLElement>(".slot__tilt") ?? null)}
              onPointerLeave={() => untilt(slotFly.current?.querySelector<HTMLElement>(".slot__tilt") ?? null)}
            >
              {current ? (
                <div className="slot__fly" ref={slotFly} key={current.id}>
                  <div className="slot__tilt">
                    <FlipCard
                      front={<ProjectFace project={current} />}
                      suit={current.suit}
                      width="var(--slot-w)"
                    />
                  </div>
                </div>
              ) : (
                <div className="slot__empty" aria-hidden="true">
                  <span>Play a card here</span>
                </div>
              )}
            </div>
          </div>

          <div className="detail" aria-live="off">
            {current ? (
              <>
                <h2 className="detail__name" tabIndex={-1} ref={detailHeadRef}>
                  {current.name}
                </h2>
                <p className="detail__card" data-suit={current.suit}>
                  {cardName(current.rank, current.suit)}
                </p>
                <p className="detail__blurb">{current.blurb}</p>
                <ul className="tags" aria-label="Built with">
                  {current.tags.map((t) => (
                    <li key={t} className="tag">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="detail__actions">
                  {current.repo ? (
                    <a className="btn btn--ghost btn--small" href={current.repo} target="_blank" rel="noreferrer">
                      Read the code
                    </a>
                  ) : (
                    <p className="detail__note">The code for this one isn’t public.</p>
                  )}
                  {current.demo && (
                    <a className="btn btn--ghost btn--small" href={current.demo} target="_blank" rel="noreferrer">
                      Open the demo
                    </a>
                  )}
                  <button type="button" className="textbtn" onClick={returnCard}>
                    Back to hand
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="detail__name">Seven projects, one hand</h2>
                <p className="detail__blurb">{site.hero.tableHint}</p>
              </>
            )}
          </div>
        </div>

      <div className="hand-area">
        <ul
          className="hand"
          ref={handRef}
          aria-label="Your hand of project cards"
          style={{ height: handHeight || undefined, "--hand-card-w": `${cardW}px` } as CSSProperties}
        >
          {width !== null &&
            hand.map((id) => {
              const p = byId.get(id)!;
              const at = view.indexOf(id);
              const isDragged = drag?.id === id;
              const base = isDragged ? slots[dragFrom] : slots[at];
              if (!base) return null;
              const x = base.x + (isDragged ? drag.dx : 0);
              const y = base.y + (isDragged ? drag.dy : 0);
              const rot = isDragged ? 0 : base.rot;
              return (
                <li
                  key={id}
                  className="hand__slot"
                  data-dragging={isDragged}
                  style={{
                    transform: `translate(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
                    zIndex: isDragged ? 60 : at + 1,
                  }}
                >
                  <button
                    type="button"
                    className="hand__btn"
                    ref={(el) => {
                      if (el) handBtn.current.set(id, el);
                      else handBtn.current.delete(id);
                    }}
                    aria-label={`${p.name}, ${cardName(p.rank, p.suit)}. Play this card.`}
                    aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
                    disabled={busy}
                    onClick={() => {
                      if (suppressClick.current) return;
                      play(id, { focus: true });
                    }}
                    onKeyDown={(e) => onCardKey(e, id)}
                    onPointerDown={(e) => onCardPointerDown(e, id)}
                    onPointerMove={(e) => onCardPointerMove(e, id)}
                    onPointerUp={(e) => endDrag(e, false)}
                    onPointerCancel={(e) => endDrag(e, true)}
                    onPointerLeave={(e) => untilt(e.currentTarget.querySelector<HTMLElement>(".hand__tilt"))}
                  >
                    <div
                      className="hand__fly"
                      ref={(el) => {
                        if (el) handFly.current.set(id, el);
                        else handFly.current.delete(id);
                      }}
                    >
                      <div className="hand__lift">
                        <div className="hand__tilt">
                          <FlipCard
                            front={<ProjectFace project={p} />}
                            suit={p.suit}
                            width="var(--hand-card-w)"
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
        </ul>

        <div className="hand-tools">
          <div className="sorter" role="group" aria-label="Sort the hand">
            <span className="sorter__label" aria-hidden="true">
              Sort
            </span>
            <button
              type="button"
              className="chipbtn"
              aria-pressed={sort === "rank"}
              onClick={() => sortBy("rank")}
              disabled={busy}
            >
              By rank
            </button>
            <button
              type="button"
              className="chipbtn"
              aria-pressed={sort === "suit"}
              onClick={() => sortBy("suit")}
              disabled={busy}
            >
              By suit
            </button>
          </div>
          <p className="hand-tools__hint">Drag to reorder, or Shift and the arrow keys.</p>
        </div>
      </div>
      </div>

      <p className="sr-only" aria-live="polite" role="status">
        {announce}
      </p>
    </section>
  );
}
