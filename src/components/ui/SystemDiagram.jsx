"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// ---------------------------------------------------------------------------
// Content: edit these to change what the diagram shows
// ---------------------------------------------------------------------------
const NODES = {
  web: { tech: "Next.js", layer: "Website" },
  app: { tech: "React Native", layer: "Mobile app" },
  api: { tech: "Express.js", layer: "API" },
  db: { tech: "PostgreSQL", layer: "Database" },
};

// Requests played in a loop, alternating between the website and the app.
// `view` is the screen the device shows when the response arrives.
const FLOWS = [
  { client: "web", path: "/projects", view: "projects", ui: "Visit /projects", api: "GET /api/projects", db: "SELECT * FROM projects", status: "200 OK", done: "Projects rendered" },
  { client: "app", view: "messages", ui: "Tap Send", api: "POST /api/messages", db: "INSERT INTO messages", status: "201 Created", done: "Message sent" },
  { client: "web", path: "/skills", view: "skills", ui: "Open /skills", api: "GET /api/skills", db: "SELECT * FROM skills", status: "200 OK", done: "Skills listed" },
  { client: "app", view: "feed", ui: "Pull to refresh", api: "GET /api/feed", db: "SELECT * FROM posts", status: "200 OK", done: "Feed updated" },
];

const INITIAL_LOG = { web: FLOWS[0].ui, app: FLOWS[1].ui, api: FLOWS[0].api, db: FLOWS[0].db };
const INITIAL_PATH = FLOWS[0].path;

// Cross-axis position of each client lane inside the merge connector
const LANE = { web: 0.25, app: 0.75 };

const NODE_BASE =
  "group/node relative z-10 min-w-0 rounded-base border border-line bg-ivory/85 text-left backdrop-blur-sm transition-[border-color,translate,box-shadow] duration-500 ease-expo hover:-translate-y-0.5 hover:border-electric data-[active=true]:border-terracotta data-[active=true]:shadow-[0_10px_30px_-14px_rgb(231_130_96_/_0.7)]";

// ---------------------------------------------------------------------------
// Connector geometry: "a" runs along the flow (left→right on desktop,
// top→bottom on mobile); "b" runs across it. One set of numbers draws
// correctly in both orientations.
// ---------------------------------------------------------------------------
function Segment({ along = false, at, from, to }) {
  const style = { "--at": `${at * 100}%`, "--from": `${from * 100}%`, "--len": `${(to - from) * 100}%` };
  const position = along
    ? "top-[var(--from)] left-[var(--at)] h-[var(--len)] w-px lg:top-[var(--at)] lg:left-[var(--from)] lg:h-px lg:w-[var(--len)]"
    : "top-[var(--at)] left-[var(--from)] h-px w-[var(--len)] lg:top-[var(--from)] lg:left-[var(--at)] lg:h-[var(--len)] lg:w-px";
  return <span data-line style={style} className={`absolute bg-[rgb(41_41_41_/_0.22)] ${position}`} />;
}

function Packet({ name }) {
  return (
    <span
      data-packet={name}
      style={{ "--pa": 0, "--pb": 0.5 }}
      className="invisible absolute top-[calc(var(--pa)*100%)] left-[calc(var(--pb)*100%)] z-20 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-terracotta shadow-[0_0_0_5px_rgb(231_130_96_/_0.2)] data-[kind=res]:bg-electric data-[kind=res]:shadow-[0_0_0_5px_rgb(41_41_41_/_0.12)] lg:top-[calc(var(--pb)*100%)] lg:left-[calc(var(--pa)*100%)]"
    />
  );
}

// ---------------------------------------------------------------------------
// Device mock-ups (decorative). Each screen has several views; one shows at a time.
// Built from <span>s so they are valid inside a <button>.
// ---------------------------------------------------------------------------
function SkeletonBars({ className = "" }) {
  return (
    <span data-view="loading" className={`invisible absolute inset-0 flex flex-col ${className}`}>
      <span className="block h-1.5 w-1/2 animate-pulse rounded-full bg-line" />
      <span className="block h-1.5 w-3/4 animate-pulse rounded-full bg-line" />
      <span className="block h-1.5 w-2/3 animate-pulse rounded-full bg-line" />
    </span>
  );
}

