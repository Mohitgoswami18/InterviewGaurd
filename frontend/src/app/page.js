"use client";

import React, { useEffect } from "react";
import Navbar from "../components/layout/Navbar";
import BackgroundLines from "../components/common/BackgroundLines";
import HeroVoiceSimulator from "../components/landing/HeroVoiceSimulator";
import MultiAgentSection from "../components/landing/MultiAgentSection";
import InteractiveTracksSection from "../components/landing/InteractiveTracksSection";
import PlatformDeepDiveSection from "../components/landing/PlatformDeepDiveSection";
import FaqSection from "../components/landing/FaqSection";
import {
  Mic2, CheckCircle2, BarChart3, Clock, BrainCircuit,
  ArrowRight, Zap, Users, Star, TrendingUp, PlayCircle, Award
} from "lucide-react";
import Link from "next/link";

const stats = [
  { value: "12,400+", label: "Practice Sessions", icon: PlayCircle },
  { value: "4", label: "Specialized AI Agents", icon: BrainCircuit },
  { value: "500+", label: "Interview Questions", icon: CheckCircle2 },
  { value: "4.9 ★", label: "Avg User Rating", icon: Star },
];

const tracks = [
  "Full-Stack Engineering", "System Design", "DSA & Algorithms",
  "Behavioral Interviews", "Backend Development", "AI/ML Engineering",
  "Data Structures", "Distributed Systems", "Frontend Architecture",
  "DevOps & Cloud", "Database Design", "API Design",
];

const steps = [
  {
    step: "01",
    title: "Select your track & role",
    desc: "Choose your target role, interview type (technical, behavioral, system design), difficulty, and the number of questions for your session.",
    color: "#0d9488",
  },
  {
    step: "02",
    title: "Speak with your AI interviewer",
    desc: "Answer questions out loud with your microphone. The AI interviewer adapts in real-time — asking follow-ups, probing deeper, and reacting naturally.",
    color: "#0891b2",
  },
  {
    step: "03",
    title: "Receive your multi-agent scorecard",
    desc: "Get a detailed breakdown across technical accuracy, communication, problem decomposition, knowledge depth, and confidence — with specific actionable recommendations.",
    color: "#0e7490",
  },
];

const testimonials = [
  {
    name: "Arjun Sharma",
    role: "Software Engineer @ Google",
    avatar: "AS",
    color: "#0d9488",
    text: "InterviewAI's multi-agent system caught nuances in my answers that I never would have noticed. The STAR Coach agent alone transformed how I tell technical stories.",
  },
  {
    name: "Priya Nair",
    role: "Backend Developer @ Razorpay",
    avatar: "PN",
    color: "#0891b2",
    text: "The adaptive difficulty is a game-changer. Other tools throw the same static questions every time. Here, each session actually challenged me at the right level.",
  },
  {
    name: "Rohan Mehta",
    role: "Full-Stack Engineer @ Swiggy",
    avatar: "RM",
    color: "#0e7490",
    text: "Practiced for 3 weeks before my interviews. The scorecard history showed me exactly how my technical accuracy improved from 64 to 88. Data-driven preparation.",
  },
];

