import type {
  CardItem,
  CardShape,
  CardSize,
  CardType,
  PageDocument,
} from '../types/page';
import { DEFAULT_CANVAS_BG } from '../data/themes';

export const CANVAS_BASE_WIDTH = 960;
export const CANVAS_MIN_HEIGHT = 640;
export const CANVAS_PADDING = 24;
export const CARD_MIN_W = 120;
export const CARD_MIN_H = 72;
export const CIRCLE_MIN_SIZE = 136;
export const CIRCLE_MAX_SIZE = 340;
export const SNAP_THRESHOLD = 7;

export interface AlignmentGuide {
  axis: 'x' | 'y';
  pos: number;
  start: number;
  end: number;
}

export function getDefaultDimensions(
  type: CardType,
  size: CardSize,
  shape: CardShape = 'rect'
): { w: number; h: number } {
  if (shape === 'circle') {
    if (type === 'profile') return { w: 264, h: 264 };
    if (type === 'image') return { w: 220, h: 220 };
    if (type === 'qrcode') return { w: 204, h: 204 };
    return { w: 180, h: 180 };
  }

  if (type === 'section') {
    return { w: 460, h: 76 };
  }

  if (type === 'spacer') {
    return size === '1x1' ? { w: 180, h: 140 } : { w: 320, h: 120 };
  }

  if (type === 'profile') {
    switch (size) {
      case '4x1':
        return { w: 720, h: 164 };
      case '3x1':
        return { w: 580, h: 168 };
      case '2x1':
        return { w: 420, h: 160 };
      default:
        return { w: 400, h: 292 };
    }
  }

  if (type === 'image') {
    switch (size) {
      case '1x1':
        return { w: 210, h: 210 };
      case '1x2':
        return { w: 220, h: 320 };
      case '2x3':
        return { w: 340, h: 420 };
      case '2x2':
        return { w: 360, h: 300 };
      case '3x1':
        return { w: 540, h: 188 };
      case '4x1':
        return { w: 740, h: 200 };
      default:
        return { w: 340, h: 210 };
    }
  }

  if (type === 'note') {
    switch (size) {
      case '1x1':
        return { w: 210, h: 180 };
      case '2x2':
        return { w: 360, h: 272 };
      case '3x1':
        return { w: 520, h: 160 };
      case '4x1':
        return { w: 720, h: 152 };
      default:
        return { w: 340, h: 168 };
    }
  }

  if (type === 'qrcode') {
    return size === '2x2' ? { w: 260, h: 280 } : size === '2x1' ? { w: 310, h: 156 } : { w: 204, h: 204 };
  }

  switch (size) {
    case '1x1':
      return { w: 196, h: 156 };
    case '1x2':
      return { w: 216, h: 300 };
    case '2x2':
      return { w: 336, h: 268 };
    case '2x3':
      return { w: 336, h: 380 };
    case '3x1':
      return { w: 520, h: 148 };
    case '4x1':
      return { w: 720, h: 144 };
    case '2x1':
    default:
      return { w: 312, h: 148 };
  }
}

export function clampCardRect(
  x: number,
  y: number,
  w: number,
  h: number,
  shape: CardShape = 'rect'
): { x: number; y: number; w: number; h: number } {
  let nextW = Math.round(w);
  let nextH = Math.round(h);

  if (shape === 'circle') {
    const d = Math.max(CIRCLE_MIN_SIZE, Math.min(CIRCLE_MAX_SIZE, Math.round((nextW + nextH) / 2)));
    nextW = d;
    nextH = d;
  } else {
    nextW = Math.max(CARD_MIN_W, Math.min(CANVAS_BASE_WIDTH - 16, nextW));
    nextH = Math.max(CARD_MIN_H, Math.min(760, nextH));
  }

  const maxX = Math.max(0, CANVAS_BASE_WIDTH - nextW);
  const nextX = Math.max(0, Math.min(maxX, Math.round(x)));
  const nextY = Math.max(0, Math.round(y));

  return { x: nextX, y: nextY, w: nextW, h: nextH };
}

