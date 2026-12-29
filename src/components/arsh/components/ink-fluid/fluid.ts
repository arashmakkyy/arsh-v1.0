// Stable-fluids engine: semi-Lagrangian advection, vorticity confinement,
// 20-step Jacobi pressure solve, higher-resolution dye texture.
import { ADVECT, CURL, DISPLAY, DIVERGENCE, GRADIENT, PRESSURE, SPLAT, VERT,
  VORTICITY } from "./shaders";
export interface FluidOptions {
  simCells: number;
  dyeCells: number;
  intensity: number;
  tint: number;
  force: number;
  ink: [number, number, number];
  accent: [number, number, number];
}
interface Target {
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
  w: number;
  h: number;
}
interface Double {
  read: Target;
  write: Target;
  swap(): void;
}
type Uniforms = Record<string, WebGLUniformLocation | null>;
export class Fluid {
  private gl: WebGL2RenderingContext;
  private programs = new Map<string, { prog: WebGLProgram; uni: Uniforms }>();
  private vel!: Double;
  private dye!: Double;
  private pressure!: Double;
  private curlT!: Target;
  private divT!: Target;
  private aspect = 1;
  opts: FluidOptions;
  constructor(private canvas: HTMLCanvasElement, opts: FluidOptions) {
    const gl = canvas.getContext("webgl2", { alpha: true, depth: false,
      stencil: false, antialias: false, premultipliedAlpha: false });
    if (!gl) throw new Error("webgl2 unavailable");
    if (!gl.getExtension("EXT_color_buffer_float") &&
        !gl.getExtension("EXT_color_buffer_half_float"))
      throw new Error("float render targets unavailable");
    gl.getExtension("OES_texture_float_linear");
    this.gl = gl;
    this.opts = opts;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const sources = { splat: SPLAT, advect: ADVECT, curl: CURL, vorticity: VORTICITY,
      divergence: DIVERGENCE, pressure: PRESSURE, gradient: GRADIENT, display: DISPLAY };
    for (const [n, s] of Object.entries(sources)) this.programs.set(n, this.compile(s));
  }
  private compile(fragSrc: string) {
    const gl = this.gl;
    const make = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(sh) ?? "shader error");
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(prog);
    const uni: Uniforms = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(prog, i)!;
      uni[info.name] = gl.getUniformLocation(prog, info.name);
    }
    return { prog, uni };
  }
  private target(w: number, h: number): Target {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  }
  private double(w: number, h: number): Double {
    const d: Double = { read: this.target(w, h), write: this.target(w, h),
      swap() { [d.read, d.write] = [d.write, d.read]; } };
    return d;
  }
  resize(cssW: number, cssH: number) {
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.max(2, Math.round(cssW * dpr));
    this.canvas.height = Math.max(2, Math.round(cssH * dpr));
    this.aspect = cssW / Math.max(1, cssH);
    const dims = (cells: number) => this.aspect >= 1
      ? [Math.round(cells * this.aspect), cells] : [cells, Math.round(cells / this.aspect)];
    const [sw, sh] = dims(this.opts.simCells);
    const [dw, dh] = dims(this.opts.dyeCells);
    for (const d of [this.vel, this.dye, this.pressure]) {
      if (!d) continue;
      for (const t of [d.read, d.write]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
    }
    this.vel = this.double(sw!, sh!);
    this.dye = this.double(dw!, dh!);
    this.pressure = this.double(sw!, sh!);
    this.curlT = this.target(sw!, sh!);
    this.divT = this.target(sw!, sh!);
    this.seed();
  }
  private pass(name: string, out: Target | null, bind: (uni: Uniforms) => void) {
    const gl = this.gl;
    const { prog, uni } = this.programs.get(name)!;
    gl.useProgram(prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null);
    gl.viewport(0, 0, out ? out.w : this.canvas.width, out ? out.h : this.canvas.height);
    bind(uni);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  private tex(uni: Uniforms, name: string, unit: number, t: Target) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.uniform1i(uni[name]!, unit);
  }
  private clear(t: Target) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  /** Stir at uv with velocity (uv/s) and an ink amount. */
  splat(x: number, y: number, vx: number, vy: number, ink: number) {
    const gl = this.gl;
    const radius = 0.0011;
    this.pass("splat", this.vel.write, (uni) => {
      this.tex(uni, "uTex", 0, this.vel.read);
      gl.uniform2f(uni.uTexel!, 1 / this.vel.read.w, 1 / this.vel.read.h);
      gl.uniform2f(uni.uPoint!, x, y);
      gl.uniform3f(uni.uValue!, vx, vy, 0);
      gl.uniform1f(uni.uRadius!, radius);
      gl.uniform1f(uni.uAspect!, this.aspect);
    });
    this.vel.swap();
    if (ink > 0) {
      const tint = this.opts.tint;
      this.pass("splat", this.dye.write, (uni) => {
        this.tex(uni, "uTex", 0, this.dye.read);
        gl.uniform2f(uni.uTexel!, 1 / this.dye.read.w, 1 / this.dye.read.h);
        gl.uniform2f(uni.uPoint!, x, y);
        gl.uniform3f(uni.uValue!, ink * (1 - tint), ink * tint, 0);
        gl.uniform1f(uni.uRadius!, radius * 2.0);
        gl.uniform1f(uni.uAspect!, this.aspect);
      });
      this.dye.swap();
    }
  }
  /** Two composed arcs of ink, like a slow stir already happened. */
  private seed() {
    const arc = (cx: number, cy: number, r: number, a0: number, sweep: number, dir: number) => {
      const steps = 40;
      for (let i = 0; i < steps; i++) {
        const a = a0 + (sweep * i) / steps; const rr = r * (1 + 0.1 * Math.sin(i * 1.7));
        const x = cx + (Math.cos(a) * rr) / this.aspect;
        const y = 1 - (cy + Math.sin(a) * rr);
        const vx = -Math.sin(a) * dir * 0.55; const vy = -Math.cos(a) * dir * 0.55;
        this.splat(x, y, vx * 320, vy * 320, 0.66 * (0.7 + 0.5 * Math.sin(i * 2.3 + 1) ** 2));
      }
    };
    arc(0.30, 0.52, 0.34, Math.PI * 0.95, Math.PI * 1.15, 1);
    arc(0.72, 0.50, 0.36, Math.PI * 1.55, Math.PI * 1.1, -1);
  }
  step(dt: number) {
    const gl = this.gl;
    const sim = this.vel.read;
    const tx: [number, number] = [1 / sim.w, 1 / sim.h];
    const base = (uni: Uniforms, t: Target) => {
      this.tex(uni, "uTex", 0, t);
      gl.uniform2f(uni.uTexel!, ...tx);
    };
    this.pass("curl", this.curlT, (uni) => base(uni, this.vel.read));
    this.pass("vorticity", this.vel.write, (uni) => {
      base(uni, this.vel.read);
      this.tex(uni, "uCurl", 1, this.curlT);
      gl.uniform1f(uni.uStrength!, 26);
      gl.uniform1f(uni.uDt!, dt);
    });
    this.vel.swap();
    this.pass("divergence", this.divT, (uni) => base(uni, this.vel.read));
    this.clear(this.pressure.read);
    for (let i = 0; i < 20; i++) {
      this.pass("pressure", this.pressure.write, (uni) => {
        base(uni, this.pressure.read);
        this.tex(uni, "uDiv", 1, this.divT);
      });
      this.pressure.swap();
    }
    this.pass("gradient", this.vel.write, (uni) => {
      base(uni, this.vel.read);
      this.tex(uni, "uPressure", 1, this.pressure.read);
    });
    this.vel.swap();
    const advect = (field: Double, dissipation: number, tintDecay: number, max: number) => {
      this.pass("advect", field.write, (uni) => {
        base(uni, field.read);
        this.tex(uni, "uVel", 1, this.vel.read);
        gl.uniform1f(uni.uDt!, dt);
        gl.uniform1f(uni.uDissipation!, dissipation);
        gl.uniform1f(uni.uTintDecay!, tintDecay);
        gl.uniform1f(uni.uMax!, max);
      });
      field.swap();
    };
    advect(this.vel, 0.5, 0, 1000);
    advect(this.dye, 0.17, 0.045, 2.2);
  }
  draw() {
    const gl = this.gl;
    gl.clearColor(0, 0, 0, 0);
    this.pass("display", null, (uni) => {
      this.tex(uni, "uTex", 0, this.dye.read);
      gl.uniform2f(uni.uTexel!, 1 / this.dye.read.w, 1 / this.dye.read.h);
      gl.uniform3f(uni.uInk!, ...this.opts.ink);
      gl.uniform3f(uni.uAccent!, ...this.opts.accent);
      gl.uniform1f(uni.uIntensity!, 0.55 + this.opts.intensity);
      gl.uniform1f(uni.uAlphaCap!, 0.2 + this.opts.intensity * 0.54);
    });
  }
  dispose() {
    // Never lose the context: a remount on the same canvas would get it back.
    const gl = this.gl;
    for (const d of [this.vel, this.dye, this.pressure])
      if (d) for (const t of [d.read, d.write]) {
        gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo);
      }
    for (const { prog } of this.programs.values()) gl.deleteProgram(prog);
  }
}
