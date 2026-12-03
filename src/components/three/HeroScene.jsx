"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  Line,
  RoundedBox,
  useCursor,
} from "@react-three/drei";
import { gsap } from "@/lib/gsap";

// Brand colours (three.js converts these sRGB hex values correctly)
const C = {
  ivory: "#F3EFE6",
  ivoryDeep: "#EAE4D8",
  electric: "#292929",
  terracotta: "#E78260",
  line: "#DDD6C8",
  metal: "#D3CCBF",
  metalDark: "#B9B1A3",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// Eased 0→1 progress of one part of the intro, between p = a and p = b
const phase = (p, a, b) => easeOut(clamp01((p - a) / (b - a)));
const now = () => performance.now() / 1000;

// ---------------------------------------------------------------------------
// Labels: plain DOM chips laid over the canvas. Each 3D object places an
// invisible <Anchor>; the Scene projects anchors to screen space every frame.
// ---------------------------------------------------------------------------
const LABELS = [
  { id: "web", tech: "Next.js", layer: "Website", from: 0.7 },
  { id: "app", tech: "React Native", layer: "Mobile app", from: 0.75 },
  { id: "api", tech: "Express.js", layer: "API", from: 0.5 },
  { id: "db", tech: "PostgreSQL", layer: "Database", from: 0.45 },
];

function Anchor({ id, anchors, position }) {
  return <group ref={(o) => (anchors.current[id] = o)} position={position} />;
}

// ---------------------------------------------------------------------------
// PostgreSQL: the classic stacked-disk database, black with terracotta rims
// ---------------------------------------------------------------------------
function Database({ intro, scroll, reduced, anchors }) {
  const g = useRef();
  const spin = useRef();
  useFrame((_, delta) => {
    const k = phase(intro.current.p, 0, 0.5);
    g.current.position.y = -1.95 - (1 - k) * 1.2 - scroll.current * 1.4;
    g.current.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * k) * (k > 0 ? 1 : 0.001));
    if (!reduced) spin.current.rotation.y += delta * 0.25;
  });
  return (
    <group ref={g}>
      <group ref={spin}>
        {[0, 1, 2].map((i) => (
          <group key={i} position={[0, i * 0.4, 0]}>
            <mesh>
              <cylinderGeometry args={[0.9, 0.9, 0.32, 72]} />
              <meshPhysicalMaterial color={C.electric} roughness={0.28} metalness={0.2} clearcoat={1} clearcoatRoughness={0.2} />
            </mesh>
            <mesh position={[0, 0.165, 0]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.9, 0.016, 12, 120]} />
              <meshStandardMaterial color={C.terracotta} emissive={C.terracotta} emissiveIntensity={0.6} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <Anchor id="db" anchors={anchors} position={[1.45, 0.4, 0]} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Express.js: a ceramic server blade with activity lights
// ---------------------------------------------------------------------------
function Api({ intro, scroll, reduced, anchors }) {
  const g = useRef();
  const leds = useRef([]);
  useFrame((state) => {
    const k = phase(intro.current.p, 0.12, 0.6);
    g.current.position.y = -0.5 + (1 - k) * 1.4 - scroll.current * 0.3;
    g.current.scale.setScalar(Math.max(0.001, k));
    const t = state.clock.elapsedTime;
    leds.current.forEach((m, i) => {
      if (m) m.material.emissiveIntensity = reduced ? 1 : 0.35 + 1.5 * Math.max(0, Math.sin(t * 4 - i * 0.75));
    });
  });
  return (
    <group ref={g}>
      <RoundedBox args={[2.7, 0.32, 1.25]} radius={0.1} smoothness={4}>
        <meshPhysicalMaterial color={C.ivoryDeep} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.25} />
      </RoundedBox>
      <RoundedBox args={[2.3, 0.1, 0.03]} radius={0.015} smoothness={2} position={[0, 0, 0.63]}>
        <meshStandardMaterial color={C.electric} roughness={0.4} />
      </RoundedBox>
      {[-0.9, -0.54, -0.18, 0.18, 0.54, 0.9].map((x, i) => (
        <mesh key={x} ref={(m) => (leds.current[i] = m)} position={[x, 0, 0.648]}>
          <boxGeometry args={[0.16, 0.03, 0.01]} />
          <meshStandardMaterial color={C.terracotta} emissive={C.terracotta} emissiveIntensity={1} toneMapped={false} />
        </mesh>
      ))}
      <Anchor id="api" anchors={anchors} position={[1.85, 0.05, 0]} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Next.js website: an open laptop showing a page
// ---------------------------------------------------------------------------
function Laptop({ intro, scroll, burst, reduced, anchors }) {
  const g = useRef();
  const cards = useRef([]);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useFrame((_, delta) => {
    const k = phase(intro.current.p, 0.3, 0.85);
    g.current.position.x = -2.05 - (1 - k) * 2.6;
    g.current.position.y = 1.0 + scroll.current * 1.3;
    g.current.rotation.y = 0.45 + (1 - k) * 0.9;
    const target = Math.max(0.001, k * (hovered ? 1.05 : 1));
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 8, delta));
    const boost = clamp01(1 - (now() - burst.current.web) / 1.6);
    cards.current.forEach((m, i) => {
      if (m) m.material.emissiveIntensity = (i === 0 ? 0.35 : 0.08) + boost * 0.9;
    });
  });

  return (
    <Float speed={reduced ? 0 : 1.3} rotationIntensity={0.2} floatIntensity={0.45}>
      <group
        ref={g}
        rotation={[0.12, 0.45, 0]}
        onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => (e.stopPropagation(), (burst.current.web = now()))}
      >
        {/* Base */}
        <RoundedBox args={[2.0, 0.07, 1.35]} radius={0.03} smoothness={3}>
          <meshPhysicalMaterial color={C.metal} metalness={0.55} roughness={0.32} clearcoat={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.037, -0.14]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.7, 0.62]} />
          <meshStandardMaterial color={C.metalDark} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.037, 0.42]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.62, 0.32]} />
          <meshStandardMaterial color={C.metalDark} roughness={0.5} />
        </mesh>

        {/* Lid, hinged at the back edge */}
        <group position={[0, 0.035, -0.67]} rotation-x={-0.3}>
          <RoundedBox args={[2.0, 1.3, 0.05]} radius={0.03} smoothness={3} position={[0, 0.65, 0]}>
            <meshPhysicalMaterial color={C.electric} roughness={0.3} clearcoat={0.8} />
          </RoundedBox>
          <group position={[0, 0.65, 0.028]}>
            <mesh>
              <planeGeometry args={[1.86, 1.16]} />
              <meshStandardMaterial color={C.ivory} emissive={C.ivory} emissiveIntensity={0.35} roughness={0.9} />
            </mesh>
            {/* Page: nav, heading, button, project cards */}
            <mesh position={[0, 0.5, 0.002]}>
              <planeGeometry args={[1.7, 0.05]} />
              <meshBasicMaterial color={C.line} />
            </mesh>
            <mesh position={[-0.42, 0.33, 0.002]}>
              <planeGeometry args={[0.82, 0.09]} />
              <meshBasicMaterial color={C.electric} />
            </mesh>
            <mesh position={[-0.52, 0.2, 0.002]}>
              <planeGeometry args={[0.62, 0.09]} />
              <meshBasicMaterial color={C.electric} />
            </mesh>
            <mesh position={[-0.68, 0.06, 0.002]}>
              <planeGeometry args={[0.3, 0.1]} />
              <meshBasicMaterial color={C.terracotta} toneMapped={false} />
            </mesh>
            {[-0.58, 0, 0.58].map((x, i) => (
              <mesh key={x} ref={(m) => (cards.current[i] = m)} position={[x, -0.3, 0.002]}>
                <planeGeometry args={[0.52, 0.38]} />
                <meshStandardMaterial
                  color={i === 0 ? C.terracotta : C.ivoryDeep}
                  emissive={i === 0 ? C.terracotta : C.ivoryDeep}
                  emissiveIntensity={0.1}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        </group>

        <Anchor id="web" anchors={anchors} position={[-0.6, -0.32, 0.85]} />
      </group>
    </Float>
  );
}

// ---------------------------------------------------------------------------
// React Native app: a phone showing a chat
// ---------------------------------------------------------------------------
function Phone({ intro, scroll, burst, reduced, anchors }) {
  const g = useRef();
  const sent = useRef();
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useFrame((_, delta) => {
    const k = phase(intro.current.p, 0.38, 0.9);
    g.current.position.x = 2.15 + (1 - k) * 2.6;
    g.current.position.y = 0.85 + scroll.current * 1.1;
    g.current.rotation.y = -0.5 - (1 - k) * 0.9;
    const target = Math.max(0.001, k * (hovered ? 1.06 : 1));
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 8, delta));
    const boost = clamp01(1 - (now() - burst.current.app) / 1.6);
    sent.current.scale.x = 1 + boost * 0.25;
    sent.current.material.emissiveIntensity = 0.3 + boost * 1.2;
  });

  return (
    <Float speed={reduced ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.55}>
      <group
        ref={g}
        rotation={[0.06, -0.5, -0.08]}
        onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => (e.stopPropagation(), (burst.current.app = now()))}
      >
        <RoundedBox args={[0.74, 1.48, 0.08]} radius={0.1} smoothness={5}>
          <meshPhysicalMaterial color={C.electric} roughness={0.25} metalness={0.3} clearcoat={1} clearcoatRoughness={0.15} />
        </RoundedBox>
        <group position={[0, 0, 0.041]}>
          <mesh>
            <planeGeometry args={[0.66, 1.38]} />
            <meshStandardMaterial color={C.ivory} emissive={C.ivory} emissiveIntensity={0.35} roughness={0.9} />
          </mesh>
          {/* Dynamic island */}
          <mesh position={[0, 0.61, 0.002]}>
            <planeGeometry args={[0.2, 0.045]} />
            <meshBasicMaterial color={C.electric} />
          </mesh>
          {/* Chat */}
          <mesh position={[-0.11, 0.38, 0.002]}>
            <planeGeometry args={[0.36, 0.11]} />
            <meshBasicMaterial color={C.line} />
          </mesh>
          <mesh position={[0.12, 0.2, 0.002]}>
            <planeGeometry args={[0.3, 0.11]} />
            <meshBasicMaterial color={C.electric} />
          </mesh>
          <mesh position={[-0.08, 0.02, 0.002]}>
            <planeGeometry args={[0.42, 0.11]} />
            <meshBasicMaterial color={C.line} />
          </mesh>
          <mesh ref={sent} position={[0.09, -0.16, 0.002]}>
            <planeGeometry args={[0.38, 0.11]} />
            <meshStandardMaterial color={C.terracotta} emissive={C.terracotta} emissiveIntensity={0.3} toneMapped={false} />
          </mesh>
          {/* Composer */}
          <mesh position={[0, -0.56, 0.002]}>
            <planeGeometry args={[0.54, 0.09]} />
            <meshBasicMaterial color={C.ivoryDeep} />
          </mesh>
        </group>
        <Anchor id="app" anchors={anchors} position={[0, 1.02, 0.2]} />
      </group>
    </Float>
  );
}

