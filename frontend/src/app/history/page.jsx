"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/auth/AuthProvider";
import { Search, Calendar, ChevronRight } from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiFetch("/api/interviews/history");
        if (active && Array.isArray(data?.history)) {
          setItems(data.history);
        }
      } catch (err) {
        console.warn("History load error:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.email]);

  const filteredHistory = items.filter((item) => {
    const matchesFilter = filter === "All" || item.type === filter;
    const matchesQuery =
      !query.trim() ||
      (item.title || "").toLowerCase().includes(query.toLowerCase()) ||
      (item.role || "").toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <DashboardLayout title="Interview History">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search interviews..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 shadow-sm"
            />
          </div>

          <div className="flex bg-white rounded-lg p-1 border border-gray-200 shadow-sm">
            {["All", "Technical", "Behavioral"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === f
                    ? "bg-teal-50 text-teal-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500 text-sm">Loading history...</div>
          ) : filteredHistory.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No completed interviews found.{" "}
              <Link href="/interview" className="text-teal-600 font-semibold hover:underline">
                Start an interview →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Interview</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Score</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredHistory.map((item) => (
                    <tr key={item.session_id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="block font-medium text-gray-900">{item.title}</span>
                            <span className="block text-xs text-gray-500 mt-0.5">
                              {item.questions_count} questions · ID: {item.session_id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {item.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-bold ${
                            item.score >= 75
                              ? "text-emerald-700"
                              : item.score >= 55
                              ? "text-amber-700"
                              : "text-rose-700"
                          }`}
                        >
                          {item.score}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{item.date}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/feedback?session=${encodeURIComponent(item.session_id)}`}
                          className="inline-flex items-center text-sm font-medium text-teal-700 hover:text-teal-900 bg-teal-50 px-3 py-1.5 rounded-lg"
                        >
                          View Report
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