export default function LandingPage() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("revealed");
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal-on-scroll, .reveal-left, .reveal-right")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen selection:bg-teal-100 selection:text-teal-900 relative bg-slate-50 text-slate-900">
      <BackgroundLines />
      <Navbar />

      <main className="relative z-10">
        {/* ── HERO ── */}
        <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 80% 70% at 60% 40%, rgba(13,148,136,0.07) 0%, transparent 65%), " +
                "radial-gradient(ellipse 50% 40% at 10% 30%, rgba(8,145,178,0.05) 0%, transparent 60%)",
            }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-[80vh]">

              {/* LEFT: Simulator */}
              <div className="order-2 lg:order-1 reveal-left" style={{ transitionDelay: "200ms" }}>
                <HeroVoiceSimulator />
                <div className="mt-5 flex flex-wrap gap-2 justify-center">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-teal-100 shadow-sm text-xs font-semibold text-teal-700 animate-float">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    4 Agents Running Live
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm text-xs font-semibold text-slate-600 animate-float-delayed">
                    <Zap className="w-3 h-3 text-amber-500" />
                    Sub-300ms Response
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm text-xs font-semibold text-slate-600 animate-float" style={{ animationDelay: "1s" }}>
                    <Award className="w-3 h-3 text-teal-500" />
                    Real-time Scoring
                  </div>
                </div>
              </div>

              {/* RIGHT: Headline */}
              <div className="order-1 lg:order-2 reveal-right" style={{ transitionDelay: "100ms" }}>
                {/* Trust badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold uppercase tracking-widest mb-7 animate-float-slow">
                  <div className="flex -space-x-1">
                    {["AS","PN","RM"].map((initials, i) => (
                      <div key={i} className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[7px] font-black text-white" style={{ background: "#0d9488" }}>
                        {initials[0]}
                      </div>
                    ))}
                  </div>
                  <span>12,400+ sessions completed</span>
                </div>

                {/* Heading */}
                <h1 className="text-5xl md:text-6xl xl:text-7xl font-black text-slate-900 tracking-tight mb-6 leading-[1.05]">
                  Master Technical{" "}
                  <br className="hidden md:block" />
                  Interviews with{" "}
                  <br className="hidden md:block" />
                  <span
                    style={{
                      background: "linear-gradient(90deg, #0d9488 0%, #22d3ee 45%, #0891b2 75%, #0d9488 100%)",
                      backgroundSize: "200% auto",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      animation: "shineText 4s linear infinite",
                    }}
                  >
                    Autonomous AI
                  </span>
                </h1>

                <p className="text-lg md:text-xl text-slate-500 mb-8 leading-relaxed max-w-lg">
                  Four specialized AI agents collaborate in real time to simulate realistic technical and
                  behavioral interviews, evaluate your performance across 5 dimensions, and coach you to
                  your best possible answer.
                </p>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {[
                    { icon: Mic2, label: "Real Voice Interaction" },
                    { icon: BrainCircuit, label: "4 Specialized Agents" },
                    { icon: BarChart3, label: "5-Dimension Scorecard" },
                    { icon: TrendingUp, label: "Adaptive Difficulty" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-xs font-semibold text-slate-700 hover:border-teal-300 transition-colors">
                      <Icon className="w-3.5 h-3.5 text-teal-600" />
                      {label}
                    </div>
                  ))}
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-white text-base transition-all duration-200 hover:scale-[1.02] active:scale-95 shadow-md"
                    style={{
                      background: "linear-gradient(135deg, #0d9488, #0891b2)",
                      boxShadow: "0 8px 24px rgba(13,148,136,0.35)",
                    }}
                  >
                    Start Practicing Free
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="#architecture"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-teal-700 text-base bg-white border border-teal-200 hover:bg-teal-50 transition-all duration-200 hover:scale-[1.02] active:scale-95"
                  >
                    Explore Multi-Agent System
                  </Link>
                </div>

                {/* Social proof */}
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-semibold text-slate-500">4.9 / 5</span>
                  <span>· No credit card required</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── STATS BAND ── */}
        <section className="py-6 border-y border-teal-100 overflow-hidden" style={{ background: "rgba(13,148,136,0.02)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map(({ value, label, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <div className="text-xl font-black text-slate-900">{value}</div>
                    <div className="text-xs text-slate-500 font-medium">{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── MARQUEE ── */}
        <div className="py-5 overflow-hidden border-b border-slate-100 bg-white">
          <div className="flex items-center animate-marquee whitespace-nowrap" aria-hidden>
            {[...tracks, ...tracks].map((track, i) => (
              <span key={i} className="inline-flex items-center gap-2 mx-6 text-sm font-semibold text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 inline-block" />
                {track}
              </span>
            ))}
          </div>
        </div>

        <MultiAgentSection />
        <InteractiveTracksSection />
        <PlatformDeepDiveSection />

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" className="py-28 relative overflow-hidden" style={{ background: "#f0fdfa" }}>
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(13,148,136,0.05) 0%, transparent 70%)" }} />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16 reveal-on-scroll">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold uppercase tracking-widest mb-5">
                <Clock className="w-3.5 h-3.5" />
                Process
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 leading-tight">
                From zero to{" "}
                <span className="text-gradient-teal">job-ready</span>
                {" "}in three steps
              </h2>
              <p className="text-lg text-slate-500">
                The full interview simulation loop — from setup to actionable feedback — in under 20 minutes.
              </p>
            </div>

            <div className="relative">
              <div className="hidden md:block absolute top-10 left-[16.67%] right-[16.67%] h-0.5 pointer-events-none z-0"
                style={{ background: "linear-gradient(to right, #99f6e4, #22d3ee, #99f6e4)" }}
              />
              <div className="grid md:grid-cols-3 gap-10 relative z-10">
                {steps.map((item, i) => (
                  <div key={i} className="flex flex-col items-center text-center reveal-on-scroll" style={{ transitionDelay: `${i * 150}ms` }}>
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-black text-white mb-7 relative"
                      style={{
                        background: `linear-gradient(135deg, ${item.color}dd, ${item.color})`,
                        boxShadow: `0 8px 30px ${item.color}40`,
                      }}
                    >
                      <span className="relative z-10">{item.step}</span>
                      <span className="absolute inset-0 rounded-full border-8 opacity-20" style={{ borderColor: item.color }} />
                    </div>
                    <h4 className="text-xl font-extrabold text-slate-900 mb-3">{item.title}</h4>
                    <p className="text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="py-28 bg-white relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(13,148,136,0.03) 0%, transparent 70%)" }} />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-14 reveal-on-scroll">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold uppercase tracking-widest mb-5">
                <Users className="w-3.5 h-3.5" />
                Success Stories
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
                Engineers who{" "}
                <span className="text-gradient-teal">leveled up</span>
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className="p-6 rounded-3xl border border-slate-100 bg-white hover:border-teal-200 hover:shadow-xl transition-all duration-300 reveal-on-scroll"
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
                  <div className="flex items-center gap-2 mb-4">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed mb-6 italic">&ldquo;{t.text}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                      style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}99)` }}
                    >
                      {t.avatar}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FaqSection />

        {/* ── CTA BANNER ── */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #134e4a 0%, #0d9488 45%, #0891b2 100%)" }} />
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 -translate-y-1/2 translate-x-1/3" style={{ background: "radial-gradient(circle, white, transparent 70%)" }} />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-10 translate-y-1/2 -translate-x-1/3" style={{ background: "radial-gradient(circle, white, transparent 70%)" }} />
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-widest mb-8 backdrop-blur-sm">
              <Zap className="w-3.5 h-3.5" />
              Start for free · No credit card
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              Ready to ace your<br />next interview?
            </h2>
            <p className="text-teal-100 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of engineers using multi-agent AI coaching to land roles at top companies.
              Your first 3 sessions are completely free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-teal-700 bg-white text-base hover:bg-teal-50 transition-all duration-200 hover:scale-[1.02] shadow-xl"
              >
                Create Free Account
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-base bg-white/10 border border-white/30 hover:bg-white/20 transition-all duration-200 hover:scale-[1.02] backdrop-blur-sm"
              >
                Log In
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start gap-10">
            <div className="max-w-xs">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2 rounded-xl" style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}>
                  <Mic2 className="text-white h-4 w-4" />
                </div>
                <span className="font-extrabold text-lg tracking-tight text-slate-900">
                  Interview<span style={{ color: "#0d9488" }}>AI</span>
                </span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Multi-agent AI interview simulation for engineers who take preparation seriously.
              </p>
              <div className="flex items-center gap-1.5 mt-4">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-semibold text-slate-400">All systems operational</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div>
                <p className="font-bold text-slate-900 mb-3">Platform</p>
                <div className="space-y-2">
                  <Link href="#architecture" className="block text-slate-500 hover:text-teal-600 transition-colors">Multi-Agent System</Link>
                  <Link href="#tracks" className="block text-slate-500 hover:text-teal-600 transition-colors">Interview Tracks</Link>
                  <Link href="#features" className="block text-slate-500 hover:text-teal-600 transition-colors">Features</Link>
                  <Link href="#how-it-works" className="block text-slate-500 hover:text-teal-600 transition-colors">How It Works</Link>
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-3">Practice</p>
                <div className="space-y-2">
                  <Link href="/interview" className="block text-slate-500 hover:text-teal-600 transition-colors">AI Voice Interview</Link>
                  <Link href="/mcq" className="block text-slate-500 hover:text-teal-600 transition-colors">MCQ Drills</Link>
                  <Link href="/dashboard" className="block text-slate-500 hover:text-teal-600 transition-colors">Dashboard</Link>
                  <Link href="/history" className="block text-slate-500 hover:text-teal-600 transition-colors">Session History</Link>
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-3">Account</p>
                <div className="space-y-2">
                  <Link href="/signup" className="block text-slate-500 hover:text-teal-600 transition-colors">Sign Up Free</Link>
                  <Link href="/login" className="block text-slate-500 hover:text-teal-600 transition-colors">Log In</Link>
                  <Link href="/profile" className="block text-slate-500 hover:text-teal-600 transition-colors">Profile</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-400">© {new Date().getFullYear()} InterviewAI Platform. All rights reserved.</p>
            <p className="text-xs text-slate-400">Powered by Multi-Agent AI · Built with Next.js</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
