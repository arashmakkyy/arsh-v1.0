
export const EMPTY = 0;
export const STUCK = 1;
export const LOOSE = 2;
interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  shade: number;
}
export class SandEngine {
  cols = 0;
  rows = 0;
  state = new Uint8Array(0);
  shade = new Uint8Array(0);
  private mask: Uint8Array = new Uint8Array(0);
  private projectiles: Projectile[] = [];
  private variantCount = 24;
    private collapseFrames = 0;
  private frame = 0;
  resize(cols: number, rows: number) {
    this.cols = Math.max(8, cols);
    this.rows = Math.max(8, rows);
    this.state = new Uint8Array(this.cols * this.rows);
    this.shade = new Uint8Array(this.cols * this.rows);
    this.mask = new Uint8Array(this.cols * this.rows);
    this.projectiles = [];
  }
  setMask(mask: Uint8Array) {
    this.mask = mask;
  }
    fillInstant() {
    for (let i = 0; i < this.state.length; i++) {
      if (this.mask[i]) {
        if (this.state[i] === EMPTY) this.shade[i] = this.randomShade();
        this.state[i] = STUCK;
      } else if (this.state[i] === STUCK) {
        this.state[i] = EMPTY;
      }
    }
    this.projectiles = [];
  }
    collapse() {
    for (let i = 0; i < this.state.length; i++) {
      if (this.state[i] === STUCK) this.state[i] = LOOSE;
    }
    this.collapseFrames = 36;
  }
  missingCount() {
    let n = 0;
    for (let i = 0; i < this.state.length; i++) {
      if (this.mask[i] && this.state[i] === EMPTY) n++;
    }
    return n;
  }
  looseOutsideCount() {
    let n = 0;
    for (let i = 0; i < this.state.length; i++) {
      if (!this.mask[i] && this.state[i] === LOOSE) n++;
    }
    return n;
  }
  get busy() {
    return this.projectiles.length > 0 || this.collapseFrames > 0;
  }
  get settled() {
    if (this.busy) return false;
    for (let i = 0; i < this.state.length; i++) {
      if (this.state[i] === LOOSE) return false;
      if (this.mask[i] && this.state[i] === EMPTY) return false;
    }
    return true;
  }
  private randomShade() {
    return (Math.random() * this.variantCount) | 0;
  }
    pour(budget: number) {
    if (budget <= 0) return;
    let spawned = 0;
    let guard = budget * 30;
    while (spawned < budget && guard-- > 0) {
      const i = (Math.random() * this.state.length) | 0;
      if (this.mask[i] && this.state[i] === EMPTY) {
        this.state[i] = LOOSE;
        this.shade[i] = this.randomShade();
        spawned++;
      }
    }
  }
    dig(cx: number, cy: number, radius: number, vx: number, vy: number) {
    const r2 = radius * radius;
    const x0 = Math.max(0, Math.floor(cx - radius));
    const x1 = Math.min(this.cols - 1, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const y1 = Math.min(this.rows - 1, Math.ceil(cy + radius));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const i = y * this.cols + x;
        if (this.state[i] === EMPTY) continue;
        const falloff = 1 - Math.sqrt(d2) / radius;
        if (Math.random() > 0.55 + falloff * 0.45) continue;
        if (this.projectiles.length < 2600) {
          const spread = 0.6 + Math.random() * 0.9;
          this.projectiles.push({
            x,
            y,
            vx: vx * 0.34 * spread + dx * 0.16 * Math.random(),
            vy: vy * 0.34 * spread - 1.1 - Math.random() * 1.3,
            shade: this.shade[i] ?? 0,
          });
        }
        this.state[i] = EMPTY;
      }
    }
  }
    drift(budget: number) {
    let removed = 0;
    let guard = budget * 40;
    while (removed < budget && guard-- > 0) {
      const i = (Math.random() * this.state.length) | 0;
      if (this.mask[i] || this.state[i] !== LOOSE) continue;
      const above = i - this.cols;
      if (above >= 0 && this.state[above] !== EMPTY) continue;
      this.state[i] = EMPTY;
      removed++;
    }
  }
  step() {
    this.frame++;
    if (this.collapseFrames > 0) this.collapseFrames--;
    this.stepProjectiles();
    this.stepAutomaton();
  }
  private stepProjectiles() {
    const next: Projectile[] = [];
    for (const p of this.projectiles) {
      p.vy = Math.min(p.vy + 0.32, 7);
      p.vx *= 0.995;
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx) * 0.4; }
      if (p.x > this.cols - 1) { p.x = this.cols - 1; p.vx = -Math.abs(p.vx) * 0.4; }
      const gx = Math.round(p.x);
      const gy = Math.round(p.y);
      if (gy >= this.rows - 1) {
        this.deposit(gx, this.rows - 1, p.shade);
        continue;
      }
      const below = (gy + 1) * this.cols + gx;
      if (p.vy > 0 && gy >= 0 && this.state[below] !== EMPTY) {
        this.deposit(gx, gy, p.shade);
        continue;
      }
      next.push(p);
    }
    this.projectiles = next;
  }
  private deposit(x: number, y: number, shade: number) {
    let yy = Math.min(y, this.rows - 1);
    while (yy >= 0 && this.state[yy * this.cols + x] !== EMPTY) yy--;
    if (yy < 0) return;
    const i = yy * this.cols + x;
    this.state[i] = LOOSE;
    this.shade[i] = shade;
  }
  private stepAutomaton() {
    const { cols, rows, state, mask } = this;
    const leftFirst = this.frame % 2 === 0;
    for (let y = rows - 2; y >= 0; y--) {
      const rowOff = y * cols;
      for (let n = 0; n < cols; n++) {
        const x = leftFirst ? n : cols - 1 - n;
        const i = rowOff + x;
        if (state[i] !== LOOSE) continue;
        const below = i + cols;
        const inMask = mask[i] === 1;
        if (state[below] === EMPTY && (!inMask || mask[below] === 1 || this.collapseFrames > 0)) {
          this.move(i, below);
          continue;
        }
        const dir = Math.random() < 0.5 ? 1 : -1;
        let slid = false;
        for (const d of [dir, -dir]) {
          const nx = x + d;
          if (nx < 0 || nx >= cols) continue;
          const diag = below + d;
          const side = i + d;
          if (state[diag] === EMPTY && state[side] === EMPTY &&
              (!inMask || mask[diag] === 1 || this.collapseFrames > 0)) {
            this.move(i, diag);
            slid = true;
            break;
          }
        }
        if (slid) continue;
        if (inMask && this.collapseFrames === 0) state[i] = STUCK;
      }
    }
    if (this.collapseFrames === 0) {
      const off = (rows - 1) * cols;
      for (let x = 0; x < cols; x++) {
        const i = off + x;
        if (state[i] === LOOSE && mask[i] === 1) state[i] = STUCK;
      }
    }
  }
  private move(from: number, to: number) {
    this.state[to] = LOOSE;
    this.shade[to] = this.shade[from] ?? 0;
    this.state[from] = EMPTY;
  }
    render(image: ImageData, variants: Uint8ClampedArray[]) {
    const data = image.data;
    data.fill(0);
    for (let i = 0; i < this.state.length; i++) {
      if (this.state[i] === EMPTY) continue;
      const v = variants[this.shade[i] ?? 0];
      if (!v) continue;
      const o = i * 4;
      data[o] = v[0] ?? 0;
      data[o + 1] = v[1] ?? 0;
      data[o + 2] = v[2] ?? 0;
      data[o + 3] = 255;
    }
    for (const p of this.projectiles) {
      const gx = Math.round(p.x);
      const gy = Math.round(p.y);
      if (gx < 0 || gx >= this.cols || gy < 0 || gy >= this.rows) continue;
      const v = variants[p.shade];
      if (!v) continue;
      const o = (gy * this.cols + gx) * 4;
      data[o] = v[0] ?? 0;
      data[o + 1] = v[1] ?? 0;
      data[o + 2] = v[2] ?? 0;
      data[o + 3] = 255;
    }
  }
}
