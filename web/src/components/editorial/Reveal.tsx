"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll-in reveal for editorial blocks. Renders plain markup and simply
 * skips the animation (leaving content visible) under reduced motion.
 */
export function Reveal({
  children,
  className,
  y = 40,
  delay = 0,
  clip = false,
  trigger,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
  delay?: number;
  clip?: boolean;
  trigger?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = {
      trigger: trigger ? (ref.current?.closest(trigger) ?? ref.current) : ref.current,
      start: "top 82%",
    };
    const ctx = gsap.context(() => {
      gsap.from(ref.current, {
        opacity: 0,
        y,
        clipPath: clip ? "inset(0% 0% 100% 0%)" : undefined,
        duration: 1.15,
        delay,
        ease: "power3.out",
        scrollTrigger: st,
      });
    }, ref);
    return () => ctx.revert();
  }, [y, delay, clip, trigger]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
