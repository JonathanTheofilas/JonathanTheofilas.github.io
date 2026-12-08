import type { CSSProperties } from "react";
import { site } from "../content/site";
import { suitOrder, suits } from "../content/projects";
import { AceFace, FlipCard } from "../components/Card";
import { Chip } from "../components/Chip";
import "../styles/sections.css";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * Experience: a row of work cards that turn face up as you scroll. On wide
 * screens with scroll-driven animation support the section pins, the row
 * slides across the table and the scroll turns each card in turn; elsewhere
 * the cards wrap into rows and each flips once as it arrives. Without motion
 * they are simply face up.
 */
export function Experience() {
  const { heading, lede, items } = site.experience;
  return (
    <section id="experience" className="section exp" aria-labelledby="exp-head">
      <div className="exp__pin">
        <div className="container">
          <h2 id="exp-head" className="section__head" data-reveal>
            {heading}
          </h2>
          <p className="section__lede" data-reveal style={i(1)}>
            {lede}
          </p>
          <ol className="exp__cards">
            {items.map((item, n) => (
              <li key={item.title} className="exp__slot" data-reveal-flip style={i(n)}>
                <FlipCard
                  width="var(--exp-w)"
                  front={
                    <div className="expface">
                      <h3 className="expface__title">{item.title}</h3>
                      <p className="expface__role">{item.role}</p>
                      <p className="expface__blurb">{item.blurb}</p>
                      <ul className="expface__tags" aria-label="Built with">
                        {item.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  }
                />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function About() {
  const { heading, body, suitsCaption } = site.about;
  return (
    <section id="about" className="section about" aria-labelledby="about-head">
      <div className="container about__grid">
        <div className="about__text">
          <h2 id="about-head" className="section__head" data-reveal>
            {heading}
          </h2>
          {body.map((p, n) => (
            <p key={n} className="about__p" data-reveal style={i(n + 1)}>
              {p}
            </p>
          ))}
        </div>

        <figure className="suits">
          <ul className="suits__list">
            {suitOrder.map((s, n) => (
              <li key={s} className="suits__item" data-reveal-flip style={i(n)}>
                <FlipCard front={<AceFace suit={s} />} suit={s} width="var(--ace-w)" />
                <div className="suits__words">
                  <p className="suits__name">{suits[s].name}</p>
                  <p className="suits__holds">{suits[s].holds}</p>
                </div>
              </li>
            ))}
          </ul>
          <figcaption className="suits__caption">{suitsCaption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

const chipTones = ["gold", "cloud", "reality", "data", "ink", "gold", "cloud"];

export function Skills() {
  const { heading, items } = site.skills;
  return (
    <section id="skills" className="section skills" aria-labelledby="skills-head">
      <div className="container">
        <h2 id="skills-head" className="section__head" data-reveal>
          {heading}
        </h2>
        <ul className="chips">
          {items.map((s, n) => (
            <li
              key={s}
              className="chip"
              data-reveal-drop
              data-tone={chipTones[n % chipTones.length]}
              style={i(n)}
            >
              <Chip className="chip__art" />
              <span className="chip__label">{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Contact() {
  const { heading, lede, linkedin, github } = site.contact;
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-head">
      <div className="container contact__grid">
        <div className="contact__text">
          <h2 id="contact-head" className="contact__head" data-reveal>
            {heading}
          </h2>
          <p className="section__lede" data-reveal style={i(1)}>
            {lede}
          </p>
          <div className="actions contact__actions" data-reveal style={i(2)}>
            <a className="btn" href={linkedin} target="_blank" rel="noreferrer">
              Message me on LinkedIn
            </a>
            <a className="btn btn--ghost" href={github} target="_blank" rel="noreferrer">
              Browse my GitHub
            </a>
          </div>
        </div>

        <div className="calling" data-reveal-flip style={i(1)}>
          <FlipCard
            width="var(--calling-w)"
            front={
              <div className="callface">
                <span className="callface__mono" aria-hidden="true">
                  {site.monogram}
                </span>
                <p className="callface__name">{site.name}</p>
                <p className="callface__role">
                  {site.role}
                  <br />
                  {site.location}
                </p>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          © {new Date().getFullYear()} {site.name}, {site.location}.
        </p>
        <a className="footer__top" href="#table">
          Back to the table
        </a>
      </div>
    </footer>
  );
}
