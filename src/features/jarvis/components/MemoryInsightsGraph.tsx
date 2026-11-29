import React, { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  connections: number[];
}

interface Props {
  onViewMap?: () => void;
}

export const MemoryInsightsGraph: React.FC<Props> = ({ onViewMap }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth || 300);
    let height = (canvas.height = canvas.offsetHeight || 90);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 300;
      height = canvas.height = canvas.offsetHeight || 90;
    };

    window.addEventListener("resize", handleResize);

    const nodeCount = 18;
    const nodes: Node[] = [];

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1.5,
        connections: [],
      });
    }

    const maxDist = 70;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Update positions
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 5 || n.x > width - 5) n.vx *= -1;
        if (n.y < 5 || n.y > height - 5) n.vy *= -1;
      }

      // Draw connecting lines
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.4;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#00f0ff";
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 5;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="hudCard" style={{ display: "flex", flexDirection: "column" }}>
      <div className="hudCardHeader">
        <div className="hudCardTitle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="6" cy="6" r="3" />
            <circle cx="18" cy="18" r="3" />
            <line x1="8.5" y1="8.5" x2="15.5" y2="15.5" />
          </svg>
          <span>Memory Insights</span>
        </div>
        <button className="hudCardActionLink" onClick={onViewMap}>
          <span>View Memory Map</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="memoryCanvasWrapper">
        <canvas ref={canvasRef} className="memoryCanvas" />
      </div>

      <div className="memoryStatBadges">
        <div className="memStatItem">
          <span className="memStatLabel">Memories</span>
          <span className="memStatNum">3,380</span>
        </div>
        <div className="memStatItem">
          <span className="memStatLabel">Neurons Active</span>
          <span className="memStatNum" style={{ color: "var(--j-green)" }}>
            22
          </span>
        </div>
        <div className="memStatItem">
          <span className="memStatLabel">Total Data</span>
          <span className="memStatNum" style={{ color: "var(--j-blue)" }}>
            14 GB
          </span>
        </div>
      </div>
    </div>
  );
};
