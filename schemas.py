"""
schemas.py
----------
Pydantic data models for the Resume Scanner & Question Generation Agent.

These schemas define the exact data shapes:
  - Input:  Raw resume text (string from PDF/DOCX/TXT)
  - Stage 1 Output: ExtractedResume  → structured candidate profile
  - Stage 2 Output: InterviewPlan    → complete interview question sequence
"""

from typing import List, Optional
from pydantic import BaseModel, Field


# ─────────────────────────────────────────────
# Stage 1 Schemas: Resume Extraction
# ─────────────────────────────────────────────

class CandidateInfo(BaseModel):
    """Basic contact & identity info parsed from the top of the resume."""
    name: str = Field(description="Full name of the candidate")
    email: Optional[str] = Field(default=None, description="Email address")
    phone: Optional[str] = Field(default=None, description="Phone number")
    location: Optional[str] = Field(default=None, description="City / State / Country")
    linkedin: Optional[str] = Field(default=None, description="LinkedIn profile URL")
    github: Optional[str] = Field(default=None, description="GitHub profile URL")
    portfolio: Optional[str] = Field(default=None, description="Portfolio / personal website URL")


class EducationInfo(BaseModel):
    """One entry of education history."""
    degree: str = Field(description="Degree title e.g. B.Tech, M.Sc, BCA")
    institution: str = Field(description="College or university name")
    field_of_study: Optional[str] = Field(default=None, description="Major / specialization e.g. Computer Science")
    graduation_year: Optional[str] = Field(default=None, description="Year of graduation or expected year")
    gpa_or_percentage: Optional[str] = Field(default=None, description="GPA or percentage if mentioned")


class ProjectInfo(BaseModel):
    """One project from the candidate's resume."""
    title: str = Field(description="Project title or name")
    description: str = Field(description="Short description of what the project does")
    tech_stack: List[str] = Field(description="List of technologies used e.g. React, FastAPI, PostgreSQL")
    role: Optional[str] = Field(default=None, description="Candidate's role in the project e.g. Full Stack Developer")
    key_outcomes: Optional[str] = Field(default=None, description="Results, metrics or achievements from the project")


class WorkExperience(BaseModel):
    """One entry of work / internship experience."""
    company: str = Field(description="Company or organization name")
    role: str = Field(description="Job title / designation")
    duration: Optional[str] = Field(default=None, description="Time period e.g. June 2024 – Aug 2024")
    responsibilities: List[str] = Field(description="Key tasks and achievements in this role")
    technologies_used: Optional[List[str]] = Field(default=None, description="Technologies used at this job")


class ExtractedResume(BaseModel):
    """
    Complete structured output from Stage 1 (Resume Extraction).
    This is the full parsed profile of the candidate.
    """
    candidate: CandidateInfo = Field(description="Basic identity and contact information")

    education: List[EducationInfo] = Field(
        default_factory=list,
        description="All educational qualifications listed on the resume"
    )

    technical_skills: List[str] = Field(
        default_factory=list,
        description="All technical skills listed: languages, frameworks, tools, databases, cloud platforms, etc."
    )

    work_experience: List[WorkExperience] = Field(
        default_factory=list,
        description="All professional / internship experiences listed"
    )

    projects: List[ProjectInfo] = Field(
        default_factory=list,
        description="All projects listed on the resume"
    )

    certifications: List[str] = Field(
        default_factory=list,
        description="Certifications or courses completed e.g. AWS Certified, Deep Learning Specialization"
    )

    experience_level: str = Field(
        description="Inferred experience level: Fresher | Junior | Mid-Level | Senior"
    )

    strongest_domains: List[str] = Field(
        description="Top 3-5 skill domains the candidate appears strongest in e.g. 'Full Stack Web Dev', 'Machine Learning'"
    )


# ─────────────────────────────────────────────
# Stage 2 Schemas: Interview Question Plan
# ─────────────────────────────────────────────

