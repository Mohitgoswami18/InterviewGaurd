"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import MetricBar from "@/components/common/MetricBar";
import Button from "@/components/common/Button";
import { apiFetch, getLatestReport, saveLatestReport } from "@/lib/api";
import {
  Trophy,
  ThumbsUp,
  AlertCircle,
  Lightbulb,
  MessageSquare,
  BarChart2,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  FileDown,
  Loader2,
} from "lucide-react";

function FeedbackContent() {
  const searchParams = useSearchParams();
  const sessionParam = searchParams.get("session");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadReport() {
      try {
        if (sessionParam && sessionParam !== "latest") {
          const data = await apiFetch(`/api/interviews/report/${encodeURIComponent(sessionParam)}`);
          if (active && data) {
            setReport(data);
            saveLatestReport(data);
            setLoading(false);
            return;
          }
        }
      } catch {}

      const cached = getLatestReport();
      if (cached && active) {
        setReport(cached);
        setLoading(false);
        return;
      }

      try {
        const hist = await apiFetch("/api/interviews/history");
        const firstId = hist?.history?.[0]?.session_id;
        if (firstId) {
          const latest = await apiFetch(`/api/interviews/report/${encodeURIComponent(firstId)}`);
          if (active && latest) {
            setReport(latest);
            saveLatestReport(latest);
            setLoading(false);
            return;
          }
        }
      } catch {}

      try {
        const demo = await apiFetch("/api/simulate-instant-demo", { method: "POST" });
        if (active && demo) setReport(demo);
      } catch {} finally {
        if (active) setLoading(false);
      }
    }
    loadReport();
    return () => {
      active = false;
    };
  }, [sessionParam]);

  const handleExportPdf = () => {
    const prevTitle = document.title;
    const name = (report?.candidate_name || "Candidate").replace(/[^a-zA-Z0-9_-]+/g, "_");
    const sid = (report?.session_id || "Report").replace(/[^a-zA-Z0-9_-]+/g, "_");
    document.title = `${name}_Interview_Report_${sid}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  if (loading || !report) {
    return (
      <DashboardLayout title="AI Interview Report">
        <div className="py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Loading comprehensive interview summary...</p>
        </div>
      </DashboardLayout>
    );
  }

  const finalScore = Number(report.weighted_late_fusion_score ?? 0);
  const semanticScore = Number(report.semantic_text_score ?? 0);
  const acousticRecorded = report.acoustic_fluency_score !== null && report.acoustic_fluency_score !== undefined;
  const visualRecorded = report.visual_stability_score !== null && report.visual_stability_score !== undefined;
  const acousticScore = acousticRecorded ? Number(report.acoustic_fluency_score) : null;
  const visualScore = visualRecorded ? Number(report.visual_stability_score) : null;
  const thinkAloudPct = Math.round(
    (Number(report.think_aloud_synchrony_score ?? 0) <= 1
      ? Number(report.think_aloud_synchrony_score ?? 0) * 100
      : Number(report.think_aloud_synchrony_score ?? 0))
  );
  const questions = report.question_evaluations || [];
  const strengths = report.key_strengths || report.candidate_strengths || [];
  const improvements = report.critical_improvement_areas || report.areas_for_improvement || [];
  const recommendations = report.actionable_recommendations || [];
  const domainScores = report.domain_scores || {};

  return (
    <DashboardLayout title="Summary & PDF Evaluation Report">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {report.candidate_name || "Candidate"} — Performance Report
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Target Role: <strong className="text-teal-700">{report.target_role}</strong> · Session ID:{" "}
              <span className="font-mono text-gray-700">{report.session_id}</span>
            </p>
          </div>

          <button
            onClick={handleExportPdf}
            className="no-print inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white shadow-md hover:opacity-95 transition-opacity"
            style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
            title="Opens print dialog — choose 'Save as PDF' to download"
          >
            <FileDown className="w-4 h-4" />
            Export PDF Report
          </button>
        </div>

        {/* Top Score Card */}
        <div className="print-avoid-break bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 mb-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="relative w-28 h-28 flex shrink-0 items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-100"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                />
                <path
                  className="text-teal-600"
                  strokeDasharray={`${Math.min(100, Math.max(0, finalScore))}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-gray-900">{finalScore.toFixed(1)}</span>
                <span className="text-[10px] font-semibold text-gray-500 uppercase">/ 100</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                Weighted Late Fusion Score
              </p>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold text-sm">
                <Trophy className="w-4 h-4" />
                {report.performance_grade || "Completed"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 text-center min-w-[115px]">
              <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                <MessageSquare className="w-4 h-4" />
                <span className="text-[11px] font-semibold uppercase">Questions</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{questions.length}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 text-center min-w-[115px]">
              <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-[11px] font-semibold uppercase">Security</span>
              </div>
              <p className="text-sm font-bold text-emerald-700 mt-1">
                {(report.security_incidents_count || 0) > 0
                  ? `${report.security_incidents_count} Neutralized`
                  : "Clean"}
              </p>
            </div>
          </div>
        </div>

        {/* Metrics & Summary Feedback */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="print-avoid-break lg:col-span-1 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <BarChart2 className="w-5 h-5 text-teal-600" />
              <h3 className="text-base font-bold text-gray-900">Multimodal Breakdown</h3>
            </div>
            <div className="space-y-4">
              <MetricBar label="Technical Answer Quality" percentage={Math.round(semanticScore)} />
              {acousticRecorded ? (
                <MetricBar label="Speech & Acoustic Fluency" percentage={Math.round(acousticScore)} />
              ) : (
                <div className="flex justify-between items-center text-xs text-gray-500 bg-slate-50 px-3 py-2 rounded-lg border border-gray-100">
                  <span>Speech &amp; Acoustic Fluency</span>
                  <span className="font-semibold text-gray-400">Not recorded</span>
                </div>
              )}
              {visualRecorded ? (
                <MetricBar label="Eye Gaze & Visual Stability" percentage={Math.round(visualScore)} />
              ) : (
                <div className="flex justify-between items-center text-xs text-gray-500 bg-slate-50 px-3 py-2 rounded-lg border border-gray-100">
                  <span>Eye Gaze &amp; Visual Stability</span>
                  <span className="font-semibold text-gray-400">Not recorded</span>
                </div>
              )}
              <MetricBar label="Think-Aloud Synchrony" percentage={thinkAloudPct} />
            </div>

            {Object.keys(domainScores).length > 0 && (
              <div className="mt-6 pt-5 border-t border-gray-100 space-y-2">
                <p className="text-xs font-bold uppercase text-gray-500 mb-2">Skill Domains</p>
                {Object.entries(domainScores).map(([domain, val]) => (
                  <div key={domain} className="flex justify-between text-xs">
                    <span className="text-gray-600 truncate pr-2">{domain}</span>
                    <span className="font-bold text-gray-900">{Number(val).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="print-avoid-break bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex gap-4">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0 h-11 w-11 flex items-center justify-center">
                <ThumbsUp className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">What You Did Well</h4>
                <ul className="space-y-1.5 text-sm text-gray-700 list-disc pl-4">
                  {strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="print-avoid-break bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex gap-4">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl shrink-0 h-11 w-11 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-900 mb-2">Areas to Improve</h4>
                <ul className="space-y-1.5 text-sm text-gray-700 list-disc pl-4">
                  {improvements.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="print-avoid-break bg-teal-50 rounded-xl border border-teal-100 p-5 shadow-sm flex gap-4">
              <div className="p-2.5 bg-teal-600 text-white rounded-xl shrink-0 h-11 w-11 flex items-center justify-center">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-teal-900 mb-2">Actionable Recommendations</h4>
                <ul className="space-y-1 text-sm text-teal-900 list-disc pl-4">
                  {recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
                {report.think_aloud_coaching_notes && (
                  <p className="text-xs text-teal-800 mt-3 italic">{report.think_aloud_coaching_notes}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Full Untruncated Question-by-Question Review */}
        <h3 className="text-lg font-bold text-gray-900 mb-4">Question-by-Question Review</h3>
        <div className="space-y-4 mb-10">
          {questions.map((qa, idx) => {
            const overall = Number(qa.overall_question_score ?? (qa.semantic_score ? qa.semantic_score * 100 : 0));
            const matched = qa.matched_keywords || [];
            const missing = qa.missing_keywords || [];
            return (
              <div
                key={qa.question_id || idx}
                className="print-avoid-break bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md mr-2">
                      {qa.question_id || `Q${idx + 1}`}
                    </span>
                    <span className="text-xs font-medium text-gray-500">
                      {qa.skill_being_tested || qa.category || "Technical"}
                    </span>
                    {qa.question_text && (
                      <h4 className="font-bold text-gray-900 mt-1.5 text-sm">{qa.question_text}</h4>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-extrabold ${
                      overall >= 75
                        ? "bg-emerald-50 text-emerald-700"
                        : overall >= 50
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {overall.toFixed(1)} / 100
                  </span>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed mt-2">
                  {qa.detailed_feedback || "Evaluated and recorded."}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {matched.map((k) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                    >
                      ✓ {k}
                    </span>
                  ))}
                  {missing.map((k) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200"
                    >
                      Review: {k}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Footer */}
        <div className="no-print flex flex-col sm:flex-row justify-center gap-3 py-6 border-t border-gray-200">
          <Button variant="outline" size="lg" href="/dashboard">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
          <Button variant="outline" size="lg" onClick={handleExportPdf}>
            <FileDown className="w-4 h-4 mr-2" /> Export PDF Report
          </Button>
          <Button variant="primary" size="lg" href="/interview">
            Practice Again <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout title="AI Interview Report">
          <div className="py-24 text-center text-gray-500 text-sm">Loading report...</div>
        </DashboardLayout>
      }
    >
      <FeedbackContent />
    </Suspense>
  );
}
