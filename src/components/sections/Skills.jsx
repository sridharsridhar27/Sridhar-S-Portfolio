"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

// ---------------------------------------------------------------------------
// Content (from the resume, plus AWS from the certification). Edit freely.
// `span` sets the card width on desktop (out of 12 columns).
// ---------------------------------------------------------------------------
const CARDS = [
  { id: "frontend", name: "Frontend", text: "Fast, responsive websites and web apps.", skills: ["Next.js", "React.js", "JavaScript (ES6+)", "Tailwind CSS", "HTML5", "CSS3"], span: "lg:col-span-7" },
  { id: "mobile", name: "Mobile", text: "Cross-platform apps, built and shipped as Android APKs.", skills: ["React Native", "Android Studio", "Gradle"], span: "lg:col-span-5" },
  { id: "backend", name: "Backend", text: "Secure REST APIs with JWT sign-in and role-based access.", skills: ["Node.js", "Express.js", "REST APIs"], span: "lg:col-span-5" },
  { id: "database", name: "Database", text: "Relational data modelled in PostgreSQL with Prisma.", skills: ["PostgreSQL", "SQL", "Prisma ORM"], span: "lg:col-span-7" },
  { id: "cloud", name: "Cloud & services", text: "Deployments, media storage and AWS cloud fundamentals.", skills: ["AWS", "Render","Vercel","CloudflareR2Bucket","Cloudinary"], span: "lg:col-span-8" },
  { id: "tools", name: "Tools", text: "Version control on every project.", skills: ["Git", "GitHub"], span: "lg:col-span-4" },
];

// ---------------------------------------------------------------------------
// Card visuals (decorative). Items marked data-* are animated in Skills below.
// ---------------------------------------------------------------------------
function FrontendVisual() {
  return (
    <div className="w-full max-w-[26rem] overflow-hidden rounded-[8px] border border-line bg-ivory shadow-[0_16px_40px_-24px_rgb(41_41_41_/_0.4)]">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="size-2 rounded-full bg-terracotta/70" />
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
        <span className="ml-2 h-3.5 flex-1 rounded-full bg-ivory-deep" />
      </div>
      <div className="grid gap-3 p-4">
        <div data-fe className="flex items-center justify-between">
          <span className="h-2.5 w-12 rounded-full bg-electric" />
          <span className="flex gap-2">
            <span className="h-2 w-6 rounded-full bg-line" />
            <span className="h-2 w-6 rounded-full bg-line" />
            <span className="h-2 w-6 rounded-full bg-line" />
          </span>
        </div>
        <div data-fe className="grid gap-1.5 pt-1">
          <span className="h-3 w-3/4 rounded-full bg-electric/85" />
          <span className="h-3 w-1/2 rounded-full bg-electric/85" />
        </div>
        <span data-fe className="h-5 w-20 rounded-[4px] bg-terracotta" />
        <div data-fe className="grid grid-cols-3 gap-2 pt-1">
          <span className="h-14 rounded-[5px] bg-terracotta/50" />
          <span className="h-14 rounded-[5px] bg-ivory-deep" />
          <span className="h-14 rounded-[5px] bg-ivory-deep" />
        </div>
      </div>
    </div>
  );
}

