import { useEffect, useState } from "react";
import { Felt } from "./components/Felt";
import { Loader } from "./components/Loader";
import { Nav } from "./components/Nav";
import { Table } from "./components/Table";
import { About, Contact, Experience, Footer, Skills } from "./sections/Sections";
import { motionOn } from "./lib/motion";

const REVEAL = "[data-reveal], [data-reveal-flip], [data-reveal-drop]";

/** One IntersectionObserver for every reveal on the page, once each. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(REVEAL));
    if (!motionOn() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-seen"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-seen");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function App() {
  const [boot] = useState(() => motionOn());
  const [ready, setReady] = useState(!boot);
  const [booting, setBooting] = useState(boot);
  useReveal();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Felt />
      <Nav />
      <main id="main">
        <Table ready={ready} />
        <Experience />
        <About />
        <Skills />
        <Contact />
      </main>
      <Footer />
      {booting && (
        <Loader onReveal={() => setReady(true)} onDone={() => setBooting(false)} />
      )}
    </>
  );
}
