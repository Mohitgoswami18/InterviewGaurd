"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Button from "@/components/common/Button";
import { mcqQuestions } from "@/lib/mockData";
import { apiFetch } from "@/lib/api";
import { Clock, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2 } from "lucide-react";

export default function MCQPage() {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 mins
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = mcqQuestions[currentIdx];
  const totalQuestions = mcqQuestions.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleSelectOption = (option) => {
    setAnswers({ ...answers, [currentQuestion.id]: option });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const total = mcqQuestions.length;
    const correct = mcqQuestions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctAnswer ? 1 : 0),
      0
    );
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    try {
      await apiFetch("/api/mcq/record", {
        method: "POST",
        body: JSON.stringify({
          subject: mcqQuestions[0]?.subject || "Technical",
          total,
          correct,
          score,
        }),
      });
    } catch (err) {
      console.warn("Could not record MCQ attempt:", err);
    }
    router.push("/mcq-result");
  };

  return (
    <DashboardLayout title="Technical Assessment">
      {isSubmitting ? (
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <h2 className="text-xl font-bold text-gray-900">Submitting Assessment...</h2>
          <p className="text-gray-500 mt-2">Evaluating your answers</p>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          {/* Assessment Header */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 mb-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Subject: {currentQuestion.subject}</h2>
              <p className="text-sm text-gray-500">Difficulty: {currentQuestion.difficulty}</p>
            </div>
            
            <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
              <div className="text-center">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Question</p>
                <p className="text-lg font-bold text-gray-900">{currentIdx + 1} / {totalQuestions}</p>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${timeLeft < 300 ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
                <Clock className="w-5 h-5" />
                <span className="text-lg font-mono">{formatTime(timeLeft)}</span>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
            <div className="p-6 sm:p-8">
              <h3 className="text-xl sm:text-2xl font-medium text-gray-900 mb-8 leading-relaxed">
                <span className="text-indigo-600 font-bold mr-2">Q{currentIdx + 1}.</span> 
                {currentQuestion.question}
              </h3>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = answers[currentQuestion.id] === option;
                  return (
                    <button
                      key={index}
                      onClick={() => handleSelectOption(option)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                        isSelected 
                          ? "border-indigo-600 bg-indigo-50" 
                          : "border-gray-200 hover:border-indigo-200 hover:bg-gray-50"
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? "border-indigo-600 bg-indigo-600" : "border-gray-300"
                      }`}>
                        {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                      </div>
                      <span className={`text-base font-medium ${isSelected ? "text-indigo-900" : "text-gray-700"}`}>
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            
            {/* Footer Controls */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className={currentIdx === 0 ? "opacity-50 cursor-not-allowed" : ""}
              >
                <ChevronLeft className="w-5 h-5 mr-1" />
                Previous
              </Button>
              
              {currentIdx === totalQuestions - 1 ? (
                <Button variant="primary" onClick={handleSubmit}>
                  Submit Test
                  <CheckCircle2 className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button variant="primary" onClick={() => setCurrentIdx(prev => Math.min(totalQuestions - 1, prev + 1))}>
                  Next
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              )}
            </div>
          </div>

          {/* Question Navigator */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Question Navigator</h4>
            <div className="flex flex-wrap gap-2">
              {mcqQuestions.map((q, idx) => {
                const isAnswered = !!answers[q.id];
                const isCurrent = idx === currentIdx;
                
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm transition-all border-2
                      ${isCurrent ? "border-indigo-600 text-indigo-700 bg-indigo-100" : 
                        isAnswered ? "border-green-500 bg-green-50 text-green-700" : 
                        "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                      }
                    `}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-6 mt-6 pt-4 border-t border-gray-100 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-gray-600">Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                <span className="text-gray-600">Unanswered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                <span className="text-gray-600">Current</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
