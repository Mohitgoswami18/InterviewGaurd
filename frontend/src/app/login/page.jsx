"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mic2, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import Button from "@/components/common/Button";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!formData.email || !formData.password) {
      setError("Please fill in both email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(formData.email, formData.password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Panel - Branding */}
      <div
        className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0f766e 0%, #0d9488 45%, #0891b2 100%)" }}
      >
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="bg-white p-2 rounded-xl shadow-sm">
            <Mic2 className="text-teal-700 h-6 w-6" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white">InterviewAI</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
            Turn interview anxiety into job offers.
          </h1>
          <p className="text-teal-50 text-lg leading-relaxed">
            Sign in to launch hands-free AI voice interviews powered by our 5-agent Gemini backend, real-time webcam gaze &amp; pose tracking, and downloadable PDF evaluation reports.
          </p>
        </div>

        <div className="relative z-10">
          <p className="text-teal-100 text-sm">© {new Date().getFullYear()} InterviewAI · Multi-Agent Platform</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 max-w-[600px] mx-auto w-full">
        <Link href="/" className="lg:hidden flex items-center gap-2 mb-10">
          <div
            className="p-2 rounded-lg"
            style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
          >
            <Mic2 className="text-white h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900">InterviewAI</span>
        </Link>

        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h2>
          <p className="text-gray-500 mb-8">Enter your account details to continue practicing.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none transition-colors"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none transition-colors pr-11"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" disabled={submitting} className="w-full justify-between pr-4 mt-2">
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
                </span>
              ) : (
                "Sign In"
              )}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-teal-600 hover:text-teal-700">
              Create one free
            </Link>
          </p>

          <div className="mt-6 text-center">
            <Link href="/interview" className="text-xs font-medium text-gray-500 hover:text-teal-700 underline">
              Continue directly to AI Interview as Guest →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
