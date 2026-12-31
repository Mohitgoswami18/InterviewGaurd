"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Mic2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const navLinks = [
    { href: "#architecture", label: "Multi-Agent" },
    { href: "#tracks",       label: "Tracks"       },
    { href: "#features",     label: "Features"     },
    { href: "#how-it-works", label: "How It Works" },
    { href: "#faq",          label: "FAQ"           },
  ];

  return (
    <nav
      className="fixed w-full z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(255, 255, 255, 0.96)" : "rgba(255, 255, 255, 0.82)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: scrolled
          ? "1px solid rgba(204, 251, 241, 0.8)"
          : "1px solid rgba(226, 232, 240, 0.5)",
        boxShadow: scrolled ? "0 4px 24px rgba(13, 148, 136, 0.08)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className="p-2 rounded-xl transition-all duration-300 group-hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #0d9488, #0891b2)",
                boxShadow: "0 4px 14px rgba(13, 148, 136, 0.35)",
              }}
            >
              <Mic2 className="text-white h-5 w-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">
              Interview<span style={{ color: "#0d9488" }}>AI</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex space-x-1 items-center">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-2 text-sm text-slate-600 font-medium rounded-lg transition-colors duration-200 hover:text-teal-600 hover:bg-teal-50/60"
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  href="/interview"
                  className="px-4 py-2 text-sm font-semibold text-teal-700 bg-teal-50 rounded-lg transition-all hover:bg-teal-100"
                >
                  Start Interview
                </Link>
                <Link
                  href="/dashboard"
                  className="px-4 py-2 text-sm font-bold text-white rounded-xl transition-all hover:scale-[1.02] shadow-md hover:shadow-lg"
                  style={{
                    background: "linear-gradient(135deg, #0d9488, #0891b2)",
                    boxShadow: "0 4px 14px rgba(13, 148, 136, 0.3)",
                  }}
                >
                  {user?.fullName ? `Dashboard (${user.fullName.split(" ")[0]})` : "Dashboard"}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-600 rounded-lg transition-all hover:bg-slate-100"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 text-sm font-bold text-white rounded-xl transition-all hover:scale-[1.02] shadow-md hover:shadow-lg"
                  style={{
                    background: "linear-gradient(135deg, #0d9488, #0891b2)",
                    boxShadow: "0 4px 14px rgba(13, 148, 136, 0.3)",
                  }}
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-xl px-4 py-4 space-y-1">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2.5 text-base font-medium text-slate-700 rounded-xl transition-colors hover:text-teal-600 hover:bg-teal-50"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 mt-3 flex flex-col gap-2">
            <Link href="/login" className="block px-3 py-2.5 text-base font-medium text-slate-700 rounded-xl text-center hover:bg-slate-50">
              Log In
            </Link>
            <Link
              href="/signup"
              className="block px-3 py-2.5 text-base font-bold text-white rounded-xl text-center"
              style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
            >
              Get Started Free
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
