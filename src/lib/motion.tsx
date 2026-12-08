import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * One motion switch for the whole site. It starts from the OS setting
 * (prefers-reduced-motion), the nav button overrides it, and the choice is
 * remembered per browser. CSS reads `data-motion` on <html>; scripts read it
 * through `motionOn()` at the moment they would animate.
 */

type Pref = "on" | "off" | null;
const KEY = "jt-motion";

function readPref(): Pref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

function osReduced(): boolean {
  return (
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function motionOn(): boolean {
  return document.documentElement.dataset.motion !== "off";
}

const MotionContext = createContext<{ on: boolean; toggle: () => void }>({
  on: true,
  toggle: () => {},
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const [pref, setPref] = useState<Pref>(readPref);
  const [reduced, setReduced] = useState(osReduced);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const on = pref ? pref === "on" : !reduced;

  useEffect(() => {
    document.documentElement.dataset.motion = on ? "on" : "off";
    if (!on) {
      for (const anim of document.getAnimations()) {
        try {
          anim.finish();
        } catch {
          anim.cancel(); // infinite loops cannot finish
        }
      }
    }
  }, [on]);

  const toggle = useCallback(() => {
    const next = on ? "off" : "on";
    setPref(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the switch still works for this visit */
    }
  }, [on]);

  const value = useMemo(() => ({ on, toggle }), [on, toggle]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion() {
  return useContext(MotionContext);
}
