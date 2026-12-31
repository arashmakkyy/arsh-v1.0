export interface ShapeState {
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  rotate: number;
  fill: "accent" | "surface";
  opacity: number;
}

export interface LineState {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  accent: boolean;
  opacity: number;
}

export interface StepScene {
  title: string;
  description: string;
  sceneLabel: string;
  shapes: ShapeState[];
  lines: LineState[];
  trail: string;
  trailOpacity: number;
  checkOpacity: number;
}

const s = (
  x: number, y: number, w: number, h: number, rx: number,
  rotate: number, fill: ShapeState["fill"], opacity = 1,
): ShapeState => ({ x, y, w, h, rx, rotate, fill, opacity });

const l = (
  x1: number, y1: number, x2: number, y2: number, accent = false, opacity = 1,
): LineState => ({ x1, y1, x2, y2, accent, opacity });

export const STEPS: StepScene[] = [
  {
    title: "Create your first workspace",
    description: "Keep project files and feedback together.",
    sceneLabel: "An open, empty folder with a plus sign above it",
    shapes: [
      s(120, 62, 44, 22, 8, 0, "accent"),
      s(160, 108, 136, 88, 12, 0, "accent"),
      s(112, 12, 44, 56, 8, -18, "surface", 0),
      s(166, 0, 44, 56, 8, 6, "surface", 0),
      s(214, 12, 44, 56, 8, 20, "surface", 0),
      s(294, 6, 44, 56, 8, 30, "surface", 0),
      s(160, 122, 144, 64, 12, 0, "surface"),
    ],
    lines: [l(148, 114, 172, 114), l(151, 36, 169, 36, true), l(160, 27, 160, 45, true)],
    trail: "M226 30C226 30 226 30 226 30",
    trailOpacity: 0,
    checkOpacity: 0,
  },
  {
    title: "Add your files",
    description: "Drop in documents, spreadsheets and PDFs. Folio keeps every version.",
    sceneLabel: "Files dropping into an open folder",
    shapes: [
      s(120, 62, 44, 22, 8, 0, "accent"),
      s(160, 108, 136, 88, 12, 0, "accent"),
      s(134, 80, 56, 72, 8, -10, "surface"),
      s(158, 74, 56, 72, 8, -2, "surface"),
      s(184, 80, 56, 72, 8, 9, "surface"),
      s(258, 38, 48, 60, 8, 16, "surface"),
      s(160, 122, 144, 64, 12, 0, "surface"),
    ],
    lines: [
      l(250, 16.9, 276, 24.5),
      l(247.4, 25.6, 269.6, 32),
      l(244.9, 34.7, 261.5, 39.5),
    ],
    trail: "M226 30C214 13 198 13 190 30",
    trailOpacity: 1,
    checkOpacity: 0,
  },
  {
    title: "Review together in one copy",
    description: "Invite teammates to comment on the same draft.",
    sceneLabel: "Three teammates around a shared document",
    shapes: [
      s(160, 58, 40, 34, 16, 0, "surface"),
      s(160, 27, 22, 22, 11, 0, "surface"),
      s(88, 128, 46, 40, 20, 0, "surface"),
      s(88, 90, 28, 28, 14, 0, "surface"),
      s(232, 128, 46, 40, 20, 0, "surface"),
      s(232, 90, 28, 28, 14, 0, "surface"),
      s(160, 106, 72, 88, 10, 0, "surface"),
    ],
    lines: [l(138, 82, 174, 82), l(138, 94, 166, 94, true), l(138, 106, 178, 106)],
    trail: "M214 82C204 64 184 66 173 92",
    trailOpacity: 1,
    checkOpacity: 0,
  },
  {
    title: "You’re ready to go",
    description: "Your workspace has four files and two teammates.",
    sceneLabel: "A finished badge with a check mark",
    shapes: [
      s(146, 156, 22, 52, 6, 16, "surface"),
      s(174, 156, 22, 52, 6, -16, "surface"),
      s(160, 92, 108, 108, 54, 0, "accent"),
      s(160, 92, 20, 20, 10, 0, "surface", 0),
      s(160, 92, 20, 20, 10, 0, "surface", 0),
      s(160, 92, 20, 20, 10, 0, "surface", 0),
      s(160, 92, 84, 84, 42, 0, "surface"),
    ],
    lines: [l(103.5, 44.7, 110.5, 50.5), l(160, 18, 160, 28), l(216.5, 44.7, 209.5, 50.5)],
    trail: "M160 92C160 92 160 92 160 92",
    trailOpacity: 0,
    checkOpacity: 1,
  },
];
