"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const HUB = { x: 520, y: 268, city: "Plainfield, IN", tag: "Hub" };

const STOPS = [
  { x: 120, y: 306, city: "Tracy, CA", r: 9, label: "start" },
  { x: 96, y: 344, city: "Ontario, CA", r: 6, label: "end" },
  { x: 372, y: 412, city: "Sanger, TX", r: 8, label: "start" },
  { x: 414, y: 366, city: "Denison, TX", r: 10, label: "end" },
  { x: 512, y: 176, city: "Kenosha, WI", r: 7, label: "start" },
  { x: 592, y: 148, city: "Port Huron, MI", r: 5, label: "end" },
  { x: 668, y: 240, city: "Perrysville, MD", r: 8, label: "start" },
  { x: 700, y: 318, city: "Statesville, NC", r: 6, label: "end" },
  { x: 618, y: 426, city: "Tifton, GA", r: 9, label: "end" },
];

function curve(s: { x: number; y: number }) {
  const mx = (HUB.x + s.x) / 2;
  const my = (HUB.y + s.y) / 2 - Math.abs(HUB.x - s.x) * 0.16;
  return `M ${HUB.x} ${HUB.y} Q ${mx} ${my} ${s.x} ${s.y}`;
}

export function RoutePlate() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = svg.current;
    if (!root) return;
    const paths = Array.from(root.querySelectorAll<SVGPathElement>(".rp-route"));
    const stops = Array.from(root.querySelectorAll<SVGGElement>(".rp-stop"));
    const labels = Array.from(root.querySelectorAll<SVGTextElement>(".rp-label"));
    for (const p of paths) {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    }
    gsap.set(stops, { opacity: 0, scale: 0.2, transformOrigin: "center" });
    gsap.set(labels, { opacity: 0 });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 55%", scrub: 0.8 },
      });
      tl.to(paths, { strokeDashoffset: 0, duration: 1, stagger: 0.06, ease: "none" })
        .to(stops, { opacity: 1, scale: 1, duration: 0.25, stagger: 0.04, ease: "back.out(2.2)" }, 0.15)
        .to(labels, { opacity: 1, duration: 0.3, stagger: 0.02 }, 0.35);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <figure className="relative">
      <div className="ed-frame relative overflow-hidden bg-[var(--paper-deep)]">
        <svg
          ref={svg}
          viewBox="0 0 800 500"
          role="img"
          aria-label="Schematic plate: a hub in Plainfield, Indiana, with measured dwell stops radiating to nine facilities across the country. Fixture data."
          className="block h-auto w-full"
        >
          {/* plate grid */}
          <g stroke="rgba(25,22,18,0.07)" strokeWidth="1">
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`v${i}`} x1={i * 72} y1="0" x2={i * 72} y2="500" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 66} x2="800" y2={i * 66} />
            ))}
          </g>

          <text x="34" y="40" className="ed-caps" fill="rgba(25,22,18,0.5)" fontSize="11" letterSpacing="2.4">
            Fig. 2 — Where the clock stops
          </text>
          <text x="766" y="474" textAnchor="end" fill="rgba(25,22,18,0.4)" fontSize="10" letterSpacing="2" fontFamily="var(--font-archivo), sans-serif">
            SCHEMATIC · FIXTURE FACILITIES
          </text>

          {/* routes */}
          <g fill="none" stroke="#6a2153" strokeWidth="1.3" strokeLinecap="round">
            {STOPS.map((s) => (
              <path key={s.city} className="rp-route" d={curve(s)} />
            ))}
          </g>

          {/* stops */}
          {STOPS.map((s) => (
            <g key={s.city} className="rp-stop">
              <circle cx={s.x} cy={s.y} r={s.r + 4} fill="none" stroke="rgba(106,33,83,0.35)" strokeWidth="1" />
              <circle cx={s.x} cy={s.y} r={s.r} fill="#fbf9f6" stroke="#6a2153" strokeWidth="1.4" />
              <circle cx={s.x} cy={s.y} r={1.6} fill="#6a2153" />
            </g>
          ))}

          {/* hub */}
          <g>
            <circle cx={HUB.x} cy={HUB.y} r="16" fill="none" stroke="rgba(106,33,83,0.3)" strokeWidth="1" />
            <circle cx={HUB.x} cy={HUB.y} r="6" fill="#6a2153" />
          </g>

          {/* labels */}
          <g
            fontFamily="var(--font-archivo), sans-serif"
            fontSize="9.5"
            letterSpacing="1.5"
            fill="rgba(25,22,18,0.62)"
          >
            {STOPS.map((s) => {
              const left = s.label === "start";
              return (
                <text
                  key={s.city}
                  className="rp-label"
                  x={left ? s.x + s.r + 10 : s.x - s.r - 10}
                  y={s.y + 3}
                  textAnchor={left ? "start" : "end"}
                >
                  {s.city.toUpperCase()}
                </text>
              );
            })}
            <text x={HUB.x} y={HUB.y - 32} textAnchor="middle" fill="#6a2153" fontWeight="600" letterSpacing="1.8">
              PLAINFIELD, IN — HUB
            </text>
          </g>

          {/* scale + key */}
          <g fontFamily="var(--font-archivo), sans-serif" fontSize="9" letterSpacing="1.6" fill="rgba(25,22,18,0.5)">
            <line x1="34" y1="452" x2="130" y2="452" stroke="rgba(25,22,18,0.4)" strokeWidth="1" />
            <line x1="34" y1="448" x2="34" y2="456" stroke="rgba(25,22,18,0.4)" strokeWidth="1" />
            <line x1="130" y1="448" x2="130" y2="456" stroke="rgba(25,22,18,0.4)" strokeWidth="1" />
            <text x="34" y="442">NOT TO SCALE</text>
            <circle cx="152" cy="449" r="4" fill="none" stroke="#6a2153" strokeWidth="1.2" />
            <text x="164" y="452">MEASURED DWELL STOP</text>
          </g>
        </svg>
      </div>
      <figcaption className="ed-caps mt-3 flex justify-between text-[0.6875rem] text-[var(--ink-faint)]">
        <span>A ledger drawn as a map</span>
        <span>Nine stops · one hub</span>
      </figcaption>
    </figure>
  );
}
