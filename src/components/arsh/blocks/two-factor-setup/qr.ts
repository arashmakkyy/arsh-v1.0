// Minimal QR encoder: byte mode, error-correction level M, versions 1-10.
// Returns the module matrix (true = dark) without a quiet zone.
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x <<= 1;
  if (x & 0x100) x ^= 0x11d;
}
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]!;
const gfMul = (a: number, b: number) => (a && b ? EXP[(LOG[a] ?? 0) + (LOG[b] ?? 0)]! : 0);
// [total codewords, ec codewords per block, block group sizes (data cw each)]
const VERSIONS: Array<[number, number, number[]]> = [
  [26, 10, [16]], [44, 16, [28]], [70, 26, [44]], [100, 18, [32, 32]],
  [134, 24, [43, 43]], [172, 16, [27, 27, 27, 27]], [196, 18, [31, 31, 31, 31]],
  [242, 22, [38, 38, 39, 39]], [292, 22, [36, 36, 36, 37, 37]],
  [346, 26, [43, 43, 43, 43, 44]],
];
const ALIGN: number[][] = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const VERSION_INFO = [0, 0, 0, 0, 0, 0, 0x07c94, 0x085bc, 0x09a99, 0x0a4d3];
const REMAINDER = [0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMul(result[j] ?? 0, root);
      if (j + 1 < result.length) result[j] = (result[j] ?? 0) ^ (result[j + 1] ?? 0);
    }
    root = gfMul(root, 0x02);
  }
  return result;
}
function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() ?? 0);
    result.push(0);
    divisor.forEach((coef, i) => {
      result[i] = (result[i] ?? 0) ^ gfMul(coef, factor);
    });
  }
  return result;
}
function dataCodewords(bytes: Uint8Array, version: number): number[] {
  const [, , groups] = VERSIONS[version - 1]!;
  const capacity = groups.reduce((a, b) => a + b, 0);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, version >= 10 ? 16 : 8);
  for (const byte of bytes) push(byte, 8);
  const capacityBits = capacity * 8;
  push(0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8) bits.push(0);
  const result: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    result.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  }
  for (let pad = 0xec; result.length < capacity; pad ^= 0xec ^ 0x11) result.push(pad);
  return result;
}
function interleaved(bytes: Uint8Array, version: number): number[] {
  const [, ecLength, groups] = VERSIONS[version - 1]!;
  const data = dataCodewords(bytes, version);
  const divisor = rsDivisor(ecLength);
  const blocks: number[][] = [];
  const ecc: number[][] = [];
  let offset = 0;
  for (const size of groups) {
    const block = data.slice(offset, offset + size);
    offset += size;
    blocks.push(block);
    ecc.push(rsRemainder(block, divisor));
  }
  const result: number[] = [];
  const maxData = Math.max(...groups);
  for (let i = 0; i < maxData; i++) {
    for (const block of blocks) if (i < block.length) result.push(block[i]!);
  }
  for (let i = 0; i < ecLength; i++) {
    for (const block of ecc) result.push(block[i]!);
  }
  return result;
}
type Grid = Array<Array<boolean | null>>;
function baseGrid(version: number): Grid {
  const size = version * 4 + 17;
  const grid: Grid = Array.from({ length: size }, () => new Array<boolean | null>(size).fill(null));
  const set = (x: number, y: number, value: boolean) => {
    if (x >= 0 && x < size && y >= 0 && y < size) grid[y]![x] = value;
  };
  for (let i = 0; i < size; i++) {
    set(i, 6, i % 2 === 0);
    set(6, i, i % 2 === 0);
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, dist !== 2 && dist !== 4);
      }
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const centers = ALIGN[version - 1]!;
  for (const cy of centers) {
    for (const cx of centers) {
      if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }
  // Reserve format information cells (filled in once the mask is known).
  for (let i = 0; i <= 5; i++) set(8, i, false);
  set(8, 7, false); set(8, 8, false); set(7, 8, false);
  for (let i = 0; i <= 5; i++) set(i, 8, false);
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, false);
  for (let i = 0; i < 7; i++) set(8, size - 1 - i, false);
  set(8, size - 8, true); // dark module
  if (version >= 7) {
    const info = VERSION_INFO[version - 1]!;
    for (let i = 0; i < 18; i++) {
      const bit = ((info >>> i) & 1) === 1;
      set(Math.floor(i / 3), (i % 3) + size - 11, bit);
      set((i % 3) + size - 11, Math.floor(i / 3), bit);
    }
  }
  return grid;
}
const MASKS: Array<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];
function formatBits(mask: number): number {
  const data = mask; // EC level M indicator bits are 00.
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >>> 9) & 1) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}
function drawFormat(grid: Grid, mask: number) {
  const size = grid.length;
  const bits = formatBits(mask);
  const bit = (i: number) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) grid[i]![8] = bit(i);
  grid[7]![8] = bit(6);
  grid[8]![8] = bit(7);
  grid[8]![7] = bit(8);
  for (let i = 9; i < 15; i++) grid[8]![14 - i] = bit(i);
  for (let i = 0; i < 8; i++) grid[8]![size - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) grid[size - 15 + i]![8] = bit(i);
  grid[size - 8]![8] = true;
}
function penalty(grid: boolean[][]): number {
  const size = grid.length;
  let score = 0;
  const lines: boolean[][] = [];
  for (let i = 0; i < size; i++) {
    lines.push(grid[i]!);
    lines.push(grid.map((row) => row[i]!));
  }
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    for (let i = 0; i + 11 <= size; i++) {
      const window = line.slice(i, i + 11).map(Number).join("");
      if (window === "10111010000" || window === "00001011101") score += 40;
    }
  }
  for (let y = 0; y + 1 < size; y++) {
    for (let x = 0; x + 1 < size; x++) {
      const value = grid[y]![x];
      if (grid[y]![x + 1] === value && grid[y + 1]![x] === value && grid[y + 1]![x + 1] === value) score += 3;
    }
  }
  const dark = grid.flat().filter(Boolean).length;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}
export function encodeQr(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  let version = 1;
  while (version <= 10) {
    const capacity = VERSIONS[version - 1]![2].reduce((a, b) => a + b, 0);
    const headerBits = version >= 10 ? 20 : 12;
    if (headerBits + bytes.length * 8 <= capacity * 8) break;
    version++;
  }
  if (version > 10) throw new Error("Text too long for QR version 10");
  const codewords = interleaved(bytes, version);
  const bits: number[] = [];
  for (const byte of codewords) {
    for (let i = 7; i >= 0; i--) bits.push((byte >>> i) & 1);
  }
  for (let i = 0; i < REMAINDER[version - 1]!; i++) bits.push(0);
  let best: boolean[][] | null = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const grid = baseGrid(version);
    const size = grid.length;
    let index = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vertical = 0; vertical < size; vertical++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - vertical : vertical;
          if (grid[y]![x] === null) {
            let value = index < bits.length ? bits[index] === 1 : false;
            index++;
            if (MASKS[mask]!(x, y)) value = !value;
            grid[y]![x] = value;
          }
        }
      }
    }
    drawFormat(grid, mask);
    const filled = grid.map((row) => row.map((cell) => cell === true));
    const score = penalty(filled);
    if (score < bestScore) {
      bestScore = score;
      best = filled;
    }
  }
  return best ?? [];
}
