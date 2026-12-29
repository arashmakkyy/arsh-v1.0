/**
 * Paints a DOM subtree to a canvas by hand (backgrounds, borders, radii,
 * text, images, inline SVG icons). Box shadows, pseudo elements, and
 * cross-origin images are not painted. A foreignObject snapshot would taint
 * the canvas, so the texture could never reach WebGL — hence this painter.
 */
const MARK = "data-arsh-bh-target";

interface Painter {
  ctx: CanvasRenderingContext2D;
  rootRect: DOMRect;
  mode: "background" | "targets";
  pending: Array<Promise<void>>;
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function paintText(p: Painter, node: Text, parent: Element, alpha: number) {
  const text = node.textContent ?? "";
  if (!text.trim()) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  const rect = range.getBoundingClientRect();
  if (rect.width === 0) return;
  const cs = getComputedStyle(parent);
  const { ctx } = p;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = cs.font;
  ctx.fillStyle = cs.color;
  ctx.textBaseline = "alphabetic";
  const parentRect = parent.getBoundingClientRect();
  ctx.beginPath();
  ctx.rect(parentRect.x - p.rootRect.x, parentRect.y - p.rootRect.y, parentRect.width, parentRect.height);
  ctx.clip();
  const size = parseFloat(cs.fontSize) || 14;
  ctx.fillText(text, rect.x - p.rootRect.x, rect.y - p.rootRect.y + size * 0.82);
  ctx.restore();
}

function paintSvg(p: Painter, el: SVGSVGElement, rect: DOMRect, alpha: number) {
  const clone = el.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(rect.width));
  clone.setAttribute("height", String(rect.height));
  const color = getComputedStyle(el).color;
  let markup = new XMLSerializer().serializeToString(clone);
  markup = markup.replaceAll("currentColor", color);
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
  const { ctx } = p;
  const x = rect.x - p.rootRect.x;
  const y = rect.y - p.rootRect.y;
  p.pending.push(
    (async () => {
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, x, y, rect.width, rect.height);
        ctx.restore();
      } catch {
        /* icon not painted */
      } finally {
        URL.revokeObjectURL(url);
      }
    })(),
  );
}

function paintElement(p: Painter, el: Element, alpha: number, insideTarget: boolean) {
  const isTarget = el.hasAttribute(MARK);
  if (p.mode === "background" && isTarget) return;
  const cs = getComputedStyle(el);
  if (cs.display === "none") return;
  const ownAlpha = alpha * (parseFloat(cs.opacity) || 0);
  const rect = el.getBoundingClientRect();
  const paintSelf = p.mode === "background" || insideTarget || isTarget;
  const { ctx } = p;
  // Targets are visibility:hidden during release; paint them anyway.
  if (paintSelf && rect.width > 0 && rect.height > 0 && (cs.visibility !== "hidden" || insideTarget || isTarget)) {
    const x = rect.x - p.rootRect.x;
    const y = rect.y - p.rootRect.y;
    const radius = parseFloat(cs.borderTopLeftRadius) || 0;
    ctx.save();
    ctx.globalAlpha = ownAlpha;
    if (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") {
      ctx.fillStyle = cs.backgroundColor;
      rounded(ctx, x, y, rect.width, rect.height, radius);
      ctx.fill();
    }
    if (cs.backgroundImage && cs.backgroundImage !== "none" && cs.backgroundImage.includes("gradient")) {
      // Approximate gradient fills (avatar orbs) with a radial wash using the
      // first two colour stops.
      const stops = cs.backgroundImage.match(/(?:rgba?\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|#[0-9a-f]{3,8})/gi) ?? [];
      if (stops.length >= 2) {
        const grad = ctx.createRadialGradient(
          x + rect.width * 0.34, y + rect.height * 0.3, 1,
          x + rect.width / 2, y + rect.height / 2, rect.width * 0.72,
        );
        grad.addColorStop(0, stops[0] ?? "transparent");
        grad.addColorStop(1, stops[stops.length - 1] ?? "transparent");
        ctx.fillStyle = grad;
        rounded(ctx, x, y, rect.width, rect.height, radius);
        ctx.fill();
      }
    }
    const borderWidth = parseFloat(cs.borderTopWidth) || 0;
    if (borderWidth > 0 && cs.borderTopColor !== "rgba(0, 0, 0, 0)") {
      ctx.strokeStyle = cs.borderTopColor;
      ctx.lineWidth = borderWidth;
      rounded(ctx, x + borderWidth / 2, y + borderWidth / 2, rect.width - borderWidth, rect.height - borderWidth, radius);
      ctx.stroke();
    }
    ctx.restore();
    if (el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = ownAlpha;
      rounded(ctx, x, y, rect.width, rect.height, radius);
      ctx.clip();
      try {
        ctx.drawImage(el, x, y, rect.width, rect.height);
      } catch {
        /* cross-origin image not painted */
      }
      ctx.restore();
    }
    if (el instanceof SVGSVGElement) {
      paintSvg(p, el, rect, ownAlpha);
      return;
    }
  }
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (paintSelf) paintText(p, node as Text, el, ownAlpha);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      paintElement(p, node as Element, ownAlpha, insideTarget || isTarget);
    }
  }
}

export async function paintSubtree(
  root: HTMLElement,
  targets: Element[],
  mode: "background" | "targets",
  width: number,
  height: number,
  scale: number,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");
  ctx.scale(scale, scale);
  for (const t of targets) t.setAttribute(MARK, "1");
  const painter: Painter = { ctx, rootRect: root.getBoundingClientRect(), mode, pending: [] };
  try {
    paintElement(painter, root, 1, false);
  } finally {
    for (const t of targets) t.removeAttribute(MARK);
  }
  await Promise.all(painter.pending);
  return canvas;
}
