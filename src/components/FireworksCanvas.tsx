import { useEffect, useRef } from "react";
import type { GamePhase } from "../types/nikke";

export interface FireworksCanvasProps {
  phase: GamePhase;
  score: number;
  total: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  radius: number;
}

const COLORS = [
  "#EA580C",
  "#F59E0B",
  "#16A34A",
  "#0284C7",
  "#EC4899",
  "#FACC15",
];

const DURATION_MS = 10_000;

export function FireworksCanvas({ phase, score, total }: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPerfectClear = phase === "finished" && total > 0 && score === total;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    if (!isPerfectClear) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      // Static celebratory sparks without continuous motion loop
      const w = window.innerWidth;
      const h = window.innerHeight;
      const anchors = [
        [w * 0.2, h * 0.25],
        [w * 0.8, h * 0.22],
        [w * 0.5, h * 0.18],
      ];

      ctx.clearRect(0, 0, w, h);
      for (const [ax, ay] of anchors) {
        for (let i = 0; i < 16; i += 1) {
          const angle = (Math.PI * 2 * i) / 16;
          const dist = 24 + (i % 3) * 14;
          ctx.beginPath();
          ctx.arc(
            ax + Math.cos(angle) * dist,
            ay + Math.sin(angle) * dist,
            2.5,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = COLORS[i % COLORS.length];
          ctx.globalAlpha = 0.65;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      const clearTimer = window.setTimeout(() => {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }, DURATION_MS);

      return () => {
        window.clearTimeout(clearTimer);
        window.removeEventListener("resize", resize);
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      };
    }

    const particles: Particle[] = [];
    const startTime = performance.now();
    let lastBurst = -Infinity;
    let rafId = 0;

    const spawnBurst = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * (0.15 + Math.random() * 0.7);
      const cy = h * (0.14 + Math.random() * 0.36);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = 34;

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
        const speed = 1.8 + Math.random() * 4.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.01,
          color: i % 4 === 0 ? "#FFFFFF" : color,
          radius: 2 + Math.random() * 1.8,
        });
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      if (elapsed < DURATION_MS - 1200 && now - lastBurst > 520) {
        spawnBurst();
        lastBurst = now;
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (elapsed < DURATION_MS || particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [isPerfectClear]);

  return (
    <canvas
      id="fireworks-canvas"
      ref={canvasRef}
      aria-hidden="true"
      data-active={isPerfectClear ? "true" : "false"}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
