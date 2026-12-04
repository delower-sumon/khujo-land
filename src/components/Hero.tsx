import type { CSSProperties } from "react";
import { canopy, palm, reeds } from "../lib/art";
import { useNarrow } from "../hooks";

const WIDE = "0 0 1600 560";
const TALL = "0 0 480 560";
/** phones see the middle of the landscape */
const SHIFT = -560;

const FAR = canopy({ to: 1600, base: 322, bottom: 384, minH: 8, maxH: 26, minW: 44, maxW: 96, seed: 11 });
const MID = canopy({ to: 1600, base: 346, bottom: 384, minH: 14, maxH: 40, minW: 52, maxW: 118, seed: 23 });
const NEAR = canopy({
  to: 1600,
  base: 368,
  bottom: 384,
  minH: 6,
  maxH: 22,
  minW: 36,
  maxW: 104,
  seed: 37,
  wobble: 3,
});

const FAR_PALMS = [
  palm({ x: 606, y: 372, h: 62, lean: 8, seed: 3 }),
  palm({ x: 652, y: 373, h: 48, lean: -6, seed: 4 }),
  palm({ x: 968, y: 373, h: 56, lean: -8, seed: 5 }),
  palm({ x: 1016, y: 372, h: 70, lean: 10, seed: 6 }),
  palm({ x: 280, y: 372, h: 58, lean: -8, seed: 7 }),
  palm({ x: 1310, y: 372, h: 64, lean: 8, seed: 8 }),
];

const BANK_PALMS = [
  palm({ x: 300, y: 430, h: 122, lean: 16, seed: 21 }),
  palm({ x: 372, y: 450, h: 94, lean: -10, seed: 22 }),
  palm({ x: 56, y: 408, h: 108, lean: -14, seed: 23 }),
  palm({ x: 1296, y: 434, h: 116, lean: -16, seed: 24 }),
  palm({ x: 1228, y: 456, h: 88, lean: 10, seed: 25 }),
  palm({ x: 1548, y: 406, h: 104, lean: 12, seed: 26 }),
];

const REEDS = [
  { ...reeds({ from: -10, to: 270, base: 562, minH: 120, maxH: 215, count: 15, seed: 71 }), ox: 130, d: "0s" },
  {
    ...reeds({ from: 1340, to: 1610, base: 562, minH: 110, maxH: 200, count: 14, seed: 73 }),
    ox: 1475,
    d: "-2.4s",
  },
  { ...reeds({ from: 572, to: 652, base: 562, minH: 54, maxH: 112, count: 7, seed: 79 }), ox: 612, d: "-1.2s" },
  { ...reeds({ from: 962, to: 1038, base: 562, minH: 50, maxH: 104, count: 7, seed: 83 }), ox: 1000, d: "-3.6s" },
];

/** [x, y, length] — warm glints under the sun, pale ones across the river */
const GLINTS: [number, number, number, string][] = [
  [762, 388, 76, "#E0563A"],
  [812, 399, 54, "#E0563A"],
  [744, 413, 68, "#E0563A"],
  [800, 427, 96, "#E0563A"],
  [770, 443, 58, "#E0563A"],
  [826, 457, 46, "#E0563A"],
  [752, 471, 72, "#E0563A"],
  [806, 486, 40, "#E0563A"],
  [430, 412, 120, "#FBF8EF"],
  [1080, 432, 140, "#FBF8EF"],
  [560, 448, 70, "#FBF8EF"],
  [1010, 478, 80, "#FBF8EF"],
  [330, 470, 90, "#FBF8EF"],
  [1260, 404, 110, "#FBF8EF"],
];

const HULL =
  "M-8 -12Q8 8 42 11L120 11Q148 8 166 -16Q164 2 152 14Q138 26 114 27L46 27Q12 25 -8 -12Z";
const CABIN = "M50 11Q52 -15 80 -17Q108 -15 110 11Z";

function Palm({ p, color }: { p: (typeof FAR_PALMS)[number]; color: string }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round">
      <path d={p.trunk} strokeWidth={p.width * 1.3} />
      {p.leaves.map((d, i) => (
        <path key={i} d={d} strokeWidth={p.width} />
      ))}
    </g>
  );
}

/** A banyan: broad crown, short trunk. */
function Banyan({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g fill={color}>
      <path
        d={`M${x - 14} ${y + 60}C${x - 10} ${y + 40} ${x - 10} ${y + 28} ${x - 14} ${y + 14}H${x + 16}C${x + 12} ${y + 28} ${x + 12} ${y + 40} ${x + 18} ${y + 60}Z`}
      />
      <ellipse cx={x} cy={y} rx="108" ry="60" />
      <ellipse cx={x - 58} cy={y + 18} rx="62" ry="42" />
      <ellipse cx={x + 64} cy={y + 16} rx="64" ry="42" />
    </g>
  );
}

