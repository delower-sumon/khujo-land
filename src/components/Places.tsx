import { useMemo, type CSSProperties } from "react";
import { chunk, polyline } from "../lib/art";
import { ISLANDS, OUTLINE, RIVERS, project } from "../lib/bangladesh";
import { DistrictMap } from "./DistrictMap";

const DIGITS = "০১২৩৪৫৬৭৮৯";
const bn = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[+d]);

/** the graticule: every two degrees */
const LONGITUDES = [88, 90, 92];
const LATITUDES = [22, 24, 26];

export function Places() {
  const border = useMemo(() => chunk([...OUTLINE, OUTLINE[0]], 5), []);
  const land = useMemo(
    () => [OUTLINE, ...ISLANDS].map((ring) => `${polyline(ring)}Z`).join(""),
    [],
  );
  const rivers = useMemo(() => RIVERS.map((r) => ({ ...r, pieces: chunk(r.points, 4) })), []);

  return (
    <section className="places" aria-labelledby="places-title">
      <DistrictMap land={land}>
        <g className="map-grid">
          {LONGITUDES.map((lon) => {
            const [x] = project(lon, 26.75);
            return (
              <g key={lon}>
                <line x1={x} x2={x} y1={0} y2={620} />
                <text x={x + 3} y={10}>
                  {bn(lon)}° পূঃ
                </text>
              </g>
            );
          })}
          {LATITUDES.map((lat) => {
            const [, y] = project(87.7, lat);
            return (
              <g key={lat}>
                <line x1={0} x2={480} y1={y} y2={y} />
                <text x={3} y={y - 3}>
                  {bn(lat)}° উঃ
                </text>
              </g>
            );
          })}
        </g>

        <path className="map-fill" d={land} />

        <g className="map-rivers">
          {rivers.map((river, k) => (
            <g key={river.name + k} className={river.tier === "main" ? "map-river map-river--main" : "map-river"}>
              {river.pieces.map((pts, i) => (
                <path
                  key={i}
                  className="map-chunk"
                  style={{ "--i": i, "--start": `${1000 + k * 110}ms`, "--step": "55ms" } as CSSProperties}
                  d={polyline(pts)}
                />
              ))}
            </g>
          ))}
        </g>

        <g className="map-border">
          {border.map((pts, i) => (
            <path
              key={i}
              className="map-chunk"
              style={{ "--i": i, "--start": "200ms", "--step": "34ms" } as CSSProperties}
              d={polyline(pts)}
            />
          ))}
          {ISLANDS.map((ring, i) => (
            <path key={i} className="map-island" d={`${polyline(ring)}Z`} />
          ))}
        </g>
      </DistrictMap>

      <div className="places-copy">
        <h2 id="places-title" data-reveal>
          বাংলাদেশের প্রতিটি জায়গা,
          <br />
          প্রতিটি নাম,
          <br />
          প্রতিটি গল্পের খোঁজে।
        </h2>
      </div>
    </section>
  );
}
