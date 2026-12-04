"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import Button from "@/components/ui/Button";
import { whenSplashDone } from "@/lib/splash";

// Sections the navbar links to. Each section needs a matching id, e.g. <section id="about">.
export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

const GITHUB_URL = "https://github.com/sridharsridhar27";
const EASE = [0.16, 1, 0.3, 1];

/**
 * Navbar
 * - Hides while scrolling down, comes back when scrolling up.
 * - Gets an ivory, blurred background once you leave the top of the page.
 * - Highlights the section currently in view.
 * - Phones (< 768px): menu button opens a full-screen menu (Escape closes it; focus is managed).
 */
const WORDMARK = "Sridhar S".split("");
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz0123456789";
const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/**
 * Wordmark: "decode"
 * - On load, and again on hover or focus, each letter cycles through random characters
 *   (in terracotta) before locking into place, left to right, like code compiling into a name.
 * - A terracotta cursor sits after the name: it blinks, and stretches out on hover.
 * - Each letter keeps its final width, so nothing around it shifts while it decodes.
 * With reduced motion: the name shows as is and the cursor stays still.
 */
function Wordmark({ reduce, ready }) {
  const [chars, setChars] = useState(() => WORDMARK.map((c) => ({ c, done: true })));
  const timer = useRef(null);

  const decode = (delay = 0) => {
    if (reduce || timer.current) return;
    const t0 = performance.now() + delay;
    timer.current = setInterval(() => {
      const t = performance.now() - t0;
      if (t < 0) return;
      let finished = true;
      const next = WORDMARK.map((c, i) => {
        if (c === " " || t >= 260 + i * 55) return { c, done: true };
        finished = false;
        return { c: rand(), done: false };
      });
      setChars(next);
      if (finished) {
        clearInterval(timer.current);
        timer.current = null;
      }
    }, 45);
  };

  useEffect(() => {
    if (ready) decode(350);
    return () => {
      clearInterval(timer.current);
      timer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, ready]);

  return (
    <span className="flex flex-col" onMouseEnter={() => decode()} onFocus={() => decode()}>
    <span className="flex items-baseline">
      <span aria-hidden="true" className="flex">
        {WORDMARK.map((final, i) => (
          <span key={i} className="relative inline-block">
            {/* Final letter holds the width */}
            <span className="invisible">{final === " " ? "\u00A0" : final}</span>
            <span
              className={`absolute inset-0 flex justify-center transition-colors duration-200 ${
                chars[i].done ? "text-electric" : "text-terracotta-deep"
              }`}
            >
              {chars[i].c === " " ? "\u00A0" : chars[i].c}
            </span>
          </span>
        ))}
      </span>

      {/* Cursor */}
      <span
        aria-hidden="true"
        className="relative ml-1 inline-block h-[0.72em] w-[0.42em] translate-y-[0.06em] self-end transition-[width] duration-500 ease-expo group-hover:w-[1.1em] group-focus-visible:w-[1.1em]"
      >
        <motion.span
          className="absolute inset-0 rounded-[2px] bg-terracotta"
          animate={reduce ? undefined : { opacity: [1, 1, 0, 0] }}
          transition={reduce ? undefined : { duration: 1.1, times: [0, 0.5, 0.55, 1], repeat: Infinity, ease: "linear" }}
        />
      </span>
    </span>

      {/* Designation */}
      <motion.span
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={ready ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
        className="mt-1 flex items-center gap-1.5 font-sans text-[0.68rem] font-medium tracking-normal whitespace-nowrap text-muted md:text-xs"
        style={{ fontStretch: "100%" }}
      >
        <span className="size-1 rounded-full bg-terracotta" />
        Full-stack developer
      </motion.span>
    </span>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(null);
  const menuButton = useRef(null);
  const firstLink = useRef(null);
  const reduce = useReducedMotion();
  const lenis = useLenis();

  // Enter once the splash screen lifts
  useEffect(() => {
    let active = true;
    whenSplashDone().then(() => active && setReady(true));
    return () => {
      active = false;
    };
  }, []);

  // Background once the page scrolls (the bar always stays pinned to the top)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < window.innerHeight * 0.5) setActive(null);
    };
    const frame = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Current section (sections that don't exist yet are simply skipped)
  useEffect(() => {
    const sections = NAV_LINKS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mobile menu: pause page scroll, Escape to close, move focus in and back out
  useEffect(() => {
    if (!open) return;
    const button = menuButton.current;
    lenis?.stop();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    firstLink.current?.focus({ preventScroll: true });
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      button?.focus({ preventScroll: true });
    };
  }, [open, lenis]);

  // Close the menu if the screen grows to the desktop layout
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Smooth-scroll to a section (or the top), closing the menu first
  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    const target = id ? `#${id}` : 0;
    if (lenis) {
      lenis.start();
      lenis.scrollTo(target);
    } else if (id) {
      document.getElementById(id)?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  const solid = scrolled && !open;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-base focus:bg-electric focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        Skip to content
      </a>

      <motion.header
        initial={reduce ? false : { y: -24, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : undefined}
        transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={`border-b transition-[background-color,border-color] duration-500 ease-expo ${solid ? "border-line/70 bg-ivory/80 backdrop-blur-md" : "border-transparent bg-transparent"}`}
        >
          <nav aria-label="Main" className="mx-auto flex h-16 max-w-page items-center justify-between gap-6 px-gutter md:h-[4.5rem]">
            {/* Wordmark: back to top */}
            <a
              href="#"
              onClick={(e) => go(e, null)}
              aria-label="Sridhar S, full-stack developer. Back to top"
              className="group -m-1 rounded-[8px] p-1 font-display text-lg leading-none font-extrabold tracking-[-0.03em] text-electric outline-offset-4 md:text-xl"
              style={{ fontStretch: "112%" }}
            >
              <Wordmark reduce={reduce} ready={ready} />
            </a>

            {/* Desktop links */}
            <ul className="hidden items-center md:flex">
              {NAV_LINKS.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => go(e, id)}
                    aria-current={active === id ? "true" : undefined}
                    className="group relative inline-flex min-h-11 items-center px-3.5 text-sm font-medium text-electric/70 transition-colors duration-300 hover:text-electric aria-[current=true]:text-electric"
                  >
                    {label}
                    <span
                      aria-hidden="true"
                      className="absolute right-3.5 bottom-2 left-3.5 h-px origin-left scale-x-0 bg-terracotta transition-transform duration-500 ease-expo group-hover:scale-x-100 group-aria-[current=true]:scale-x-100"
                    />
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center">
              <span className="hidden md:block">
                <Button href="#contact" size="sm" onClick={(e) => go(e, "contact")}>
                  Get in touch
                </Button>
              </span>

              {/* Mobile menu button: two lines that turn into an X */}
              <button
                ref={menuButton}
                type="button"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((o) => !o)}
                className="-mr-2.5 inline-flex size-11 items-center justify-center md:hidden"
              >
                <span aria-hidden="true" className="relative block h-3 w-6">
                  <span
                    className={`absolute top-0 left-0 h-[1.5px] w-full bg-electric transition-transform duration-500 ease-expo ${
                      open ? "translate-y-[5.25px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] w-full bg-electric transition-transform duration-500 ease-expo ${
                      open ? "-translate-y-[5.25px] -rotate-45" : ""
                    }`}
                  />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col bg-ivory px-gutter pt-24 pb-10 md:hidden"
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map(({ id, label }, i) => (
                <li key={id} className="overflow-hidden border-b border-line">
                  <motion.a
                    ref={i === 0 ? firstLink : undefined}
                    href={`#${id}`}
                    onClick={(e) => go(e, id)}
                    aria-current={active === id ? "true" : undefined}
                    initial={reduce ? false : { y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={reduce ? undefined : { y: "100%" }}
                    transition={{ duration: 0.7, ease: EASE, delay: reduce ? 0 : 0.15 + i * 0.06 }}
                    className="block py-4 font-display text-[clamp(2.25rem,11vw,3.25rem)] leading-none font-bold tracking-[-0.03em] text-electric aria-[current=true]:text-terracotta-deep"
                  >
                    {label}
                  </motion.a>
                </li>
              ))}
            </ul>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: reduce ? 0 : 0.45 }}
              className="mt-auto flex items-center justify-between gap-6"
            >
              <Button href="#contact" onClick={(e) => go(e, "contact")}>
                Get in touch
              </Button>
              <Button href={GITHUB_URL} variant="link" target="_blank" rel="noopener noreferrer">
                GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