class InterviewQuestion(BaseModel):
    """
    A single interview question in the generated plan.
    All fields feed into downstream agents:
      - question_text    → s_prompt (AI avatar displays this)
      - evaluation_rubric → s_grade (semantic scoring agent)
      - target_keywords  → Module 5 (cosine similarity + keyword density check)
    """
    question_id: str = Field(description="Unique ID e.g. Q1, Q2, Q3")

    category: str = Field(
        description=(
            "Category of the question. "
            "Must be one of: "
            "'Conceptual / Technical Knowledge' | "
            "'Think-Aloud Coding Challenge' | "
            "'Project Deep-Dive' | "
            "'System Design' | "
            "'Behavioral / Situational'"
        )
    )

    question_text: str = Field(
        description="The exact question text to display to the candidate during the interview"
    )

    difficulty: str = Field(
        description="Difficulty level: Easy | Medium | Hard"
    )

    skill_being_tested: str = Field(
        description="The specific skill or concept this question tests e.g. 'REST API design', 'React state management'"
    )

    target_keywords: List[str] = Field(
        description=(
            "Key technical terms the candidate MUST use in their answer. "
            "Used by Module 5 (Semantic Alignment Equation) for keyword density scoring. "
            "Example: ['useState', 'useEffect', 'component lifecycle']"
        )
    )

    evaluation_rubric: str = Field(
        description=(
            "What a GOOD answer should cover. Used by the downstream s_grade Evaluation Agent. "
            "Example: 'Candidate should explain HTTP methods, status codes, and demonstrate understanding of statelessness.'"
        )
    )

    follow_up_question: Optional[str] = Field(
        default=None,
        description="Optional follow-up question to probe deeper if the candidate's answer is incomplete"
    )

    monaco_starter_code: Optional[str] = Field(
        default=None,
        description=(
            "For 'Think-Aloud Coding Challenge' questions only: "
            "A code snippet or function signature pre-loaded in the Monaco Editor. "
            "Example: 'def two_sum(nums, target):\\n    # write your solution here\\n    pass'"
        )
    )

    estimated_time_minutes: int = Field(
        default=3,
        description="Expected time for this question in minutes (used for session planning)"
    )


class InterviewPlan(BaseModel):
    """
    Complete interview plan output from Stage 2.
    This is the full output of Agent 1 (s_plan state),
    consumed by subsequent agents in the LangGraph state machine.
    """
    candidate_name: str = Field(description="Candidate's name (from extracted resume)")
    target_role: str = Field(description="The job role the candidate is applying for / preparing for")
    experience_level: str = Field(description="Inferred level: Fresher | Junior | Mid-Level | Senior")

    candidate_summary: str = Field(
        description=(
            "2-3 sentence human-readable profile summary. "
            "Example: 'Aryan is a 3rd year B.Tech student in AIML with strong Python and FastAPI skills. "
            "He has built 2 full-stack web projects and completed an ML internship. "
            "He is applying for a Full Stack AI Engineer role.'"
        )
    )

    focus_areas: List[str] = Field(
        description=(
            "The 3-5 key technical domains to be tested in this interview session. "
            "Derived from the candidate's strongest claimed skills. "
            "Example: ['Python & FastAPI', 'React & Frontend', 'Machine Learning Fundamentals', 'Database Design']"
        )
    )

    questions: List[InterviewQuestion] = Field(
        description="Ordered list of interview questions (typically 5-8 questions per session)"
    )

    total_estimated_time_minutes: int = Field(
        description="Total estimated interview duration in minutes (sum of all question times)"
    )

    special_notes_for_evaluator: Optional[str] = Field(
        default=None,
        description=(
            "Any important notes for the downstream evaluation agents. "
            "Example: 'Candidate claims 1 year of React experience but no deployed projects - probe this.'"
        )
    )


# ─────────────────────────────────────────────
# Counter Question Schemas (Agent 1 & Agent 3 Dynamic Probing)
# ─────────────────────────────────────────────

class CounterQuestion(BaseModel):
    """
    A dynamically generated counter-question / follow-up probe created by Agent 1
    when a candidate's answer is incomplete, missing target keywords, or needs deeper probing.
    """
    counter_id: str = Field(description="Unique counter question identifier e.g. CQ1_1")
    parent_question_id: str = Field(description="The original question ID being followed up on e.g. Q1")
    counter_question_text: str = Field(
        description="The exact follow-up counter question to ask the candidate"
    )
    focus_reason: str = Field(
        description="Why this counter-question was generated e.g. 'Candidate missed REST statelessness concept'"
    )
    expected_key_point: str = Field(
        description="The specific point or keyword the candidate should address in their counter response"
    )


