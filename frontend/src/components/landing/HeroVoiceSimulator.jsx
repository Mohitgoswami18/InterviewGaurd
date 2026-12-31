"use client";

import React, { useState, useEffect } from "react";
import { Mic2, Activity, Zap, Brain, CheckCircle2, Clock } from "lucide-react";

const WAVEFORM_BARS = 18;

function useWaveform(active) {
  const [heights, setHeights] = useState(() =>
    Array.from({ length: WAVEFORM_BARS }, () => Math.random() * 60 + 10)
  );
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setHeights(Array.from({ length: WAVEFORM_BARS }, () => Math.random() * 70 + 10));
    }, 150);
    return () => clearInterval(id);
  }, [active]);
  return heights;
}

const STATES = ["listening", "candidate", "analyzing"];
const STATE_LABELS = {
  listening:  { label: "AI Asking",       color: "text-teal-600",   bg: "bg-teal-50",   dot: "bg-teal-500" },
  candidate:  { label: "You Answering",   color: "text-emerald-600",bg: "bg-emerald-50",dot: "bg-emerald-500" },
  analyzing:  { label: "Agent Analyzing", color: "text-cyan-700",   bg: "bg-cyan-50",   dot: "bg-cyan-500" },
};

export default function HeroVoiceSimulator() {
  const [state, setState] = useState("listening");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const waveHeights = useWaveform(state !== "analyzing");

  useEffect(() => {
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const cycleState = () => {
    const idx = STATES.indexOf(state);
    setState(STATES[(idx + 1) % STATES.length]);
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const stateInfo = STATE_LABELS[state];

  const waveGrad =
    state === "candidate"
      ? "linear-gradient(to top, #059669, #6ee7b7)"
      : state === "analyzing"
      ? "linear-gradient(to top, #0891b2, #67e8f9)"
      : "linear-gradient(to top, #0d9488, #5eead4)";

  return (
    <div
      className="relative w-full rounded-3xl overflow-hidden border border-teal-100 shadow-2xl animate-float-slow bg-white/90 backdrop-blur-md"
      style={{
        boxShadow: "0 30px 80px rgba(13, 148, 136, 0.12), 0 0 0 1px rgba(13, 148, 136, 0.08)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3 border-b border-teal-100"
        style={{ background: "rgba(13, 148, 136, 0.04)" }}
      >
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${stateInfo.dot}`} />
          <span className={`text-xs font-bold uppercase tracking-widest ${stateInfo.color}`}>
            {stateInfo.label}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <Clock className="w-3.5 h-3.5 text-teal-600" />
          <span className="text-xs font-mono font-semibold">{formatTime(elapsedSeconds)}</span>
        </div>
      </div>

      <div className="p-6">
        {/* Mic Orb */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative flex items-center justify-center mb-4">
            <span
              className="absolute rounded-full animate-ping-slower"
              style={{ width: 120, height: 120, background: "rgba(13,148,136,0.07)", border: "1px solid rgba(13,148,136,0.14)" }}
            />
            <span
              className="absolute rounded-full animate-ping-slow"
              style={{ width: 96, height: 96, background: "rgba(13,148,136,0.10)", border: "1.5px solid rgba(13,148,136,0.20)" }}
            />
            <button
              onClick={cycleState}
              aria-label="Toggle interview state"
              className="relative z-10 flex items-center justify-center w-16 h-16 rounded-full cursor-pointer transition-all duration-300 active:scale-95"
              style={{
                background: "linear-gradient(135deg, #0d9488, #0891b2)",
                boxShadow:
                  state === "candidate"
                    ? "0 0 0 4px rgba(13,148,136,0.3), 0 0 40px rgba(13,148,136,0.5)"
                    : "0 0 0 3px rgba(13,148,136,0.15), 0 8px 30px rgba(13,148,136,0.3)",
              }}
            >
              {state === "analyzing" ? <Brain className="w-7 h-7 text-white" /> : <Mic2 className="w-7 h-7 text-white" />}
            </button>
          </div>

          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${stateInfo.bg} ${stateInfo.color}`}>
            <Activity className="w-3 h-3" />
            {state === "listening" ? "AI Interviewer Speaking" : state === "candidate" ? "Your Microphone Active" : "Cross-Agent Verification"}
          </div>
        </div>

        {/* Waveform */}
        <div className="flex items-center justify-center gap-1 mb-5 h-12">
          {waveHeights.map((h, i) => (
            <div
              key={i}
              className="rounded-full transition-all"
              style={{
                width: "4px",
                height: `${state === "analyzing" ? 8 : h}%`,
                background: waveGrad,
                minHeight: "4px",
                maxHeight: "100%",
                transitionDuration: `${100 + i * 15}ms`,
                opacity: 0.8 + (i % 3) * 0.07,
              }}
            />
          ))}
        </div>

        {/* Question */}
        <div className="mb-4 p-4 rounded-2xl bg-white border border-teal-100 shadow-sm">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600">Current Question · Q3 / 8</span>
          </div>
          <p className="text-sm font-semibold text-slate-800 leading-snug">
            &ldquo;Can you explain how the Node.js event loop handles concurrency, and how you&apos;d avoid blocking it?&rdquo;
          </p>
        </div>

        {/* Response */}
        {state !== "listening" && (
          <div className="mb-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 shadow-sm animate-fade-in">
            <div className="flex items-center gap-1.5 mb-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Your Response</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
              &ldquo;The event loop is single-threaded and uses a non-blocking I/O model... callbacks are queued via libuv and processed in phases...&rdquo;
            </p>
          </div>
        )}

        {/* Telemetry */}
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100">
            <Zap className="w-3 h-3 text-teal-600" />
            Latency: 240ms
          </div>
          <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-cyan-50 text-cyan-700 border border-cyan-100">
            <Brain className="w-3 h-3 text-cyan-600" />
            4 Agents Active
          </div>
          {state === "analyzing" && (
            <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-600 border border-amber-100 animate-pulse">
              <Activity className="w-3 h-3 text-amber-500" />
              Clarity: 94%
            </div>
          )}
        </div>
      </div>

      <div className="px-6 pb-4 text-center">
        <p className="text-[10px] text-slate-400 font-medium tracking-wide">↑ Click the mic to cycle through interview states</p>
      </div>
    </div>
  );
}
