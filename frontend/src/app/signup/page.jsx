"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mic2, ArrowRight, Loader2 } from "lucide-react";
import Button from "@/components/common/Button";
import { useAuth } from "@/components/auth/AuthProvider";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    college: "",
    course: "",
    branch: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!formData.fullName || !formData.email || !formData.password) {
      setError("Please fill in your name, email, and password.");
      return;
    }
    if (formData.password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await signup({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        college: formData.college,
        course: formData.course,
        branch: formData.branch,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Panel - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24 max-w-[700px] mx-auto w-full py-12 overflow-y-auto">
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Create your account</h2>
          <p className="text-gray-500 mb-8">Save your interviews, PDF scorecards, and progress history.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="fullName"
                required
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                placeholder="Mohit Goswami"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                required
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

            <hr className="my-5 border-gray-100" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">College / University</label>
              <input
                type="text"
                name="college"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                placeholder="Your College / University"
                value={formData.college}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                <input
                  type="text"
                  name="course"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                  placeholder="B.Tech"
                  value={formData.course}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                <input
                  type="text"
                  name="branch"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
                  placeholder="CSE (AIML)"
                  value={formData.branch}
                  onChange={handleChange}
                />
              </div>
            </div>

            <Button type="submit" variant="primary" disabled={submitting} className="w-full justify-between pr-4 mt-4">
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
                </span>
              ) : (
                "Create Account"
              )}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-teal-600 hover:text-teal-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Panel - Branding */}
      <div className="hidden lg:flex w-1/2 bg-slate-50 border-l border-gray-100 flex-col justify-center items-center p-12">
        <div className="max-w-md text-center">
          <div className="w-20 h-20 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm">
            <Mic2 className="h-10 w-10 text-teal-700" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Complete AI Interview Prep.
          </h2>
          <p className="text-gray-500 text-lg mb-8">
            Upload your resume, speak hands-free with our 5-agent interviewer, and get an end-of-interview multimodal summary &amp; PDF report.
          </p>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-left space-y-2 text-sm text-gray-600">
            <p className="font-semibold text-gray-900">Included in every session:</p>
            <p>• Resume-adaptive question planning (Agent 1)</p>
            <p>• Prompt-injection security firewall (Agent 2)</p>
            <p>• Hands-free voice + auto-silence timer (Agent 3)</p>
            <p>• Webcam eye-gaze, head pose &amp; blink tracking</p>
            <p>• End-of-interview PDF scorecard (Agents 4 &amp; 5)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
