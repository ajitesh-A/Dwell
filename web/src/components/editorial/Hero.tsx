"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

const WIRE = [
  "Plainfield, IN — 6h 11m on site",
  "Tracy, CA — detention clock running",
  "Perrysville, MD — claim drafted",
  "Kenosha, WI — released 14:52",
  "Sanger, TX — $523.19 drafted",
  "Denison, TX — awaiting human review",
  "Ontario, CA — clause p.2 cited",
  "Tifton, GA — 34% recovered",
];

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/* Warm dawn light through a curtain: domain-warped value noise, one slow
   diagonal band, film grain. Deliberately low-contrast so ink type sits on it. */
const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform float uTime;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv * vec2(uRes.x / uRes.y, 1.0);
    float t = uTime * 0.03;

    vec2 q = vec2(fbm(p * 1.5 + t), fbm(p * 1.5 + vec2(5.2, 1.3) - t));
    float n = fbm(p * 2.1 + q * 1.3 + vec2(0.0, t * 0.5));

    float glow = smoothstep(0.95, 0.0, distance(uv, vec2(0.8, 0.88)));
    glow = pow(glow, 2.4);

    float band = smoothstep(0.0, 1.0, 0.5 + 0.5 * sin((uv.x * 1.1 + uv.y * 0.65) * 2.1 - t * 5.0 + q.x * 3.0));

    vec3 paper = vec3(0.984, 0.976, 0.965);
    vec3 warm  = vec3(0.949, 0.925, 0.898);
    vec3 grey  = vec3(0.886, 0.869, 0.847);
    vec3 rose  = vec3(0.929, 0.867, 0.834);

    vec3 col = mix(paper, warm, smoothstep(0.3, 0.8, n));
    col = mix(col, grey, smoothstep(0.55, 0.95, n) * 0.35);
    col = mix(col, rose, glow * 0.45);
    col += band * 0.035;
    col += (hash(uv * uRes + fract(uTime)) - 0.5) * 0.012;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvasWrap = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = canvasWrap.current;
    if (!host) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the paper ground and type still carry the hero.
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.4);
    renderer.setPixelRatio(dpr);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    scene.add(mesh);

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w * dpr, h * dpr);
      renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    let raf = 0;
    let visible = true;
    let last = performance.now();
    const loop = (now: number) => {
      if (visible && !document.hidden) {
        uniforms.uTime.value += Math.min((now - last) / 1000, 0.05);
        renderer.render(scene, camera);
      }
      last = now;
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);
    else uniforms.uTime.value = 12.0;

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);

    // Scroll choreography — canvas sinks slower than the page, copy lifts away.
    let ctx: gsap.Context | undefined;
    if (!reduce) {
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(
          host,
          { yPercent: 0, scale: 1.06 },
          {
            yPercent: 9,
            scale: 1.1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          },
        );
        gsap.to(copy.current, {
          yPercent: -14,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(card.current, {
          yPercent: -30,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });

        // Entrance: headline lines rise out of their masks.
        gsap.set(".hero-line > span", { yPercent: 118 });
        gsap.set(".hero-fade", { opacity: 0, y: 24 });
        gsap.set(".hero-card-in", { opacity: 0, y: 30 });
        const tl = gsap.timeline({ delay: 0.15, defaults: { ease: "power4.out" } });
        tl.to(".hero-line > span", { yPercent: 0, duration: 1.15, stagger: 0.09 })
          .to(".hero-fade", { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, "-=0.7")
          .to(".hero-card-in", { opacity: 1, y: 0, duration: 1.0 }, "-=0.8");
      }, root);
    }

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      ctx?.revert();
      mesh.geometry.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[640px] overflow-hidden" aria-label="Dwell — detention recovery">
      <div ref={canvasWrap} className="absolute inset-0 will-change-transform" />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-6 md:px-10">
        <div className="mt-auto grid items-end gap-10 pb-28 md:grid-cols-[minmax(0,1fr)_21rem] md:gap-14 md:pb-24 lg:gap-24">
          <div ref={copy}>
            <h1 className="ed-display text-[clamp(2.9rem,7.4vw,7rem)] text-[var(--ink)]">
              <span className="hero-line -mb-[0.18em] block overflow-hidden pb-[0.18em]"><span className="block">Every</span></span>
              <span className="hero-line -mb-[0.18em] block overflow-hidden pb-[0.18em]">
                <span className="block"><em className="text-[var(--plum)]">stopped hour</em>,</span>
              </span>
              <span className="hero-line block overflow-hidden pb-[0.18em]"><span className="block">accounted for.</span></span>
            </h1>
            <p className="hero-fade mt-8 max-w-[40ch] text-[1.02rem] leading-[1.7] font-light text-[var(--ink-soft)] md:text-[1.12rem]">
              Detention is the quietest leak in trucking. Dwell reads the
              contract, measures the wait against its terms, and drafts the
              claim — a person approves every dollar before anything moves.
            </p>
            <div className="hero-fade mt-7 flex items-baseline justify-between gap-4 border-y border-[var(--rule)] py-3 md:hidden">
              <span className="ed-caps text-[0.6875rem] text-[var(--ink-soft)]">Sample claim · RC-77412</span>
              <span className="ed-figure text-[1.4rem] leading-none text-[var(--plum)]">$215.00</span>
            </div>
            <p className="hero-fade mt-2 text-[0.82rem] italic leading-snug text-[var(--ink-soft)] md:hidden">
              Sycamore Distribution · Plainfield, IN — 6h 18m on site. Awaiting a human; nothing sent.
            </p>
            <div className="hero-fade mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/dashboard" className="ed-cta">
                Open the dashboard
                <span aria-hidden="true">→</span>
              </Link>
              <a href="#inquiry" className="ed-caps ed-link text-[var(--ink)]">
                Begin the pilot
              </a>
            </div>
          </div>

          <div ref={card} className="hero-card hidden md:block">
            <ManifestCard />
          </div>
        </div>
      </div>

      <div className="ed-ticker absolute inset-x-0 bottom-0 z-10 border-t border-[var(--rule)] bg-[var(--paper)]/70 backdrop-blur-[3px]">
        <div className="flex items-stretch">
          <span className="ed-caps z-10 shrink-0 bg-[var(--paper)] px-6 py-2.5 text-[var(--plum)] md:pl-10">
            The wire · fixture data
          </span>
          <div className="flex-1 overflow-hidden py-2.5">
            <div className="ed-ticker-track" aria-hidden="true">
              {[0, 1].map((n) => (
                <div key={n} className="flex shrink-0 items-center">
                  {WIRE.map((line) => (
                    <span key={line + n} className="ed-caps flex items-center text-[var(--ink-soft)]">
                      <span className="px-6 whitespace-nowrap">{line}</span>
                      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--plum)]" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ManifestCard() {
  return (
    <div className="hero-card-in ed-frame bg-[var(--paper)]/85 p-5 shadow-[0_40px_80px_-50px_rgba(25,22,18,0.45)] backdrop-blur-[2px]">
      <div className="flex items-baseline justify-between">
        <span className="ed-caps text-[var(--ink-soft)]">Sample claim</span>
        <span className="ed-caps text-[var(--ink-faint)]">RC-77412</span>
      </div>
      <hr className="ed-rule my-4" />
      <p className="ed-display text-[1.15rem] leading-snug">
        Sycamore Distribution
        <span className="block text-[0.95rem] font-normal italic text-[var(--ink-soft)]">Plainfield, IN — dock 14</span>
      </p>
      <dl className="mt-4 space-y-1.5 text-[0.83rem] text-[var(--ink-soft)]">
        {[
          ["Arrived", "09:42"],
          ["Released", "16:00"],
          ["On site", "6h 18m"],
          ["Free time", "2h 00m"],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4">
            <dt className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">{k}</dt>
            <dd className="ed-figure text-[0.85rem]">{v}</dd>
          </div>
        ))}
      </dl>
      <hr className="ed-rule my-4" />
      <div className="flex items-end justify-between">
        <div>
          <p className="ed-caps text-[0.6875rem] text-[var(--ink-faint)]">Billable · $50/hr</p>
          <p className="mt-1 text-[0.78rem] italic text-[var(--ink-soft)]">“$50 per hour after two free hours, billed in tenths.” — p.2</p>
        </div>
        <p className="ed-figure shrink-0 text-[2rem] leading-none text-[var(--plum)]">$215.00</p>
      </div>
      <p className="ed-caps mt-4 border-t border-[var(--rule)] pt-3 text-[0.6875rem] text-[var(--plum)]">
        Awaiting a human · nothing sent
      </p>
    </div>
  );
}
