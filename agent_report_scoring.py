"""
agent_report_scoring.py
───────────────────────
Agent 5: Multimodal Scoring & Report Fusion Agent (Modules 3 & 4)

Calculates the Acoustic Fluency Index (AFI) (Module 3) and Weighted Late Fusion Score (S_final) (Module 4),
merging text evaluation, visual biometrics (MediaPipe), and acoustic features (Librosa) into a final
interactive post-interview report.
"""

import os
import sys
from typing import List, Optional, Dict

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

from schemas import (
    QuestionEvaluation,
    VisualBiometrics,
    AcousticFeatures,
    TimelineDataPoint,
    FinalInterviewReport,
)


def calculate_acoustic_fluency_index(
    acoustic_features: AcousticFeatures,
    alpha: float = 0.4,
    beta: float = 0.4,
    gamma: float = 0.2
) -> float:
    """Computes Module 3 Acoustic Fluency Index (AFI)."""
    afi = (alpha * acoustic_features.pitch_variance) + \
          (beta * acoustic_features.mean_intensity) - \
          (gamma * acoustic_features.silence_ratio)
    return max(0.0, min(1.0, afi))


def calculate_weighted_late_fusion_score(
    s_text_avg_normalized: float,
    s_visual_normalized: float,
    afi_normalized: float,
    w1: float = 0.50,
    w2: float = 0.25,
    w3: float = 0.25
) -> float:
    """Computes Module 4 Weighted Late Fusion Score (S_final)."""
    s_final = (w1 * s_text_avg_normalized) + (w2 * s_visual_normalized) + (w3 * afi_normalized)
    return round(s_final * 100.0, 1)


def _build_llm():
    api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise EnvironmentError("[ERROR] GOOGLE_API_KEY missing in environment or .env file.")
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        return ChatGoogleGenerativeAI(
            model=model_name,
            google_api_key=api_key,
            temperature=0.2,
            max_output_tokens=4096,
        )
    except ImportError:
        raise ImportError("langchain-google-genai is not installed.")


REPORT_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert executive tech interviewer and performance coach.

Your task is to synthesize the final multimodal interview report for a candidate.

You will be given the candidate's scores across 3 streams:
1. Semantic Text Score (S_text): Evaluated answer correctness and keyword mastery.
2. Visual Stability Score (S_visual): Posture and eye gaze stability from MediaPipe.
3. Acoustic Fluency Index (AFI): Pitch variance, vocal confidence, and silence ratio from Librosa.

Generate structured, actionable, highly insightful feedback.

OUTPUT FORMAT:
Output ONLY valid JSON matching this schema:
{{
  "candidate_name": "string",
  "target_role": "string",
  "semantic_text_score": float (0-100),
  "visual_stability_score": float (0-100),
  "acoustic_fluency_score": float (0-100),
  "weighted_late_fusion_score": float (0-100),
  "performance_grade": "Excellent | Proficient | Needs Preparation | Unsatisfactory",
  "domain_scores": {{"Domain1": 85, "Domain2": 70}},
  "key_strengths": ["strength1", "strength2"],
  "critical_improvement_areas": ["area1", "area2"],
  "think_aloud_coaching_notes": "string (feedback on coding while explaining)",
  "actionable_recommendations": ["rec1", "rec2", "rec3"]
}}"""),
    ("human", """Candidate Name: {candidate_name}
Target Role: {target_role}
Semantic Text Score (S_text): {s_text} / 100
Visual Stability Score (S_visual): {s_visual} / 100
Acoustic Fluency Index (AFI): {afi_score} / 100
Calculated Late Fusion Score: {late_fusion_score} / 100

Evaluations Summary:
{evaluations_summary}