// ---------------------------------------------------------------------------
// Data flow: lines + glowing packets. Requests (terracotta) travel down from
// each device through the API to the database; responses (black) travel back.
// ---------------------------------------------------------------------------
function makePath(points) {
  const path = new THREE.CurvePath();
  for (let i = 0; i < points.length - 1; i++) {
    const [a, c, b] = points[i];
    path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...c), new THREE.Vector3(...b)));
  }
  return path;
}

function Packets({ path, color, count, speed, reverse, client, burst, vis, reduced, size = 0.05 }) {
  const refs = useRef([]);
  const progress = useRef(Math.random());
  useFrame((_, delta) => {
    const boosted = now() - burst.current[client] < 1.6;
    if (!reduced) progress.current += delta * speed * (boosted ? 2.4 : 1);
    refs.current.forEach((m, i) => {
      if (!m) return;
      const t = reduced ? (i + 0.5) / count : (progress.current + i / count) % 1;
      path.getPointAt(reverse ? 1 - t : t, m.position);
      const pulse = Math.sin(Math.PI * t);
      m.scale.setScalar(Math.max(0.001, vis.current * (0.55 + 0.6 * pulse) * (boosted ? 1.35 : 1)));
    });
  });
  return Array.from({ length: count }, (_, i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  ));
}