function MobileVisual() {
  return (
    <div className="w-[7.5rem] rounded-[20px] bg-electric p-[5px] shadow-[0_20px_40px_-20px_rgb(41_41_41_/_0.6)]">
      <div className="relative h-[13.5rem] overflow-hidden rounded-[15px] bg-ivory">
        <span className="absolute top-1.5 left-1/2 z-10 h-[5px] w-9 -translate-x-1/2 rounded-full bg-electric" />
        <div data-mob-track className="flex h-full w-[200%]">
          {/* Screen 1: list */}
          <div className="grid w-1/2 content-start gap-2 px-2.5 pt-6">
            <span className="h-2.5 w-14 rounded-full bg-electric" />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="flex items-center gap-2 rounded-[6px] bg-ivory-deep p-1.5">
                <span className={`size-5 shrink-0 rounded-[4px] ${i === 0 ? "bg-terracotta" : "bg-line"}`} />
                <span className="grid flex-1 gap-1">
                  <span className="h-1.5 w-full rounded-full bg-electric/30" />
                  <span className="h-1.5 w-2/3 rounded-full bg-electric/15" />
                </span>
              </span>
            ))}
          </div>
          {/* Screen 2: chat */}
          <div className="grid w-1/2 content-start gap-2 px-2.5 pt-6">
            <span className="h-4 w-[70%] rounded-[8px] rounded-bl-[2px] border border-line bg-ivory-deep" />
            <span className="h-4 w-[60%] justify-self-end rounded-[8px] rounded-br-[2px] bg-electric/85" />
            <span className="h-4 w-[75%] rounded-[8px] rounded-bl-[2px] border border-line bg-ivory-deep" />
            <span className="h-4 w-[65%] justify-self-end rounded-[8px] rounded-br-[2px] bg-terracotta" />
          </div>
        </div>
      </div>
    </div>
  );
}

const LOG = [
  { method: "GET", path: "/api/projects", status: "200", note: "24ms" },
  { method: "POST", path: "/api/auth/login", status: "200", note: "JWT issued" },
  { method: "GET", path: "/api/admin", status: "403", note: "role: user" },
  { method: "POST", path: "/api/orders", status: "201", note: "38ms" },
];

function BackendVisual() {
  return (
    <div className="w-full max-w-[24rem] rounded-[8px] bg-electric p-4 font-mono text-[0.6875rem] leading-relaxed text-ivory/70 shadow-[0_16px_40px_-24px_rgb(41_41_41_/_0.6)] sm:text-xs">
      {LOG.map((l) => (
        <div key={l.path} data-be className="flex gap-3 whitespace-nowrap">
          <span className="w-9 text-ivory">{l.method}</span>
          <span className="flex-1 truncate">{l.path}</span>
          <span className={l.status.startsWith("2") ? "text-terracotta" : "text-ivory"}>{l.status}</span>
          <span className="hidden w-16 text-right text-ivory/50 sm:inline">{l.note}</span>
        </div>
      ))}
    </div>
  );
}

const ROWS = [
  ["1042", "Order placed", "paid"],
  ["1043", "New user", "active"],
  ["1044", "Quiz result", "saved"],
  ["1045", "Product image", "synced"],
];

function DatabaseVisual() {
  return (
    <div className="w-full max-w-[30rem] overflow-hidden rounded-[8px] border border-line bg-ivory text-xs shadow-[0_16px_40px_-24px_rgb(41_41_41_/_0.4)]">
      <div className="grid grid-cols-[4rem_1fr_5rem] border-b border-line bg-ivory-deep px-4 py-2 font-mono text-[0.6875rem] text-muted">
        <span>id</span>
        <span>record</span>
        <span>status</span>
      </div>
      {ROWS.map(([id, record, status]) => (
        <div key={id} data-db className="grid grid-cols-[4rem_1fr_5rem] border-b border-line/70 px-4 py-2.5 last:border-b-0">
          <span className="font-mono text-muted">{id}</span>
          <span className="font-medium text-electric">{record}</span>
          <span className="flex items-center gap-1.5 text-muted">
            <span className="size-1.5 rounded-full bg-terracotta" />
            {status}
          </span>
        </div>
      ))}
    </div>
  );
}

const STAGES = ["Build", "Deploy", "Live"];

