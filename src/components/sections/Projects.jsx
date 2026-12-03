"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

// ---------------------------------------------------------------------------
// Projects. One object per project.
// type: "Website" or "Mobile app". live is optional. repos: one or more GitHub links.
// ---------------------------------------------------------------------------
const PROJECTS = [
  {
    name: "Voice of Tirupattur",
    type: "Website",
    summary: "A public grievance portal for Tirupattur, enabling citizens to submit, manage, and track local issues with SMS OTP verification.",
    stack: ["Next.js", "Express.js", "PostgreSQL", "Prisma", "Cloudflare R2", "MSG91 OTP"],
    live: "https://voiceoftirupattur.com/",
    repos: [{ label: "GitHub", url: "https://github.com/sridharsridhar27/MLA-WEBSITE" }],
  },
  {
    name: "Swasthik Healthcare",
    type: "Website",
    summary: "Hospital website with online appointment booking, speciality pages and medical-clinic SEO.",
    stack: ["React.js", "Vite", "Tailwind CSS", "Express.js", "PostgreSQL", "Prisma"],
    live: "https://swasthikhealthcare.com/",
    repos: [{ label: "GitHub", url: "https://github.com/sridharsridhar27/hospital-website" }],
  },
  {
    name: "Smart Parcel Delivery",
    type: "Website",
    summary: "Parcel delivery platform with AI partner assignment, 1-hour slot booking and returns.",
    stack: ["React.js", "Tailwind CSS", "Express.js", "PostgreSQL", "Prisma", "JWT"],
    live: "https://smart-post-office-website.vercel.app/",
    repos: [{ label: "GitHub", url: "https://github.com/sridharsridhar27/Smart-PostOffice-Website" }],
  },
  {
    name: "MES Dashboard",
    type: "Website",
    summary: "Production tracking for manufacturing lines: daily data entry, trend analytics and Excel export.",
    stack: ["Next.js", "Express.js", "PostgreSQL", "Prisma", "Vercel"],
    live: "https://mes-frontend-e67s.vercel.app/",
    repos: [
      { label: "Frontend", url: "https://github.com/sridharsridhar27/mes-frontend" },
      { label: "Backend", url: "https://github.com/sridharsridhar27/mes-backend" },
    ],
  },
  {
    name: "QuinVest",
    type: "Website",
    summary: "Quiz platform with admin and user dashboards and secure refresh-token sign-in.",
    stack: ["Next.js", "Express.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Framer Motion"],
    live: "https://quiz-app-frontend-wcv2.onrender.com/",
    repos: [{ label: "GitHub", url: "https://github.com/sridharsridhar27/Quiz_app" }],
  },
  {
    name: "ShopEase",
    type: "Mobile app",
    summary: "E-commerce app with Stripe and cash-on-delivery checkout and a live sales dashboard.",
    stack: ["React Native", "Express.js", "PostgreSQL", "Prisma", "Stripe", "Cloudinary"],
    repos: [
      { label: "Frontend", url: "https://github.com/sridharsridhar27/ecommerce-frontend" },
      { label: "Backend", url: "https://github.com/sridharsridhar27/ecommerce-backend" },
    ],
  },
];


function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5">
      <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

// Tiny SVG noise tile, used as a grain overlay on the cards
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Projects (stacking cards)
 * - Each project is a large card that pins (CSS sticky) while you scroll; the next card slides up
 *   over it, and the card underneath shrinks back and dims (GSAP, scrubbed to scroll).
 * - Cards alternate two ivory tones. Content rises in as each card arrives.
 * - Desktop: a terracotta glow follows the cursor inside the card.
 * With reduced motion the cards still stack, without the shrink/dim or the rise-in.
 */
