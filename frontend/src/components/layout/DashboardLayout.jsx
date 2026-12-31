"use client";

import React from "react";
import Link from "next/link";
import Sidebar from "./Sidebar";
import { useAuth } from "@/components/auth/AuthProvider";
import { Bell, LogIn } from "lucide-react";

export default function DashboardLayout({ children, title = "Dashboard" }) {
  const { user, isAuthenticated } = useAuth();
  const displayName = user?.fullName || "Guest Candidate";
  const subtitle = user ? `${user.course || "Student"}${user.branch ? " · " + user.branch : ""}` : "Sign in to save history";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <Sidebar />

      <div className="flex-1 flex flex-col lg:pl-64 pt-16 lg:pt-0 min-h-screen transition-all">
        <header className="no-print bg-white/85 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30 lg:h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 lg:py-0">
          <h1 className="text-xl font-semibold text-gray-900 truncate hidden lg:block">
            {title}
          </h1>

          <h1 className="text-lg font-semibold text-gray-900 truncate lg:hidden flex-1 text-center pr-8">
            {title}
          </h1>

          <div className="hidden lg:flex items-center gap-5 ml-auto">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              5-Agent AI Backend Connected
            </span>

            <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors" aria-label="Notifications">
              <Bell className="h-5 w-5" />
            </button>

            <div className="h-6 w-px bg-gray-200" />

            {isAuthenticated ? (
              <Link href="/profile" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{displayName}</p>
                  <p className="text-xs text-gray-500">{subtitle}</p>
                </div>
                <div
                  className="h-9 w-9 rounded-full text-white text-xs font-bold flex items-center justify-center shadow-sm"
                  style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
                >
                  {initials}
                </div>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-95"
                style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
