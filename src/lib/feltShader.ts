import { currentFelt, FELT_EVENT, type FeltId } from "./felt";

/**
 * The table's felt, drawn with WebGL: a moving field quantised to the four
 * felt tones with a 4x4 ordered dither, rendered at one quarter resolution
 * and scaled up with hard pixels. Each table colour moves differently:
 *
 *   blue   smoke drifting across the table (domain-warped noise)
 *   red    velvet folds that sway like a curtain
 *   green  ripples spreading across the cloth from three wandering points
 *
 * Colours come from the CSS tokens and are read again, with the motion,
 * whenever the table colour changes. It runs at 15fps and draws a single
 * still frame when motion is off. No React here, so the 404 page can use it.
 */

const PIXEL = 4;
const FPS = 15;

const MODE: Record<FeltId, number> = { blue: 0, red: 1, green: 2 };

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uMode;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 7.1;
    a *= 0.5;
  }
  return v;
}

float b2(vec2 q) {
  float x = mod(q.x, 2.0);
  float y = mod(q.y, 2.0);
  return 2.0 * x + 3.0 * y - 4.0 * x * y;
}

float bayer4(vec2 p) {
  vec2 q = floor(p);
  return (4.0 * b2(q) + b2(floor(q / 2.0))) / 16.0;
}

// blue: smoke drifting across the table
float smoke(vec2 uv, float time) {
  float t = time * 0.025;
  vec2 w = vec2(fbm(uv * 1.4 + vec2(t, -t * 0.7)),
                fbm(uv * 1.4 + vec2(-t * 0.6, t) + 5.2));
  return fbm(uv * 2.0 + w * 1.5 + vec2(0.0, t * 0.4));
}

// red: velvet folds swaying like a curtain
float velvet(vec2 uv, float t) {
  float sway = 0.18 * sin(uv.y * 1.7 + t * 0.35)
             + 0.22 * (fbm(vec2(uv.y * 0.9, t * 0.05)) - 0.5);
  float folds = 0.5 + 0.5 * sin((uv.x + sway) * 11.0 + 0.8 * sin(uv.x * 2.3 + t * 0.2));
  float grain = fbm(uv * 3.0 + vec2(0.0, -t * 0.04));
  return 0.28 + 0.45 * folds + 0.26 * (grain - 0.5);
}

// green: ripples across the cloth from three slowly wandering points
float ripples(vec2 uv, float t, float aspect) {
  vec2 c1 = vec2(aspect * (0.3 + 0.12 * sin(t * 0.05)), 0.35 + 0.1 * cos(t * 0.04));
  vec2 c2 = vec2(aspect * (0.72 + 0.1 * cos(t * 0.045)), 0.62 + 0.12 * sin(t * 0.06));
  vec2 c3 = vec2(aspect * (0.5 + 0.2 * sin(t * 0.03 + 2.0)), 0.15 + 0.1 * sin(t * 0.05 + 1.0));
  float r = sin(length(uv - c1) * 26.0 - t * 0.9)
          + sin(length(uv - c2) * 22.0 - t * 0.8)
          + 0.7 * sin(length(uv - c3) * 30.0 - t * 1.1);
  float n = fbm(uv * 2.2 + vec2(t * 0.02, 0.0));
  return 0.5 + 0.11 * r + 0.3 * (n - 0.5);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uRes.y;
  float n;
  if (uMode < 0.5) {
    n = smoke(uv, uTime);
  } else if (uMode < 1.5) {
    n = velvet(uv, uTime);
  } else {
    n = ripples(uv, uTime, uRes.x / uRes.y);
  }
  vec2 c = px / uRes - 0.5;
  float vig = smoothstep(0.9, 0.15, length(c * vec2(1.0, 1.25)));
  float v = clamp((n - 0.28) * 1.9 * (0.45 + 0.55 * vig), 0.0, 0.999);
  float d = bayer4(px) - 0.5;
  float lv = clamp(floor(v * 3.0 + d * 0.9 + 0.5), 0.0, 3.0);
  vec3 col = lv < 0.5 ? uC0 : (lv < 1.5 ? uC1 : (lv < 2.5 ? uC2 : uC3));
  gl_FragColor = vec4(col, 1.0);
}
`;

function readTone(probe: CanvasRenderingContext2D, name: string): [number, number, number] {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = value || "black";
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

/**
 * Start the felt on a canvas. Returns a stop function, or null when WebGL
 * is missing (the page then shows the flat felt colour behind it).
 */
export function startFelt(canvas: HTMLCanvasElement, animate: boolean): (() => void) | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uMode = gl.getUniformLocation(prog, "uMode");

  const probeCanvas = document.createElement("canvas");
  probeCanvas.width = probeCanvas.height = 1;
  const probe = probeCanvas.getContext("2d", { willReadFrequently: true });
  const tones = ["--color-felt-deep", "--color-felt", "--color-felt-2", "--color-felt-3"];
  const uTones = tones.map((_, i) => gl.getUniformLocation(prog, `uC${i}`));
  const setFelt = () => {
    gl.uniform1f(uMode, MODE[currentFelt()]);
    if (!probe) return;
    tones.forEach((name, i) => gl.uniform3fv(uTones[i], readTone(probe, name)));
  };

  const resize = () => {
    const w = Math.max(1, Math.ceil(window.innerWidth / PIXEL));
    const h = Math.max(1, Math.ceil(window.innerHeight / PIXEL));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
  };

  // a stable start, so a still page always shows the same felt
  const start = performance.now() - 40_000;
  const draw = (now: number) => {
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  setFelt();
  resize();
  draw(performance.now());
  canvas.dataset.ready = "true";

  let raf = 0;
  let last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 1000 / FPS) return;
    last = now;
    draw(now);
  };
  if (animate) raf = requestAnimationFrame(loop);

  const onResize = () => {
    resize();
    draw(performance.now());
  };
  const onFelt = () => {
    setFelt();
    draw(performance.now());
  };
  window.addEventListener("resize", onResize);
  window.addEventListener(FELT_EVENT, onFelt);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", onResize);
    window.removeEventListener(FELT_EVENT, onFelt);
  };
}
