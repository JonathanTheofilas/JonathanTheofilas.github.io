import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { FlipCard } from "./Card";
import "../styles/loader.css";

/**
 * The boot: a deck riffle-shuffles in the middle of the screen while the
 * pixel font loads, then the screen dissolves in pixel blocks from the
 * centre out and the hand is dealt onto the table.
 *
 * Leaves when the fonts are ready and one shuffle has played (about 1.3s),
 * never later than 3.2s. Any key or click skips it. Not shown at all when
 * motion is off.
 */

const CARDS = 10;
const CYCLE = 1150;

function riffle(i: number): Keyframe[] {
  const side = i % 2 === 0 ? -1 : 1;
  const lift = -i * 2;
  const home = `translate(0px, ${lift}px) rotate(0deg)`;
  const away = `translate(${side * 62}px, ${lift + 6}px) rotate(${side * 11}deg)`;
  const back = 0.36 + i * 0.036;
  return [
    { offset: 0, transform: home },
    { offset: 0.2, transform: away, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" },
    { offset: back, transform: away, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
    { offset: back + 0.1, transform: home },
    { offset: 1, transform: home },
  ];
}

export function Loader({
  onReveal,
  onDone,
}: {
  /** the dissolve has started: deal the hand */
  onReveal: () => void;
  /** the overlay is gone: unmount it */
  onDone: () => void;
}) {
  const [out, setOut] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);
  const left = useRef(false);

  const cells = useMemo(() => {
    const cols = 16;
    const aspect = window.innerHeight / Math.max(1, window.innerWidth);
    const rows = Math.max(8, Math.min(32, Math.round(cols * aspect)));
    const list: { key: number; delay: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = (c + 0.5) / cols - 0.5;
        const dy = ((r + 0.5) / rows - 0.5) * aspect;
        const dist = Math.hypot(dx, dy);
        list.push({ key: r * cols + c, delay: Math.round(dist * 520 + Math.random() * 140) });
      }
    }
    return { cols, rows, list };
  }, []);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    setOut(true);
    onReveal();
    window.setTimeout(onDone, 640);
  }, [onReveal, onDone]);

  useEffect(() => {
    const cards = Array.from(
      deckRef.current?.querySelectorAll<HTMLElement>(".loader__card") ?? [],
    );
    const anims = cards.map((el, i) =>
      el.animate(riffle(i), { duration: CYCLE, iterations: Infinity }),
    );

    let alive = true;
    const minTime = new Promise((r) => window.setTimeout(r, 1300));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const cap = new Promise((r) => window.setTimeout(r, 3200));
    Promise.race([Promise.all([minTime, fonts]), cap]).then(() => {
      if (alive) leave();
    });

    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.key === "Tab" || e.key === "Shift")) return;
      leave();
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      alive = false;
      anims.forEach((a) => a.cancel());
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [leave]);

  return (
    <div className="loader" data-out={out}>
      <div
        className="loader__cells"
        aria-hidden="true"
        style={{ "--cols": cells.cols, "--rows": cells.rows } as CSSProperties}
      >
        {cells.list.map((c) => (
          <span key={c.key} className="loader__cell" style={{ "--d": `${c.delay}ms` } as CSSProperties} />
        ))}
      </div>

      <div className="loader__center">
        <div className="loader__deck" ref={deckRef} aria-hidden="true">
          {Array.from({ length: CARDS }, (_, i) => (
            <div key={i} className="loader__card" style={{ zIndex: i + 1 }}>
              <FlipCard front={null} flipped width="var(--loader-card-w)" />
            </div>
          ))}
        </div>
        <p className="loader__text" role="status" aria-live="polite">
          {out ? "Dealt" : "Shuffling the deck"}
        </p>
        <p className="loader__skip">Press any key to skip</p>
      </div>
    </div>
  );
}