export function convertCardShape<T extends CardItem>(card: T, nextShape: CardShape): T {
  const currentShape: CardShape = card.shape || 'rect';
  if (currentShape === nextShape) return card;

  const baseW = card.w ?? getDefaultDimensions(card.type, card.size, currentShape).w;
  const baseH = card.h ?? getDefaultDimensions(card.type, card.size, currentShape).h;
  const baseX = card.x ?? 32;
  const baseY = card.y ?? 32;

  const centerX = baseX + baseW / 2;
  const centerY = baseY + baseH / 2;

  let targetW = baseW;
  let targetH = baseH;

  if (nextShape === 'circle') {
    const d = Math.max(
      CIRCLE_MIN_SIZE,
      Math.min(CIRCLE_MAX_SIZE, Math.round((baseW + baseH) / 2))
    );
    targetW = d;
    targetH = d;
  } else if (currentShape === 'circle') {
    const def = getDefaultDimensions(card.type, card.size, nextShape);
    targetW = def.w;
    targetH = def.h;
  }

  const rect = clampCardRect(
    centerX - targetW / 2,
    centerY - targetH / 2,
    targetW,
    targetH,
    nextShape
  );

  return {
    ...card,
    shape: nextShape,
    ...rect,
  };
}

/**
 * Figma-like Smart Guides snapping engine:
 * Checks edges (left/right/top/bottom) and centerlines against all other cards + canvas center.
 */
export function computeSmartSnap(
  movingId: string,
  candidate: { x: number; y: number; w: number; h: number },
  allCards: CardItem[],
  disableSnap = false
): { x: number; y: number; guides: AlignmentGuide[] } {
  if (disableSnap) {
    return { x: Math.round(candidate.x), y: Math.round(candidate.y), guides: [] };
  }

  const others = allCards.filter((c) => c.id !== movingId);
  const cLeft = candidate.x;
  const cCenterX = candidate.x + candidate.w / 2;
  const cRight = candidate.x + candidate.w;
  const cTop = candidate.y;
  const cCenterY = candidate.y + candidate.h / 2;
  const cBottom = candidate.y + candidate.h;

  let bestDx: number | null = null;
  let bestXDist = SNAP_THRESHOLD + 1;
  let guideX: AlignmentGuide | null = null;

  let bestDy: number | null = null;
  let bestYDist = SNAP_THRESHOLD + 1;
  let guideY: AlignmentGuide | null = null;

  // Canvas center & margins
  const canvasCenterX = CANVAS_BASE_WIDTH / 2;
  const centerDist = Math.abs(cCenterX - canvasCenterX);
  if (centerDist < bestXDist) {
    bestXDist = centerDist;
    bestDx = canvasCenterX - cCenterX;
    guideX = {
      axis: 'x',
      pos: canvasCenterX,
      start: Math.max(0, cTop - 28),
      end: cBottom + 28,
    };
  }

  for (const other of others) {
    const ox = other.x ?? 0;
    const oy = other.y ?? 0;
    const ow = other.w ?? 200;
    const oh = other.h ?? 140;
    const oLeft = ox;
    const oCenterX = ox + ow / 2;
    const oRight = ox + ow;
    const oTop = oy;
    const oCenterY = oy + oh / 2;
    const oBottom = oy + oh;

    const xChecks: [number, number][] = [
      [cLeft, oLeft],
      [cLeft, oRight],
      [cRight, oLeft],
      [cRight, oRight],
      [cCenterX, oCenterX],
      // 16px breathing gap snap
      [cLeft, oRight + 16],
      [cRight, oLeft - 16],
    ];

    for (const [src, target] of xChecks) {
      const dist = Math.abs(src - target);
      if (dist < bestXDist) {
        bestXDist = dist;
        bestDx = target - src;
        const linePos = target === oRight + 16 ? oRight : target === oLeft - 16 ? oLeft : target;
        guideX = {
          axis: 'x',
          pos: linePos,
          start: Math.min(cTop, oTop) - 12,
          end: Math.max(cBottom, oBottom) + 12,
        };
      }
    }

    const yChecks: [number, number][] = [
      [cTop, oTop],
      [cTop, oBottom],
      [cBottom, oTop],
      [cBottom, oBottom],
      [cCenterY, oCenterY],
      // 16px breathing gap snap
      [cTop, oBottom + 16],
      [cBottom, oTop - 16],
    ];

    for (const [src, target] of yChecks) {
      const dist = Math.abs(src - target);
      if (dist < bestYDist) {
        bestYDist = dist;
        bestDy = target - src;
        const linePos = target === oBottom + 16 ? oBottom : target === oTop - 16 ? oTop : target;
        guideY = {
          axis: 'y',
          pos: linePos,
          start: Math.min(cLeft, oLeft) - 12,
          end: Math.max(cRight, oRight) + 12,
        };
      }
    }
  }

  const guides: AlignmentGuide[] = [];
  const finalX = bestDx !== null ? Math.round(candidate.x + bestDx) : Math.round(candidate.x);
  const finalY = bestDy !== null ? Math.round(candidate.y + bestDy) : Math.round(candidate.y);

  if (guideX) guides.push(guideX);
  if (guideY) guides.push(guideY);

  return { x: finalX, y: finalY, guides };
}

function rectsOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
  gap = 16
): boolean {
  return !(
    a.x + a.w + gap <= b.x ||
    b.x + b.w + gap <= a.x ||
    a.y + a.h + gap <= b.y ||
    b.y + b.h + gap <= a.y
  );
}

export function findOpenSpot(
  cards: CardItem[],
  w: number,
  h: number
): { x: number; y: number } {
  const stepX = 32;
  const stepY = 32;
  const maxY = Math.max(
    CANVAS_MIN_HEIGHT,
    cards.reduce((acc, c) => Math.max(acc, (c.y ?? 0) + (c.h ?? 150)), 0) + 180
  );

  for (let y = CANVAS_PADDING; y <= maxY; y += stepY) {
    for (let x = CANVAS_PADDING; x <= CANVAS_BASE_WIDTH - w - CANVAS_PADDING; x += stepX) {
      const candidate = { x, y, w, h };
      const collides = cards.some((c) =>
        rectsOverlap(candidate, {
          x: c.x ?? 0,
          y: c.y ?? 0,
          w: c.w ?? 200,
          h: c.h ?? 140,
        })
      );
      if (!collides) {
        return { x, y };
      }
    }
  }

  const lowest = cards.reduce((acc, c) => Math.max(acc, (c.y ?? 0) + (c.h ?? 150)), CANVAS_PADDING);
  return { x: CANVAS_PADDING, y: lowest + 20 };
}

export function computeCanvasHeight(cards: CardItem[]): number {
  const lowest = cards.reduce((acc, c) => Math.max(acc, (c.y ?? 0) + (c.h ?? 150)), 0);
  return Math.max(CANVAS_MIN_HEIGHT, lowest + 96);
}

export function ensurePageDocument(doc: PageDocument): PageDocument {
  let cursorX = CANVAS_PADDING;
  let cursorY = CANVAS_PADDING;
  let rowHeight = 0;

  const cards = (Array.isArray(doc.cards) ? doc.cards : []).map((raw) => {
    const shape: CardShape =
      raw.shape === 'circle' || raw.shape === 'pill' ? raw.shape : 'rect';
    const defaults = getDefaultDimensions(raw.type, raw.size, shape);

    const hasPos =
      typeof raw.x === 'number' &&
      Number.isFinite(raw.x) &&
      typeof raw.y === 'number' &&
      Number.isFinite(raw.y);
    const hasDim =
      typeof raw.w === 'number' &&
      Number.isFinite(raw.w) &&
      typeof raw.h === 'number' &&
      Number.isFinite(raw.h);

    const w = hasDim ? raw.w! : defaults.w;
    const h = hasDim ? raw.h! : defaults.h;

    let x: number;
    let y: number;

    if (hasPos) {
      x = raw.x!;
      y = raw.y!;
    } else {
      if (cursorX + w > CANVAS_BASE_WIDTH - CANVAS_PADDING) {
        cursorX = CANVAS_PADDING;
        cursorY += rowHeight + 18;
        rowHeight = 0;
      }
      x = cursorX;
      y = cursorY;
      cursorX += w + 18;
      rowHeight = Math.max(rowHeight, h);
    }

    const rect = clampCardRect(x, y, w, h, shape);
    return {
      ...raw,
      ...rect,
      shape,
      align: raw.align === 'center' ? 'center' : 'left',
      pinned: Boolean(raw.pinned),
    } as CardItem;
  });

  return {
    ...doc,
    theme: {
      preset: doc.theme?.preset || 'cream',
      radius: doc.theme?.radius || 'rounded',
      cardStyle: doc.theme?.cardStyle || 'solid',
      fontStyle: doc.theme?.fontStyle || 'sans',
      hoverEffect: doc.theme?.hoverEffect || 'lift',
      pattern: doc.theme?.pattern ?? (doc.theme?.preset === 'cream' ? 'dots' : 'none'),
      layoutMode: doc.theme?.layoutMode || 'grid',
      canvasBg: {
        ...DEFAULT_CANVAS_BG,
        ...(doc.theme?.canvasBg || {}),
      },
    },
    cards,
  };
}
