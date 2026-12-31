"use client";

import React, { useState } from "react";
import { Mic2, BrainCircuit, Shield, Zap, RefreshCw } from "lucide-react";

const agents = [
  {
    id: "interviewer",
    icon: Mic2,
    name: "Interviewer Agent",
    colorHex: "#0d9488",
    colorLight: "#f0fdfa",
    colorBorder: "#99f6e4",
    tagline: "Adaptive Conversational AI",
    description:
      "Conducts natural, flowing technical and behavioral interviews. Adapts tone, pacing, and follow-up probes based on your real-time responses. Simulates the unpredictability of a real human interviewer.",
    capabilities: [
      "Real-time follow-up question generation",
      "Natural speech cadence & pause handling",
      "Multi-topic pivot based on candidate depth",
      "Silence tolerance & re-prompting logic",
    ],
  },
  {
    id: "evaluator",
    icon: BrainCircuit,
    name: "Technical Evaluator Agent",
    colorHex: "#0891b2",
    colorLight: "#ecfeff",
    colorBorder: "#a5f3fc",
    tagline: "Logic & Depth Assessor",
    description:
      "Analyzes your answer for technical accuracy, algorithmic complexity, edge-case coverage, and conceptual depth. Generates a scored rubric with specific weaknesses and improvement areas.",
    capabilities: [
      "Algorithm correctness verification",
      "Time/space complexity assessment",
      "Edge case & exception coverage analysis",
      "Knowledge-gap identification",
    ],
  },
  {
    id: "coach",
    icon: Shield,
    name: "STAR Coach Agent",
    colorHex: "#0e7490",
    colorLight: "#f0fdfa",
    colorBorder: "#67e8f9",
    tagline: "Communication & Structure Coach",
    description:
      "Evaluates your verbal communication, STAR story structure, confidence indicators, and filler word frequency. Provides targeted coaching to elevate how you present your technical skills.",
    capabilities: [
      "STAR framework adherence scoring",
      "Confidence & clarity signal detection",
      "Filler word frequency measurement",
      "Structured feedback with rewrite examples",
    ],
  },
  {
    id: "governor",
    icon: RefreshCw,
    name: "Difficulty Governor Agent",
    colorHex: "#059669",
    colorLight: "#ecfdf5",
    colorBorder: "#a7f3d0",
    tagline: "Real-Time Calibration Engine",
    description:
      "Continuously monitors your performance across questions and dynamically adjusts difficulty, topic depth, and question style to keep you in the optimal challenge zone.",
    capabilities: [
      "Performance-adaptive question difficulty",
      "Cross-agent scoring aggregation",
      "Dynamic topic curriculum reordering",
      "Personalized session closure reports",
    ],
  },
];

export default function MultiAgentSection() {
  const [activeAgent, setActiveAgent] = useState("interviewer");
  const active = agents.find((a) => a.id === activeAgent);

  return (
    <section id="architecture" className="py-28 bg-white relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(13,148,136,0.04) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 reveal-on-scroll">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold uppercase tracking-widest mb-5">
            <BrainCircuit className="w-3.5 h-3.5" />
            Multi-Agent Architecture
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-5 leading-tight">
            Four specialized AI agents{" "}
            <span className="text-gradient-teal">working in concert</span>
          </h2>
          <p className="text-lg text-slate-500 leading-relaxed font-sans">
            Unlike single-model chatbots, InterviewAI deploys a team of purpose-built agents that
            collaborate in real time — each an expert in a critical dimension of interview evaluation.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">
          {/* Selector */}
          <div className="lg:col-span-2 space-y-3">
            {agents.map((agent) => {
              const Icon = agent.icon;
              const isActive = activeAgent === agent.id;
              return (
                <button
                  key={agent.id}
                  onClick={() => setActiveAgent(agent.id)}
                  className="w-full text-left p-4 rounded-2xl border transition-all duration-300"
                  style={{
                    background: isActive ? agent.colorLight : "white",
                    borderColor: isActive ? agent.colorBorder : "#e2e8f0",
                    boxShadow: isActive ? `0 4px 20px ${agent.colorHex}18` : "none",
                    transform: isActive ? "translateX(4px)" : "none",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                      style={{
                        background: isActive ? agent.colorHex : "#f8fafc",
                        boxShadow: isActive ? `0 4px 12px ${agent.colorHex}30` : "none",
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: isActive ? "white" : "#64748b" }} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{agent.name}</p>
                      <p className="text-xs" style={{ color: isActive ? agent.colorHex : "#94a3b8" }}>
                        {agent.tagline}
                      </p>
                    </div>
                    <div className="ml-auto">
                      {isActive && (
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: agent.colorHex }} />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail panel */}
          <div
            key={active.id}
            className="lg:col-span-3 rounded-3xl p-8 border animate-scale-in"
            style={{
              background: `linear-gradient(145deg, ${active.colorLight} 0%, white 100%)`,
              borderColor: active.colorBorder,
              boxShadow: `0 20px 60px ${active.colorHex}12`,
            }}
          >
            <div className="flex items-start gap-4 mb-6">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: active.colorHex, boxShadow: `0 8px 24px ${active.colorHex}40` }}
              >
                <active.icon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">{active.name}</h3>
                <p className="text-sm font-semibold mt-1" style={{ color: active.colorHex }}>{active.tagline}</p>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed mb-6 font-sans text-base">{active.description}</p>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Key Capabilities</p>
              {active.capabilities.map((cap, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${active.colorHex}18` }}>
                    <Zap className="w-3 h-3" style={{ color: active.colorHex }} />
                  </div>
                  <p className="text-sm text-slate-700 font-medium">{cap}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 p-3.5 rounded-2xl text-xs font-medium" style={{ background: `${active.colorHex}10`, color: active.colorHex }}>
              💡 This agent shares its evaluation signals with the other 3 agents in real time via an
              orchestration layer — enabling holistic, multi-dimensional interview analysis.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