export default function Projects() {
  const root = useRef(null);
  const headRef = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(headRef.current, { type: "lines", mask: "lines" });
        gsap.from(split.lines, {
          yPercent: 100,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: headRef.current, start: "top 85%" },
        });

        const items = q("[data-stack-item]");
        items.forEach((item, i) => {
          const card = item.querySelector("[data-stack-card]");

          // Content rises in as the card arrives
          gsap.from(card.querySelectorAll("[data-rise]"), {
            y: 40,
            autoAlpha: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            clearProps: "opacity,visibility",
            scrollTrigger: { trigger: card, start: "top 75%" },
          });

          // While the next card slides over, this one shrinks back and dims
          const next = items[i + 1];
          if (!next) return;
          gsap
            .timeline({
              scrollTrigger: { trigger: next, start: "top bottom", end: "top 20%", scrub: true },
            })
            .to(card, { scale: 0.9, rotationX: 4, transformPerspective: 1400, transformOrigin: "50% 0%", ease: "none" }, 0)
            .to(card.querySelector("[data-dim]"), { opacity: 0.14, ease: "none" }, 0);
        });

        return () => split.revert();
      });

      // Cursor glow inside each card (mouse/trackpad only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cleanups = q("[data-stack-card]").map((card) => {
          const onMove = (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--mx", `${e.clientX - r.left}px`);
            card.style.setProperty("--my", `${e.clientY - r.top}px`);
          };
          card.addEventListener("pointermove", onMove);
          return () => card.removeEventListener("pointermove", onMove);
        });
        return () => cleanups.forEach((c) => c());
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative bg-ivory py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-page px-gutter">
        <h2
          ref={headRef}
          id="projects-title"
          className="max-w-[16ch] text-title leading-[1.05] tracking-[-0.035em] text-electric"
          style={{ fontStretch: "108%" }}
        >
          Projects I&apos;ve built and shipped.
        </h2>

        <ul className="mt-14 md:mt-20">
          {PROJECTS.map((p, i) => {
            // Alternate two ivory tones so each new card reads as a new layer
            const tint = i % 2 === 1 ? "bg-[#ece5d8]" : "bg-[#f7f4ee]";
            return (
              <li
                key={p.name}
                data-stack-item
                className="sticky mb-[12vh] last:mb-0"
                style={{ top: `calc(5.5rem + ${i * 14}px)` }}
              >
                <article
                  data-stack-card
                  className={`group relative flex min-h-[30rem] flex-col justify-between overflow-hidden rounded-[22px] border p-7 shadow-[0_-20px_60px_-30px_rgb(41_41_41_/_0.35)] will-change-transform md:min-h-[min(68svh,34rem)] md:p-12 border-line ${tint} text-electric`}
                >
                  {/* Grain */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-multiply"
                    style={{ backgroundImage: GRAIN, backgroundSize: "160px 160px" }}
                  />
                  {/* Cursor glow */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), rgb(231 130 96 / 0.16), transparent 60%)`,
                    }}
                  />
                  {/* Large faint index */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-4 -bottom-10 font-display text-[clamp(9rem,22vw,20rem)] leading-none font-extrabold tracking-[-0.06em] text-electric/[0.05]`}
                    style={{ fontStretch: "120%" }}
                  >
                    {pad(i + 1)}
                  </span>
                  {/* Dims while the next card slides over */}
                  <span data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-electric opacity-0" />

                  {/* Top: counter + type */}
                  <div data-rise className="relative flex items-center justify-between text-sm">
                    <span className="font-mono text-muted">
                      {pad(i + 1)} / {pad(PROJECTS.length)}
                    </span>
                    <span
                      className="flex items-center gap-2 rounded-full border border-line bg-ivory px-3 py-1 font-medium text-electric"
                    >
                      <span className="size-1.5 rounded-full bg-terracotta" />
                      {p.type}
                    </span>
                  </div>

                  {/* Main */}
                  <div className="relative mt-10 grid gap-10 md:grid-cols-12 md:items-end md:gap-8">
                    <div className="md:col-span-7">
                      <h3
                        data-rise
                        className="font-display text-[clamp(2.25rem,5.2vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.04em]"
                        style={{ fontStretch: "110%" }}
                      >
                        {p.name}
                      </h3>
                      <p data-rise className="mt-5 max-w-[42ch] text-lead leading-relaxed text-muted">
                        {p.summary}
                      </p>
                    </div>

                    <div className="flex flex-col gap-6 md:col-span-5 md:items-end">
                      <ul data-rise className="flex flex-wrap gap-1.5 md:justify-end">
                        {p.stack.map((s) => (
                          <li
                            key={s}
                            className="rounded-full border border-line bg-ivory px-3 py-1 text-xs font-medium text-electric"
                          >
                            {s}
                          </li>
                        ))}
                      </ul>

                      <div data-rise className="flex flex-wrap gap-2.5 md:justify-end">
                        {p.live && (
                          <a
                            href={p.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/btn relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-base bg-electric px-5 text-sm font-medium text-ivory transition-colors duration-500 hover:text-electric"
                          >
                            <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-terracotta transition-transform duration-500 ease-expo group-hover/btn:scale-y-100" />
                            <span className="relative">Live site</span>
                            <span className="relative"><ArrowIcon /></span>
                            <span className="sr-only"> for {p.name} (opens in a new tab)</span>
                          </a>
                        )}
                        {p.repos.map((repo) => (
                          <a
                            key={repo.url}
                            href={repo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-12 items-center gap-2 rounded-base border border-line bg-ivory px-5 text-sm font-medium text-electric transition-colors duration-300 hover:border-electric"
                          >
                            <GitHubIcon />
                            {repo.label}
                            <span className="sr-only"> {repo.label === "GitHub" ? "repository" : "GitHub repository"} for {p.name} (opens in a new tab)</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
