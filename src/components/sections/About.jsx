"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import PortraitCard from "@/components/ui/PortraitCard";

/**
 * About
 * - Statement heading: words light up one by one as you scroll through it.
 * - Two short paragraphs rise in.
 * - Portrait card (PortraitCard): wipes in, parallax, 3D tilt toward the cursor.
 * With reduced motion, everything is simply shown.
 */
export default function About() {
  const root = useRef(null);
  const headRef = useRef(null);
  const copyRef = useRef(null);
  const portraitRef = useRef(null);

  // Desktop: the portrait starts at the heading's last line and ends with the last paragraph
  useEffect(() => {
    const col = portraitRef.current;
    const desktop = window.matchMedia("(min-width: 1024px)");

    const align = () => {
      col.style.marginTop = "";
      col.style.height = "";
      if (!desktop.matches) return ScrollTrigger.refresh();

      // Top of the heading's last line (line boxes are unaffected by the opacity-only word reveal)
      const range = document.createRange();
      range.selectNodeContents(headRef.current);
      const lastLineTop = Math.max(...[...range.getClientRects()].map((r) => r.top));
      const copyBottom = copyRef.current.getBoundingClientRect().bottom;
      const colTop = col.getBoundingClientRect().top;

      col.style.marginTop = `${lastLineTop - colTop}px`;
      col.style.height = `${copyBottom - lastLineTop}px`;
      ScrollTrigger.refresh();
    };

    const ro = new ResizeObserver(() => requestAnimationFrame(align));
    ro.observe(headRef.current);
    ro.observe(copyRef.current);
    document.fonts?.ready.then(align);
    desktop.addEventListener("change", align);
    return () => {
      ro.disconnect();
      desktop.removeEventListener("change", align);
    };
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Heading: scroll-scrubbed word reveal
        const split = SplitText.create(headRef.current, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: headRef.current, start: "top 82%", end: "bottom 42%", scrub: true },
          }
        );

        // Paragraphs
        gsap.from(q("[data-about-copy]"), {
          y: 28,
          autoAlpha: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: copyRef.current, start: "top 85%" },
        });


        return () => split.revert();
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative bg-ivory py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-page px-gutter">
        <h2
          ref={headRef}
          id="about-title"
          className="max-w-[22ch] text-title leading-[1.05] tracking-[-0.035em] text-electric"
          style={{ fontStretch: "108%" }}
        >
          I build the whole product, from the screen people tap to the database behind it.
        </h2>

        <div className="mt-14 grid gap-14 md:mt-20 lg:grid-cols-12 lg:gap-x-6">
          <div ref={copyRef} className="space-y-6 text-lead leading-relaxed text-muted lg:col-span-6 lg:self-start">
            <p data-about-copy>
              I&apos;m a full-stack developer from Tirupattur, Tamil Nadu. I build websites with Next.js and React,
              mobile apps with React Native, and the Node.js, Express.js and PostgreSQL backends that power them.
            </p>
            <p data-about-copy>
              I care about the parts users never see as much as the ones they do: secure sign-in with JWT, role-based
              access, clean REST APIs with Prisma, and Stripe payments. On screen, that means responsive, animated
              interfaces built with Tailwind CSS and Framer Motion.
            </p>
          </div>

          {/* Portrait */}
          <div ref={portraitRef} className="lg:col-span-5 lg:col-start-8 lg:self-start">
            <PortraitCard />
          </div>
        </div>
      </div>
    </section>
  );
}
