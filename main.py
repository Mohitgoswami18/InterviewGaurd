"""
main.py
-------
CLI runner & simulation controller for the 5-Agent Interview Platform.

Modes:
  1. Agent 1 (Default):
     python main.py --resume sample_resume.txt --role "Full Stack AI Engineer"

  2. Full 5-Agent Simulation Mode:
     python main.py --resume sample_resume.txt --role "Full Stack AI Engineer" --simulate
"""

import argparse
import json
import os
import sys

# Force UTF-8 encoding for standard output and error on Windows terminal
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from dotenv import load_dotenv  # loads .env file automatically

from resume_parser import load_resume_text, get_file_info
from agent import run_resume_agent
from orchestrator import InterviewOrchestrator
from schemas import ExtractedResume, InterviewPlan, FinalInterviewReport


# ─────────────────────────────────────────────
# Display Helpers
# ─────────────────────────────────────────────

def print_separator(char="─", width=60):
    print(char * width)


def print_extracted_resume(resume: ExtractedResume):
    """Pretty-print the extracted candidate profile."""
    print("\n" + "=" * 60)
    print("  STAGE 1 OUTPUT: Extracted Resume Details")
    print("=" * 60)

    c = resume.candidate
    print(f"\n👤  Candidate     : {c.name}")
    if c.email:
        print(f"    Email        : {c.email}")
    if c.phone:
        print(f"    Phone        : {c.phone}")
    if c.location:
        print(f"    Location     : {c.location}")
    if c.linkedin:
        print(f"    LinkedIn     : {c.linkedin}")
    if c.github:
        print(f"    GitHub       : {c.github}")

    print(f"\n🎓  Experience Level : {resume.experience_level}")
    print(f"\n🏆  Strongest Domains:")
    for d in resume.strongest_domains:
        print(f"       • {d}")

    if resume.education:
        print(f"\n📚  Education:")
        for edu in resume.education:
            line = f"       • {edu.degree}"
            if edu.field_of_study:
                line += f" in {edu.field_of_study}"
            line += f" — {edu.institution}"
            if edu.graduation_year:
                line += f" ({edu.graduation_year})"
            print(line)

    if resume.technical_skills:
        print(f"\n🛠️   Technical Skills ({len(resume.technical_skills)} total):")
        for i in range(0, len(resume.technical_skills), 5):
            chunk = resume.technical_skills[i:i+5]
            print("       " + " | ".join(chunk))

    if resume.work_experience:
        print(f"\n💼  Work Experience ({len(resume.work_experience)} entries):")
        for exp in resume.work_experience:
            print(f"       • {exp.role} @ {exp.company}", end="")
            if exp.duration:
                print(f"  [{exp.duration}]", end="")
            print()

    if resume.projects:
        print(f"\n🚀  Projects ({len(resume.projects)} listed):")
        for proj in resume.projects:
            print(f"       • {proj.title}")
            tech_str = ", ".join(proj.tech_stack[:5])
            print(f"         Stack: {tech_str}")
            if proj.key_outcomes:
                print(f"         Outcomes: {proj.key_outcomes[:100]}...")


def print_interview_plan(plan: InterviewPlan):
    """Pretty-print the generated interview question plan."""
    print("\n" + "=" * 60)
    print("  STAGE 2 OUTPUT: Interview Question Plan (s_plan)")
    print("=" * 60)

    print(f"\n🎯  Target Role      : {plan.target_role}")
    print(f"📊  Experience Level : {plan.experience_level}")
    print(f"⏱️   Total Duration   : ~{plan.total_estimated_time_minutes} minutes")

    print(f"\n📝  Candidate Summary:")
    print(f"    {plan.candidate_summary}")

    print(f"\n🔍  Focus Areas for This Session:")
    for i, area in enumerate(plan.focus_areas, 1):
        print(f"    {i}. {area}")

    print(f"\n📋  Generated Questions ({len(plan.questions)} total):")
    print_separator()

    for q in plan.questions:
        diff_emoji = {"Easy": "🟢", "Medium": "🟡", "Hard": "🔴"}.get(q.difficulty, "⚪")

        print(f"\n  {q.question_id}  [{q.category}]  {diff_emoji} {q.difficulty}")
        print(f"  Skill Tested : {q.skill_being_tested}")
        print(f"  Q: {q.question_text}")

        if q.target_keywords:
            print(f"  Keywords     : {' | '.join(q.target_keywords)}")

        if q.monaco_starter_code:
            print(f"  Starter Code : Present")

        print_separator("·", 60)