export function Hero() {
  const narrow = useNarrow();
  const viewBox = narrow ? TALL : WIDE;
  const shift = narrow ? SHIFT : 0;
  const layer = { viewBox, preserveAspectRatio: "xMidYMax slice" } as const;

  return (
    <section className="opening" data-inview aria-labelledby="opening-title">
      <div className="hero-aura" aria-hidden="true" />

      <div className="opening-copy">
        <h1 id="opening-title" className="opening-title hero-rise" style={{ "--i": 0 } as CSSProperties}>
          আমরা খুঁজে চলেছি,
          <br />
          কিছু গল্প{" "}
          <br className="mobile-break" />
          এখনো খুঁজে পাওয়া বাকি।
        </h1>
      </div>

      <div className="opening-scene" aria-hidden="true">
        {/* still landscape */}
        <svg className="scene-layer" {...layer}>
          <defs>
            <linearGradient id="h-sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#EE7B4E" />
              <stop offset="1" stopColor="#D4402B" />
            </linearGradient>
            <radialGradient id="h-glow">
              <stop offset="0" stopColor="#F2A46A" stopOpacity=".62" />
              <stop offset=".5" stopColor="#F2A46A" stopOpacity=".2" />
              <stop offset="1" stopColor="#F2A46A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="h-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#EAEAD8" />
              <stop offset=".4" stopColor="#D2DEC8" />
              <stop offset="1" stopColor="#9DBAA3" />
            </linearGradient>
            <linearGradient id="h-reflect" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E0563A" stopOpacity=".42" />
              <stop offset="1" stopColor="#E0563A" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="h-bank" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3B6B52" />
              <stop offset="1" stopColor="#173A2E" />
            </linearGradient>
          </defs>
          <g transform={`translate(${shift} 0)`}>
            <circle cx="800" cy="292" r="186" fill="url(#h-glow)" />
            <circle cx="800" cy="292" r="56" fill="url(#h-sun)" />

            <path d={FAR} fill="#CBD5BD" />
            <path d={MID} fill="#ABBF9F" />
            {FAR_PALMS.map((p, i) => (
              <Palm key={i} p={p} color="#84A683" />
            ))}
            <path d={NEAR} fill="#84A683" />

            <rect x="0" y="372" width="1600" height="188" fill="url(#h-water)" />
            <path d="M768 372H832L866 520H734Z" fill="url(#h-reflect)" />

            <path d="M0 404C110 400 250 414 350 444C420 466 470 500 520 560H0Z" fill="url(#h-bank)" />
            <path d="M1600 398C1490 396 1350 414 1250 446C1190 466 1140 500 1090 560H1600Z" fill="url(#h-bank)" />
            <Banyan x={150} y={356} color="#2C5A45" />
            <Banyan x={1450} y={352} color="#2C5A45" />
            {BANK_PALMS.map((p, i) => (
              <Palm key={i} p={p} color="#2C5A45" />
            ))}
          </g>
        </svg>

        <div className="hero-mist" />

        {/* light on the water */}
        <svg className="scene-layer" {...layer}>
          <g
            transform={`translate(${shift} 0)`}
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            {GLINTS.map(([x, y, len, color], i) => (
              <path
                key={i}
                className="shimmer"
                style={{ "--d": `${-i * 0.47}s` } as CSSProperties}
                d={`M${x} ${y}h${len}`}
                stroke={color}
              />
            ))}
          </g>
        </svg>

        {/* a country boat, drifting downstream */}
        <svg className="scene-layer" {...layer}>
          <g transform={`translate(${shift} 444)`}>
            <g className="hero-boat">
              <g transform="translate(0 41) scale(1 -1)" opacity=".16" fill="#0E2F25">
                <path d={HULL} />
                <path d={CABIN} />
              </g>
              <g fill="#0E2F25">
                <path d={HULL} />
                <path d={CABIN} />
                <path d="M129 11l2-23h4l2 23z" />
                <circle cx="133" cy="-16.5" r="3.7" />
              </g>
              <path
                d="M131 -6L173 31"
                stroke="#0E2F25"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>

        {/* three birds, far off */}
        <svg className="scene-layer" {...layer}>
          <g transform={`translate(${shift} 212)`}>
            <g
              className="hero-birds"
              fill="none"
              stroke="#2F5D47"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path className="bird" d="M0 0q-5 -6 -11 -1M0 0q5 -6 11 -1" />
              <path
                className="bird"
                style={{ "--d": "-0.4s" } as CSSProperties}
                d="M27 13q-4 -5 -9 -1M27 13q4 -5 9 -1"
              />
              <path
                className="bird"
                style={{ "--d": "-0.8s" } as CSSProperties}
                d="M-23 17q-4 -5 -9 -1M-23 17q4 -5 9 -1"
              />
            </g>
          </g>
        </svg>

        {/* kash reeds along the bank */}
        <svg className="scene-layer" {...layer}>
          <g transform={`translate(${shift} 0)`}>
            {REEDS.map((r, i) => (
              <g
                key={i}
                className="reeds"
                style={{ "--ox": `${r.ox}px`, "--d": r.d } as CSSProperties}
              >
                <g fill="none" stroke="#0A2119" strokeLinecap="round">
                  {r.blades.map((d, j) => (
                    <path key={`b${j}`} d={d} strokeWidth="2.6" />
                  ))}
                  {r.stems.map((d, j) => (
                    <path key={`s${j}`} d={d} strokeWidth="1.7" />
                  ))}
                </g>
                <g fill="#FBF8EF">
                  {r.plumes.map((d, j) => (
                    <path key={`p${j}`} d={d} />
                  ))}
                </g>
              </g>
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
