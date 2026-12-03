"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";

// Brand colours as raw sRGB (the shader writes them straight to the screen)
const ELECTRIC = [41 / 255, 41 / 255, 41 / 255];
const TERRACOTTA = [231 / 255, 130 / 255, 96 / 255];

const RADIUS = 1.35;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uPush;
  uniform float uReveal;
  uniform float uPixelRatio;
  attribute float aRandom;
  attribute float aScale;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Gentle breathing ripple across the surface
    float wave = sin(p.y * 3.0 + uTime * 1.2) * 0.035 + sin(p.x * 4.0 - uTime * 0.9) * 0.025;
    p += normalize(p) * wave;

    vec4 world = modelMatrix * vec4(p, 1.0);

    // Push dots away from the cursor
    vec3 away = world.xyz - uMouse;
    float dist = length(away);
    float push = (1.0 - smoothstep(0.0, 1.0, dist)) * uPush;
    world.xyz += normalize(away + 1e-4) * push * 0.5;

    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;

    // Dots appear in a random order during the reveal
    float reveal = smoothstep(aRandom, aRandom + 0.25, uReveal);

    gl_PointSize = 18.0 * aScale * uPixelRatio * reveal * (1.0 + push * 0.9) / -view.z;

    vColor = aColor;
    // Dots on the far side are fainter, which sells the depth
    vAlpha = reveal * mix(0.22, 1.0, smoothstep(-${RADIUS.toFixed(2)}, ${RADIUS.toFixed(2)}, world.z));
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, vAlpha * (1.0 - smoothstep(0.32, 0.5, d)));
  }
`;

// Even spread of points on a sphere (Fibonacci lattice)
function makeSphere(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const scales = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    positions.set([Math.cos(theta) * r * RADIUS, y * RADIUS, Math.sin(theta) * r * RADIUS], i * 3);

    const accent = Math.random() < 0.14;
    colors.set(accent ? TERRACOTTA : ELECTRIC, i * 3);
    randoms[i] = Math.random() * 0.75;
    scales[i] = accent ? 1.5 + Math.random() * 0.6 : 0.7 + Math.random() * 0.6;
  }
  return { positions, colors, randoms, scales };
}

function Sphere({ scroll, hover, reveal, reduced, count }) {
  const points = useRef();
  const mouse = useRef(new THREE.Vector3(100, 100, 100));
  const data = useMemo(() => makeSphere(count), [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector3(100, 100, 100) },
      uPush: { value: 0 },
      uReveal: reveal.current,
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    }),
    [reveal]
  );

  useFrame((state, delta) => {
    const u = uniforms;
    if (!reduced) u.uTime.value += delta;

    // Cursor position on the sphere's front, in world space
    const { width, height } = state.viewport;
    mouse.current.set((state.pointer.x * width) / 2, (state.pointer.y * height) / 2, RADIUS * 0.8);
    u.uMouse.value.lerp(mouse.current, 1 - Math.exp(-delta * 10));
    u.uPush.value = THREE.MathUtils.damp(u.uPush.value, hover.current && !reduced ? 1 : 0, 5, delta);

    // Slow turn, plus a tilt as the section scrolls past
    if (!reduced) points.current.rotation.y += delta * 0.09;
    points.current.rotation.x = THREE.MathUtils.damp(points.current.rotation.x, 0.3 + scroll.current * 0.8, 3, delta);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[data.colors, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[data.randoms, 1]} />
        <bufferAttribute attach="attributes-aScale" args={[data.scales, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

/**
 * ParticleSphere: a WebGL sphere of dots for the About section.
 * - Dots appear in a random order when it first scrolls into view.
 * - It ripples and turns slowly; hovering pushes dots away from the cursor.
 * - Tilts as the section scrolls (pass a ref holding progress 0 → 1).
 * - Pauses off screen. With reduced motion it renders once, still.
 */
export default function ParticleSphere({ scroll }) {
  const wrap = useRef(null);
  const hover = useRef(false);
  const reveal = useRef({ value: 0 });
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [count] = useState(() => (window.innerWidth < 768 ? 1300 : 2200));
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let revealed = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && !revealed) {
          revealed = true;
          if (reduced) reveal.current.value = 1;
          else gsap.to(reveal.current, { value: 1, duration: 2.6, ease: "power2.out" });
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [reduced]);

  const frameloop = !visible ? "never" : reduced ? "demand" : "always";

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      className="absolute inset-0"
      onPointerEnter={() => (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.5], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={frameloop}
        style={{ touchAction: "pan-y" }}
      >
        <Sphere scroll={scroll} hover={hover} reveal={reveal} reduced={reduced} count={count} />
      </Canvas>
    </div>
  );
}