function BrowserMock() {
  return (
    <span
      aria-hidden="true"
      data-device="web"
      className="block w-full shrink-0 overflow-hidden rounded-[6px] border border-line bg-ivory lg:w-[9.5rem] xl:w-[11rem]"
    >
      {/* Window bar + address */}
      <span className="flex items-center gap-1 border-b border-line px-2 py-1.5">
        <span className="size-1.5 shrink-0 rounded-full bg-terracotta/70" />
        <span className="size-1.5 shrink-0 rounded-full bg-line" />
        <span className="size-1.5 shrink-0 rounded-full bg-line" />
        <span
          data-url
          className="ml-1.5 block min-w-0 flex-1 truncate rounded-full bg-ivory-deep px-2 py-[3px] font-mono text-[0.5rem] leading-none text-muted"
        >
          {INITIAL_PATH}
        </span>
      </span>

      {/* Page */}
      <span className="relative block h-[4.5rem] lg:h-14">
        <SkeletonBars className="gap-1.5 p-2" />

        <span data-view="projects" className="absolute inset-0 grid grid-cols-3 gap-1.5 p-2">
          {[0, 1, 2].map((i) => (
            <span key={i} data-item className="flex flex-col gap-1 rounded-[3px] border border-line bg-ivory-deep/60 p-1">
              <span className={`block flex-1 rounded-[2px] ${i === 0 ? "bg-terracotta/60" : "bg-electric/10"}`} />
              <span className="block h-1 w-3/4 rounded-full bg-electric/25" />
            </span>
          ))}
        </span>

        <span data-view="skills" className="invisible absolute inset-0 flex flex-col gap-1.5 p-2">
          <span data-item className="block h-1.5 w-1/3 rounded-full bg-electric/30" />
          <span className="flex flex-wrap gap-1">
            {[9, 6, 8, 5, 7].map((w, i) => (
              <span
                key={i}
                data-item
                style={{ width: `${w * 4}px` }}
                className={`block h-2 rounded-full ${i === 1 ? "bg-terracotta/60" : "bg-electric/12"}`}
              />
            ))}
          </span>
        </span>
      </span>
    </span>
  );
}

