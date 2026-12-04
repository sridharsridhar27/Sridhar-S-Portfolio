"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";
import { finishSplash } from "@/lib/splash";

const NAME = "Sridhar S";
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz0123456789";
const LOG = [
  { task: "Compiling interface", tool: "Next.js" },
  { task: "Bundling mobile app", tool: "React Native" },
  { task: "Starting API", tool: "Express.js" },
  { task: "Connecting database", tool: "PostgreSQL" },
];
const COLUMNS = 5;

/**
 * Splash: "compile"
 * 1. A large counter runs 000 → 100 with a progress line, while a build log ticks through the stack.
 * 2. The counter slides away and the name decodes in the centre, letter by letter.
 * 3. The screen lifts in five staggered columns, with a terracotta layer trailing behind,
 *    and the hero starts its own entrance underneath.
 * With reduced motion it is skipped.
 */
export default function Splash() {
  const [visible, setVisible] = useState(true);
  const root = useRef(null);
  const countRef = useRef(null);
  const nameRef = useRef(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  // Lenis is created a moment after mount: keep the page still while the splash shows
  useEffect(() => {
    if (visible) lenis?.stop();
  }, [lenis, visible]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finishSplash();
      setVisible(false);
      return;
    }

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    lenisRef.current?.stop();

    const el = root.current;
    const q = gsap.utils.selector(el);
    const counter = { v: 0 };
    const decode = { p: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: () => {
          html.style.overflow = "";
          lenisRef.current?.start();
          setVisible(false);
        },
      });

      tl
        // 1. Counter, progress line and build log
        .from(q("[data-meta]"), { yPercent: 100, duration: 0.8, stagger: 0.08 }, 0)
        .to(
          counter,
          {
            v: 100,
            duration: 1.7,
            ease: "power2.inOut",
            onUpdate: () => {
              countRef.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0.15
        )
        .fromTo(q("[data-bar]"), { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0.15)
        .from(q("[data-log]"), { autoAlpha: 0, x: -10, duration: 0.5, stagger: 0.34 }, 0.25)
        .from(q("[data-tick]"), { scale: 0, duration: 0.4, ease: "back.out(3)", stagger: 0.34 }, 0.45)
        .from(q("[data-ready]"), { autoAlpha: 0, x: -10, duration: 0.5 }, 1.75)

        // 2. Counter and log leave, name decodes
        .to(q("[data-count-wrap]"), { yPercent: -110, duration: 0.7, ease: "expo.in" }, 1.95)
        .to(q("[data-log-wrap], [data-meta]"), { autoAlpha: 0, y: -12, duration: 0.45, ease: "power2.in" }, 2.0)
        .fromTo(q("[data-name]"), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 2.35)
        .to(
          decode,
          {
            p: 1,
            duration: 0.75,
            ease: "none",
            onUpdate: () => {
              const resolved = Math.floor(decode.p * NAME.length);
              nameRef.current.textContent = NAME.split("")
                .map((c, i) => (c === " " || i < resolved ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
                .join("");
            },
            onComplete: () => {
              nameRef.current.textContent = NAME;
            },
          },
          2.35
        )

        // 3. Lift away in columns; the page starts its entrance underneath
        .add(() => finishSplash(), 3.35)
        .to(q("[data-name]"), { yPercent: -40, autoAlpha: 0, duration: 0.6, ease: "expo.in" }, 3.2)
        .to(q("[data-bar]"), { autoAlpha: 0, duration: 0.3 }, 3.2)
        .to(q("[data-col]"), { yPercent: -100, duration: 1, ease: "expo.inOut", stagger: 0.06 }, 3.35)
        .to(q("[data-col-accent]"), { yPercent: -100, duration: 1, ease: "expo.inOut", stagger: 0.06 }, 3.47);
    }, el);

    return () => {
      ctx.revert();
      html.style.overflow = "";
      lenisRef.current?.start();
    };
  }, []);

  if (!visible) return null;

  return (
    <div ref={root} aria-hidden="true" className="fixed inset-0 z-[100] overflow-hidden select-none">
      {/* Terracotta layer that trails the lift */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <span key={i} data-col-accent className="h-full flex-1 bg-terracotta" />
        ))}
      </div>
      {/* Ivory columns (the screen itself) */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <span key={i} data-col className="-mx-px h-full flex-1 bg-ivory" />
        ))}
      </div>

      {/* Content */}
      <div className="relative mx-auto flex h-full max-w-page flex-col justify-between px-gutter py-6 md:py-8">
        {/* Top row */}
        <div className="flex items-start justify-between gap-4 text-xs font-medium text-muted md:text-sm">
          <span className="overflow-hidden">
            <span data-meta className="block">Full-stack developer</span>
          </span>
          <span className="overflow-hidden">
            <span data-meta className="block">Portfolio 2026</span>
          </span>
        </div>

        {/* Build log */}
        <div data-log-wrap className="self-start font-mono text-[0.68rem] leading-relaxed text-electric sm:text-xs md:self-end md:text-[0.8rem]">
          <ul className="space-y-1.5">
            {LOG.map(({ task, tool }) => (
              <li key={tool} data-log className="flex items-center gap-2.5">
                <span data-tick className="grid size-4 shrink-0 place-items-center rounded-full bg-terracotta text-[0.6rem] text-electric">
                  ✓
                </span>
                <span className="text-muted">{task}</span>
                <span className="font-medium">{tool}</span>
              </li>
            ))}
            <li data-ready className="flex items-center gap-2.5 pt-1 font-medium">
              <span className="grid size-4 shrink-0 place-items-center">
                <span className="size-2 rounded-full bg-terracotta" />
              </span>
              Ready
            </li>
          </ul>
        </div>

        {/* Counter */}
        <div className="flex items-end justify-between gap-4">
          <span className="block overflow-hidden">
            <span
              data-count-wrap
              className="flex items-start font-display leading-[0.82] font-extrabold tracking-[-0.05em] text-electric tabular-nums"
              style={{ fontStretch: "118%" }}
            >
              <span ref={countRef} className="text-[clamp(5.5rem,24vw,15rem)]">
                000
              </span>
              <span className="mt-[0.4em] ml-1 text-[clamp(1.5rem,5vw,3rem)] text-terracotta">%</span>
            </span>
          </span>
        </div>
      </div>

      {/* Progress line */}
      <span data-bar className="absolute inset-x-0 bottom-0 h-1 origin-left bg-terracotta" />

      {/* Name (decodes after the count) */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center px-gutter">
        <span
          ref={nameRef}
          data-name
          className="invisible font-display text-[clamp(3.25rem,13vw,10rem)] leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap text-electric"
          style={{ fontStretch: "118%" }}
        >
          {NAME}
        </span>
      </div>
    </div>
  );
}
