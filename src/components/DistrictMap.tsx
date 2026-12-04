import {
  useEffect, useRef, useState,
  type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode,
} from "react";
import { MAP_VIEWBOX, PLACES } from "../lib/bangladesh";
import districts from "../lib/districts.json";

type District = (typeof districts)[number];
type Readout = { district: District; x: number; y: number; below: boolean; keyboard: boolean };

const byCode = new Map(districts.map((district) => [district.code, district]));
const initial = districts.findIndex((district) => district.code === "BD3026");
const number = new Intl.NumberFormat("bn-BD");
const details = (district: District) =>
  `${district.division} বিভাগ · ${number.format(district.upazilas)}টি উপজেলা`;

export function DistrictMap({ land, children }: { land: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const [readout, setReadout] = useState<Readout | null>(null);
  const visible = readout !== null;

  useEffect(() => {
    if (!visible) return;
    const outside = (event: PointerEvent) => {
      if (!frame.current?.contains(event.target as Node)) setReadout(null);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setReadout(null);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [visible]);

  function show(district: District, pointer?: { clientX: number; clientY: number }) {
    const bounds = frame.current?.getBoundingClientRect();
    if (!bounds) return;
    const x = pointer ? (pointer.clientX - bounds.left) / bounds.width : district.x / 480;
    const y = pointer ? (pointer.clientY - bounds.top) / bounds.height : district.y / 620;
    const below = Math.min(y * bounds.height, bounds.top + y * bounds.height) < 100;
    setReadout({ district, x: x * 100, y: y * 100, below, keyboard: !pointer });
  }

  function inspect(event: MouseEvent<SVGSVGElement>) {
    const target = event.target instanceof Element ? event.target.closest("[data-district]") : null;
    const district = byCode.get(target?.getAttribute("data-district") ?? "");
    if (!district) setReadout(null);
    else if (district !== readout?.district || readout.keyboard) show(district, event);
  }

  function hover(event: ReactPointerEvent<SVGSVGElement>) {
    if (event.pointerType === "touch") return;
    // A relocated tooltip can change hit targets under a stationary cursor.
    // Only actual pointer movement should take over from keyboard navigation.
    if (lastPointer.current?.x === event.clientX && lastPointer.current.y === event.clientY) return;
    lastPointer.current = { x: event.clientX, y: event.clientY };
    inspect(event);
  }

  function navigate(event: KeyboardEvent<SVGSVGElement>) {
    const current = readout ? districts.indexOf(readout.district) : initial;
    let next = current;
    switch (event.key) {
      case "ArrowDown": case "ArrowRight": next = (current + 1) % districts.length; break;
      case "ArrowUp": case "ArrowLeft": next = (current - 1 + districts.length) % districts.length; break;
      case "Home": next = 0; break;
      case "End": next = districts.length - 1; break;
      case "Enter": case " ": break;
      default: return;
    }
    event.preventDefault();
    show(districts[next]);
  }

  return (
    <div
      className="map-wrap"
      ref={frame}
      data-inview
      onPointerLeave={(event) => {
        lastPointer.current = null;
        if (event.pointerType !== "touch" && !readout?.keyboard) setReadout(null);
      }}
    >
      <p className="sr-only" id="map-instructions">
        জেলার তথ্য দেখতে মানচিত্রে পয়েন্টার রাখুন বা স্পর্শ করুন। তীরচিহ্নের কী দিয়ে জেলা বদলান।
        তথ্য বন্ধ করতে Escape চাপুন।
      </p>
      <svg
        className="map"
        viewBox={MAP_VIEWBOX}
        role="listbox"
        tabIndex={0}
        aria-label="বাংলাদেশের ৬৪টি জেলার মানচিত্র"
        aria-describedby="map-instructions"
        aria-activedescendant={readout ? `district-${readout.district.code}` : undefined}
        onPointerMove={hover}
        onClick={inspect}
        onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) show(districts[initial]); }}
        onBlur={() => setReadout(null)}
        onKeyDown={navigate}
      >
        <metadata>
          District boundaries: Bangladesh Bureau of Statistics, via UN OCHA / HDX, CC BY 3.0 IGO.
          Projected and simplified from github.com/nuhil/bangladesh-geocode.
          https://creativecommons.org/licenses/by/3.0/igo/
        </metadata>
        <g aria-hidden="true">{children}</g>
        <defs>
          <clipPath id="district-land"><path d={land} /></clipPath>
        </defs>
        <g clipPath="url(#district-land)">
          {districts.map((district) => (
            <path
              key={district.code}
              id={`district-${district.code}`}
              className="district-region"
              data-district={district.code}
              d={district.path}
              fillRule="evenodd"
              role="option"
              aria-selected={readout?.district === district}
              aria-label={`${district.name} জেলা, ${details(district)}`}
            />
          ))}
        </g>
        <g className="map-places" aria-hidden="true">
          {PLACES.map((place, i) => (
            <g key={place.name} className="map-place" data-district={place.district} style={{ "--i": i } as CSSProperties}>
              <circle className="place-hit" cx={place.x} cy={place.y} r="6" />
              <circle cx={place.x} cy={place.y} r={place.label ? 2.2 : 1.4} />
              {place.label && (
                <text x={place.x + (place.anchor === "end" ? -6 : 6)} y={place.y} dy="0.35em" textAnchor={place.anchor}>
                  {place.name}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
      {readout && (
        <div
          className="district-note"
          role="tooltip"
          data-below={readout.below}
          style={{ "--point-x": `${readout.x}%`, "--point-y": `${readout.y}%` } as CSSProperties}
        >
          <p className="district-note-name">{readout.district.name} জেলা</p>
          <p className="district-note-detail">{details(readout.district)}</p>
        </div>
      )}
    </div>
  );
}