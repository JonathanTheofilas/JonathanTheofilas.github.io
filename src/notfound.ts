/**
 * The 404 page. Same tokens, base styles and animated felt as the site, so
 * it follows the saved table colour (applied by the early script in
 * 404.html) and the motion switch.
 */
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/felt.css";
import "./styles/notfound.css";
import { startFelt } from "./lib/feltShader";

const canvas = document.querySelector<HTMLCanvasElement>(".felt");
if (canvas) startFelt(canvas, document.documentElement.dataset.motion !== "off");
