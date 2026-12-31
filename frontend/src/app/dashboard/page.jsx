"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/common/StatCard";
import Button from "@/components/common/Button";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch } from "@/lib/api";
import { Target, CheckCircle, BrainCircuit, Flame, BookOpen, Mic2, BarChart3, ChevronRight } from "lucide-react";

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    overallScore: 0,
    interviewsCompleted: 0,
    mcqsAttempted: 0,
    currentStreak: 0,
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiFetch("/api/interviews/history");
        if (!active) return;
        if (data?.stats) setStats(data.stats);
        if (Array.isArray(data?.history)) setHistory(data.history);
      } catch (err) {
        console.warn("Could not load dashboard stats:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.email]);

  const firstName = (user?.fullName || "Candidate").split(" ")[0];

  return (
    <DashboardLayout title="Overview">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Welcome back, {firstName}
          </h2>
          <p className="text-gray-500 mt-1">
            Launch a hands-free voice interview powered by our 5-agent Gemini backend.
          </p>
        </div>
        <Button href="/interview" variant="primary" className="shrink-0">
          <Mic2 className="w-4 h-4 mr-2" />
          Start Live Interview
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard
          title="Overall Score"
          value={stats.interviewsCompleted > 0 ? `${stats.overallScore}%` : "—"}
          icon={Target}
        />
        <StatCard
          title="Interviews Completed"
          value={stats.interviewsCompleted}
          icon={CheckCircle}
        />
        <StatCard
          title="MCQs Attempted"
          value={stats.mcqsAttempted}
          icon={BrainCircuit}
        />
        <StatCard
          title="Active Days"
          value={`${stats.currentStreak} day${stats.currentStreak === 1 ? "" : "s"}`}
          icon={Flame}
        />
      </div>

      {/* Continue Practicing */}
      <h3 className="text-xl font-bold text-gray-900 mb-4">Practice Modules</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-gray-900 mb-2">MCQ Practice</h4>
          <p className="text-gray-500 text-sm mb-6 flex-1">
            Test your technical fundamentals with timed multiple choice questions.
          </p>
          <Button href="/mcq" variant="outline" className="w-full justify-between group">
            Start MCQs
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
          </Button>
        </div>

        <div className="bg-white rounded-xl border border-teal-200 p-6 shadow-md hover:shadow-lg transition-all flex flex-col h-full">
          <div
            className="w-12 h-12 text-white rounded-xl flex items-center justify-center mb-4"
            style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
          >
            <Mic2 className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-gray-900 mb-2">AI Voice Interview</h4>
          <p className="text-gray-500 text-sm mb-6 flex-1">
            Upload your resume, answer hands-free with auto-mic &amp; live webcam gaze tracking, then download your PDF report.
          </p>
          <Button href="/interview" variant="primary" className="w-full justify-between group">
            Start Interview
            <ChevronRight className="w-4 h-4 text-white/80 group-hover:text-white" />
          </Button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-gray-900 mb-2">Summary &amp; PDF Reports</h4>
          <p className="text-gray-500 text-sm mb-6 flex-1">
            Review complete question-by-question feedback, multimodal scores, and export your PDF report.
          </p>
          <Button href="/feedback" variant="outline" className="w-full justify-between group">
            View Latest Report
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Recent Performance Table */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">Recent Interviews</h3>
        <Link href="/history" className="text-sm font-medium text-teal-600 hover:text-teal-700">
          View all
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500 text-sm">Loading interview history...</div>
        ) : history.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-gray-700 font-medium mb-2">No interviews completed yet</p>
            <p className="text-gray-500 text-sm mb-5">
              Start your first AI voice interview to generate a detailed multimodal scorecard and PDF report.
            </p>
            <Button href="/interview" variant="primary" size="sm">
              Start First Interview
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Interview</th>
                  <th className="px-6 py-4">Questions</th>
                  <th className="px-6 py-4">Score</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {history.slice(0, 5).map((item) => (
                  <tr key={item.session_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{item.questions_count}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.score >= 75 ? "bg-emerald-500" : item.score >= 55 ? "bg-amber-500" : "bg-rose-500"
                            }`}
                            style={{ width: `${Math.min(100, item.score)}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900">{item.score}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{item.date}</td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/feedback?session=${encodeURIComponent(item.session_id)}`}
                        className="text-sm font-medium text-teal-600 hover:text-teal-800"
                      >
                        View PDF Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
