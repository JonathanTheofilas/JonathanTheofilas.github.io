/**
 * Table colour: which felt the page sits on. The tones live in tokens.css
 * under [data-felt]; this only flips the attribute on <html>, remembers the
 * choice and tells the WebGL felt to re-read its colours.
 *
 * index.html applies the saved choice before first paint, so keep the
 * storage key and ids in step with the inline script there.
 */

export type FeltId = "blue" | "red" | "green";

export const felts: { id: FeltId; name: string; themeColor: string }[] = [
  { id: "blue", name: "Blue", themeColor: "#12213d" },
  { id: "red", name: "Red", themeColor: "#400c11" },
  { id: "green", name: "Green", themeColor: "#042a17" },
];

export const FELT_KEY = "jt-felt";
export const FELT_EVENT = "jt-felt-change";

export function currentFelt(): FeltId {
  const value = document.documentElement.dataset.felt;
  return felts.some((f) => f.id === value) ? (value as FeltId) : "blue";
}

export function applyFelt(id: FeltId) {
  const felt = felts.find((f) => f.id === id) ?? felts[0];
  document.documentElement.dataset.felt = felt.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", felt.themeColor);
  try {
    localStorage.setItem(FELT_KEY, felt.id);
  } catch {
    // private mode: the choice lasts for this visit only
  }
  window.dispatchEvent(new CustomEvent(FELT_EVENT, { detail: felt.id }));
}
