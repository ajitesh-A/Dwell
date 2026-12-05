"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import * as THREE from "three";

const ROWS = [
  {
    n: "01",
    title: "Contract Intelligence",
    note: "Parsed, cited, auditable",
    body: "Rate confirmations read into the terms that govern a wait — free time, clock start, rate, cap — with the clause and page kept beside every value.",
  },
  {
    n: "02",
    title: "Dwell Detection",
    note: "Measured on site",
    body: "Gate timestamps and ELD logs establish time on the dock. The billable window is evidence, never an estimate.",
  },
  {
    n: "03",
    title: "Deterministic Drafting",
    note: "Arithmetic, not AI",
    body: "Claims assembled with their full evidence ledger. A deterministic engine computes the money; the model only reads and writes.",
  },
  {
    n: "04",
    title: "The Human Send-off",
    note: "A person in command",
    body: "Drafts wait in an approval queue. Approving is a human decision, and sending is a separate, confirmed step.",
  },
];

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform vec2 uSize;
  uniform sampler2D uTex;
  uniform float uOpacity;
  uniform float uVel;
  uniform float uTime;
  uniform float uDpr;

  void main() {
    vec2 px = vUv * uRes;
    vec2 halfSize = uSize * 0.5;
    float R = 3.0 * uDpr;

    vec2 q = abs(px - uMouse) - halfSize + vec2(R);
    float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - R;
    float mask = 1.0 - smoothstep(-1.0 * uDpr, 1.0 * uDpr, dist);

    vec2 p = (px - uMouse) / halfSize * 0.5;
    vec2 texUv = p + 0.5;

    float rip = sin(texUv.y * 7.0 + uTime * 1.6) * 0.014 + sin(texUv.x * 5.0 - uTime * 1.1) * 0.008;
    vec2 duv = texUv + vec2(rip * (0.3 + abs(uVel)), 0.0);

    float shift = 0.0015 + abs(uVel) * 0.005;
    float r = texture2D(uTex, duv + vec2(shift, 0.0)).r;
    float g = texture2D(uTex, duv).g;
    float b = texture2D(uTex, duv - vec2(shift, 0.0)).b;
    vec3 col = vec3(r, g, b);

    col *= 1.0 - 0.10 * smoothstep(0.42, 0.72, length(p));

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;

export function ServicesIndex() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sectionEl = wrap.current;
    const canvasEl = canvas.current;
    if (!sectionEl || !canvasEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.innerWidth < 768) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true });
    } catch {
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(-9999, -9999) },
      uSize: { value: new THREE.Vector2(360 * dpr, 250 * dpr) },
      uTex: { value: null as THREE.Texture | null },
      uOpacity: { value: 0 },
      uVel: { value: 0 },
      uTime: { value: 0 },
      uDpr: { value: dpr },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    scene.add(mesh);

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      uniforms.uRes.value.set(window.innerWidth * dpr, window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    // Generate each row's plate from paper and ink — no photographs.
    let textures: THREE.Texture[] = [];
    let disposed = false;
    let raf = 0;
    let painted = false;

    const state = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      tx: window.innerWidth / 2,
      ty: window.innerHeight / 2,
      vel: 0,
      opacity: 0,
      target: 0,
    };

    document.fonts?.ready.then(() => {
      if (disposed) return;
      textures = ROWS.map((_, i) => makePlate(i));
      uniforms.uTex.value = textures[0];
    });

    let last = performance.now();
    const loop = (now: number) => {
      uniforms.uTime.value += Math.min((now - last) / 1000, 0.05);
      last = now;
      state.x += (state.tx - state.x) * 0.16;
      state.y += (state.ty - state.y) * 0.16;
      const dx = state.tx - state.x;
      state.vel += (dx * 0.06 - state.vel) * 0.12;
      state.opacity += (state.target - state.opacity) * 0.12;
      uniforms.uOpacity.value = Math.max(0, Math.min(1, state.opacity));
      uniforms.uVel.value = Math.max(-0.6, Math.min(0.6, state.vel));
      uniforms.uMouse.value.set(state.x * dpr, (window.innerHeight - state.y) * dpr);

      if (uniforms.uTex.value && state.opacity > 0.01) {
        if (canvasEl.style.opacity !== "1") canvasEl.style.opacity = "1";
        if (canvasEl.style.visibility !== "visible") canvasEl.style.visibility = "visible";
        renderer.render(scene, camera);
        painted = true;
      } else if (painted) {
        // Clear and retire the layer so no frame survives the fade-out.
        renderer.clear();
        canvasEl.style.opacity = "0";
        canvasEl.style.visibility = "hidden";
        painted = false;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // One pointermove drives everything: position, active plate, visibility.
    const onMove = (e: PointerEvent) => {
      state.tx = e.clientX;
      state.ty = e.clientY;
      const row = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-plate]");
      const i = row ? Number(row.dataset.plate) : -1;
      if (i >= 0 && textures[i]) {
        uniforms.uTex.value = textures[i];
        state.target = 1;
      } else {
        state.target = 0;
      }
    };
    const hide = () => {
      // Retire immediately — a floating plate mid-scroll reads as a smudge.
      state.target = 0;
      state.opacity = 0;
      uniforms.uOpacity.value = 0;
      renderer.clear();
      canvasEl.style.opacity = "0";
      canvasEl.style.visibility = "hidden";
      painted = false;
    };
    canvasEl.style.visibility = "hidden";

    sectionEl.addEventListener("pointermove", onMove, { passive: true });
    sectionEl.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", hide);
      sectionEl.removeEventListener("pointermove", onMove);
      sectionEl.removeEventListener("pointerleave", hide);
      textures.forEach((t) => t.dispose());
      mesh.geometry.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section id="services" ref={wrap} className="relative scroll-mt-16">
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 hidden h-full w-full md:block"
      />
      <div className="mx-auto max-w-7xl px-6 pt-24 md:px-10 md:pt-32">
        <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-4">
          <p className="ed-caps text-[var(--ink-soft)]">02 — Services</p>
          <p className="ed-caps text-[var(--ink-faint)]">Four quiet instruments</p>
        </div>

        <div className="mt-6 md:mt-10">
          {ROWS.map((row, i) => (
            <div
              key={row.n}
              data-plate={i}
              className="group cursor-default border-b border-[var(--rule)]"
            >
              <div className="grid grid-cols-[2.6rem_1fr] items-baseline gap-x-4 py-7 md:grid-cols-[3.4rem_1fr_auto] md:gap-x-8 md:py-9">
                <span className="ed-figure text-[0.78rem] text-[var(--ink-faint)] transition-colors duration-300 group-hover:text-[var(--plum)]">
                  {row.n}
                </span>
                <h3 className="ed-display text-[clamp(1.65rem,3.6vw,3rem)] transition-[color,transform] duration-500 ease-out group-hover:translate-x-1.5 group-hover:text-[var(--plum)]">
                  {row.title}
                </h3>
                <span className="ed-caps hidden text-[0.6875rem] text-[var(--ink-faint)] md:block">{row.note}</span>
              </div>
              <p className="-mt-2 max-w-[54ch] pb-7 pl-[3rem] text-[0.95rem] leading-[1.7] font-light text-[var(--ink-soft)] md:pb-9 md:pl-[4.2rem] md:text-[1rem]">
                {row.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-4">
          <p className="max-w-[46ch] text-[0.95rem] italic text-[var(--ink-soft)]">
            Each one is already built into the preview — nothing here is a
            diagram of a future feature.
          </p>
          <Link href="/dashboard" className="ed-caps ed-link text-[var(--plum)]">
            Walk the dashboard →
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ——— Generated plates: paper, ink, one plum ——— */

function makePlate(i: number): THREE.Texture {
  const w = 720;
  const h = 500;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const paper = "#f3efe9";
  const ink = "#191612";
  const plum = "#6a2153";

  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);

  // faint paper tooth
  g.globalAlpha = 0.05;
  for (let n = 0; n < 900; n++) {
    g.fillStyle = n % 2 ? "#191612" : "#ffffff";
    g.fillRect(((n * 97) % w) | 0, ((n * 57) % h) | 0, 1, 1);
  }
  g.globalAlpha = 1;

  if (i === 0) {
    // A rate con fragment with its clause circled.
    g.strokeStyle = "rgba(25,22,18,0.18)";
    g.lineWidth = 1;
    for (let y = 64; y < 430; y += 26) {
      g.beginPath();
      g.moveTo(64, y);
      g.lineTo(64 + (260 + ((y * 13) % 210)), y);
      g.stroke();
    }
    g.fillStyle = "rgba(25,22,18,0.82)";
    g.font = "600 15px Archivo, sans-serif";
    g.fillText("DETENTION", 64, 44);
    g.font = "400 14px Spectral, Georgia, serif";
    g.fillStyle = "rgba(25,22,18,0.62)";
    g.fillText("After two (2) free hours, detention bills", 64, 414);
    g.fillText("at $50.00 per hour, in tenths.", 64, 436);
    g.fillStyle = "rgba(25,22,18,0.5)";
    g.font = "500 12px Archivo, sans-serif";
    g.fillText("FREE TIME — 2H", 64, 466);
    // circled phrase
    g.strokeStyle = plum;
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(430, 190, 150, 44, -0.03, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = plum;
    g.font = "italic 500 22px Georgia, serif";
    g.fillText("billed in tenths", 348, 198);
    g.fillStyle = "rgba(25,22,18,0.6)";
    g.font = "500 12px Archivo, sans-serif";
    g.fillText("p. 2 § 7.1", 610, 240);
  } else if (i === 1) {
    // Concentric clock arcs on a rose-washed ground.
    const grd = g.createRadialGradient(360, 250, 40, 360, 250, 420);
    grd.addColorStop(0, "#efe6df");
    grd.addColorStop(1, paper);
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(25,22,18,0.22)";
    g.lineWidth = 1;
    for (let r = 70; r <= 230; r += 40) {
      g.beginPath();
      g.arc(360, 250, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.strokeStyle = plum;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(360, 250, 190, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.35);
    g.stroke();
    g.fillStyle = plum;
    g.beginPath();
    g.arc(360, 250, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = ink;
    g.font = "500 38px Georgia, serif";
    g.fillText("6h 11m", 292, 448);
    g.fillStyle = "rgba(25,22,18,0.55)";
    g.font = "500 12px Archivo, sans-serif";
    g.fillText("ON SITE — FIXTURE", 296, 470);
  } else if (i === 2) {
    // A ledger fragment: columns of figures, one plum total.
    g.fillStyle = "rgba(25,22,18,0.75)";
    g.font = "500 12px Archivo, sans-serif";
    ["DATE", "EVENT", "HOURS", "RATE", "VALUE"].forEach((t, n) =>
      g.fillText(t, 64 + n * 128, 62),
    );
    g.strokeStyle = "rgba(25,22,18,0.25)";
    g.beginPath();
    g.moveTo(60, 76);
    g.lineTo(660, 76);
    g.stroke();
    const values = ["2.4", "3.1", "1.8", "4.3", "2.9", "3.6"];
    g.font = "400 16px Georgia, serif";
    values.forEach((v, n) => {
      const y = 108 + n * 46;
      g.fillStyle = "rgba(25,22,18,0.7)";
      const cells = ["MAR 04", "DETENTION", v, "$50", `$${(parseFloat(v) * 50).toFixed(2)}`];
      cells.forEach((t, m) => g.fillText(t, 64 + m * 128, y));
      g.strokeStyle = "rgba(25,22,18,0.08)";
      g.beginPath();
      g.moveTo(60, y + 16);
      g.lineTo(660, y + 16);
      g.stroke();
    });
    g.fillStyle = plum;
    g.font = "500 30px Georgia, serif";
    g.fillText("$905.00", 470, 430);
    g.font = "500 12px Archivo, sans-serif";
    g.fillStyle = "rgba(25,22,18,0.55)";
    g.fillText("SAMPLE TOTAL — FIXTURE LEDGER", 64, 456);
    g.strokeStyle = plum;
    g.lineWidth = 1;
    g.strokeRect(58, 78, 604, 398);
  } else {
    // A stamp: double ring, rotated, plum.
    g.translate(360, 250);
    g.rotate(-0.12);
    g.strokeStyle = plum;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(0, 0, 150, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, 132, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = plum;
    g.textAlign = "center";
    g.font = "600 34px Archivo, sans-serif";
    g.fillText("APPROVED", 0, 6);
    g.font = "500 13px Archivo, sans-serif";
    g.fillText("BY A HUMAN — 05 MAR 2026", 0, 40);
    g.strokeStyle = "rgba(25,22,18,0.2)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-90, 60);
    g.lineTo(90, 60);
    g.stroke();
    g.fillStyle = "rgba(25,22,18,0.55)";
    g.font = "500 12px Archivo, sans-serif";
    g.fillText("SAMPLE CLAIM — RC-77412", 0, 88);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
