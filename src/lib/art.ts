/** Tiny deterministic helpers for the hand-built SVG landscapes. */

export const round = (n: number) => Math.round(n * 10) / 10;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Pt = [number, number];

/** A closed shape whose top edge is a row of rounded tree crowns. */
export function canopy(o: {
  from?: number;
  to: number;
  base: number;
  bottom: number;
  minH: number;
  maxH: number;
  minW: number;
  maxW: number;
  wobble?: number;
  /** a crown never grows taller than this share of its width */
  maxAspect?: number;
  /** scales crown height along the span (0 → 1) */
  falloff?: (t: number) => number;
  /** crowns hang below the base line instead of rising above it */
  down?: boolean;
  /** close the far end with a curve rather than a straight cut */
  roundEnd?: boolean;
  seed: number;
}) {
  const {
    from = 0,
    to,
    base,
    bottom,
    minH,
    maxH,
    minW,
    maxW,
    wobble = 6,
    maxAspect = 0.72,
    falloff,
    down = false,
    roundEnd = false,
    seed,
  } = o;
  const rnd = mulberry32(seed);
  const dir = down ? 1 : -1;
  let x = from;
  let d = `M${from} ${bottom}V${base}`;
  while (x < to - 0.5) {
    const w = Math.min(minW + rnd() * (maxW - minW), to - x);
    const reach = falloff ? falloff((x + w / 2 - from) / (to - from)) : 1;
    const h = Math.min(minH + rnd() * (maxH - minH), w * maxAspect) * reach;
    const y0 = base + dir * rnd() * wobble;
    const y1 = base + dir * rnd() * wobble;
    d += `L${round(x)} ${round(y0)}Q${round(x + w / 2)} ${round(base + dir * h * 2)} ${round(x + w)} ${round(y1)}`;
    x += w;
  }
  const close = roundEnd
    ? `Q${round(to + 46)} ${round(base - (base - bottom) * 0.12)} ${round(to + 6)} ${bottom}`
    : `V${bottom}`;
  return `${d}${close}Z`;
}

/**
 * A forest edge: a rolling skyline (sum of sines) finished with small leafy
 * arcs, so it reads as a mass of trees rather than a row of domes.
 */
export function treeline(o: {
  from?: number;
  to: number;
  base: number;
  bottom: number;
  amp: number;
  minW?: number;
  maxW?: number;
  bump?: number;
  /** scales the skyline along the span (0 → 1) */
  falloff?: (t: number) => number;
  seed: number;
}) {
  const { from = 0, to, base, bottom, amp, minW = 26, maxW = 54, bump = 12, falloff, seed } = o;
  const rnd = mulberry32(seed);
  const p1 = rnd() * 6.283;
  const p2 = rnd() * 6.283;
  const p3 = rnd() * 6.283;
  const noise = (x: number) =>
    0.5 + 0.5 * (Math.sin(x / 170 + p1) * 0.5 + Math.sin(x / 77 + p2) * 0.3 + Math.sin(x / 37 + p3) * 0.2);
  const height = (x: number) => {
    const t = (x - from) / (to - from);
    return amp * noise(x) * (falloff ? falloff(t) : 1);
  };

  let x = from;
  let d = `M${from} ${bottom}V${round(base - height(from))}`;
  while (x < to - 0.5) {
    const w = Math.min(minW + rnd() * (maxW - minW), to - x);
    const x1 = x + w;
    const ry = (0.45 + rnd() * 0.55) * bump;
    d += `A${round(w / 2)} ${round(ry)} 0 0 1 ${round(x1)} ${round(base - height(x1))}`;
    x = x1;
  }
  return `${d}V${bottom}Z`;
}

/** Coconut palm: a leaning trunk plus drooping fronds. */
export function palm(o: { x: number; y: number; h: number; lean?: number; seed: number; fronds?: number }) {
  const { x, y, h, lean = 0, seed, fronds = 9 } = o;
  const rnd = mulberry32(seed);
  const tx = x + lean;
  const ty = y - h;
  const trunk = `M${x} ${y}Q${round(x + lean * 0.15)} ${round(y - h * 0.55)} ${round(tx)} ${round(ty)}`;
  const leaves: string[] = [];
  for (let i = 0; i < fronds; i++) {
    const a = ((-118 + (236 * i) / (fronds - 1)) * Math.PI) / 180;
    const len = h * 0.36 * (0.82 + rnd() * 0.36);
    const dx = Math.sin(a);
    const dy = -Math.cos(a);
    const ex = tx + dx * len;
    const ey = ty + dy * len + len * 0.3;
    const cx = tx + dx * len * 0.55;
    const cy = ty + dy * len * 0.55 - len * 0.2;
    leaves.push(`M${round(tx)} ${round(ty)}Q${round(cx)} ${round(cy)} ${round(ex)} ${round(ey)}`);
  }
  return { trunk, leaves, width: Math.max(1.8, h * 0.03) };
}

/** Kash reeds: arching stems tipped with white plumes. */
export function reeds(o: {
  from: number;
  to: number;
  base: number;
  minH: number;
  maxH: number;
  count: number;
  seed: number;
}) {
  const { from, to, base, minH, maxH, count, seed } = o;
  const rnd = mulberry32(seed);
  const stems: string[] = [];
  const plumes: string[] = [];
  const blades: string[] = [];
  for (let i = 0; i < count; i++) {
    const bx = from + ((i + rnd() * 0.8) / count) * (to - from);
    const h = minH + rnd() * (maxH - minH);
    const lean = (rnd() - 0.5) * h * 0.55;
    const tx = bx + lean;
    const ty = base - h;
    const cx = bx + lean * 0.12;
    const cy = base - h * 0.62;
    stems.push(`M${round(bx)} ${base}Q${round(cx)} ${round(cy)} ${round(tx)} ${round(ty)}`);

    // plume follows the stem's direction at the tip
    const vx = tx - cx;
    const vy = ty - cy;
    const vl = Math.hypot(vx, vy) || 1;
    const dx = vx / vl;
    const dy = vy / vl;
    const pl = 20 + rnd() * 16;
    const hw = 3.2 + rnd() * 1.6;
    const mx = tx + dx * pl * 0.5;
    const my = ty + dy * pl * 0.5;
    const ex = tx + dx * pl;
    const ey = ty + dy * pl + pl * 0.12;
    plumes.push(
      `M${round(tx)} ${round(ty)}Q${round(mx - dy * hw * 2)} ${round(my + dx * hw * 2)} ${round(ex)} ${round(ey)}` +
        `Q${round(mx + dy * hw * 2)} ${round(my - dx * hw * 2)} ${round(tx)} ${round(ty)}Z`,
    );

    if (rnd() > 0.35) {
      const bh = h * (0.45 + rnd() * 0.3);
      const bl = (rnd() - 0.5) * bh * 1.1;
      blades.push(
        `M${round(bx + 4)} ${base}Q${round(bx + bl * 0.15)} ${round(base - bh * 0.7)} ${round(bx + bl)} ${round(base - bh)}`,
      );
    }
  }
  return { stems, plumes, blades };
}

export function polyline(points: Pt[]) {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${round(x)} ${round(y)}`).join("");
}

/** Split a polyline into short pieces so each can fade in on its own. */
export function chunk(points: Pt[], size: number): Pt[][] {
  const out: Pt[][] = [];
  for (let i = 0; i < points.length - 1; i += size) {
    out.push(points.slice(i, Math.min(i + size + 1, points.length)));
  }
  return out;
}
