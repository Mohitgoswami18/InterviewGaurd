"""
orchestrator.py
───────────────
Centralized Finite-State Controller (CFSC) Orchestrator

Orchestrates all 5 agents across state transitions:
  1. Agent 1 (Resume Planner & Counter Generator) -> State: s_plan / s_counter
  2. Agent 2 (Security Guard Agent)                -> State: s_security
  3. Agent 3 (Conversation Manager Agent)         -> State: s_prompt / s_dialogue / s_followup
  4. Agent 4 (Technical Evaluation Agent)         -> State: s_grade
  5. Agent 5 (Multimodal Scoring & Fusion Agent)  -> State: s_report
"""

import json
import sys
import uuid
from typing import List, Optional, Dict

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from schemas import (
    ExtractedResume,
    InterviewPlan,
    InterviewQuestion,
    CounterQuestion,
    SecurityScreeningResult,
    ConversationTurn,
    QuestionEvaluation,
    FinalInterviewReport,
    InterviewSessionState,
)
from agent import run_resume_agent, generate_counter_question
from agent_security import run_security_agent
from agent_conversation import run_conversation_agent
from agent_evaluation import run_evaluation_agent
from agent_report_scoring import run_scoring_agent


class InterviewOrchestrator:
    """Centralized Finite-State Controller (CFSC) for the 5-agent interview platform."""

    def __init__(self, resume_text: str, target_role: str = "Software Engineer", session_id: str = None):
        self.session_id = session_id or str(uuid.uuid4())[:8]
        self.resume_text = resume_text
        self.target_role = target_role
        
        self.state = InterviewSessionState(
            session_id=self.session_id,
            current_fsm_state="s_plan",
            target_role=target_role
        )

    def initialize_plan(self) -> tuple[ExtractedResume, InterviewPlan]:
        """Runs Agent 1 to extract resume and plan interview questions (s_plan state)."""
        print(f"\n[FSM State: s_plan] Running Agent 1 (Resume Scanner & Planner)...")
        extracted_resume, interview_plan = run_resume_agent(
            resume_text=self.resume_text,
            target_role=self.target_role
        )
        self.state.extracted_resume = extracted_resume
        self.state.interview_plan = interview_plan
        self.state.candidate_name = extracted_resume.candidate.name
        self.state.current_fsm_state = "s_prompt"
        return extracted_resume, interview_plan

    def process_candidate_response(
        self,
        question: InterviewQuestion,
        candidate_response: str,
        code_submission: Optional[str] = None
    ) -> tuple[SecurityScreeningResult, QuestionEvaluation, Optional[CounterQuestion]]:
        """Executes the security -> evaluation -> counter-question pipeline for one turn."""
        # 1. State: s_security (Agent 2)
        print(f"\n[FSM State: s_security] Screening candidate input with Agent 2...")
        sec_result = run_security_agent(
            candidate_input=candidate_response,
            question_context=f"{question.question_id}: {question.question_text}"
        )
        self.state.security_incidents.append(sec_result)

        if not sec_result.is_safe:
            print(f"  [SECURITY ALERT] Adversarial injection detected! Response sanitized.")
            sanitized_input = sec_result.sanitized_input
        else:
            sanitized_input = sec_result.sanitized_input

        # 2. State: s_grade (Agent 4)
        print(f"\n[FSM State: s_grade] Evaluating response with Agent 4...")
        evaluation = run_evaluation_agent(
            question=question,
            candidate_answer=sanitized_input,
            code_submission=code_submission
        )
        self.state.completed_evaluations.append(evaluation)

        # 3. Check for Counter-Question Trigger (Agent 1 Extension)
        counter_q = None
        if evaluation.trigger_counter_question:
            print(f"\n[FSM State: s_counter] Dynamic counter-question triggered (Score: {evaluation.overall_question_score}/100)...")
            counter_q = generate_counter_question(
                parent_question_id=question.question_id,
                question_text=question.question_text,
                evaluation_rubric=question.evaluation_rubric,
                candidate_answer=sanitized_input,
                missing_keywords=evaluation.missing_keywords
            )
            self.state.counter_questions_history.append(counter_q)
            print(f"  ↪ Counter-Question Generated: '{counter_q.counter_question_text}'")

        return sec_result, evaluation, counter_q

    def generate_final_report(self) -> FinalInterviewReport:
        """Runs Agent 5 to produce the final multimodal late-fusion report (s_report state)."""
        print(f"\n[FSM State: s_report] Running Agent 5 (Multimodal Scoring & Fusion)...")
        report = run_scoring_agent(
            evaluations=self.state.completed_evaluations,
            candidate_name=self.state.candidate_name,
            target_role=self.target_role
        )
        self.state.final_report = report
        self.state.current_fsm_state = "s_complete"
        return report

    def run_full_interview_simulation(self, sample_answers: Optional[Dict[str, str]] = None) -> FinalInterviewReport:
        """Executes a complete end-to-end 5-agent interview simulation."""
        print("\n" + "=" * 60)
        print("  STARTING FULL 5-AGENT INTERVIEW SIMULATION")
        print("  Centralized Finite-State Controller (CFSC)")
        print("=" * 60)

        # 1. Step 1: Agent 1 (Plan)
        extracted_resume, interview_plan = self.initialize_plan()

        default_responses = {
            "Q1": "FastAPI uses Pydantic for validation and Python type hints to automatically handle request parsing and OpenAPI docs.",
            "Q2": "I created a REST API endpoint for real-time video processing using OpenCV and background worker tasks.",
            "Q3": "def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        if target - num in seen:\n            return [seen[target - num], i]\n        seen[num] = i\n    return []",
            "Q4": "System prompt injection attempts can be mitigated by isolating user inputs into structured data schemas and filtering suspicious tokens.",
            "Q5": "When leading a team project under tight deadlines, I prioritize core MVP tasks and communicate daily progress.",
            "Q6": "To scale database queries, I index foreign key columns and use redis for query caching.",
            "Q7": "React hooks like useState and useEffect manage dynamic component lifecycle events efficiently.",
            "Q8": "JWT authentication works by signing a payload with a secret key and passing it in authorization headers."
        }

        # 2. Step 2: Loop through questions
        for idx, q in enumerate(interview_plan.questions, 1):
            print("\n" + "─" * 60)
            print(f"  QUESTION {idx}/{len(interview_plan.questions)}: {q.question_id} [{q.category}]")
            print("─" * 60)

            turn = run_conversation_agent(
                question=q,
                state_name="s_prompt",
                candidate_name=self.state.candidate_name,
                target_role=self.target_role
            )
            print(f"\n[Avatar]: {turn.avatar_speech}")

            ans_text = (sample_answers or {}).get(q.question_id, default_responses.get(q.question_id, "I implemented this using clean architecture and proper modular functions."))
            code_sub = q.monaco_starter_code if q.category == "Think-Aloud Coding Challenge" else None

            print(f"\n[Candidate Answer]: \"{ans_text}\"")

            sec_res, eval_res, counter_q = self.process_candidate_response(
                question=q,
                candidate_response=ans_text,
                code_submission=code_sub
            )

            if counter_q:
                followup_turn = run_conversation_agent(
                    question=q,
                    state_name="s_followup",
                    candidate_name=self.state.candidate_name,
                    target_role=self.target_role,
                    counter_question=counter_q
                )
                print(f"\n[Avatar Counter Probe]: {followup_turn.avatar_speech}")
                simulated_counter_ans = f"To clarify regarding {counter_q.expected_key_point}, I ensure edge cases and statelessness are handled properly."
                print(f"[Candidate Counter Answer]: \"{simulated_counter_ans}\"")

        # 3. Step 3: Agent 5 (Report Fusion)
        final_report = self.generate_final_report()

        print("\n" + "=" * 60)
        print("  INTERVIEW SIMULATION COMPLETE - ALL 5 AGENTS EXECUTED")
        print("=" * 60 + "\n")

        return final_report
