"use client";

import { useEffect, useRef } from "react";
import { ReactLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);

  // Drive Lenis from GSAP's ticker so scroll + animations share one clock.
  // Lenis is created a moment after mount, so read it on every tick instead of once.
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = (time) => {
      const lenis = lenisRef.current?.lenis;
      if (!lenis) return;
      if (reduceMotion && lenis.options.smoothWheel) {
        // Respect reduced motion: native-feeling, instant scrolling
        lenis.options.smoothWheel = false;
        lenis.options.lerp = 1;
      }
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  // Always render the same tree, so the page never remounts
  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.09, smoothWheel: true, anchors: true }}
    >
      {children}
    </ReactLenis>
  );
}
