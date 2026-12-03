"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * PortraitCard: the About photo.
 * - Wipes up into view the first time it scrolls in; the photo settles from a slight zoom.
 * - The photo drifts gently inside its frame as the page scrolls (its white background
 *   blends into the card, so the drift never shows an edge).
 * - Tilts in 3D toward the cursor with a soft light glare; a terracotta frame floats behind it for depth.
 * - A terracotta light travels around the border continuously (still with reduced motion).
 * - Static with reduced motion; no tilt on touch screens.
 */
export default function PortraitCard() {
  const stage = useRef(null);
  const card = useRef(null);
  const photo = useRef(null);
  const glare = useRef(null);
  const frame = useRef(null);
  const beam = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Slight zoom anchored at the top, so the head is never cropped
      gsap.set(photo.current, { scale: 1.06, yPercent: 1.5, transformOrigin: "50% 0%" });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Reveal
        gsap
          .timeline({ scrollTrigger: { trigger: stage.current, start: "top 80%" } })
          .fromTo(
            card.current,
            { clipPath: "inset(100% 0% 0% 0% round 12px)" },
            { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 1.3, ease: "expo.inOut" }
          )
          .from(photo.current, { scale: 1.3, duration: 1.8, ease: "expo.out" }, 0.1)
          .from(frame.current, { autoAlpha: 0, x: -16, y: -16, duration: 1.1, ease: "expo.out" }, 0.7);

        // Border light: one lap every 6 seconds, forever
        gsap.fromTo(
          beam.current,
          { "--beam-angle": "135deg" },
          { "--beam-angle": "495deg", duration: 6, ease: "none", repeat: -1 }
        );

        // Parallax inside the frame
        gsap.fromTo(
          photo.current,
          { yPercent: 1.5 },
          {
            yPercent: 4.5,
            ease: "none",
            scrollTrigger: { trigger: stage.current, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });

      // 3D tilt + glare (mouse/trackpad only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const rx = gsap.quickTo(card.current, "rotationX", { duration: 0.8, ease: "power3.out" });
        const ry = gsap.quickTo(card.current, "rotationY", { duration: 0.8, ease: "power3.out" });
        const fx = gsap.quickTo(frame.current, "x", { duration: 0.9, ease: "power3.out" });
        const fy = gsap.quickTo(frame.current, "y", { duration: 0.9, ease: "power3.out" });
        const el = stage.current;

        const onMove = (e) => {
          const r = card.current.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 → 0.5
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 14);
          rx(-py * 12);
          fx(-px * 18);
          fy(-py * 18);
          glare.current.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
          glare.current.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
          glare.current.style.opacity = "1";
        };
        const onLeave = () => {
          rx(0);
          ry(0);
          fx(0);
          fy(0);
          glare.current.style.opacity = "0";
        };

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: stage }
  );

  return (
    <div ref={stage} className="relative mx-auto aspect-[4/5] w-full max-w-[20rem] [perspective:1000px] sm:max-w-[22rem] lg:mr-0 lg:ml-auto lg:h-full lg:w-auto lg:max-w-full">
      {/* Terracotta frame floating behind the photo */}
      <span
        ref={frame}
        aria-hidden="true"
        className="absolute inset-0 translate-x-4 translate-y-4 rounded-[12px] border border-terracotta"
      />

      <div
        ref={card}
        className="relative h-full w-full overflow-hidden rounded-[12px] bg-ivory-deep shadow-[0_30px_60px_-30px_rgb(41_41_41_/_0.45)] [transform-style:preserve-3d] will-change-transform"
      >
        <div ref={photo} className="absolute inset-0 mix-blend-multiply">
          <Image
            src="/sridhar.webp"
            alt="Portrait of Sridhar S"
            fill
            sizes="(min-width: 1024px) 24rem, (min-width: 640px) 22rem, 20rem"
            className="object-cover object-top"
          />
        </div>

        {/* Soft light that follows the cursor */}
        <span
          ref={glare}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--gx,50%)_var(--gy,30%),rgb(255_255_255_/_0.45),transparent_55%)] mix-blend-soft-light transition-opacity duration-500"
        />

        {/* Border light: a terracotta beam travelling around a resting hairline.
            The mask keeps the gradient to a 1.5px ring. */}
        <span
          ref={beam}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] rounded-[12px] p-[1.5px]"
          style={{
            "--beam-angle": "135deg",
            background:
              "conic-gradient(from var(--beam-angle), transparent 0deg, transparent 230deg, rgb(231 130 96 / 0.35) 285deg, #e78260 325deg, #fff4ee 340deg, #e78260 350deg, transparent 360deg), linear-gradient(#ddd6c8, #ddd6c8)",
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
          }}
        />

      </div>
    </div>
  );
}