function PhoneMock() {
  return (
    <span
      aria-hidden="true"
      data-device="app"
      className="block w-[3.4rem] shrink-0 rounded-[11px] bg-electric p-[3px] shadow-[0_6px_16px_-8px_rgb(41_41_41_/_0.5)]"
    >
      <span className="relative block h-[5.5rem] overflow-hidden rounded-[8px] bg-ivory lg:h-[4.6rem]">
        {/* Dynamic island */}
        <span className="absolute top-1 left-1/2 z-10 h-[3px] w-3.5 -translate-x-1/2 rounded-full bg-electric" />

        <SkeletonBars className="gap-1 px-1.5 pt-3" />

        <span data-view="messages" className="absolute inset-0 flex flex-col gap-1 px-1.5 pt-3">
          <span data-item className="block h-2.5 w-[70%] rounded-[4px] rounded-bl-[1px] border border-line bg-ivory-deep" />
          <span data-item className="block h-2.5 w-[60%] self-end rounded-[4px] rounded-br-[1px] bg-electric/80" />
          <span data-item className="block h-2.5 w-[75%] self-end rounded-[4px] rounded-br-[1px] bg-terracotta" />
          <span
            data-item
            className="flex items-center gap-0.5 self-end font-mono text-[0.4rem] leading-none text-terracotta-deep"
          >
            <svg viewBox="0 0 8 8" className="size-1.5">
              <path d="M1 4.2 3 6l4-4.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            Sent
          </span>
        </span>

        <span data-view="feed" className="invisible absolute inset-0 flex flex-col gap-1.5 px-1.5 pt-3">
          {[0, 1, 2].map((i) => (
            <span key={i} data-item className="flex items-center gap-1">
              <span className={`size-2 shrink-0 rounded-full ${i === 0 ? "bg-terracotta/70" : "bg-electric/20"}`} />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="block h-1 w-full rounded-full bg-electric/25" />
                <span className="block h-1 w-2/3 rounded-full bg-electric/12" />
              </span>
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Nodes
// ---------------------------------------------------------------------------
function NodeText({ id }) {
  const { tech, layer } = NODES[id];
  return (
    <span className="block min-w-0 flex-1">
      <span className="block truncate font-display text-base leading-tight font-semibold tracking-[-0.02em] sm:text-lg">
        {tech}
      </span>
      <span className="block text-xs text-muted">{layer}</span>
      <span className="mt-2.5 flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-line transition-colors duration-300 group-data-[active=true]/node:bg-terracotta"
        />
        <span aria-hidden="true" data-log={id} className="truncate font-mono text-[0.6875rem] leading-none text-terracotta-deep">
          {INITIAL_LOG[id]}
        </span>
      </span>
    </span>
  );
}

// Website / Mobile app: a device plus text. Buttons: choosing one sends a request.
function ClientNode({ id, onSend, className = "" }) {
  const { layer } = NODES[id];
  return (
    <button
      type="button"
      onClick={() => onSend(id)}
      aria-label={`Send a sample request from the ${layer.toLowerCase()}`}
      data-node={id}
      data-active="false"
      data-diagram-node
      className={`${NODE_BASE} flex cursor-pointer flex-col gap-3 p-3 active:translate-y-0 lg:flex-row lg:items-center lg:gap-4 lg:p-2.5 ${className}`}
    >
      {id === "web" ? <BrowserMock /> : <PhoneMock />}
      <NodeText id={id} />
    </button>
  );
}

// Express.js / PostgreSQL
function ServerNode({ id, className = "" }) {
  return (
    <div data-node={id} data-active="false" data-diagram-node className={`${NODE_BASE} px-3.5 py-3 sm:px-4 ${className}`}>
      <NodeText id={id} />
    </div>
  );
}

/**
 * SystemDiagram
 * A Next.js website (browser) and a React Native app (phone) both call one
 * Express.js API, which reads and writes PostgreSQL. Requests travel in
 * terracotta, responses return in Electric Black, and the device screen
 * changes when its response arrives.
 * `live` starts the loop; it pauses off-screen. Choosing a device sends its
 * next request now. With reduced motion nothing moves; choosing a device
 * updates everything instantly.
 */
export default function SystemDiagram({ live = false }) {
  const root = useRef(null);
  const announceRef = useRef(null);
  const sendRef = useRef(null);

  const onSend = (client) => sendRef.current?.(client);

  useGSAP(
    () => {
      if (!live) return;
      const q = gsap.utils.selector(root);
      const nodes = q("[data-node]");
      const mm = gsap.matchMedia();
      let current = 0;

      const setActive = (id) => nodes.forEach((n) => (n.dataset.active = String(n.dataset.node === id)));

      const writeLog = (id, text, animate = true) => {
        const log = q(`[data-log="${id}"]`)[0];
        log.textContent = text;
        if (animate) gsap.fromTo(log, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" });
      };

      const setPath = (path) => {
        if (path) q("[data-url]")[0].textContent = path;
      };

      // Show one screen on a device; animate its items in
      const showView = (client, view, animate = true) => {
        q(`[data-device="${client}"] [data-view]`).forEach((v) => {
          const on = v.dataset.view === view;
          gsap.set(v, { autoAlpha: on ? 1 : 0 });
          if (on && animate) {
            gsap.fromTo(
              v.querySelectorAll("[data-item]"),
              { autoAlpha: 0, y: 6 },
              { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" }
            );
          }
        });
      };

      const startRequest = (flow) => {
        setActive(flow.client);
        writeLog(flow.client, flow.ui);
        setPath(flow.path);
        showView(flow.client, "loading", false);
      };

      // Next flow for a client, after the one currently playing
      const nextFlowFor = (client) => {
        for (let step = 1; step <= FLOWS.length; step++) {
          const i = (current + step) % FLOWS.length;
          if (FLOWS[i].client === client) return i;
        }
        return 0;
      };

      const announce = (i) => {
        const f = FLOWS[i];
        announceRef.current.textContent = `${NODES[f.client].layer} sent ${f.api}. The API queried PostgreSQL and returned ${f.status}.`;
      };

      // Reduced motion: choosing a device updates the diagram instantly
      mm.add("(prefers-reduced-motion: reduce)", () => {
        sendRef.current = (client) => {
          const i = nextFlowFor(client);
          const f = FLOWS[i];
          current = i;
          setPath(f.path);
          showView(client, f.view, false);
          writeLog(client, f.done, false);
          writeLog("api", f.status, false);
          writeLog("db", f.db, false);
          setActive(client);
          announce(i);
        };
        return () => {
          sendRef.current = null;
          setActive(null);
        };
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const merge = q('[data-packet="merge"]')[0];
        const toDb = q('[data-packet="db"]')[0];
        const loop = gsap.timeline({ repeat: -1, paused: true });

        const step = (id, text, extra) =>
          loop.call(() => {
            setActive(id);
            writeLog(id, text);
            extra?.();
          });

        // Move a packet through a list of {a, b} points
        const move = (packet, kind, points, position) => {
          const [start, ...rest] = points;
          loop.set(packet, { "--pa": start.a, "--pb": start.b, autoAlpha: 1, attr: { "data-kind": kind } }, position);
          let prev = start;
          rest.forEach((pt, i) => {
            const distance = Math.abs(pt.a - prev.a) + Math.abs(pt.b - prev.b);
            const ease = rest.length === 1 ? "power2.inOut" : i === 0 ? "power1.in" : i === rest.length - 1 ? "power1.out" : "none";
            loop.to(packet, { "--pa": pt.a, "--pb": pt.b, duration: Math.max(0.18, distance * 0.75), ease });
            prev = pt;
          });
          loop.set(packet, { autoAlpha: 0 });
        };

        FLOWS.forEach((flow, index) => {
          const lane = LANE[flow.client];
          const toApi = [
            { a: 0, b: lane },
            { a: 0.5, b: lane },
            { a: 0.5, b: 0.5 },
            { a: 1, b: 0.5 },
          ];

          loop.addLabel(`flow-${index}`);
          loop.call(() => {
            current = index;
            startRequest(flow);
          });
          move(merge, "req", toApi, "+=0.5");
          step("api", flow.api);
          move(toDb, "req", [{ a: 0, b: 0.5 }, { a: 1, b: 0.5 }], "+=0.35");
          step("db", flow.db);
          move(toDb, "res", [{ a: 1, b: 0.5 }, { a: 0, b: 0.5 }], "+=0.6");
          step("api", flow.status);
          move(merge, "res", [...toApi].reverse(), "+=0.35");
          step(flow.client, flow.done, () => showView(flow.client, flow.view));
          loop.call(() => setActive(null), null, "+=1.6");
        });

        // Choosing a device sends its next request right away
        sendRef.current = (client) => {
          const i = nextFlowFor(client);
          current = i;
          gsap.set([merge, toDb], { autoAlpha: 0 });
          loop.play(`flow-${i}`);
          // Callbacks sitting exactly on the label can be skipped by the jump, so run the first step here
          startRequest(FLOWS[i]);
          announce(i);
        };

        // Only run while on screen
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        });
        if (st.isActive) loop.play();

        return () => {
          sendRef.current = null;
          setActive(null);
        };
      });
    },
    { scope: root, dependencies: [live] }
  );

  return (
    <figure ref={root} className="w-full">
      <figcaption className="sr-only">
        Diagram: a Next.js website and a React Native mobile app both send requests to one Express.js API, which
        queries a PostgreSQL database and sends the responses back. Choose the website or the mobile app to send a
        sample request.
      </figcaption>
      <p ref={announceRef} aria-live="polite" className="sr-only" />

      {/* Mobile/tablet: devices side by side, flow runs downward. Desktop: devices stacked, flow runs right. */}
      <div className="grid grid-cols-2 gap-x-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(3.5rem,0.6fr)_minmax(0,1fr)_minmax(2.5rem,0.5fr)_minmax(0,1fr)] lg:grid-rows-2 lg:gap-x-0 lg:gap-y-3">
        <ClientNode id="web" onSend={onSend} className="col-start-1 row-start-1 lg:col-start-1 lg:row-start-1" />
        <ClientNode id="app" onSend={onSend} className="col-start-2 row-start-1 lg:col-start-1 lg:row-start-2" />

        {/* Merge connector: two lanes join, then run to the API */}
        <div
          aria-hidden="true"
          className="relative col-span-2 row-start-2 h-14 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto"
        >
          <Segment along at={LANE.web} from={0} to={0.5} />
          <Segment along at={LANE.app} from={0} to={0.5} />
          <Segment at={0.5} from={LANE.web} to={LANE.app} />
          <Segment along at={0.5} from={0.5} to={1} />
          <Packet name="merge" />
        </div>

        <ServerNode
          id="api"
          className="col-span-2 row-start-3 mx-auto w-full max-w-[15rem] lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center"
        />

        {/* API → database connector */}
        <div
          aria-hidden="true"
          className="relative col-span-2 row-start-4 h-10 lg:col-span-1 lg:col-start-4 lg:row-span-2 lg:row-start-1 lg:h-auto"
        >
          <Segment along at={0.5} from={0} to={1} />
          <Packet name="db" />
        </div>

        <ServerNode
          id="db"
          className="col-span-2 row-start-5 mx-auto w-full max-w-[15rem] lg:col-span-1 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center"
        />
      </div>

      {/* How to read and use the diagram */}
      <div
        data-diagram-meta
        className="mt-3 flex flex-col gap-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:gap-6"
      >
        <p>Choose the website or the app to send a request.</p>
        <div aria-hidden="true" className="flex items-center gap-5">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-terracotta" />
            Request
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-electric" />
            Response
          </span>
        </div>
      </div>
    </figure>
  );
}