function Flows({ intro, scroll, burst, reduced }) {
  const group = useRef();
  const lines = useRef([]);
  const vis = useRef(0);

  const paths = useMemo(
    () => ({
      web: makePath([
        [[-1.55, 0.85, 0.75], [-1.45, -0.05, 1.0], [-0.6, -0.34, 0.45]],
        [[-0.6, -0.34, 0.45], [-0.15, -0.95, 1.15], [0, -1.02, 0.7]],
      ]),
      app: makePath([
        [[1.75, 0.15, 0.6], [1.4, -0.15, 1.0], [0.6, -0.34, 0.45]],
        [[0.6, -0.34, 0.45], [0.15, -0.95, 1.15], [0, -1.02, 0.7]],
      ]),
    }),
    []
  );
  const linePoints = useMemo(() => [paths.web.getSpacedPoints(80), paths.app.getSpacedPoints(80)], [paths]);

  useFrame(() => {
    vis.current = phase(intro.current.p, 0.75, 1) * (1 - clamp01(scroll.current * 2.5));
    group.current.visible = vis.current > 0.01;
    lines.current.forEach((l) => {
      if (l?.material) l.material.opacity = 0.22 * vis.current;
    });
  });

  return (
    <group ref={group}>
      {linePoints.map((pts, i) => (
        <Line
          key={i}
          ref={(l) => (lines.current[i] = l)}
          points={pts}
          color={C.electric}
          lineWidth={1}
          transparent
          opacity={0}
          dashed
          dashSize={0.06}
          gapSize={0.05}
        />
      ))}
      {["web", "app"].map((client) => (
        <group key={client}>
          <Packets path={paths[client]} color={C.terracotta} count={3} speed={0.28} client={client} burst={burst} vis={vis} reduced={reduced} size={0.055} />
          <Packets path={paths[client]} color={C.electric} count={2} speed={0.22} reverse client={client} burst={burst} vis={vis} reduced={reduced} size={0.042} />
        </group>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------
// A blurred oval drawn once into a small canvas texture
function FloorShadow({ scroll }) {
  const mesh = useRef();
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(41,41,41,0.55)");
    g.addColorStop(0.45, "rgba(41,41,41,0.22)");
    g.addColorStop(1, "rgba(41,41,41,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  useFrame(() => {
    // Follows the database down as the stack explodes on scroll, and fades
    mesh.current.position.y = -2.3 - scroll.current * 1.4;
    mesh.current.material.opacity = 1 - clamp01(scroll.current * 1.5);
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} position={[0, -2.3, 0]} scale={[3.4, 1.6, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

const projected = new THREE.Vector3();

function Scene({ scroll, pointer, reduced, labelEls }) {
  const rig = useRef();
  const anchors = useRef({});
  const intro = useRef({ p: reduced ? 1 : 0 });
  const burst = useRef({ web: -10, app: -10 });

  useEffect(() => {
    if (reduced) return;
    const tween = gsap.to(intro.current, { p: 1, duration: 2.4, ease: "none", delay: 0.2 });
    return () => tween.kill();
  }, [reduced]);

  useFrame((state, delta) => {
    // Fit the whole stack (plus labels) inside the canvas at every size
    const fit = Math.min(1, state.viewport.width / 7.2, state.viewport.height / 6.0);
    rig.current.scale.setScalar(fit);
    // The laptop reaches further left than the phone reaches right: nudge to optical centre
    rig.current.position.x = 0.3 * fit;
    // Gentle tilt toward the pointer, plus a turn as the Hero scrolls away
    const px = reduced ? 0 : pointer.current.x;
    const py = reduced ? 0 : pointer.current.y;
    const s = reduced ? 0 : scroll.current;
    rig.current.rotation.y = THREE.MathUtils.damp(rig.current.rotation.y, px * 0.28 + s * 0.7, 3.5, delta);
    rig.current.rotation.x = THREE.MathUtils.damp(rig.current.rotation.x, -py * 0.12 + s * 0.2, 3.5, delta);

    // Move each DOM label to its anchor's screen position
    const { width, height } = state.size;
    const fade = 1 - clamp01((reduced ? 0 : scroll.current) * 3);
    LABELS.forEach(({ id, from }) => {
      const obj = anchors.current[id];
      const el = labelEls.current[id];
      if (!obj || !el) return;
      obj.getWorldPosition(projected).project(state.camera);
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = String(phase(intro.current.p, from, from + 0.2) * fade);
    });
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} />
      <directionalLight position={[-5, 2, -3]} intensity={0.4} color={C.terracotta} />

      {/* Studio reflections, generated locally (no downloads) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 3]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} />
        <Lightformer form="ring" color={C.terracotta} intensity={5} position={[6, 0, 3]} rotation-y={-Math.PI / 2} scale={3} />
        <Lightformer form="rect" intensity={1} position={[0, 0, -8]} scale={[12, 6, 1]} />
      </Environment>

      <group ref={rig}>
        <Database intro={intro} scroll={scroll} reduced={reduced} anchors={anchors} />
        <Api intro={intro} scroll={scroll} reduced={reduced} anchors={anchors} />
        <Laptop intro={intro} scroll={scroll} burst={burst} reduced={reduced} anchors={anchors} />
        <Phone intro={intro} scroll={scroll} burst={burst} reduced={reduced} anchors={anchors} />
        <Flows intro={intro} scroll={scroll} burst={burst} reduced={reduced} />
        {/* Soft floor shadow under the database (inside the rig, so it scales with the stack) */}
        <FloorShadow scroll={scroll} />
      </group>


    </>
  );
}

/**
 * HeroScene — the 3D stack in the Hero.
 * Props:
 *   scroll:  ref holding Hero scroll progress (0 → 1)
 *   pointer: ref holding the pointer position (-1 → 1 on each axis)
 * Pauses rendering when off screen. With reduced motion it renders once, fully assembled and still.
 */
export default function HeroScene({ scroll, pointer }) {
  const wrap = useRef(null);
  const labelEls = useRef({});
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  const frameloop = !visible ? "never" : reduced ? "demand" : "always";

  return (
    <div ref={wrap} aria-hidden="true" className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.25, 10.5], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={frameloop}
        style={{ touchAction: "pan-y" }}
      >
        <Scene scroll={scroll} pointer={pointer} reduced={reduced} labelEls={labelEls} />
      </Canvas>

      {/* Labels, positioned by the Scene */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {LABELS.map(({ id, tech, layer }) => (
          <span
            key={id}
            ref={(el) => (labelEls.current[id] = el)}
            style={{ opacity: 0 }}
            className="absolute top-0 left-0 flex flex-col whitespace-nowrap rounded-base border border-line bg-ivory/90 px-2 py-1 shadow-[0_6px_20px_-10px_rgb(41_41_41_/_0.35)] backdrop-blur-sm will-change-transform sm:px-2.5 sm:py-1.5"
          >
            <span className="font-display text-[0.6875rem] leading-none font-semibold tracking-[-0.01em] text-electric sm:text-[0.8125rem]">
              {tech}
            </span>
            <span className="mt-0.5 font-sans text-[0.625rem] leading-none text-muted sm:mt-1 sm:text-[0.6875rem]">{layer}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
