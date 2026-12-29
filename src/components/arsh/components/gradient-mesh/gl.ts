import { hexToRgb, type GradientMeshValue } from "./types";

export interface RenderPoint {
  x: number;
  y: number;
  spread: number;
  rgb: [number, number, number];
  scale: number;
}

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 uv;
uniform vec3 uBase;
uniform float uGrain;
uniform int uCount;
uniform vec4 uPts[8];
uniform vec3 uCols[8];
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 q = vec2(uv.x, 1.0 - uv.y);
  vec3 col = uBase;
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    vec4 pt = uPts[i];
    float r = max(pt.z * 0.78 * pt.w, 0.001);
    float d = length((q - pt.xy) / r);
    float a = 1.0 - smoothstep(0.0, 1.0, d);
    a = pow(a, 0.6);
    col = mix(col, uCols[i], a);
  }
  float n = hash(floor(gl_FragCoord.xy));
  col += (n - 0.5) * uGrain * 0.16;
  gl_FragColor = vec4(col, 1.0);
}`;

export interface MeshGL {
  draw: (
    points: RenderPoint[],
    base: [number, number, number],
    grain: number,
  ) => void;
  dispose: () => void;
}

export function createMeshGL(canvas: HTMLCanvasElement): MeshGL | null {
  const gl = canvas.getContext("webgl", {
    preserveDrawingBuffer: true,
    antialias: false,
  }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uBase = u("uBase");
  const uGrain = u("uGrain");
  const uCount = u("uCount");
  const uPts = u("uPts[0]");
  const uCols = u("uCols[0]");
  return {
    draw(points, base, grain) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3fv(uBase, base);
      gl.uniform1f(uGrain, grain);
      gl.uniform1i(uCount, Math.min(8, points.length));
      const pts = new Float32Array(32);
      const cols = new Float32Array(24);
      points.slice(0, 8).forEach((p, i) => {
        pts.set([p.x, p.y, p.spread, p.scale], i * 4);
        cols.set(p.rgb, i * 3);
      });
      gl.uniform4fv(uPts, pts);
      gl.uniform3fv(uCols, cols);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export function cssFallback(
  points: { color: string; x: number; y: number; spread: number }[],
  base: string,
): string {
  const layers = [...points].reverse().map((p) => {
    const r = (p.spread * 53.3).toFixed(1);
    return `radial-gradient(ellipse ${r}% ${r}% at ${(p.x * 100).toFixed(1)}% ${(p.y * 100).toFixed(1)}%, ${p.color} 0%, transparent 100%)`;
  });
  return [...layers, base].join(", ");
}

export function exportCss(v: GradientMeshValue, speed: number): string {
  const lines = [
    ".gradient-mesh {",
    `  background: ${cssFallback(v.points, v.base)};`,
  ];
  if (v.grain > 0) {
    lines.push(
      "  position: relative;",
      "}",
      ".gradient-mesh::after {",
      '  content: "";',
      "  position: absolute; inset: 0; pointer-events: none;",
      `  opacity: ${(v.grain * 0.5).toFixed(2)}; mix-blend-mode: overlay;`,
      "  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\");",
    );
  }
  if (v.animate && speed > 0) {
    lines.push(
      "}",
      "@media (prefers-reduced-motion: no-preference) {",
      `  .gradient-mesh { animation: gradient-mesh-drift ${(20 / speed).toFixed(1)}s ease-in-out infinite alternate; background-size: 110% 110%; }`,
      "  @keyframes gradient-mesh-drift { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }",
      "}",
    );
  } else lines.push("}");
  return lines.join("\n");
}

export async function exportPng(
  v: GradientMeshValue,
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1350;
  const renderer = createMeshGL(canvas);
  if (!renderer) return null;
  renderer.draw(
    v.points.map((p) => ({
      x: p.x,
      y: p.y,
      spread: p.spread,
      rgb: hexToRgb(p.color),
      scale: 1,
    })),
    hexToRgb(v.base),
    v.grain,
  );
  const blob = await new Promise<Blob | null>((res) =>
    canvas.toBlob(res, "image/png"),
  );
  renderer.dispose();
  return blob;
}
