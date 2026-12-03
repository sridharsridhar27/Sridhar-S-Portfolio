"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

// One face per part of the stack. Edit labels here.
const FACES = [
  { tech: "Next.js", role: "Websites", place: "rotateY(0deg)" },
  { tech: "React Native", role: "Mobile apps", place: "rotateY(90deg)" },
  { tech: "Express.js", role: "APIs", place: "rotateY(180deg)" },
  { tech: "PostgreSQL", role: "Databases", place: "rotateY(-90deg)" },
  { tech: "Prisma", role: "Data layer", place: "rotateX(90deg)" },
  { tech: "AWS", role: "Cloud", place: "rotateX(-90deg)" },
];

// Resting angle: shows three faces at once
const REST = { x: -20, y: -34 };

/**
 * StackCube: a CSS 3D cube whose faces are the stack.
 * - Turns a full circle as the About section scrolls past.
 * - Tilts toward the cursor (mouse/trackpad only).
 * - Static at its resting angle with reduced motion.
 * Decorative: the same information is in the About text.
 */
export default function StackCube({ trigger }) {
  const stage = useRef(null);
  const tilt = useRef(null);
  const cube = useRef(null);

  useGSAP(
    () => {
      gsap.set(cube.current, { rotationX: REST.x, rotationY: REST.y });
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entrance
        gsap.from(stage.current, {
          autoAlpha: 0,
          scale: 0.8,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: stage.current, start: "top 85%" },
        });

        // Scroll: one full turn plus a gentle roll, smoothed
        gsap.to(cube.current, {
          rotationY: REST.y + 360,
          rotationX: REST.x + 40,
          ease: "none",
          scrollTrigger: {
            trigger: trigger?.current ?? stage.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      });

      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const toX = gsap.quickTo(tilt.current, "rotationX", { duration: 0.9, ease: "power3.out" });
        const toY = gsap.quickTo(tilt.current, "rotationY", { duration: 0.9, ease: "power3.out" });
        const onMove = (e) => {
          toY((e.clientX / window.innerWidth - 0.5) * 24);
          toX(-(e.clientY / window.innerHeight - 0.5) * 18);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    { scope: stage }
  );

  return (
    <div
      ref={stage}
      aria-hidden="true"
      className="relative mx-auto grid place-items-center py-10 [--size:clamp(11rem,46vw,15rem)] [perspective:1100px] sm:[--size:clamp(13rem,32vw,17rem)] lg:[--size:clamp(14rem,22vw,19rem)]"
    >
      {/* Soft floor shadow */}
      <span className="absolute bottom-0 left-1/2 h-8 w-[calc(var(--size)*1.1)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(41_41_41_/_0.22),transparent)] blur-sm" />
      {/* Terracotta glow behind */}
      <span className="absolute top-1/2 left-1/2 size-[calc(var(--size)*1.9)] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(231_130_96_/_0.18),transparent_65%)]" />

      <div ref={tilt} className="[transform-style:preserve-3d]">
        <div ref={cube} className="relative size-(--size) [transform-style:preserve-3d]">
          {FACES.map(({ tech, role, place }) => (
            <div
              key={tech}
              style={{ transform: `${place} translateZ(calc(var(--size) / 2))` }}
              className="absolute inset-0 flex flex-col justify-between rounded-[10px] border border-line bg-[linear-gradient(150deg,#faf7f1_0%,#eee8dc_60%,#e4ddcf_100%)] p-[calc(var(--size)*0.1)] shadow-[inset_0_1px_0_rgb(255_255_255_/_0.8),inset_0_-12px_24px_-16px_rgb(41_41_41_/_0.25)] [backface-visibility:hidden]"
            >
              <span className="size-2 rounded-full bg-terracotta" />
              <span>
                <span
                  className="block font-display text-[length:calc(var(--size)*0.13)] leading-none font-bold tracking-[-0.03em] text-electric"
                  style={{ fontStretch: "110%" }}
                >
                  {tech}
                </span>
                <span className="mt-2 block text-[length:calc(var(--size)*0.065)] text-muted">{role}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
