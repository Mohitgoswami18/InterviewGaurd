"use client";

import React, { useRef, useEffect } from "react";

export default function HologramCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Mouse perspective tracking
    let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };
    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    // 3D Particle System
    const particleCount = 70;
    const particles = [];
    const radius = Math.min(width, height) * 0.35;

    for (let i = 0; i < particleCount; i++) {
      // Golden spiral distribution on 3D sphere
      const theta = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const phi = Math.PI * (1 + Math.sqrt(5)) * i;

      particles.push({
        x0: radius * Math.sin(theta) * Math.cos(phi),
        y0: radius * Math.sin(theta) * Math.sin(phi),
        z0: radius * Math.cos(theta),
        size: Math.random() * 2 + 1.5,
        color: i % 3 === 0 ? "#ff2d78" : i % 3 === 1 ? "#ffaa00" : "#00f3ff",
      });
    }

    let rotX = 0;
    let rotY = 0;

    const render = () => {
      // Ease mouse tracking for smooth 3D tilt
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      const mouseAngleX = ((mouse.y - height / 2) / height) * 0.8;
      const mouseAngleY = ((mouse.x - width / 2) / width) * 0.8;

      rotX += 0.005;
      rotY += 0.007;

      const totalRotX = rotX + mouseAngleX;
      const totalRotY = rotY + mouseAngleY;

      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.45;
      const fov = 400;

      const projected = [];

      // Rotate and project 3D particles to 2D screen
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Rotation Y
        let x1 = p.x0 * Math.cos(totalRotY) + p.z0 * Math.sin(totalRotY);
        let y1 = p.y0;
        let z1 = -p.x0 * Math.sin(totalRotY) + p.z0 * Math.cos(totalRotY);

        // Rotation X
        let x2 = x1;
        let y2 = y1 * Math.cos(totalRotX) - z1 * Math.sin(totalRotX);
        let z2 = y1 * Math.sin(totalRotX) + z1 * Math.cos(totalRotX);

        // 3D Perspective Projection
        const scale = fov / (fov + z2 + 300);
        const projX = centerX + x2 * scale;
        const projY = centerY + y2 * scale;

        projected.push({
          x: projX,
          y: projY,
          z: z2,
          scale: scale,
          size: p.size * scale,
          color: p.color,
        });
      }

      // Sort by Z depth for realistic 3D rendering
      projected.sort((a, b) => b.z - a.z);

      // Draw 3D Connecting Lines
      ctx.lineWidth = 0.6;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const p1 = projected[i];
          const p2 = projected[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            const alpha = (1 - dist / 110) * 0.25 * Math.min(p1.scale, p2.scale);
            ctx.strokeStyle = p1.color;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw 3D Particle Nodes
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const alpha = Math.max(0.2, (p.z + 300) / 600);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.size), 0, Math.PI * 2);
        ctx.fill();

        // Node Glow
        ctx.shadowBlur = 12 * p.scale;
        ctx.shadowColor = p.color;
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-60"
    />
  );
}