def print_final_report_summary(report: FinalInterviewReport):
    """Pretty-print the final report summary from Agent 5."""
    print("\n" + "=" * 60)
    print("  STAGE 5 OUTPUT: Multimodal Late Fusion Report")
    print("=" * 60)

    print(f"\n👤 Candidate           : {report.candidate_name}")
    print(f"🎯 Target Role          : {report.target_role}")
    print(f"🏆 Final Score (S_final): {report.weighted_late_fusion_score} / 100")
    print(f"🏅 Performance Grade   : {report.performance_grade}")

    print(f"\n📊 Stream Breakdown:")
    print(f"    • Semantic Answer Score (S_text)   : {report.semantic_text_score} / 100")
    print(f"    • Visual Stability (MediaPipe)    : {report.visual_stability_score} / 100")
    print(f"    • Acoustic Fluency Index (Librosa): {report.acoustic_fluency_score} / 100")

    print(f"\n🌟 Key Strengths:")
    for s in report.key_strengths:
        print(f"    ✓ {s}")

    print(f"\n🎯 Areas for Improvement:")
    for area in report.critical_improvement_areas:
        print(f"    • {area}")

    print(f"\n💡 Recommendations:")
    for rec in report.actionable_recommendations:
        print(f"    👉 {rec}")


def save_plan_to_json(extracted_resume: ExtractedResume, plan: InterviewPlan, output_file: str = "interview_plan.json"):
    """Save full plan to JSON file."""
    output = {
        "agent": "Agent 1 - Resume Scanner & Question Generator",
        "state": "s_plan",
        "extracted_resume": extracted_resume.model_dump(),
        "interview_plan": plan.model_dump(),
    }
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    print(f"\n💾  Plan saved to: {output_file}")


def save_report_to_json(report: FinalInterviewReport, output_file: str = "final_interview_report.json"):
    """Save full report to JSON file."""
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(report.model_dump(), f, indent=2, ensure_ascii=False)
    print(f"💾  Full report saved to: {output_file}")


# ─────────────────────────────────────────────
# Main Entry Point
# ─────────────────────────────────────────────

def main():
    load_dotenv()

    parser = argparse.ArgumentParser(
        description="5-Agent AI-Powered Interview Preparation Platform",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Run Agent 1 (Resume Planner & Question Generator)
  python main.py --resume sample_resume.txt --role "Full Stack AI Engineer"

  # Run Full 5-Agent Multi-Agent Simulation
  python main.py --resume sample_resume.txt --role "Full Stack AI Engineer" --simulate
        """
    )
    parser.add_argument("--resume", required=True, help="Path to resume file (.pdf, .docx, .txt)")
    parser.add_argument("--role", default="Software Engineer", help="Target job role")
    parser.add_argument("--output", default="interview_plan.json", help="Output path for plan")
    parser.add_argument("--simulate", action="store_true", help="Run full 5-agent multi-agent simulation end-to-end")

    args = parser.parse_args()

    print("\n" + "=" * 60)
    print("  AI-Powered Interview Preparation Platform")
    print("  Centralized Multi-Agent Framework (5 Agents)")
    print("=" * 60)

    # 1. Load resume
    print(f"\n📂  Loading resume: {args.resume}")
    try:
        file_info = get_file_info(args.resume)
        print(f"    File: {file_info['filename']}  |  Format: {file_info['format']}  |  Size: {file_info['size_kb']} KB")
        resume_text = load_resume_text(args.resume)
        print(f"    ✓ Loaded {len(resume_text)} characters of text")
    except Exception as e:
        print(f"\n❌  Error loading resume: {e}")
        sys.exit(1)

    # 2. Check execution mode
    if args.simulate:
        # Full 5-Agent simulation
        orchestrator = InterviewOrchestrator(resume_text=resume_text, target_role=args.role)
        final_report = orchestrator.run_full_interview_simulation()
        print_final_report_summary(final_report)
        save_report_to_json(final_report, "final_interview_report.json")
    else:
        # Agent 1 standalone runner
        extracted_resume, interview_plan = run_resume_agent(resume_text=resume_text, target_role=args.role)
        print_extracted_resume(extracted_resume)
        print_interview_plan(interview_plan)
        save_plan_to_json(extracted_resume, interview_plan, args.output)

    print("\n✅ Execution finished successfully!\n")


if __name__ == "__main__":
    main()
