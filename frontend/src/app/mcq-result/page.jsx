"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Button from "@/components/common/Button";
import { mcqResultData } from "@/lib/mockData";
import { CheckCircle2, XCircle, Clock, Target, ArrowRight, BookOpen, AlertTriangle } from "lucide-react";

export default function MCQResultPage() {
  const { score, total, correct, incorrect, accuracy, timeTaken, strengths, needsImprovement } = mcqResultData;

  const isGood = score >= 70;

  return (
    <DashboardLayout title="Assessment Results">
      <div className="max-w-4xl mx-auto">
        {/* Top Result Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8 text-center pt-10 pb-12 px-6">
          <div className="inline-flex items-center justify-center p-2 bg-indigo-50 rounded-full mb-6">
            <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-3xl font-extrabold border-4 border-white shadow-md">
              {score}
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {isGood ? "Great Job!" : "Needs Work!"}
          </h2>
          <p className="text-gray-500 mb-6">
            You scored {score} out of {total} points.
          </p>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full font-medium">
            <CheckCircle2 className="w-5 h-5" />
            {isGood ? "Good Performance" : "Keep Practicing"}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center justify-center shadow-sm">
            <Target className="w-8 h-8 text-indigo-600 mb-3" />
            <span className="text-2xl font-bold text-gray-900">{accuracy}%</span>
            <span className="text-sm text-gray-500 font-medium">Accuracy</span>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center justify-center shadow-sm">
            <CheckCircle2 className="w-8 h-8 text-green-500 mb-3" />
            <span className="text-2xl font-bold text-gray-900">{correct}</span>
            <span className="text-sm text-gray-500 font-medium">Correct</span>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center justify-center shadow-sm">
            <XCircle className="w-8 h-8 text-red-500 mb-3" />
            <span className="text-2xl font-bold text-gray-900">{incorrect}</span>
            <span className="text-sm text-gray-500 font-medium">Incorrect</span>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col items-center justify-center shadow-sm">
            <Clock className="w-8 h-8 text-blue-500 mb-3" />
            <span className="text-2xl font-bold text-gray-900">{timeTaken}</span>
            <span className="text-sm text-gray-500 font-medium">Time Taken</span>
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-50 rounded-lg">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Your Strengths</h3>
            </div>
            <ul className="space-y-3">
              {strengths.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Needs Improvement</h3>
            </div>
            <ul className="space-y-3">
              {needsImprovement.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button variant="outline" size="lg" href="/dashboard">
            Back to Dashboard
          </Button>
          <Button variant="primary" size="lg" href="/mcq" className="group">
            Practice Again
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