# ─────────────────────────────────────────────
# Stage 3 / Module 2 Schemas: Security Guard Agent (Agent 2)
# ─────────────────────────────────────────────

class SecurityScreeningResult(BaseModel):
    """
    Output from Agent 2 (Security Guard Agent).
    Screens candidate transcriptions / code for prompt injection attacks, system manipulation,
    jailbreaks, and grading exploits.
    """
    is_safe: bool = Field(description="True if the input is clean and safe; False if a security violation was detected")
    threat_score: float = Field(description="Threat confidence score between 0.0 (completely safe) and 1.0 (malicious attack)")
    threat_type: str = Field(
        description="Classification: 'Clean' | 'Prompt Injection' | 'System Leakage Attempt' | 'Grading Manipulation' | 'Malicious Override'"
    )
    sanitized_input: str = Field(description="The safe, sanitized input text to pass downstream to evaluation agents")
    explanation: str = Field(description="Detailed rationale explaining the security decision")


# ─────────────────────────────────────────────
# Stage 4 Schemas: Conversation Manager Agent (Agent 3)
# ─────────────────────────────────────────────

class ConversationTurn(BaseModel):
    """
    Output from Agent 3 (Conversation Manager Agent).
    Controls dialogue state, avatar spoken text, turn-taking, and prompt transitions.
    """
    current_state: str = Field(
        description="FSM state: s_prompt | s_listen | s_dialogue | s_followup | s_transition | s_complete"
    )
    avatar_speech: str = Field(description="The spoken / displayed prompt from the AI Interviewer avatar")
    active_question_id: str = Field(description="ID of the question currently being discussed")
    is_coding_challenge: bool = Field(default=False, description="True if this turn requires Monaco code editor interaction")
    monaco_starter_code: Optional[str] = Field(default=None, description="Starter code for coding challenges")
    think_aloud_prompt: Optional[str] = Field(
        default=None,
        description="Prompt instructing the candidate to verbalize their thought process while coding"
    )
    requires_user_input: bool = Field(default=True, description="True if waiting for candidate to respond")


# ─────────────────────────────────────────────
# Stage 5 / Module 5 Schemas: Technical Evaluation Agent (Agent 4)
# ─────────────────────────────────────────────

class QuestionEvaluation(BaseModel):
    """
    Output from Agent 4 (Evaluation Agent).
    Implements Module 5 Semantic Alignment Equation and Think-Aloud synchronization scoring.
    """
    question_id: str = Field(description="ID of the question evaluated e.g. Q1")
    semantic_score: float = Field(description="Semantic correctness score (0.0 to 1.0) based on cosine similarity to rubric")
    keyword_density_score: float = Field(description="Keyword coverage ratio (0.0 to 1.0) for target_keywords matched")
    module_5_combined_score: float = Field(
        description="Module 5 Semantic Alignment Equation result: S_text = lambda * CosineSim + (1 - lambda) * KeywordDensity"
    )
    think_aloud_alignment_score: float = Field(
        default=1.0,
        description="Score (0.0 to 1.0) measuring alignment between spoken explanation transcript and code execution events"
    )
    overall_question_score: float = Field(description="Final combined question score out of 100")
    
    matched_keywords: List[str] = Field(default_factory=list, description="Target keywords present in the candidate's answer")
    missing_keywords: List[str] = Field(default_factory=list, description="Target keywords candidate omitted")
    
    key_strengths: List[str] = Field(default_factory=list, description="What the candidate explained well")
    areas_for_improvement: List[str] = Field(default_factory=list, description="Gaps, errors, or missing points in the answer")
    detailed_feedback: str = Field(description="Constructive, explainable feedback on the answer")
    
    trigger_counter_question: bool = Field(
        default=False,
        description="True if score is below target threshold (< 0.70) and a counter-question is recommended"
    )


# ─────────────────────────────────────────────
# Stage 6 / Modules 1, 3, 4 Schemas: Multimodal Scoring & Fusion Agent (Agent 5)
# ─────────────────────────────────────────────

class VisualBiometrics(BaseModel):
    """
    Extracted visual behavioral features from Module 1 (MediaPipe SDK).
    """
    eye_gaze_stability: float = Field(default=0.85, description="Eye contact ratio (0.0 to 1.0)")
    head_pose_stability: float = Field(default=0.88, description="Head pose stability score (0.0 to 1.0)")
    posture_confidence_score: float = Field(default=0.82, description="Body posture stability metric (0.0 to 1.0)")
    overall_visual_stability: float = Field(default=0.85, description="S_visual combined score (0.0 to 1.0)")


