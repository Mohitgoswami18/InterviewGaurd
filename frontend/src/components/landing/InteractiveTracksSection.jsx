"use client";

import React, { useState } from "react";
import { Code, Server, BookOpen, Users, Cpu, ChevronRight } from "lucide-react";

const tracks = [
  {
    id: "fullstack",
    icon: Code,
    label: "Full-Stack Web",
    color: "#0d9488",
    colorLight: "#f0fdfa",
    questions: [
      { q: "Explain the differences between SSR, SSG, and CSR in Next.js.", difficulty: "Intermediate", type: "Conceptual" },
      { q: "How does React's reconciliation algorithm (Fiber) determine what to re-render?", difficulty: "Advanced", type: "Deep Dive" },
      { q: "Design a rate-limiting middleware for an Express.js API.", difficulty: "Intermediate", type: "Design" },
    ],
  },
  {
    id: "backend",
    icon: Server,
    label: "Backend & System Design",
    color: "#0891b2",
    colorLight: "#ecfeff",
    questions: [
      { q: "Design a URL shortener with analytics and custom slugs. Walk me through the database schema.", difficulty: "Advanced", type: "System Design" },
      { q: "Explain the CAP theorem and when you'd choose AP vs CP systems.", difficulty: "Advanced", type: "Conceptual" },
      { q: "How would you implement distributed caching with Redis to scale a read-heavy API?", difficulty: "Intermediate", type: "Architecture" },
    ],
  },
  {
    id: "dsa",
    icon: BookOpen,
    label: "DSA & Algorithms",
    color: "#0e7490",
    colorLight: "#ecfeff",
    questions: [
      { q: "Implement a LRU cache using a doubly linked list and a hash map. Analyze complexity.", difficulty: "Advanced", type: "Coding" },
      { q: "Find all valid parentheses combinations for N pairs. Explain your recursion tree.", difficulty: "Intermediate", type: "Coding" },
      { q: "Explain Dijkstra's vs A* algorithm. When would you use each?", difficulty: "Intermediate", type: "Conceptual" },
    ],
  },
  {
    id: "behavioral",
    icon: Users,
    label: "Behavioral & Leadership",
    color: "#059669",
    colorLight: "#ecfdf5",
    questions: [
      { q: "Tell me about a time you disagreed with your team lead. How did you handle it?", difficulty: "All Levels", type: "STAR" },
      { q: "Describe a project where you had to meet a tight deadline under ambiguous requirements.", difficulty: "All Levels", type: "STAR" },
      { q: "How do you communicate a technical decision to non-technical stakeholders?", difficulty: "Mid-Senior", type: "Leadership" },
    ],
  },
  {
    id: "aiml",
    icon: Cpu,
    label: "AI/ML Engineering",
    color: "#0f766e",
    colorLight: "#f0fdfa",
    questions: [
      { q: "Explain the attention mechanism in transformers. How does it differ from RNNs?", difficulty: "Advanced", type: "Conceptual" },
      { q: "You have a severely imbalanced dataset (1:100 ratio). What strategies would you apply?", difficulty: "Intermediate", type: "Problem-Solving" },
      { q: "Walk me through how you would productionize and monitor an ML model.", difficulty: "Advanced", type: "MLOps" },
    ],
  },
];

const DIFFICULTY_COLORS = {
  "Intermediate": "bg-amber-50 text-amber-700 border-amber-200",
  "Advanced": "bg-red-50 text-red-700 border-red-200",
  "All Levels": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Mid-Senior": "bg-cyan-50 text-cyan-700 border-cyan-200",
};

export default function InteractiveTracksSection() {
  const [activeTrack, setActiveTrack] = useState("fullstack");
  const active = tracks.find((t) => t.id === activeTrack);

  return (
    <section id="tracks" className="py-28 relative overflow-hidden bg-slate-50">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 70% 50% at 50% 100%, rgba(13,148,136,0.05) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 reveal-on-scroll">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold uppercase tracking-widest mb-5">
            <BookOpen className="w-3.5 h-3.5" />
            Interview Tracks
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 leading-tight">
            Specialized tracks for{" "}
            <span className="text-gradient-teal">every engineering role</span>
          </h2>
          <p className="text-lg text-slate-500 font-sans">
            Choose your domain and practice real interview questions with adaptive AI follow-ups,
            rubric-based scoring, and expert-level coaching.
          </p>
        </div>

        {/* Track tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10 reveal-on-scroll">
          {tracks.map((track) => {
            const Icon = track.icon;
            const isActive = activeTrack === track.id;
            return (
              <button
                key={track.id}
                onClick={() => setActiveTrack(track.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border transition-all duration-250"
                style={{
                  background: isActive ? track.color : "white",
                  color: isActive ? "white" : "#64748b",
                  borderColor: isActive ? track.color : "#e2e8f0",
                  boxShadow: isActive ? `0 4px 14px ${track.color}35` : "none",
                  transform: isActive ? "translateY(-1px)" : "none",
                }}
              >
                <Icon className="w-4 h-4" />
                {track.label}
              </button>
            );
          })}
        </div>

        {/* Questions panel */}
        <div
          key={activeTrack}
          className="rounded-3xl border p-8 animate-scale-in reveal-on-scroll"
          style={{
            background: `linear-gradient(145deg, ${active.colorLight} 0%, white 60%)`,
            borderColor: `${active.color}25`,
            boxShadow: `0 20px 60px ${active.color}10`,
          }}
        >
          <div className="flex items-center gap-3 mb-7">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: active.color, boxShadow: `0 4px 14px ${active.color}40` }}
            >
              <active.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900">{active.label} — Sample Questions</h3>
              <p className="text-xs text-slate-400 font-medium">Click any question to preview the AI interviewer flow</p>
            </div>
          </div>

          <div className="space-y-4">
            {active.questions.map((q, i) => (
              <div
                key={i}
                className="group flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 hover:border-teal-200 shadow-sm hover:shadow-md transition-all duration-250 cursor-pointer"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-sm text-white"
                  style={{ background: active.color }}
                >
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed mb-2 font-sans">{q.q}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${DIFFICULTY_COLORS[q.difficulty] || "bg-slate-50 text-slate-500 border-slate-200"}`}>
                      {q.difficulty}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-slate-50 text-slate-400 border border-slate-200">
                      {q.type}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-500 transition-colors flex-shrink-0 mt-1" />
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center">
            <p className="text-sm text-slate-400 font-medium font-sans">
              + Hundreds more questions available across all tracks with AI adaptive follow-ups
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
