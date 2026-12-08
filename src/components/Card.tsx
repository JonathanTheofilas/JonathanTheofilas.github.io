import type { CSSProperties, ReactNode } from "react";
import { cardName, type Project, type SuitId } from "../content/projects";
import { PixelIcon, suitIcon } from "./PixelIcon";
import "../styles/card.css";

/**
 * A pixel playing card with two sides. `flipped` shows the back. The faces
 * are leaves with stepped clip-path corners; the card itself only rotates,
 * so the 3D chain above it (lift, flight, tilt) stays intact.
 */
export function FlipCard({
  front,
  back = <CardBack />,
  flipped = false,
  suit,
  width,
  className = "",
}: {
  front: ReactNode;
  back?: ReactNode;
  flipped?: boolean;
  suit?: SuitId;
  /** CSS length for the card width; height follows at 5:7 */
  width?: string;
  className?: string;
}) {
  const style = width ? ({ "--card-w": width } as CSSProperties) : undefined;
  return (
    <div
      className={`pcard ${className}`}
      data-flipped={flipped}
      data-suit={suit}
      style={style}
    >
      <div className="pcard__side pcard__front">
        <div className="pcard__panel face">{front}</div>
      </div>
      <div className="pcard__side pcard__back" aria-hidden="true">
        <div className="pcard__panel">{back}</div>
      </div>
    </div>
  );
}

export function CardBack() {
  return (
    <div className="back">
      <span className="back__mark">JT</span>
    </div>
  );
}

/** The face of a project card: rank and suit in two corners, the suit pip,
 *  the short name. */
export function ProjectFace({ project }: { project: Project }) {
  const icon = suitIcon[project.suit];
  return (
    <>
      <span className="face__corner">
        <span className="face__rank">{project.rank}</span>
        <PixelIcon name={icon} className="face__corner-icon" />
      </span>
      <span className="face__center">
        <PixelIcon name={icon} className="face__pip" />
        <span className="face__name">{project.short}</span>
      </span>
      <span className="face__corner face__corner--end">
        <span className="face__rank">{project.rank}</span>
        <PixelIcon name={icon} className="face__corner-icon" />
      </span>
      <span className="sr-only">{cardName(project.rank, project.suit)}</span>
    </>
  );
}

/** An ace face for a suit, used in the About legend. */
export function AceFace({ suit }: { suit: SuitId }) {
  const icon = suitIcon[suit];
  return (
    <>
      <span className="face__corner">
        <span className="face__rank">A</span>
        <PixelIcon name={icon} className="face__corner-icon" />
      </span>
      <span className="face__center">
        <PixelIcon name={icon} className="face__pip face__pip--ace" />
      </span>
      <span className="face__corner face__corner--end">
        <span className="face__rank">A</span>
        <PixelIcon name={icon} className="face__corner-icon" />
      </span>
    </>
  );
}