function CloudVisual() {
  return (
    <div className="w-full max-w-[34rem] px-2">
      <div className="relative">
        <span className="absolute top-1/2 right-[8%] left-[8%] h-px -translate-y-1/2 bg-line" />
        <span data-cl-fill className="absolute top-1/2 right-[8%] left-[8%] h-[2px] origin-left -translate-y-1/2 bg-terracotta" />
        <div className="relative flex justify-between">
          {STAGES.map((stage) => (
            <span key={stage} className="flex w-[16%] flex-col items-center gap-3">
              <span
                data-cl-node
                data-on="false"
                className="group/node relative grid size-11 place-items-center rounded-full border border-line bg-ivory transition-colors duration-300 data-[on=true]:border-terracotta data-[on=true]:bg-terracotta"
              >
                <span className="size-2 rounded-full bg-line transition-colors duration-300 group-data-[on=true]/node:bg-ivory" />
              </span>
              <span className="text-xs font-medium text-muted">{stage}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ToolsVisual() {
  return (
    <svg viewBox="0 0 240 110" className="w-full max-w-[17rem] overflow-visible">
      {/* main branch */}
      <path data-git-path d="M10 70 H230" pathLength="1" fill="none" stroke="#292929" strokeWidth="2" strokeLinecap="round" />
      {/* feature branch: out and back in */}
      <path
        data-git-path
        d="M60 70 C 80 70, 80 30, 100 30 H150 C 170 30, 170 70, 190 70"
        pathLength="1"
        fill="none"
        stroke="#E78260"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {[
        [10, 70, "#292929"],
        [60, 70, "#292929"],
        [110, 30, "#E78260"],
        [140, 30, "#E78260"],
        [130, 70, "#292929"],
        [190, 70, "#292929"],
        [230, 70, "#292929"],
      ].map(([cx, cy, c], i) => (
        <circle key={i} data-git-dot cx={cx} cy={cy} r="6" fill="#F3EFE6" stroke={c} strokeWidth="2.5" />
      ))}
      <text x="100" y="16" className="fill-muted font-mono text-[9px]">feature</text>
      <text x="10" y="96" className="fill-muted font-mono text-[9px]">main</text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Certifications. `featured` renders the dark card.
// ---------------------------------------------------------------------------
const CERTS = [
  {
    title: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    url: "https://www.credly.com/badges/d91ae07e-17fd-4f43-84c1-23549a7c4d20/public_url",
    featured: true,
  },
  { title: "Claude Code 101", issuer: "Anthropic", url: "https://verify.skilljar.com/c/i94otw8xirc6" },
  { title: "Claude 101", issuer: "Anthropic", url: "https://verify.skilljar.com/c/ugnshp27pdg5" },
  { title: "Model Context Protocol: Advanced Topics", issuer: "Anthropic", url: "https://verify.skilljar.com/c/uhkbki7io5rc" },
];

// Circular "verified" seal: text runs around a ring that rotates; a check sits in the centre
function Seal({ id, featured }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="size-[4.5rem] shrink-0">
      <defs>
        <path id={`seal-${id}`} d="M50,50 m-39,0 a39,39 0 1,1 78,0 a39,39 0 1,1 -78,0" />
      </defs>
      <g data-seal-ring>
        <text className={`font-mono text-[9px] tracking-[0.18em] ${featured ? "fill-ivory/70" : "fill-muted"}`}>
          <textPath href={`#seal-${id}`}>Verified credential · Verified credential ·</textPath>
        </text>
      </g>
      <circle data-seal-core cx="50" cy="50" r="23" fill="#E78260" />
      <path d="M40 50.5l6.5 6.5L60 43.5" fill="none" stroke="#F3EFE6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Tiny SVG noise tile, used as a grain overlay on the cards
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

const VISUALS = {
  frontend: FrontendVisual,
  mobile: MobileVisual,
  backend: BackendVisual,
  database: DatabaseVisual,
  cloud: CloudVisual,
  tools: ToolsVisual,
};

/**
 * Skills (bento grid)
 * - Heading lines rise into view; cards rise in a stagger.
 * - Each card runs its own small looping animation while on screen.
 * - Cards flip up into place in 3D; their skill tags follow in a stagger.
 * - Desktop hover: terracotta glow + border light follow the cursor, the card tilts, the visual drifts
 *   against the tilt for depth, tags lean toward the cursor, and the other cards dim.
 * - A fine grain texture gives the cards a tactile finish.
 * - Certifications: credential cards flip up; a "verified" seal ring turns (faster on hover);
 *   a light sweeps across on hover and the card tilts. Each card links to its verification page.
 * With reduced motion everything is shown in its finished state, without movement.
 */
export default function Skills() {
  const root = useRef(null);
  const headRef = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Heading + cards entrance
        const split = SplitText.create(headRef.current, { type: "lines", mask: "lines" });
        gsap.from(split.lines, {
          yPercent: 100,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: headRef.current, start: "top 90%" },
        });
        q("[data-card]").forEach((card, i) => {
          gsap
            // The card's CSS opacity transition (for hover dimming) is switched off during the
            // entrance, otherwise it smooths every frame of the fade and the card shows up late.
            .timeline({
              scrollTrigger: { trigger: card, start: "top bottom-=60" },
              delay: (i % 2) * 0.06,
              onStart: () => gsap.set(card, { transition: "none" }),
              onComplete: () => gsap.set(card, { clearProps: "transition" }),
            })
            .from(card, {
              y: 50,
              rotationX: -14,
              scale: 0.97,
              transformPerspective: 1200,
              transformOrigin: "50% 100%",
              autoAlpha: 0,
              duration: 0.9,
              ease: "expo.out",
              clearProps: "opacity,visibility",
            })
            .from(card.querySelectorAll("[data-chip]"), { autoAlpha: 0, y: 8, duration: 0.4, ease: "power2.out", stagger: 0.04, clearProps: "opacity,visibility" }, 0.3);
        });

        // Loops, each running only while its card is on screen
        const loop = (id, build) => {
          const card = q(`[data-card="${id}"]`)[0];
          const sel = gsap.utils.selector(card);
          const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5, paused: true });
          build(tl, sel);
          ScrollTrigger.create({
            trigger: card,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
          });
        };

        loop("frontend", (tl, s) =>
          tl
            .from(s("[data-fe]"), { autoAlpha: 0, y: 10, duration: 0.5, ease: "power2.out", stagger: 0.18 })
            .to({}, { duration: 1.8 })
            .to(s("[data-fe]"), { autoAlpha: 0, duration: 0.4, ease: "power1.in" })
        );

        loop("mobile", (tl, s) =>
          tl
            .to(s("[data-mob-track]"), { xPercent: -50, duration: 0.9, ease: "expo.inOut" }, "+=1.4")
            .to(s("[data-mob-track]"), { xPercent: 0, duration: 0.9, ease: "expo.inOut" }, "+=1.6")
        );

        loop("backend", (tl, s) =>
          tl
            .fromTo(
              s("[data-be]"),
              { clipPath: "inset(0% 100% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power2.out", stagger: 0.45 }
            )
            .to({}, { duration: 1.6 })
            .to(s("[data-be]"), { autoAlpha: 0, duration: 0.4 })
        );

        loop("database", (tl, s) =>
          tl
            .fromTo(
              s("[data-db]"),
              { autoAlpha: 0, y: -8, backgroundColor: "rgba(231,130,96,0.22)" },
              { autoAlpha: 1, y: 0, backgroundColor: "rgba(231,130,96,0)", duration: 1, ease: "power2.out", stagger: 0.4 }
            )
            .to({}, { duration: 1.4 })
            .to(s("[data-db]"), { autoAlpha: 0, duration: 0.4 })
        );

        loop("cloud", (tl, s) => {
          const nodes = s("[data-cl-node]");
          const on = (i) => () => nodes.forEach((n, j) => (n.dataset.on = String(j <= i)));
          tl.call(on(0))
            .fromTo(s("[data-cl-fill]"), { scaleX: 0 }, { scaleX: 0.5, duration: 1.1, ease: "power1.inOut" })
            .call(on(1))
            .to(s("[data-cl-fill]"), { scaleX: 1, duration: 1.1, ease: "power1.inOut" })
            .call(on(2))
            .to({}, { duration: 1.6 })
            .call(on(-1));
        });

        loop("tools", (tl, s) =>
          tl
            .fromTo(s("[data-git-path]"), { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: 0.5 })
            .from(s("[data-git-dot]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, ease: "back.out(2)", stagger: 0.12 }, 0.3)
            .to({}, { duration: 1.6 })
            .to([...s("[data-git-path]"), ...s("[data-git-dot]")], { autoAlpha: 0, duration: 0.4 })
        );

        // Certifications: cards flip up, seals pop in, rings turn continuously
        q("[data-cert]").forEach((card, i) => {
          gsap
            .timeline({ scrollTrigger: { trigger: card, start: "top bottom-=60" }, delay: i * 0.06 })
            .from(card, {
              y: 50,
              rotationX: -14,
              transformPerspective: 1200,
              transformOrigin: "50% 100%",
              autoAlpha: 0,
              duration: 0.9,
              ease: "expo.out",
              clearProps: "opacity,visibility",
            })
            .from(card.querySelector("[data-seal-core]"), { scale: 0, svgOrigin: "50 50", duration: 0.7, ease: "back.out(2.2)" }, 0.35);

          const spin = gsap.to(card.querySelector("[data-seal-ring]"), { rotation: 360, svgOrigin: "50 50", duration: 18, ease: "none", repeat: -1 });
          card.addEventListener("pointerenter", () => gsap.to(spin, { timeScale: 5, duration: 0.6 }));
          card.addEventListener("pointerleave", () => gsap.to(spin, { timeScale: 1, duration: 0.8 }));
        });

        return () => split.revert();
      });

      // Certifications tilt (mouse/trackpad only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cleanups = q("[data-cert]").map((card) => {
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
          const onMove = (e) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 10);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
          };
          const onLeave = () => (rx(0), ry(0));
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
          return () => {
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          };
        });
        return () => cleanups.forEach((c) => c());
      });

      // Cursor glow, border light, tilt, visual parallax and magnetic tags (mouse/trackpad only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cleanups = q("[data-card]").map((card) => {
          const visual = card.querySelector("[data-visual]");
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
          const vx = gsap.quickTo(visual, "x", { duration: 0.8, ease: "power3.out" });
          const vy = gsap.quickTo(visual, "y", { duration: 0.8, ease: "power3.out" });

          const onMove = (e) => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            const px = x / r.width - 0.5;
            const py = y / r.height - 0.5;
            card.style.setProperty("--mx", `${x}px`);
            card.style.setProperty("--my", `${y}px`);
            ry(px * 6);
            rx(-py * 6);
            vx(-px * 18);
            vy(-py * 12);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
            vx(0);
            vy(0);
          };
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);

          // Tags lean toward the cursor
          const chipCleanups = [...card.querySelectorAll("[data-chip]")].map((chip) => {
            const cx = gsap.quickTo(chip, "x", { duration: 0.4, ease: "power3.out" });
            const cy = gsap.quickTo(chip, "y", { duration: 0.4, ease: "power3.out" });
            const move = (e) => {
              const r = chip.getBoundingClientRect();
              cx((e.clientX - (r.left + r.width / 2)) * 0.3);
              cy((e.clientY - (r.top + r.height / 2)) * 0.3);
            };
            const leave = () => (cx(0), cy(0));
            chip.addEventListener("pointermove", move);
            chip.addEventListener("pointerleave", leave);
            return () => {
              chip.removeEventListener("pointermove", move);
              chip.removeEventListener("pointerleave", leave);
            };
          });

          return () => {
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
            chipCleanups.forEach((c) => c());
          };
        });
        return () => cleanups.forEach((c) => c());
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="relative bg-ivory py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-page px-gutter">
        <h2
          ref={headRef}
          id="skills-title"
          className="max-w-[18ch] text-title leading-[1.05] tracking-[-0.035em] text-electric"
          style={{ fontStretch: "108%" }}
        >
          Every layer, from interface to infrastructure.
        </h2>

        <div data-grid className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-12 lg:gap-5 [&:has([data-card]:hover)>[data-card]:not(:hover)]:opacity-55">
          {CARDS.map(({ id, name, text, skills, span }) => {
            const Visual = VISUALS[id];
            return (
              <article
                key={id}
                data-card={id}
                className={`group relative flex flex-col overflow-hidden rounded-[14px] border border-line bg-[#f7f4ee] p-6 transition-[opacity,box-shadow] duration-500 ease-expo hover:shadow-[0_40px_80px_-40px_rgb(41_41_41_/_0.45)] md:p-7 ${span}`}
              >
                {/* Fine grain for a tactile finish */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-multiply"
                  style={{ backgroundImage: GRAIN, backgroundSize: "160px 160px" }}
                />

                {/* Border light under the cursor (a 1px ring) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] rounded-[14px] p-px opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), #E78260, rgb(231 130 96 / 0.25) 45%, transparent 70%)",
                    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                    WebkitMaskComposite: "xor",
                    mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
                  }}
                />

                {/* Cursor glow */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgb(231 130 96 / 0.16), transparent 60%)",
                  }}
                />

                <div className="relative">
                  <h3 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-electric md:text-[1.75rem]" style={{ fontStretch: "108%" }}>
                    {name}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted md:text-base">{text}</p>
                </div>

                <div data-visual aria-hidden="true" className="relative my-7 grid min-h-[12rem] flex-1 place-items-center md:my-8">
                  <Visual />
                </div>

                <ul className="relative flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <li
                      key={skill}
                      data-chip
                      className="rounded-full border border-line bg-ivory px-3 py-1 text-xs font-medium text-electric transition-colors duration-300 hover:border-terracotta hover:text-terracotta-deep md:text-sm"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Certifications */}
        <div className="mt-24 md:mt-32">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h3 className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight font-bold tracking-[-0.03em] text-electric" style={{ fontStretch: "108%" }}>
              Certifications
            </h3>
            <p className="text-sm text-muted">Select a card to see the verified credential.</p>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {CERTS.map(({ title, issuer, url, featured }, i) => (
              <li key={url} className="[perspective:1200px]">
                <a
                  data-cert
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group relative flex h-full min-h-[16rem] flex-col justify-between overflow-hidden rounded-[14px] border p-6 transition-shadow duration-500 hover:shadow-[0_40px_70px_-35px_rgb(41_41_41_/_0.5)] ${
                    featured ? "border-electric bg-electric text-ivory" : "border-line bg-[#f7f4ee] text-electric"
                  }`}
                >
                  {/* Light sweep on hover */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent to-transparent transition-transform duration-[1100ms] ease-out group-hover:translate-x-[420%] ${
                      featured ? "via-white/25" : "via-white/80"
                    }`}
                  />
                  {/* Terracotta corner glow */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-[radial-gradient(circle,rgb(231_130_96_/_0.35),transparent_65%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
                  />

                  <span className="relative flex items-start justify-between">
                    <Seal id={i} featured={featured} />
                    <span
                      aria-hidden="true"
                      className={`grid size-9 place-items-center rounded-full border transition-colors duration-300 ${
                        featured ? "border-ivory/25 group-hover:bg-terracotta group-hover:border-terracotta" : "border-line group-hover:bg-electric group-hover:text-ivory"
                      }`}
                    >
                      <svg viewBox="0 0 12 12" className="size-3">
                        <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                    </span>
                  </span>

                  <span className="relative mt-8 block">
                    <span className={`block text-xs font-medium ${featured ? "text-ivory/60" : "text-muted"}`}>{issuer}</span>
                    <span className="mt-1.5 block font-display text-xl leading-snug font-bold tracking-[-0.02em]" style={{ fontStretch: "106%" }}>
                      {title}
                    </span>
                    <span className="sr-only"> (opens the verified credential in a new tab)</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
