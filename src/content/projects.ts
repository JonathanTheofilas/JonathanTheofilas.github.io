/**
 * The deck. One card per project.
 *
 * To add a project, append an object to `projects`. It is dealt into the hand
 * automatically: fan position, drag, sort, keyboard and the detail panel all
 * come for free. Also add a matching <li> to the static fallback in
 * index.html.
 *
 *   suit  which of the four suits it belongs to (see `suits` below)
 *   rank  its card rank; "Sort by rank" orders the hand A, K, Q, J, 10 ... 2
 *   short the name printed on the small hand card (keep it under 10 letters)
 */

export type SuitId = "systems" | "cloud" | "data" | "reality";

export type Rank =
  | "A"
  | "K"
  | "Q"
  | "J"
  | "10"
  | "9"
  | "8"
  | "7"
  | "6"
  | "5"
  | "4"
  | "3"
  | "2";

export interface Suit {
  id: SuitId;
  name: string;
  /** one line on what the suit holds, shown in the About section */
  holds: string;
}

export interface Project {
  id: string;
  name: string;
  short: string;
  blurb: string;
  tags: string[];
  suit: SuitId;
  rank: Rank;
  repo?: string;
  demo?: string;
}

export const suits: Record<SuitId, Suit> = {
  systems: {
    id: "systems",
    name: "Systems",
    holds: "Engines, parsers and simulations, built from first principles.",
  },
  cloud: {
    id: "cloud",
    name: "Cloud",
    holds: "Backends on AWS, Node and MongoDB.",
  },
  data: {
    id: "data",
    name: "Data",
    holds: "Tokenisers, pipelines and models.",
  },
  reality: {
    id: "reality",
    name: "Reality",
    holds: "Augmented reality on the Meta Quest 3.",
  },
};

export const suitOrder: SuitId[] = ["systems", "cloud", "data", "reality"];

export const rankOrder: Rank[] = [
  "A",
  "K",
  "Q",
  "J",
  "10",
  "9",
  "8",
  "7",
  "6",
  "5",
  "4",
  "3",
  "2",
];

const rankWords: Record<Rank, string> = {
  A: "Ace",
  K: "King",
  Q: "Queen",
  J: "Jack",
  "10": "Ten",
  "9": "Nine",
  "8": "Eight",
  "7": "Seven",
  "6": "Six",
  "5": "Five",
  "4": "Four",
  "3": "Three",
  "2": "Two",
};

/** "Ace of Systems" */
export function cardName(rank: Rank, suit: SuitId): string {
  return `${rankWords[rank]} of ${suits[suit].name}`;
}

export const projects: Project[] = [
  {
    id: "sqlite-clone",
    name: "SQLite clone",
    short: "SQLite",
    blurb:
      "A database engine written from scratch in C: B-tree storage, a hand-written SQL parser, and transactions.",
    tags: ["C", "Databases", "Systems"],
    suit: "systems",
    rank: "A",
    repo: "https://github.com/JonathanTheofilas/sqlite-clone",
  },
  {
    id: "aws-music",
    name: "AWS music platform",
    short: "AWS music",
    blurb:
      "A music subscription app on AWS. DynamoDB for the catalogue, S3 for media, and search that returns what you asked for.",
    tags: ["AWS", "DynamoDB", "S3"],
    suit: "cloud",
    rank: "K",
    repo: "https://github.com/JonathanTheofilas/AWS-Music-Subscription-System",
  },
  {
    id: "booking-platform",
    name: "Property booking platform",
    short: "Bookings",
    blurb:
      "A property rental app built on Node and MongoDB, handling listings, bookings, and the messy edge cases that come with both.",
    tags: ["Node.js", "MongoDB", "Express"],
    suit: "cloud",
    rank: "Q",
    repo: "https://github.com/JonathanTheofilas/AirBnB-Clone---Property-Booking-Platform",
  },
  {
    id: "bpe-tokeniser",
    name: "BPE tokeniser",
    short: "Tokeniser",
    blurb:
      "A byte pair encoding tokeniser in Python, trained over a multilingual corpus, built to learn how models split text into tokens.",
    tags: ["Python", "NLP"],
    suit: "data",
    rank: "J",
    repo: "https://github.com/JonathanTheofilas/BPE-Tokeniser",
  },
  {
    id: "langtons-bug-farm",
    name: "Langton’s bug farm",
    short: "Bug farm",
    blurb:
      "A cellular automata sandbox in JavaScript. Langton’s Ant, turmites, and custom Turing machines, drawn in real time.",
    tags: ["JavaScript", "Simulation"],
    suit: "systems",
    rank: "10",
    repo: "https://github.com/JonathanTheofilas/Langtons-Bug-Farm",
  },
  {
    id: "gamesight-ar",
    name: "GameSight AR",
    short: "GameSight",
    blurb:
      "An augmented reality app for the Meta Quest 3, built for RMIT’s RoboCup team to see what the robots see.",
    tags: ["Unity", "AR", "C#"],
    suit: "reality",
    rank: "9",
  },
  {
    id: "data-intelligence",
    name: "Data intelligence",
    short: "Data intel",
    blurb:
      "A Python analytics pipeline that reached 92% prediction accuracy on its test set.",
    tags: ["Python", "ML", "Pandas"],
    suit: "data",
    rank: "8",
  },
];
