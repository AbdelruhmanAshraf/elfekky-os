import React, { useEffect, useRef, useState } from "react";

interface Particle {
  lat: number;
  lon: number;
}

export const JarvisHologramCore: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth || 500);
    let height = (canvas.height = canvas.offsetHeight || 280);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 500;
      height = canvas.height = canvas.offsetHeight || 280;
    };

    window.addEventListener("resize", handleResize);

    // Generate sphere mesh nodes
    const latCount = 14;
    const lonCount = 24;
    const radius = Math.min(width, height) * 0.32;
    const spherePoints: Particle[] = [];

    for (let i = 0; i < latCount; i++) {
      const lat = (Math.PI * (i + 1)) / (latCount + 1) - Math.PI / 2;
      for (let j = 0; j < lonCount; j++) {
        const lon = (2 * Math.PI * j) / lonCount;
        spherePoints.push({ lat, lon });
      }
    }

    let rotY = 0;
    let rotX = 0.2;
    let ringRot = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      rotY += 0.008;
      rotX = 0.15 + mouseOffset.y * 0.3;
      ringRot += 0.015;

      const cx = width / 2;
      const cy = height / 2 - 5;
      const fov = 340;

      // Draw Floor Holographic Projector Ring Grid
      const floorY = cy + radius * 0.95;
      ctx.save();
      for (let r = 40; r <= radius * 1.6; r += 28) {
        ctx.beginPath();
        ctx.ellipse(cx, floorY, r, r * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${0.12 - (r / (radius * 1.6)) * 0.08})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Radial floor dashes
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
        const x1 = cx + Math.cos(a) * 35;
        const y1 = floorY + Math.sin(a) * 35 * 0.28;
        const x2 = cx + Math.cos(a) * (radius * 1.5);
        const y2 = floorY + Math.sin(a) * (radius * 1.5) * 0.28;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "rgba(0, 240, 255, 0.05)";
        ctx.stroke();
      }
      ctx.restore();

      // Transform & Project 3D Sphere Points
      const projectedNodes: { x: number; y: number; z: number; scale: number; alpha: number }[] = [];

      for (let i = 0; i < spherePoints.length; i++) {
        const p = spherePoints[i];
        // Cartesian coordinates
        const x0 = radius * Math.cos(p.lat) * Math.sin(p.lon);
        const y0 = radius * Math.sin(p.lat);
        const z0 = radius * Math.cos(p.lat) * Math.cos(p.lon);

        // Rotate around Y
        const cosY = Math.cos(rotY + mouseOffset.x * 0.4);
        const sinY = Math.sin(rotY + mouseOffset.x * 0.4);
        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;

        // Rotate around X
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        // Perspective
        const scale = fov / (fov + z2);
        const px = cx + x1 * scale;
        const py = cy + y2 * scale;
        const alpha = Math.max(0.12, Math.min(0.9, (z2 + radius) / (2 * radius)));

        projectedNodes.push({ x: px, y: py, z: z2, scale, alpha });
      }

      // Draw Wireframe Latitude Lines
      ctx.lineWidth = 0.8;
      for (let i = 0; i < latCount; i++) {
        ctx.beginPath();
        const startIdx = i * lonCount;
        for (let j = 0; j < lonCount; j++) {
          const idx = startIdx + j;
          const node = projectedNodes[idx];
          if (j === 0) ctx.moveTo(node.x, node.y);
          else ctx.lineTo(node.x, node.y);
        }
        ctx.closePath();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
        ctx.stroke();
      }

      // Draw Wireframe Longitude Lines
      for (let j = 0; j < lonCount; j++) {
        ctx.beginPath();
        for (let i = 0; i < latCount; i++) {
          const idx = i * lonCount + j;
          const node = projectedNodes[idx];
          if (i === 0) ctx.moveTo(node.x, node.y);
          else ctx.lineTo(node.x, node.y);
        }
        ctx.strokeStyle = "rgba(0, 240, 255, 0.12)";
        ctx.stroke();
      }

      // Draw Sphere Particle Dots
      for (let i = 0; i < projectedNodes.length; i++) {
        const node = projectedNodes[i];
        ctx.beginPath();
        const dotRadius = Math.max(0.8, 1.8 * node.scale);
        ctx.arc(node.x, node.y, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${node.alpha})`;
        ctx.fill();
        if (node.alpha > 0.6) {
          ctx.shadowColor = "#00f0ff";
          ctx.shadowBlur = 4;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Draw Orbiting Tech Rings
      // Ring 1 (tilted ~40 deg)
      drawOrbitRing(ctx, cx, cy, radius * 1.32, 0.65, ringRot, "rgba(0, 240, 255, 0.4)", true);
      // Ring 2 (counter-tilt ~ -30 deg)
      drawOrbitRing(ctx, cx, cy, radius * 1.45, -0.45, -ringRot * 0.8, "rgba(56, 189, 248, 0.3)", false);

      animId = requestAnimationFrame(render);
    };

    const drawOrbitRing = (
      c: CanvasRenderingContext2D,
      centerX: number,
      centerY: number,
      ringRadius: number,
      tilt: number,
      angle: number,
      color: string,
      withParticles: boolean
    ) => {
      c.save();
      c.translate(centerX, centerY);
      c.rotate(tilt);
      c.scale(1, 0.32);

      c.beginPath();
      c.arc(0, 0, ringRadius, 0, Math.PI * 2);
      c.strokeStyle = color;
      c.lineWidth = 1.2;
      c.setLineDash([8, 6, 2, 6]);
      c.stroke();
      c.setLineDash([]);

      if (withParticles) {
        // Orbiting bright nodes
        for (let k = 0; k < 3; k++) {
          const ptAngle = angle + (k * Math.PI * 2) / 3;
          const px = Math.cos(ptAngle) * ringRadius;
          const py = Math.sin(ptAngle) * ringRadius;

          c.beginPath();
          c.arc(px, py, 3.5, 0, Math.PI * 2);
          c.fillStyle = "#ffffff";
          c.shadowColor = "#00f0ff";
          c.shadowBlur = 8;
          c.fill();
          c.shadowBlur = 0;
        }
      }

      c.restore();
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [mouseOffset]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
  };

  return (
    <div
      className="hudCard hologramCoreCard"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="hologramCanvasContainer">
        <canvas ref={canvasRef} className="hologramCanvas" />

        {/* Central Futuristic Floating Typography */}
        <div className="hologramCoreOverlayText">
          <span className="hologramTitle">JARVIS</span>
          <span className="hologramSubTitle">AI CORE</span>
          <span className="hologramVersion">v3.0.0</span>
        </div>
      </div>
    </div>
  );
};
