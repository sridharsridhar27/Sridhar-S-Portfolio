"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

// ---------------------------------------------------------------------------
// Contact details. Edit freely.
// ---------------------------------------------------------------------------
const EMAIL = "sridharberlin27@gmail.com";
const ROWS = [
  { id: "email", label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { id: "phone", label: "Phone", value: "+91 93448 91934", href: "tel:+919344891934" },
  { id: "whatsapp", label: "WhatsApp", value: "Chat on WhatsApp", href: "https://wa.me/919344891934", external: true },
  { id: "github", label: "GitHub", value: "sridharsridhar27", href: "https://github.com/sridharsridhar27", external: true },
];

const clamp = gsap.utils.clamp(-38, 38);

function Arrow({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={className}>
      <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function RowIcon({ id }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.05rem]">
      {id === "email" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2.5" {...common} />
          <path d="m4 7 8 6 8-6" {...common} />
        </>
      )}
      {id === "phone" && (
        <path d="M6.6 3.5h2.6l1.4 4-2 1.4a12 12 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" {...common} />
      )}
      {id === "whatsapp" && (
        <>
          <path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.3 19Z" {...common} />
          <path d="M9.2 8.6c.3 2.6 3.2 5.5 5.8 5.9l1-1.2-1.8-1-.8.7c-1-.4-2.2-1.6-2.6-2.6l.7-.8-1-1.8Z" fill="currentColor" stroke="none" />
        </>
      )}
      {id === "github" && (
        <path d="M9 19c-4 1.3-4-2-5.5-2.5M14.5 21v-3.2c0-1 .1-1.4-.5-2 2.6-.3 5.2-1.3 5.2-5.6a4.4 4.4 0 0 0-1.2-3 4 4 0 0 0-.1-3s-1-.3-3.2 1.2a11 11 0 0 0-5.6 0C6.9 3.9 5.9 4.2 5.9 4.2a4 4 0 0 0-.1 3 4.4 4.4 0 0 0-1.2 3c0 4.3 2.6 5.3 5.2 5.6-.6.6-.6 1.2-.5 2V21" {...common} />
      )}
    </svg>
  );
}

// Decorative barcode
function Barcode() {
  const bars = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 4, 1, 1, 2, 1, 3, 2];
  return (
    <span aria-hidden="true" className="flex h-6 items-stretch gap-[2px]">
      {bars.map((w, i) => (
        <span key={i} className="bg-electric" style={{ width: `${w * 1.3}px`, opacity: i % 7 === 3 ? 0.35 : 1 }} />
      ))}
    </span>
  );
}

/**
 * Contact (hanging contact pass)
 * - The pass drops in on its strap and swings into place, then sways gently.
 * - The contact rows deal in one by one; a light sweep crosses the card now and then.
 * - It leans and tilts toward the cursor with a moving glare; drag it and it springs back.
 * With reduced motion: everything is static.
 */
