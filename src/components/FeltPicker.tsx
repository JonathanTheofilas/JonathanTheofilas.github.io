import { useState } from "react";
import { applyFelt, currentFelt, felts, type FeltId } from "../lib/felt";

/**
 * The table colour picker: a pixel colour wheel in the nav that opens a
 * popover of felt swatches. It uses the native Popover API, so outside
 * clicks and Escape close it, and the radios inside give arrow-key choice.
 * Picking applies at once, so you can try each colour before closing.
 */

const N = 10;

// a 10x10 pixel disc cut into three sectors, one per felt, with a hub
const wheel = (() => {
  const order = felts.map((f) => f.id);
  const sectorAt = (x: number, y: number): FeltId | null => {
    const dx = x + 0.5 - N / 2;
    const dy = y + 0.5 - N / 2;
    const d = Math.hypot(dx, dy);
    if (d > N / 2 || d < 1.2) return null;
    const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
    return order[Math.floor(deg / 120)];
  };
  const paths = new Map<FeltId, string>(order.map((id) => [id, ""]));
  for (let y = 0; y < N; y++) {
    let x = 0;
    while (x < N) {
      const id = sectorAt(x, y);
      if (!id) {
        x++;
        continue;
      }
      let end = x;
      while (end < N && sectorAt(end, y) === id) end++;
      paths.set(id, `${paths.get(id)}M${x} ${y}h${end - x}v1h${x - end}z`);
      x = end;
    }
  }
  return order.map((id) => ({ id, d: paths.get(id) ?? "" }));
})();

export function FeltPicker() {
  const [felt, setFelt] = useState<FeltId>(() => currentFelt());

  const choose = (id: FeltId) => {
    setFelt(id);
    applyFelt(id);
  };

  return (
    <>
      <button type="button" className="navbtn feltbtn" popoverTarget="feltpick" title="Table colour">
        <svg className="wheel" viewBox={`0 0 ${N} ${N}`} shapeRendering="crispEdges" aria-hidden="true">
          {wheel.map((s) => (
            <path key={s.id} className="wheel__seg" data-felt={s.id} d={s.d} />
          ))}
        </svg>
        <span className="navbtn__label">Table colour</span>
      </button>

      <div id="feltpick" className="feltpick" popover="auto">
        <fieldset className="feltpick__set">
          <legend className="feltpick__legend">Table colour</legend>
          <div className="feltpick__opts">
            {felts.map((f) => (
              <label key={f.id} className="feltopt" data-felt={f.id}>
                <input
                  className="sr-only"
                  type="radio"
                  name="felt"
                  value={f.id}
                  checked={felt === f.id}
                  onChange={() => choose(f.id)}
                />
                <span className="feltopt__swatch" aria-hidden="true" />
                <span className="feltopt__name">{f.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </>
  );
}
