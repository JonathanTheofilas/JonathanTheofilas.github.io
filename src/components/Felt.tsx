import { useEffect, useRef } from "react";
import { useMotion } from "../lib/motion";
import { startFelt } from "../lib/feltShader";
import "../styles/felt.css";

/**
 * The animated felt behind the whole site. The drawing lives in
 * lib/feltShader.ts (shared with the 404 page); this restarts it when the
 * motion switch changes, so it pauses with the switch, the OS setting and
 * hidden tabs, and falls back to the flat felt colour without WebGL.
 */
export function Felt() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { on } = useMotion();

  useEffect(() => {
    if (!ref.current) return;
    return startFelt(ref.current, on) ?? undefined;
  }, [on]);

  return <canvas ref={ref} className="felt" aria-hidden="true" />;
}
