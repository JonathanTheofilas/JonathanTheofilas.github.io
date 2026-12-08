import { useMotion } from "../lib/motion";
import { PixelIcon } from "./PixelIcon";
import { FeltPicker } from "./FeltPicker";
import { site } from "../content/site";

export function Nav() {
  const { on, toggle } = useMotion();
  return (
    <header className="nav">
      <div className="container nav__inner">
        <a className="wordmark" href="#table">
          <span className="wordmark__card" aria-hidden="true">
            {site.monogram}
          </span>
          <span className="wordmark__name">{site.name}</span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          <ul>
            <li className="nav__optional">
              <a href="#table">Projects</a>
            </li>
            <li className="nav__optional">
              <a href="#experience">Experience</a>
            </li>
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>

        <div className="nav__tools">
          <FeltPicker />
          <button type="button" className="navbtn" onClick={toggle} title={on ? "Pause motion" : "Play motion"}>
            <PixelIcon name={on ? "pause" : "play"} className="navbtn__icon" />
            <span className="navbtn__label">{on ? "Pause motion" : "Play motion"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