export default function Contact() {
  const root = useRef(null);
  const headRef = useRef(null);
  const stageRef = useRef(null);
  const swayRef = useRef(null);
  const pendRef = useRef(null);
  const cardRef = useRef(null);
  const sheenRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const lenis = useLenis();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const toTop = () => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 }));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const split = SplitText.create(headRef.current, { type: "lines", mask: "lines" });
        gsap.from(split.lines, {
          yPercent: 100,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: headRef.current, start: "top 85%" },
        });

        // Drop in, swing into place, then deal in the card contents
        gsap
          .timeline({ scrollTrigger: { trigger: stageRef.current, start: "top 75%" } })
          .from(swayRef.current, { yPercent: -120, rotation: 22, duration: 1.8, ease: "elastic.out(1, 0.45)" })
          .from(q("[data-pass-item]"), { y: 14, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 }, 0.55)
          .from(q("[data-pass-row]"), { x: -18, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.09 }, 0.8)
          .to(swayRef.current, { rotation: 1.6, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }, ">-0.6");

        // A light sweep across the card every few seconds
        gsap.fromTo(
          sheenRef.current,
          { xPercent: -160 },
          { xPercent: 260, duration: 1.6, ease: "power2.inOut", repeat: -1, repeatDelay: 4.5, delay: 2.4 }
        );

        const pend = pendRef.current;
        const stage = stageRef.current;
        const card = cardRef.current;
        const lean = gsap.quickTo(pend, "rotation", { duration: 1.2, ease: "elastic.out(1, 0.35)" });
        const tiltX = gsap.quickTo(card, "rotationX", { duration: 0.8, ease: "power3.out" });
        const tiltY = gsap.quickTo(card, "rotationY", { duration: 0.8, ease: "power3.out" });
        let drag = null;

        const onStageMove = (e) => {
          if (drag || e.pointerType !== "mouse") return;
          const r = stage.getBoundingClientRect();
          lean(((e.clientX - r.left) / r.width - 0.5) * -10);
        };
        const onStageLeave = () => !drag && lean(0);

        // Tilt + glare follow the cursor over the card (mouse only)
        const onCardMove = (e) => {
          if (drag) {
            const dx = e.clientX - drag.x;
            gsap.set(pend, { rotation: clamp((Math.atan2(dx, drag.len) * 180) / Math.PI) });
            return;
          }
          if (e.pointerType !== "mouse") return;
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          tiltY((px - 0.5) * 12);
          tiltX((0.5 - py) * 10);
          card.style.setProperty("--gx", `${px * 100}%`);
          card.style.setProperty("--gy", `${py * 100}%`);
          card.style.setProperty("--ga", "1");
        };
        const onCardLeave = () => {
          tiltX(0);
          tiltY(0);
          card.style.setProperty("--ga", "0");
        };

        // Drag anywhere that isn't a link or button
        const onDown = (e) => {
          if (e.target.closest("a, button")) return;
          const pr = pend.getBoundingClientRect();
          drag = { x: e.clientX, len: Math.max(200, e.clientY - pr.top) };
          card.setPointerCapture(e.pointerId);
        };
        const onUp = () => {
          if (!drag) return;
          drag = null;
          gsap.to(pend, { rotation: 0, duration: 2.4, ease: "elastic.out(1, 0.25)", overwrite: true });
        };

        stage.addEventListener("pointermove", onStageMove);
        stage.addEventListener("pointerleave", onStageLeave);
        card.addEventListener("pointermove", onCardMove);
        card.addEventListener("pointerleave", onCardLeave);
        card.addEventListener("pointerdown", onDown);
        card.addEventListener("pointerup", onUp);
        card.addEventListener("pointercancel", onUp);

        return () => {
          split.revert();
          stage.removeEventListener("pointermove", onStageMove);
          stage.removeEventListener("pointerleave", onStageLeave);
          card.removeEventListener("pointermove", onCardMove);
          card.removeEventListener("pointerleave", onCardLeave);
          card.removeEventListener("pointerdown", onDown);
          card.removeEventListener("pointerup", onUp);
          card.removeEventListener("pointercancel", onUp);
        };
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="relative overflow-clip bg-ivory">
      {/* Soft terracotta glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-0 size-[min(130vw,60rem)] translate-x-1/3 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(231_130_96_/_0.16),transparent_62%)]"
      />

      <div className="relative mx-auto grid max-w-page gap-6 px-gutter lg:grid-cols-12 lg:items-center">
        {/* Headline */}
        <div className="pt-16 md:pt-20 lg:col-span-6 lg:py-24">
          <h2
            ref={headRef}
            id="contact-title"
            className="text-[clamp(2.5rem,6.2vw,5.75rem)] leading-[1] tracking-[-0.045em] text-electric"
            style={{ fontStretch: "112%" }}
          >
            Let&apos;s build something great together.
          </h2>
          <p className="mt-6 max-w-[34ch] text-lead leading-relaxed text-muted">
            Have a website or app in mind? Reach me on any of these.
          </p>
        </div>

        {/* Hanging pass */}
        <div ref={stageRef} className="relative h-[41rem] touch-pan-y select-none sm:h-[44rem] lg:col-span-6 lg:h-[47rem]">
          <div ref={swayRef} className="absolute inset-x-0 top-0 flex justify-center" style={{ transformOrigin: "50% 0%" }}>
            <div ref={pendRef} className="flex flex-col items-center" style={{ transformOrigin: "50% 0%" }}>
              {/* Strap */}
              <div
                aria-hidden="true"
                className="relative flex h-28 w-7 justify-center overflow-hidden bg-terracotta shadow-[inset_2px_0_0_rgb(255_255_255_/_0.25),inset_-2px_0_0_rgb(120_50_25_/_0.25)] sm:h-36 lg:h-48"
              >
                <span className="pt-2 font-mono text-[0.6rem] tracking-[0.25em] whitespace-nowrap text-ivory/80 [writing-mode:vertical-rl]">
                  Sridhar S · Sridhar S · Sridhar S · Sridhar S
                </span>
              </div>
              {/* Metal clip */}
              <svg aria-hidden="true" viewBox="0 0 40 30" className="-mt-1 h-7 w-9 drop-shadow-[0_2px_2px_rgb(41_41_41_/_0.25)]">
                <rect x="13" y="0" width="14" height="12" rx="2" fill="#bdb6a9" />
                <rect x="6" y="10" width="28" height="14" rx="7" fill="none" stroke="#a9a193" strokeWidth="3.5" />
              </svg>

              {/* Card */}
              <div className="-mt-2 [perspective:1200px]">
                <div
                  ref={cardRef}
                  className="relative w-[min(19rem,86vw)] cursor-grab overflow-hidden rounded-[20px] border border-line bg-[#fbf9f4] p-5 shadow-[0_40px_80px_-35px_rgb(41_41_41_/_0.55)] [--ga:0] [--gx:50%] [--gy:30%] active:cursor-grabbing sm:w-[21rem] sm:p-6 lg:w-[23rem]"
                >
                  {/* Grain */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-multiply"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
                    }}
                  />
                  {/* Cursor glare */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{
                      opacity: "var(--ga)",
                      background: "radial-gradient(22rem circle at var(--gx) var(--gy), rgb(231 130 96 / 0.14), transparent 60%)",
                    }}
                  />
                  {/* Light sweep */}
                  <span
                    ref={sheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-y-10 left-0 w-1/3 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255_/_0.7),transparent)]"
                    style={{ transform: "translateX(-160%)" }}
                  />
                  {/* Terracotta edge */}
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-terracotta" />

                  <div className="relative">
                    {/* Punched slot */}
                    <span aria-hidden="true" className="mx-auto mb-5 block h-2.5 w-14 rounded-full bg-ivory-deep shadow-[inset_0_1px_2px_rgb(41_41_41_/_0.25)]" />

                    {/* Identity */}
                    <div data-pass-item className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-ivory-deep ring-2 ring-terracotta/60 ring-offset-2 ring-offset-[#fbf9f4]">
                        <Image src="/sridhar.webp" alt="" fill sizes="48px" className="object-cover object-top mix-blend-multiply" draggable={false} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-lg leading-none font-extrabold tracking-[-0.03em] text-electric" style={{ fontStretch: "112%" }}>
                          Sridhar S
                        </span>
                        <span className="mt-1 block text-xs text-muted">Full-stack developer · web and mobile</span>
                      </span>
                    </div>

                    <p
                      data-pass-item
                      className="mt-6 font-display text-[1.7rem] leading-none font-extrabold tracking-[-0.035em] text-electric sm:text-[1.9rem]"
                      style={{ fontStretch: "115%" }}
                    >
                      Get in touch
                    </p>

                    {/* Contact rows */}
                    <ul className="mt-4 space-y-1.5">
                      {ROWS.map((row) => (
                        <li key={row.id} data-pass-row className="group relative">
                          <a
                            href={row.href}
                            {...(row.external && { target: "_blank", rel: "noopener noreferrer" })}
                            draggable={false}
                            className="flex min-h-14 items-center gap-2.5 rounded-[12px] min-[360px]:gap-3 border border-transparent py-2 pr-3 pl-2 transition-colors duration-300 hover:border-line hover:bg-ivory focus-visible:border-line focus-visible:bg-ivory"
                          >
                            <span className="grid size-8 shrink-0 place-items-center min-[360px]:size-9 rounded-[10px] bg-electric text-ivory transition-colors duration-300 group-hover:bg-terracotta group-hover:text-electric">
                              <RowIcon id={row.id} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className={`block text-[0.7rem] text-muted ${row.id === "email" ? "pr-16" : ""}`}>{row.label}</span>
                              <span className="block truncate text-[0.74rem] font-semibold min-[360px]:text-[0.78rem] text-electric min-[380px]:text-[0.82rem] sm:text-sm">
                                {row.value}
                              </span>
                            </span>
                            {row.id !== "email" && (
                              <Arrow className="size-2.5 shrink-0 text-muted transition-all duration-500 ease-expo group-hover:rotate-45 group-hover:text-electric" />
                            )}
                            {row.external && <span className="sr-only"> (opens in a new tab)</span>}
                          </a>
                          {row.id === "email" && (
                            <button
                              type="button"
                              onClick={copyEmail}
                              className="absolute top-2 right-2 rounded-full border border-line bg-ivory px-2.5 py-0.5 text-[0.7rem] font-medium text-electric transition-colors duration-300 hover:border-electric"
                            >
                              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>

                    {/* Footer */}
                    <div data-pass-item className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-line pt-4">
                      <Barcode />
                      <span className="font-mono text-[0.7rem] text-muted">2026</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom line */}
      <div className="relative mx-auto flex max-w-page flex-col gap-4 border-t border-line px-gutter py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Sridhar S. Built with Next.js.</p>
        <button
          type="button"
          onClick={toTop}
          className="group inline-flex min-h-11 items-center gap-2 self-start font-medium text-electric sm:self-auto"
        >
          Back to top
          <Arrow className="size-3 -rotate-45 transition-transform duration-500 ease-expo group-hover:-translate-y-0.5" />
        </button>
      </div>
    </section>
  );
}
