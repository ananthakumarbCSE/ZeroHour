import React, { useEffect, useState, useRef } from "react";

interface PathLine {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  glowColor: string;
  pulseFast: boolean;
  active: boolean;
}

interface NeuronCanvasProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  hoveredNode: string | null;
  isCrisisActive: boolean;
}

export default function NeuronCanvas({ containerRef, hoveredNode, isCrisisActive }: NeuronCanvasProps) {
  const [lines, setLines] = useState<PathLine[]>([]);
  const animationFrameId = useRef<number | null>(null);

  const calculatePaths = () => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();

    const somaElement = document.getElementById("node-soma");
    if (!somaElement) return;

    const somaRect = somaElement.getBoundingClientRect();
    const somaCenterX = (somaRect.left + somaRect.width / 2) - containerRect.left;
    const somaCenterY = (somaRect.top + somaRect.height / 2) - containerRect.top;

    const targets = [
      { id: "node-priority", color: "#06b6d4", glowColor: "rgba(6, 182, 212, 0.4)" },
      { id: "node-planner", color: "#6366f1", glowColor: "rgba(99, 102, 241, 0.4)" },
      { id: "node-tasks", color: "#10b981", glowColor: "rgba(16, 185, 129, 0.4)" },
      { id: "node-delegation", color: "#ec4899", glowColor: "rgba(236, 72, 153, 0.4)" },
      { id: "node-crisis", color: "#f59e0b", glowColor: "rgba(245, 158, 11, 0.4)" },
      { id: "node-habits", color: "#f43f5e", glowColor: "rgba(244, 63, 94, 0.4)" }
    ];

    const computedLines: PathLine[] = [];

    targets.forEach((target) => {
      const el = document.getElementById(target.id);
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const nodeCenterX = (rect.left + rect.width / 2) - containerRect.left;
      const nodeCenterY = (rect.top + rect.height / 2) - containerRect.top;

      const isHovered = hoveredNode === target.id;
      const isCrisisTarget = target.id === "node-crisis";

      computedLines.push({
        id: target.id,
        fromX: somaCenterX,
        fromY: somaCenterY,
        toX: nodeCenterX,
        toY: nodeCenterY,
        color: target.color,
        glowColor: target.glowColor,
        pulseFast: isHovered || (isCrisisTarget && isCrisisActive),
        active: isHovered || (isCrisisTarget && isCrisisActive)
      });
    });

    setLines(computedLines);
  };

  useEffect(() => {
    // Recalculate on load/resize
    calculatePaths();

    window.addEventListener("resize", calculatePaths);

    // Watch for card resizing via ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      calculatePaths();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
      const childCards = containerRef.current.querySelectorAll("[id^='node-']");
      childCards.forEach((c) => resizeObserver.observe(c));
    }

    return () => {
      window.removeEventListener("resize", calculatePaths);
      resizeObserver.disconnect();
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [containerRef, hoveredNode, isCrisisActive]);

  // Recalculate positions a few times in the first second to ensure state shifts are captured
  useEffect(() => {
    const timer = setInterval(calculatePaths, 150);
    return () => clearInterval(timer);
  }, []);

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" id="neural-svg">
      <defs>
        {/* Glow Filters */}
        <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-orange" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {/* Gradients */}
        {lines.map((l) => (
          <linearGradient key={`grad-${l.id}`} id={`grad-${l.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0891b2" stopOpacity="0.8" />
            <stop offset="100%" stopColor={l.color} stopOpacity="0.8" />
          </linearGradient>
        ))}
      </defs>

      {lines.map((line) => {
        // Draw elegant curve: Start at center soma, go to peripheral node
        // Adjust control points based on left/right position
        const dx = line.toX - line.fromX;
        const controlX1 = line.fromX + dx * 0.45;
        const controlY1 = line.fromY;
        const controlX2 = line.fromX + dx * 0.55;
        const controlY2 = line.toY;

        const pathData = `M ${line.fromX} ${line.fromY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${line.toX} ${line.toY}`;

        const isCrisisLine = line.id === "node-crisis" && isCrisisActive;

        return (
          <g key={`group-${line.id}`}>
            {/* Background connection pathway (thick, low opacity) */}
            <path
              d={pathData}
              fill="none"
              stroke={line.color}
              strokeWidth={line.active ? 3 : 1.5}
              className="opacity-15 transition-all duration-300"
            />

            {/* Glowing pathway */}
            <path
              d={pathData}
              fill="none"
              stroke={`url(#grad-${line.id})`}
              strokeWidth={line.active ? 4.5 : 2}
              className="opacity-30 transition-all duration-300"
              style={{
                filter: line.active ? `drop-shadow(0 0 4px ${line.color})` : "none"
              }}
            />

            {/* Active traveling signals */}
            <path
              d={pathData}
              fill="none"
              stroke={isCrisisLine ? "#f59e0b" : line.color}
              strokeWidth={isCrisisLine ? 3 : 2}
              className={line.pulseFast ? "synapse-path-fast" : "synapse-path"}
              style={{
                filter: `drop-shadow(0 0 6px ${isCrisisLine ? "#f59e0b" : line.color})`,
                opacity: line.active || isCrisisLine ? 0.95 : 0.4
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}
