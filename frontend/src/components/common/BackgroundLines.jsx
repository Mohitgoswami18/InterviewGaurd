"use client";

import React from "react";

export default function BackgroundLines() {
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("revealed"); }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal-on-scroll,.reveal-left,.reveal-right").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0, opacity: 0.28 }}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#99f6e4" stopOpacity="0" />
          <stop offset="30%" stopColor="#22d3ee" stopOpacity="0.9" />
          <stop offset="70%" stopColor="#0d9488" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="lg2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ccfbf1" stopOpacity="0" />
          <stop offset="40%" stopColor="#0d9488" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#99f6e4" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="orb1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="orb2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0d9488" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Glow Orbs */}
      <ellipse cx="20%" cy="20%" rx="300" ry="300" fill="url(#orb1)" />
      <ellipse cx="80%" cy="75%" rx="350" ry="350" fill="url(#orb2)" />

      {/* Flowing background curves */}
      <path
        d="M -100 200 C 150 50,350 350,600 180 S 950 80,1200 300 S 1500 500,1800 250"
        fill="none"
        stroke="url(#lg1)"
        strokeWidth="1.5"
        strokeDasharray="8 12"
        style={{ animation: "flowLine 10s ease-in-out infinite" }}
      />
      <path
        d="M -100 400 C 200 200,450 550,700 380 S 1050 200,1300 450 S 1600 600,1900 400"
        fill="none"
        stroke="url(#lg2)"
        strokeWidth="1"
        strokeDasharray="6 16"
        style={{ animation: "flowLine 12s ease-in-out infinite", animationDelay: "2s" }}
      />

      {/* Dot Grid */}
      <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.8" fill="#0d9488" opacity="0.18" />
      </pattern>
      <rect width="100%" height="100%" fill="url(#dots)" style={{ opacity: 0.35 }} />
    </svg>
  );
}
