/** WebGL2 passes: lensed background + hole, then the falling-item mesh. */

const BG_VERT = `#version 300 es
layout(location=0) in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const BG_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uSize; uniform vec2 uOrigin;
uniform float uProgress; uniform float uDir;
in vec2 vUv; out vec4 oColor;
float smooth01(float a, float b, float x){ return smoothstep(a, b, x); }
void main(){
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 d = px - uOrigin;
  float r = length(d);
  float open = smooth01(0.0, 0.1, uProgress);
  float close = 1.0 - smooth01(0.9, 1.0, uProgress);
  float strength = open * close;
  float core = (7.0 + 5.5 * uProgress) * strength * (1.0 + 0.3 * sin(min(uProgress / 0.1, 1.0) * 3.14159));
  // Einstein-ring lensing at reference scale: text beside the hole spirals
  // hard, neighbouring rows bend toward it, far rows stay level.
  float fall = (26.0 * 26.0) / (r * r + 26.0 * 26.0);
  float ang = uDir * 0.95 * strength * exp(-r / 36.0);
  float ca = cos(ang); float sa = sin(ang);
  vec2 rot = mat2(ca, -sa, sa, ca) * d;
  vec2 samplePx = uOrigin + rot * (1.0 + 0.55 * fall * strength);
  // Soft shockwave ring as the hole collapses.
  float wave = smooth01(0.9, 1.0, uProgress);
  float waveR = wave * max(uSize.x, uSize.y) * 0.75;
  float ring = exp(-pow((r - waveR) / 22.0, 2.0)) * (1.0 - wave) * step(0.001, wave);
  samplePx += normalize(d + vec2(0.001)) * ring * 6.0;
  vec2 uv = vec2(samplePx.x / uSize.x, samplePx.y / uSize.y);
  vec4 col = texture(uTex, uv);
  // Singularity: black core, bright photon ring, faint halo.
  float coreMask = 1.0 - smoothstep(core * 0.72, core, r);
  float photon = exp(-pow((r - core * 1.8) / max(core * 0.5, 1.0), 2.0)) * strength;
  float halo = exp(-r / 48.0) * 0.18 * strength;
  col.rgb = mix(col.rgb, vec3(0.0), coreMask);
  col.rgb += vec3(0.85, 0.9, 1.0) * photon * 0.75;
  float darkRing = exp(-pow((r - core * 2.35) / max(core * 0.4, 1.0), 2.0)) * strength;
  col.rgb = mix(col.rgb, vec3(0.0), darkRing * 0.4 * (1.0 - coreMask));
  col.rgb = mix(col.rgb, vec3(0.0), halo * (1.0 - coreMask));
  col.a = max(col.a, coreMask);
  oColor = col;
}`;

const MESH_VERT = `#version 300 es
layout(location=0) in vec2 aPos; layout(location=1) in vec2 aUv;
uniform vec2 uSize; uniform vec2 uOrigin; uniform float uProgress; uniform float uDir;
uniform float uMaxDist;
out vec2 vUv; out float vAlpha;
void main(){
  vUv = aUv;
  vec2 d = aPos - uOrigin;
  float dist = length(d);
  // Points nearer the hole start earlier, so rows stretch into spiral arms.
  float delay = 0.18 * clamp(dist / max(uMaxDist, 1.0), 0.0, 1.0);
  float q = clamp((uProgress - delay) / max(1.0 - delay, 0.001), 0.0, 1.0);
  float ease = pow(q, 1.9);
  // Deleted rows spiral visibly around the core; the far end of a row
  // rotates less so settled rows return level, not diagonally tilted.
  float ang = uDir * ease * 2.2 * (0.55 + 0.45 * exp(-dist / 220.0));
  float ca = cos(ang); float sa = sin(ang);
  vec2 pos = uOrigin + (mat2(ca, -sa, sa, ca) * d) * pow(1.0 - ease, 1.25);
  vAlpha = 1.0 - smoothstep(0.88, 1.0, q);
  vec2 clip = vec2(pos.x / uSize.x, 1.0 - pos.y / uSize.y) * 2.0 - 1.0;
  gl_Position = vec4(clip, 0.0, 1.0);
}`;

const MESH_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex; in vec2 vUv; in float vAlpha; out vec4 oColor;
void main(){
  vec4 col = texture(uTex, vUv);
  oColor = vec4(col.rgb, col.a * vAlpha);
}`;

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    return sh;
  };
  const prog = gl.createProgram();
  if (!prog) throw new Error("program");
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
  return prog;
}

function texture(gl: WebGL2RenderingContext, source: HTMLCanvasElement) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return tex;
}

export interface HoleScene {
  draw: (progress: number, direction: 1 | -1) => void;
  dispose: () => void;
}

export function createScene(
  canvas: HTMLCanvasElement,
  background: HTMLCanvasElement,
  targetsTex: HTMLCanvasElement,
  rects: Array<{ x: number; y: number; w: number; h: number }>,
  size: { w: number; h: number },
  origin: { x: number; y: number },
): HoleScene {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: false });
  if (!gl) throw new Error("webgl2 unavailable");
  const bgProg = program(gl, BG_VERT, BG_FRAG);
  const meshProg = program(gl, MESH_VERT, MESH_FRAG);
  const bgTex = texture(gl, background);
  const itemTex = texture(gl, targetsTex);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  // 6px grid mesh over each target rect.
  const verts: number[] = [];
  const indices: number[] = [];
  let maxDist = 1;
  for (const rect of rects) {
    const cols = Math.max(2, Math.ceil(rect.w / 6) + 1);
    const rows = Math.max(2, Math.ceil(rect.h / 6) + 1);
    const base = verts.length / 4;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = rect.x + (rect.w * i) / (cols - 1);
        const y = rect.y + (rect.h * j) / (rows - 1);
        maxDist = Math.max(maxDist, Math.hypot(x - origin.x, y - origin.y));
        verts.push(x, y, x / size.w, y / size.h);
      }
    }
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = base + j * cols + i;
        indices.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols);
      }
    }
  }
  const meshBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, meshBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const indexBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);

  const uniform = (prog: WebGLProgram, name: string) => gl.getUniformLocation(prog, name);
  return {
    draw(progress, direction) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(bgProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.uniform1i(uniform(bgProg, "uTex"), 0);
      gl.uniform2f(uniform(bgProg, "uSize"), size.w, size.h);
      gl.uniform2f(uniform(bgProg, "uOrigin"), origin.x, origin.y);
      gl.uniform1f(uniform(bgProg, "uProgress"), progress);
      gl.uniform1f(uniform(bgProg, "uDir"), direction);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.useProgram(meshProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, meshBuf);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuf);
      gl.bindTexture(gl.TEXTURE_2D, itemTex);
      gl.uniform1i(uniform(meshProg, "uTex"), 0);
      gl.uniform2f(uniform(meshProg, "uSize"), size.w, size.h);
      gl.uniform2f(uniform(meshProg, "uOrigin"), origin.x, origin.y);
      gl.uniform1f(uniform(meshProg, "uProgress"), progress);
      gl.uniform1f(uniform(meshProg, "uDir"), direction);
      gl.uniform1f(uniform(meshProg, "uMaxDist"), maxDist);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_INT, 0);
    },
    dispose() {
      gl.deleteTexture(bgTex);
      gl.deleteTexture(itemTex);
      gl.deleteBuffer(quad);
      gl.deleteBuffer(meshBuf);
      gl.deleteBuffer(indexBuf);
      gl.deleteProgram(bgProg);
      gl.deleteProgram(meshProg);
    },
  };
}
