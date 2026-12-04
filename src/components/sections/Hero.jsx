"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { whenSplashDone } from "@/lib/splash";
import Button from "@/components/ui/Button";

// three.js only runs in the browser, so load the 3D scene client-side
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false, loading: () => null });

// The name, split into words so it never breaks mid-word
const NAME = ["Sridhar", "S"];

// Variable-font settings for the name: resting width/weight, and the peak under the cursor
const REST = { w: 112, g: 800 };
const PEAK = { w: 125, g: 900 };

export default function Hero() {
  const root = useRef(null);
  const copyRef = useRef(null);
  const nameRef = useRef(null);
  const roleRef = useRef(null);
  const introRef = useRef(null);
  const actionsRef = useRef(null);
  const hintRef = useRef(null);
  const sceneRef = useRef(null);

  // Shared with the 3D scene (refs, so updates never re-render React)
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [fontsReady, setFontsReady] = useState(false);

  // Wait for web fonts so lines split at their final size
  useEffect(() => {
    let active = true;
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    // ...and for the splash screen to lift
    Promise.all([fonts, whenSplashDone()]).then(() => active && setFontsReady(true));
    return () => {
      active = false;
    };
  }, []);

  // Pointer position for the scene's tilt (-1 → 1)
  useEffect(() => {
    const onMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useGSAP(
    () => {
      if (!fontsReady) return;
      const el = root.current;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      el.classList.add("is-ready");

      // 1. Entrance: text builds in while the 3D stack assembles itself
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const introSplit = SplitText.create(introRef.current, { type: "lines", mask: "lines" });

        gsap
          .timeline({ defaults: { ease: "expo.out" }, onComplete: () => introSplit.revert() })
          .from(sceneRef.current, { autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 0)
          .from(q("[data-char]"), { yPercent: 110, duration: 1.1, stagger: 0.035 }, 0.15)
          .from(roleRef.current, { autoAlpha: 0, y: 14, duration: 0.7 }, 0.55)
          .from(introSplit.lines, { yPercent: 100, duration: 0.8, stagger: 0.08 }, 0.65)
          .from(actionsRef.current, { autoAlpha: 0, y: 14, duration: 0.6, ease: "power2.out" }, 0.95)
          .from(hintRef.current, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 1.3);

        // 2. Scroll: the stack explodes apart and turns; the text drifts up
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom top",
          onUpdate: (self) => (scrollRef.current = self.progress),
        });
        gsap.to(copyRef.current, {
          y: -80,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      });

      // 3. Name reacts to the cursor: nearby letters widen and thicken (mouse/trackpad only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const nameEl = nameRef.current;
        const chars = q("[data-char]");
        gsap.set(chars, { "--w": REST.w, "--g": REST.g });
        const setters = chars.map((c) => ({
          w: gsap.quickTo(c, "--w", { duration: 0.6, ease: "power3.out" }),
          g: gsap.quickTo(c, "--g", { duration: 0.6, ease: "power3.out" }),
        }));

        const onMove = (e) => {
          const box = nameEl.getBoundingClientRect();
          const size = parseFloat(getComputedStyle(nameEl).fontSize);
          const near = e.clientY > box.top - size * 0.5 && e.clientY < box.bottom + size * 0.5;
          const radius = size * 1.4;
          chars.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const d = Math.abs(e.clientX - (r.left + r.width / 2));
            const t = near ? Math.max(0, 1 - d / radius) : 0;
            const k = t * t * (3 - 2 * t); // smoothstep
            setters[i].w(REST.w + (PEAK.w - REST.w) * k);
            setters[i].g(REST.g + (PEAK.g - REST.g) * k);
          });
        };
        const reset = () => setters.forEach((s) => (s.w(REST.w), s.g(REST.g)));

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", reset);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", reset);
        };
      });
    },
    { scope: root, dependencies: [fontsReady] }
  );

  return (
    <section ref={root} data-hero aria-labelledby="hero-title" className="relative isolate overflow-clip bg-ivory">
      {/* Soft terracotta glow behind the scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[4%] left-1/2 -z-10 size-[min(120vw,46rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(231_130_96_/_0.2),transparent_62%)] lg:top-1/2 lg:left-[72%] lg:size-[min(70vw,58rem)] lg:-translate-y-1/2"
      />

      <div className="mx-auto grid min-h-svh max-w-page grid-cols-1 px-gutter lg:grid-cols-12 lg:gap-x-6">
        {/* 3D stack: on top on mobile; on desktop it runs from the middle to the right edge of the screen */}
        <div
          ref={sceneRef}
          data-reveal
          className="relative -mx-gutter mt-16 h-[44svh] min-h-[19rem] sm:h-[50svh] md:mt-[4.5rem] lg:absolute lg:mt-0 lg:inset-y-0 lg:right-0 lg:left-[46%] lg:mx-0 lg:h-auto lg:min-h-0 2xl:left-1/2"
        >
          <HeroScene scroll={scrollRef} pointer={pointerRef} />
        </div>

        {/* Copy */}
        <div
          ref={copyRef}
          className="relative z-10 min-w-0 pt-2 pb-14 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-center lg:py-28"
        >
          <h1 id="hero-title">
            <span className="sr-only">Sridhar S, full-stack developer working in Next.js, React Native and Node.js</span>
            <span aria-hidden="true" className="block">
              <span
                ref={nameRef}
                data-reveal
                className="-my-[0.06em] block overflow-hidden py-[0.06em] text-hero leading-[0.9] font-extrabold tracking-[-0.04em] whitespace-nowrap text-electric md:text-[clamp(3.5rem,9vw,8rem)] lg:text-[clamp(4rem,8.6vw,8rem)]"
              >
                {NAME.map((word, w) => (
                  <Fragment key={word}>
                    {w > 0 && " "}
                    <span className="inline-block">
                      {[...word].map((ch, i) => (
                        <span
                          key={i}
                          data-char
                          className="inline-block"
                          style={{
                            fontStretch: `calc(var(--w, ${REST.w}) * 1%)`,
                            fontWeight: `var(--g, ${REST.g})`,
                          }}
                        >
                          {ch}
                        </span>
                      ))}
                    </span>
                  </Fragment>
                ))}
              </span>

              <span
                ref={roleRef}
                data-reveal
                className="mt-5 flex items-center gap-3 font-sans text-lead leading-snug font-medium tracking-normal text-electric md:mt-6"
              >
                <span className="relative size-10 shrink-0 overflow-hidden rounded-full border border-line bg-ivory-deep md:size-11">
                  <Image
                    src="/sridhar.webp"
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover object-[50%_12%] mix-blend-multiply"
                  />
                </span>
                Full-stack developer · Web and Mobile Application
              </span>
            </span>
          </h1>

          <p ref={introRef} data-reveal className="mt-5 max-w-[40ch] text-lead leading-relaxed text-muted md:mt-6">
            I ship production apps end to end: Next.js for the web, React Native for mobile, and a single Express.js and
            PostgreSQL API behind both, from auth and storage to deployment.
          </p>

          <div ref={actionsRef} data-reveal className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Button href="#projects">See my work</Button>
            {/* Links stay together, so they wrap as one row on small phones */}
            <span className="flex items-center gap-x-8">
              <Button href="#contact" variant="link">
                Get in touch
              </Button>
              <Button href="https://github.com/sridharsridhar27" variant="link" target="_blank" rel="noopener noreferrer">
              GitHub
              <svg aria-hidden="true" viewBox="0 0 12 12" className="ml-1 inline size-2.5 align-[0.05em]">
                <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
                <span className="sr-only"> (opens in a new tab)</span>
              </Button>
            </span>
          </div>

          {/* <p ref={hintRef} data-reveal aria-hidden="true" className="mt-8 flex items-center gap-2 text-xs text-muted">
            <span className="size-1.5 shrink-0 rounded-full bg-terracotta" />
            <span>
              <span className="pointer-coarse:hidden">Click</span>
              <span className="hidden pointer-coarse:inline">Tap</span> the laptop or phone to send a request through the
              stack.
            </span>
          </p> */}
        </div>
      </div>
    </section>
  );
}