class AcousticFeatures(BaseModel):
    """
    Extracted audio speech features from Module 1 (Librosa Python Library).
    """
    pitch_variance: float = Field(default=0.75, description="Pitch variance sigma^2 (0.0 to 1.0 normalized)")
    mean_intensity: float = Field(default=0.80, description="Mean volume intensity I_bar (0.0 to 1.0 normalized)")
    silence_ratio: float = Field(default=0.15, description="Silence ratio N_silence / T_total")
    acoustic_fluency_index: float = Field(
        default=0.81,
        description="Module 3 AFI score = alpha * pitch_var + beta * intensity - gamma * silence_ratio"
    )


class TimelineDataPoint(BaseModel):
    """
    Timestamped metric point for dynamic post-interview report graphs.
    """
    timestamp_seconds: int = Field(description="Seconds elapsed from interview start")
    question_id: str = Field(description="Active question ID at this timestamp")
    confidence_score: float = Field(description="Vocal & posture confidence metric (0-100)")
    eye_contact_percentage: float = Field(description="Eye gaze stability (0-100%)")
    semantic_clarity_score: float = Field(description="Answer clarity metric (0-100)")


class FinalInterviewReport(BaseModel):
    """
    Complete output from Agent 5 (Multimodal Scoring & Report Fusion Agent).
    Aggregates text, visual, and acoustic streams using Module 4 Weighted Late Fusion Score.
    """
    candidate_name: str = Field(description="Candidate's full name")
    target_role: str = Field(description="Job role prepared for")
    
    # Core Scores
    semantic_text_score: float = Field(description="Aggregated S_text semantic score (0-100)")
    visual_stability_score: float = Field(description="Aggregated S_visual posture & gaze score (0-100)")
    acoustic_fluency_score: float = Field(description="Aggregated Module 3 AFI acoustic score (0-100)")
    
    weighted_late_fusion_score: float = Field(
        description="Module 4 Score: S_final = w1 * S_text + w2 * S_visual + w3 * AFI (0 to 100)"
    )
    performance_grade: str = Field(description="Grade: 'Excellent' | 'Proficient' | 'Needs Preparation' | 'Unsatisfactory'")
    
    domain_scores: dict = Field(
        default_factory=dict,
        description="Breakdown of score per technical domain e.g. {'Python': 85, 'System Design': 70}"
    )
    
    question_evaluations: List[QuestionEvaluation] = Field(description="Detailed evaluation per question")
    timeline_data: List[TimelineDataPoint] = Field(description="Timeline graph metrics for dashboard playback")
    
    key_strengths: List[str] = Field(description="Top 3-5 technical strengths demonstrated")
    critical_improvement_areas: List[str] = Field(description="Top technical and communication growth areas")
    think_aloud_coaching_notes: str = Field(description="Personalized feedback on think-aloud verbal coding performance")
    actionable_recommendations: List[str] = Field(description="Step-by-step guidance for next interview preparation steps")


# ─────────────────────────────────────────────
# Orchestrator Session State Schema
# ─────────────────────────────────────────────

class InterviewSessionState(BaseModel):
    """
    Global state machine object managed by the Centralized Finite-State Controller (orchestrator.py).
    """
    session_id: str = Field(description="Unique UUID for this interview session")
    current_fsm_state: str = Field(
        default="s_plan",
        description="FSM state: s_plan | s_prompt | s_listen | s_security | s_grade | s_counter | s_report"
    )
    candidate_name: str = Field(default="")
    target_role: str = Field(default="Software Engineer")
    
    extracted_resume: Optional[ExtractedResume] = Field(default=None)
    interview_plan: Optional[InterviewPlan] = Field(default=None)
    
    current_question_index: int = Field(default=0)
    completed_evaluations: List[QuestionEvaluation] = Field(default_factory=list)
    counter_questions_history: List[CounterQuestion] = Field(default_factory=list)
    security_incidents: List[SecurityScreeningResult] = Field(default_factory=list)
    
    final_report: Optional[FinalInterviewReport] = Field(default=None)

