"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "Do I need a microphone to use InterviewAI?",
    a: "Yes — for the AI voice interview feature, a working microphone is required. This is what enables real-time speech-to-text processing and the most realistic simulation. However, MCQ practice and scorecard review features are fully accessible without audio hardware.",
  },
  {
    q: "How does the multi-agent evaluation actually work?",
    a: "During your interview, four specialized agents run in parallel: the Interviewer Agent conducts the session, the Technical Evaluator assesses your answer's correctness and depth, the STAR Coach analyzes your communication and structure, and the Difficulty Governor calibrates upcoming question difficulty. Their outputs are merged into your final scorecard by an orchestration layer after each answer.",
  },
  {
    q: "Can I practice for a specific company or role?",
    a: "Absolutely. You can select the target role (Software Engineer, Data Scientist, Backend Developer, etc.), seniority level (Junior, Mid-Level, Senior, Staff), and interview type (Technical, Behavioral, System Design). The question bank is curated to reflect real-world hiring standards at top tech companies.",
  },
  {
    q: "How is InterviewAI different from just using ChatGPT for interview prep?",
    a: "Generic LLM chatbots lack real voice interaction, adaptive difficulty, structured multi-dimensional scoring, and purpose-built evaluation rubrics. InterviewAI uses a coordinated team of specialized agents with voice I/O, performance history tracking, and a session architecture designed specifically for interview simulation — not general Q&A.",
  },
  {
    q: "Is my data private? What happens to my interview recordings?",
    a: "Your session data is stored securely and used solely to generate your personalized scorecard and session history. We do not share individual recordings. You can delete your session history from your profile at any time.",
  },
  {
    q: "How many interviews can I do for free?",
    a: "The free tier gives you full access to 3 AI voice interviews and 50 MCQ diagnostic questions per month. Paid plans unlock unlimited sessions, full scorecard history, domain-specific question banks, and priority agent processing.",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <section id="faq" className="py-28 bg-white relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(13,148,136,0.04) 0%, transparent 70%)" }}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-14 reveal-on-scroll">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold uppercase tracking-widest mb-5">
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 leading-tight">
            Common questions,{" "}
            <span className="text-gradient-teal">clear answers</span>
          </h2>
          <p className="text-lg text-slate-500 font-sans">
            Everything you need to know before your first interview session.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3 reveal-on-scroll">
          {faqs.map((faq, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={i}
                className="rounded-2xl border transition-all duration-300 overflow-hidden"
                style={{
                  borderColor: isOpen ? "#99f6e4" : "#e2e8f0",
                  boxShadow: isOpen ? "0 4px 20px rgba(13,148,136,0.10)" : "none",
                  background: isOpen ? "linear-gradient(145deg, #f0fdfa, white)" : "white",
                }}
              >
                <button
                  className="w-full flex items-center justify-between p-5 text-left gap-4"
                  onClick={() => setOpenIdx(isOpen ? null : i)}
                  aria-expanded={isOpen}
                >
                  <span className="font-bold text-slate-900 text-sm leading-snug pr-2">{faq.q}</span>
                  <ChevronDown
                    className="w-5 h-5 flex-shrink-0 transition-transform duration-300"
                    style={{
                      color: isOpen ? "#0d9488" : "#94a3b8",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </button>
                <div
                  className="overflow-hidden transition-all duration-400 ease-in-out"
                  style={{ maxHeight: isOpen ? "400px" : "0px" }}
                >
                  <p className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-teal-50 pt-4 font-sans">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom hint */}
        <div className="mt-12 text-center p-6 rounded-3xl bg-teal-50/70 border border-teal-100 reveal-on-scroll">
          <p className="text-sm text-teal-800 font-semibold mb-2">Still have questions?</p>
          <p className="text-sm text-teal-600 font-sans">
            Reach out via the feedback portal in your dashboard, or just start your free session —
            the experience will answer most questions better than we can.
          </p>
        </div>
      </div>
    </section>
  );
}