Generate the final multimodal report now."""),
])


def run_scoring_agent(
    evaluations: List[QuestionEvaluation],
    visual_biometrics: Optional[VisualBiometrics] = None,
    acoustic_features: Optional[AcousticFeatures] = None,
    candidate_name: str = "Candidate",
    target_role: str = "Software Engineer",
    llm=None
) -> FinalInterviewReport:
    """Run Agent 5 (Multimodal Scoring & Report Fusion Agent)."""
    print(f"\n" + "=" * 60)
    print("  AGENT 5: Multimodal Scoring & Report Fusion Agent")
    print("  State: s_report (Late Fusion & Dashboard Generation)")
    print("=" * 60)

    if visual_biometrics is None:
        visual_biometrics = VisualBiometrics(
            eye_gaze_stability=0.88,
            head_pose_stability=0.90,
            posture_confidence_score=0.85,
            overall_visual_stability=0.87
        )

    if acoustic_features is None:
        acoustic_features = AcousticFeatures(
            pitch_variance=0.80,
            mean_intensity=0.82,
            silence_ratio=0.12,
            acoustic_fluency_index=0.82
        )

    afi_val = calculate_acoustic_fluency_index(acoustic_features)
    acoustic_features.acoustic_fluency_index = afi_val

    if evaluations:
        avg_s_text_norm = sum(e.module_5_combined_score for e in evaluations) / len(evaluations)
    else:
        avg_s_text_norm = 0.75

    s_visual_norm = visual_biometrics.overall_visual_stability

    s_final = calculate_weighted_late_fusion_score(
        s_text_avg_normalized=avg_s_text_norm,
        s_visual_normalized=s_visual_norm,
        afi_normalized=afi_val
    )

    s_text_100 = round(avg_s_text_norm * 100.0, 1)
    s_visual_100 = round(s_visual_norm * 100.0, 1)
    afi_100 = round(afi_val * 100.0, 1)

    print(f"  [Module 3 AFI Acoustic Score]      : {afi_100}%")
    print(f"  [Module 4 Late Fusion Score S_final]: {s_final}%")

    if llm is None:
        llm = _build_llm()

    eval_summary_str = "\n".join([
        f"- Question {e.question_id}: Score={e.overall_question_score}/100, Matched Keywords={e.matched_keywords}, Missing={e.missing_keywords}"
        for e in evaluations
    ])

    parser = JsonOutputParser(pydantic_object=FinalInterviewReport)
    chain = REPORT_PROMPT | llm | parser

    timeline_points = []
    t = 0
    for e in evaluations:
        t += 180
        timeline_points.append(TimelineDataPoint(
            timestamp_seconds=t,
            question_id=e.question_id,
            confidence_score=round((s_visual_100 + afi_100) / 2, 1),
            eye_contact_percentage=round(visual_biometrics.eye_gaze_stability * 100, 1),
            semantic_clarity_score=e.overall_question_score
        ))

    try:
        report_dict = chain.invoke({
            "candidate_name": candidate_name,
            "target_role": target_role,
            "s_text": s_text_100,
            "s_visual": s_visual_100,
            "afi_score": afi_100,
            "late_fusion_score": s_final,
            "evaluations_summary": eval_summary_str
        })

        if isinstance(report_dict, dict):
            report_dict["question_evaluations"] = [e.model_dump() for e in evaluations]
            report_dict["timeline_data"] = [tp.model_dump() for tp in timeline_points]
            report_dict["semantic_text_score"] = s_text_100
            report_dict["visual_stability_score"] = s_visual_100
            report_dict["acoustic_fluency_score"] = afi_100
            report_dict["weighted_late_fusion_score"] = s_final
            
            report = FinalInterviewReport(**report_dict)
        else:
            report = report_dict

        print("  [SUCCESS] Agent 5 Multimodal Report compiled successfully.")
        return report

    except Exception as e:
        print(f"  [Agent 5 Report Fusion] Fallback synthesis used ({e}).")
        grade = "Proficient" if s_final >= 75 else "Needs Preparation"
        return FinalInterviewReport(
            candidate_name=candidate_name,
            target_role=target_role,
            semantic_text_score=s_text_100,
            visual_stability_score=s_visual_100,
            acoustic_fluency_score=afi_100,
            weighted_late_fusion_score=s_final,
            performance_grade=grade,
            domain_scores={"Technical Knowledge": s_text_100, "Biometric Stability": s_visual_100},
            question_evaluations=evaluations,
            timeline_data=timeline_points,
            key_strengths=["Good communication fluency", "Solid conceptual baseline"],
            critical_improvement_areas=["Deepen technical keyword coverage", "Practice think-aloud coding under time constraints"],
            think_aloud_coaching_notes="Candidate maintained good verbal dialogue during conceptual questions.",
            actionable_recommendations=[
                "Review core framework concepts and state management patterns.",
                "Practice writing code out loud without long pauses."
            ]
        )
