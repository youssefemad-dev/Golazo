/**
 * ProgressRing.tsx
 *
 * Beautiful animated SVG progress ring.
 * - Smooth animation as progress changes
 * - Confetti burst on milestone completions (80%+, 100%)
 * - Color gradient based on progress stage
 * - Shows percentage text in center
 */

import { useEffect, useState, useRef, useCallback } from "react";

interface ProgressRingProps {
  /** Progress 0-100 */
  progress: number;
  /** Size in pixels (diameter) */
  size?: number;
  /** Whether to show confetti on milestone */
  showConfetti?: boolean;
  /** Callback when milestone hit */
  onMilestone?: (milestone: number) => void;
}

export function ProgressRing({
  progress,
  size = 120,
  showConfetti = true,
  onMilestone,
}: ProgressRingProps) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [lastMilestone, setLastMilestone] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const radius = (size - 8) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset =
    circumference - (Math.min(progress, 100) / 100) * circumference;

  // Get color based on progress
  const getColor = (p: number): string => {
    if (p >= 100) return "#10b981"; // emerald (completed)
    if (p >= 80) return "#f59e0b"; // amber (almost there)
    if (p >= 60) return "#3b82f6"; // blue
    if (p >= 40) return "#8b5cf6"; // violet
    if (p >= 20) return "#ec4899"; // pink
    return "#94a3b8"; // slate
  };

  const color = getColor(progress);

  // Trigger confetti animation
  const triggerConfetti = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.style.display = "block";
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Helper to animate individual confetto
    const animateConfetto = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      life: number,
      decay: number,
      confettoColor: string,
    ) => {
      const animate = () => {
        x += vx;
        y += vy;
        vy += 0.2; // gravity
        life -= decay;

        ctx.fillStyle = confettoColor;
        ctx.globalAlpha = life;
        ctx.fillRect(x, y, 8, 8);

        if (life > 0) {
          requestAnimationFrame(animate);
        }
      };

      animate();
    };

    // Create confetti with seeded randomness
    const colors = ["#fbbf24", "#f87171", "#60a5fa", "#34d399", "#a78bfa"];
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const vx = (Math.random() - 0.5) * 8;
      const vy = Math.random() * -8 - 2;
      const life = 1;
      const decay = Math.random() * 0.02 + 0.015;
      const colorIdx = Math.floor(Math.random() * colors.length);

      animateConfetto(x, y, vx, vy, life, decay, colors[colorIdx]);
    }

    // Hide canvas after animation
    setTimeout(() => {
      canvas.style.display = "none";
    }, 2000);
  }, []);

  // Animate progress smoothly
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (displayProgress !== progress) {
      const diff = progress - displayProgress;
      const step = diff > 0 ? Math.min(1, diff / 10) : Math.max(-1, diff / 10);
      interval = setInterval(() => {
        setDisplayProgress((prev) => {
          const next = prev + step;
          return Math.abs(next - progress) < 0.1 ? progress : next;
        });
      }, 16);
    }
    return () => clearInterval(interval);
  }, [progress, displayProgress]);

  // Check for milestones
  useEffect(() => {
    const milestone = Math.floor(displayProgress / 20) * 20;
    if (milestone > lastMilestone && (milestone === 80 || milestone === 100)) {
      setLastMilestone(milestone);
      onMilestone?.(milestone);

      if (showConfetti) {
        triggerConfetti();
      }
    }
  }, [
    displayProgress,
    lastMilestone,
    showConfetti,
    onMilestone,
    triggerConfetti,
  ]);

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Hidden confetti canvas */}
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          display: "none",
          position: "absolute",
        }}
      />

      {/* SVG Ring */}
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="4"
        />

        {/* Progress circle with animation */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: "all 0.3s ease-out",
          }}
        />
      </svg>

      {/* Center text */}
      <div className="absolute text-center">
        <div className="text-3xl font-bold text-slate-900">
          {Math.round(displayProgress)}%
        </div>
        <div className="text-xs text-slate-500">Complete</div>
      </div>
    </div>
  );
}

/**
 * Smaller variant for use in goal lists
 */
export function MiniProgressRing({
  progress,
  size = 60,
}: Omit<ProgressRingProps, "size"> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      className="transform -rotate-90"
      viewBox={`0 0 ${size} ${size}`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={(size - 4) / 2}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="3"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={(size - 4) / 2}
        fill="none"
        stroke={getProgressColor(progress)}
        strokeWidth="3"
        strokeDasharray={((size - 4) / 2) * 2 * Math.PI}
        strokeDashoffset={((size - 4) / 2) * 2 * Math.PI * (1 - progress / 100)}
        strokeLinecap="round"
      />
      <text
        x={size / 2}
        y={size / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        className="text-xs font-bold fill-slate-900"
        fontSize="10"
      >
        {Math.round(progress)}%
      </text>
    </svg>
  );
}

function getProgressColor(progress: number): string {
  if (progress >= 100) return "#10b981";
  if (progress >= 80) return "#f59e0b";
  if (progress >= 60) return "#3b82f6";
  if (progress >= 40) return "#8b5cf6";
  if (progress >= 20) return "#ec4899";
  return "#94a3b8";
}
