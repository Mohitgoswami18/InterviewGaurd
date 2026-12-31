import os
from typing import Optional

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.exceptions import OutputParserException

from schemas import ExtractedResume, InterviewPlan, CounterQuestion


# ─────────────────────────────────────────────────────────
# Helper: Build the LLM
# ─────────────────────────────────────────────────────────

def _build_llm():
    """
    Build and return the LLM client.

    Uses Google Gemini by default (as per project tech stack).
    Requires GOOGLE_API_KEY in environment or .env file.
    """
    api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise EnvironmentError(
            "\n[ERROR] No Google API key found!\n"
            "Please set your API key:\n"
            "  1. Create a .env file in this folder\n"
            "  2. Add this line:  GOOGLE_API_KEY=your_key_here\n"
            "  3. Get your free key at: https://aistudio.google.com/apikey\n"
        )

    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        llm = ChatGoogleGenerativeAI(
            model=model_name,
            google_api_key=api_key,
            temperature=0.2,          # Low temperature = more consistent structured output
            max_output_tokens=8192,   # Enough room for a full interview plan
        )

        return llm
    except ImportError:
        raise ImportError(
            "langchain-google-genai is not installed. "
            "Run: pip install langchain-google-genai"
        )


# ─────────────────────────────────────────────────────────
# Stage 1: Resume Extraction Chain
# ─────────────────────────────────────────────────────────

# The JSON schema description we inject into the prompt so the LLM
# knows exactly what structure to output.
EXTRACTED_RESUME_SCHEMA = """\
{
  "candidate": {
    "name": "string",
    "email": "string or null",
    "phone": "string or null",
    "location": "string or null",
    "linkedin": "string or null",
    "github": "string or null",
    "portfolio": "string or null"
  },
  "education": [
    {
      "degree": "string",
      "institution": "string",
      "field_of_study": "string or null",
      "graduation_year": "string or null",
      "gpa_or_percentage": "string or null"
    }
  ],
  "technical_skills": ["skill1", "skill2", "..."],
  "work_experience": [
    {
      "company": "string",
      "role": "string",
      "duration": "string or null",
      "responsibilities": ["responsibility1", "responsibility2"],
      "technologies_used": ["tech1", "tech2"] or null
    }
  ],
  "projects": [
    {
      "title": "string",
      "description": "string",
      "tech_stack": ["tech1", "tech2"],
      "role": "string or null",
      "key_outcomes": "string or null"
    }
  ],
  "certifications": ["cert1", "cert2"],
  "experience_level": "Fresher | Junior | Mid-Level | Senior",
  "strongest_domains": ["domain1", "domain2", "domain3"]
}"""


STAGE1_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert resume parser for an AI-powered interview preparation platform.

Your job is to carefully read the candidate's resume text and extract ALL information into a precise JSON structure.

RULES:
- Extract every skill, project, and experience you find - do not skip anything.
- If a field is not mentioned in the resume, use null.
- For technical_skills: include ALL programming languages, frameworks, libraries, tools, databases, cloud platforms.
- For experience_level: infer based on years of experience and role seniority (Fresher = 0-1 yr, Junior = 1-3 yr, Mid = 3-6 yr, Senior = 6+ yr).
- For strongest_domains: identify the 3-5 areas where the candidate has the most depth/experience.
- Output ONLY valid JSON, no extra text, no markdown code blocks.

JSON Schema to follow exactly:
{schema}"""),
    ("human", "Here is the candidate's resume:\n\n{resume_text}"),
])


def _run_stage1_extraction(llm, resume_text: str) -> ExtractedResume:
    """
    Stage 1: Extract structured resume details from raw text.

    Args:
        llm: The LangChain LLM instance.
        resume_text: Raw text content of the resume.

    Returns:
        ExtractedResume: Validated Pydantic model with all extracted data.
    """
    print("  [Stage 1] Scanning and extracting resume details...")

    # Build the chain: prompt → LLM → JSON parser → Pydantic model
    parser = JsonOutputParser(pydantic_object=ExtractedResume)

    chain = STAGE1_PROMPT | llm | parser

    result = chain.invoke({
        "schema": EXTRACTED_RESUME_SCHEMA,
        "resume_text": resume_text,
    })

    # If the parser returned a raw dict, convert to Pydantic model
    if isinstance(result, dict):
        result = ExtractedResume(**result)

    print("  [Stage 1] ✓ Resume extraction complete.")
    return result


# ─────────────────────────────────────────────────────────
# Stage 2: Interview Question Planning Chain
# ─────────────────────────────────────────────────────────

INTERVIEW_PLAN_SCHEMA = """\
{
  "candidate_name": "string",
  "target_role": "string",
  "experience_level": "string",
  "candidate_summary": "string (2-3 sentences)",
  "focus_areas": ["area1", "area2", "area3"],
  "questions": [
    {
      "question_id": "Q1",
      "category": "Conceptual / Technical Knowledge | Think-Aloud Coding Challenge | Project Deep-Dive | System Design | Behavioral / Situational",
      "question_text": "string",
      "difficulty": "Easy | Medium | Hard",
      "skill_being_tested": "string",
      "target_keywords": ["keyword1", "keyword2", "keyword3"],
      "evaluation_rubric": "string describing what a good answer covers",
      "follow_up_question": "string or null",
      "monaco_starter_code": "string or null (only for coding questions)",
      "estimated_time_minutes": 3
    }
  ],
  "total_estimated_time_minutes": 25,
  "special_notes_for_evaluator": "string or null"
}"""


STAGE2_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert technical interviewer for an AI-powered interview preparation platform.

You have been given a fully structured profile of a candidate. Your job is to design a personalized interview question plan tailored specifically to:
  1. The candidate's actual skills, projects, and experience level.
  2. The target job role they are applying for.

QUESTION GENERATION RULES (STRICT BALANCED BLUEPRINT):
- Generate 8 questions total.
- IMPORTANT: Do NOT focus mostly on projects! Ask AT MOST 1-2 questions about resume projects.
- Follow this balanced structure across the 8 questions:
    1. Core Computer Science Subjects (2 questions — category: "Core Computer Science"):
       • Cover fundamentals from DSA (arrays, hash maps, trees, graphs, sorting, Big-O complexity),
         OOP (encapsulation, inheritance, polymorphism, abstraction, interfaces),
         DBMS / SQL (normalization, ACID properties, indexing, joins, transactions),
         Operating Systems (processes vs threads, deadlocks, CPU scheduling, virtual memory),
         or Computer Networks (HTTP/HTTPS, TCP vs UDP, DNS, REST).
    2. Programming Basics & Language Fundamentals (2 questions — category: "Programming & Language Fundamentals"):
       • Test foundational syntax, concepts, and internals of the programming languages listed on the resume
         (e.g., Python, Java, C++, JavaScript/TypeScript, SQL) — such as mutable vs immutable types,
         memory management / garbage collection, pass-by-value vs reference, closures, OOP syntax,
         exception handling, decorators/generators, async/await, or pointers/references.
    3. Think-Aloud Coding Challenge (1 question — category: "Think-Aloud Coding Challenge"):
       • A classic practical programming/DSA coding problem (MUST include monaco_starter_code as a Python or relevant function skeleton).
    4. Project Deep-Dive (1 to 2 questions MAX — category: "Project Deep-Dive"):
       • Ask specifically about a real project from the resume, its architecture, and trade-offs.
    5. Behavioral / Situational (1 question — category: "Behavioral / Situational"):
       • Soft skills, debugging mindset, teamwork, or handling deadlines.
- Difficulty progression: Start Easy (basics & core concepts) → Medium → Hard by the end.
- For each question, provide:
    • target_keywords: 3-5 specific technical terms the candidate must say (used for semantic scoring)
    • evaluation_rubric: what a complete, correct answer looks like
    • monaco_starter_code: ONLY for "Think-Aloud Coding Challenge" questions (Python function skeleton)
- Keep project questions strictly capped at 1-2 so core CS subjects and programming fundamentals are well tested.

Output ONLY valid JSON, no extra text, no markdown code blocks.

JSON Schema to follow exactly:
{schema}"""),
    ("human", """Target Job Role: {target_role}

Candidate Profile (extracted from resume):
{extracted_resume_json}

Generate the personalized interview plan now."""),
])


def _run_stage2_planning(llm, extracted_resume: ExtractedResume, target_role: str) -> InterviewPlan:
    """
    Stage 2: Generate a structured interview question plan from the extracted resume.

    Args:
        llm: The LangChain LLM instance.
        extracted_resume: Pydantic model from Stage 1.
        target_role: The job role the candidate is preparing for.

    Returns:
        InterviewPlan: Validated Pydantic model with all questions and rubrics.
    """
    print(f"  [Stage 2] Generating personalized interview plan for '{target_role}'...")

    parser = JsonOutputParser(pydantic_object=InterviewPlan)

    chain = STAGE2_PROMPT | llm | parser

    # Convert the extracted resume to a JSON string for the prompt
    resume_json = extracted_resume.model_dump_json(indent=2)

    result = chain.invoke({
        "schema": INTERVIEW_PLAN_SCHEMA,
        "target_role": target_role,
        "extracted_resume_json": resume_json,
    })

    # Convert dict to Pydantic model if needed
    if isinstance(result, dict):
        result = InterviewPlan(**result)

    print("  [Stage 2] ✓ Interview plan generation complete.")
    return result


# ─────────────────────────────────────────────────────────
# Main Public Function
# ─────────────────────────────────────────────────────────

def run_resume_agent(
    resume_text: str,
    target_role: str = "Software Engineer",
    llm=None,
) -> tuple[ExtractedResume, InterviewPlan]:
    """
    Run the full Resume Scanner & Question Generation Agent pipeline.

    This is the main entry point for Agent 1 (state s_plan in the LangGraph FSM).
    Executes Stage 1 (extraction) then Stage 2 (planning) sequentially.

    Args:
        resume_text:  Raw text content of the candidate's resume.
        target_role:  The job role the candidate is preparing for.
                      Example: "Full Stack AI Engineer", "Backend Developer", "ML Engineer"
        llm:          Optional pre-built LangChain LLM. If None, builds one from env vars.

    Returns:
        A tuple of (ExtractedResume, InterviewPlan):
          - ExtractedResume: Structured candidate profile (skills, projects, experience, etc.)
          - InterviewPlan:   Ordered list of interview questions with rubrics and keywords.

    Raises:
        EnvironmentError: If GOOGLE_API_KEY is not set.
        ValueError: If resume_text is empty.
    """
    if not resume_text or not resume_text.strip():
        raise ValueError("resume_text cannot be empty. Please provide the resume content.")

    # Build LLM if not provided
    if llm is None:
        llm = _build_llm()

    print("\n" + "=" * 60)
    print("  AGENT 1: Resume Scanner & Question Generator")
    print("  State: s_plan (Interview Planning)")
    print("=" * 60)

    # ── Stage 1: Extract resume data ──
    extracted_resume = _run_stage1_extraction(llm, resume_text)

    # ── Stage 2: Generate interview plan ──
    interview_plan = _run_stage2_planning(llm, extracted_resume, target_role)

    print("=" * 60)
    print("  ✓ Agent 1 complete. Interview plan ready for s_prompt state.")
    print("=" * 60 + "\n")

    return extracted_resume, interview_plan


# ─────────────────────────────────────────────────────────
# Agent 1 Extension: Dynamic Counter-Question Generator
# ─────────────────────────────────────────────────────────

COUNTER_QUESTION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert technical interviewer conducting an adaptive interview.

The candidate just gave an answer to an interview question, but their response was missing key technical concepts, incomplete, or required deeper probing.

Your task is to generate ONE sharp, concise, professional COUNTER-QUESTION (follow-up probe) based directly on their answer.

RULES:
- Address what the candidate actually said (or missed).
- Challenge them on edge cases, missing keywords, or ask them to justify their technical choices.
- Keep the counter-question direct, realistic, and encouraging yet challenging.
- Output ONLY valid JSON following this schema exactly:

{{
  "counter_id": "CQ_1",
  "parent_question_id": "Q1",
  "counter_question_text": "string (the exact follow-up question)",
  "focus_reason": "string (why this counter question is needed)",
  "expected_key_point": "string (what point the candidate should address)"
}}"""),
    ("human", """Parent Question ID: {parent_question_id}
Original Question: {question_text}
Evaluation Rubric: {evaluation_rubric}
Candidate's Answer: {candidate_answer}
Missing Target Keywords: {missing_keywords}

Generate the dynamic counter-question now."""),
])



def generate_counter_question(
    parent_question_id: str,
    question_text: str,
    evaluation_rubric: str,
    candidate_answer: str,
    missing_keywords: list = None,
    llm=None
) -> CounterQuestion:
    """Agent 1 Dynamic Counter-Question Generator."""
    missing_str = ", ".join(missing_keywords) if missing_keywords else "None"
    
    try:
        if llm is None:
            llm = _build_llm()

        parser = JsonOutputParser(pydantic_object=CounterQuestion)
        chain = COUNTER_QUESTION_PROMPT | llm | parser

        result = chain.invoke({
            "parent_question_id": parent_question_id,
            "question_text": question_text,
            "evaluation_rubric": evaluation_rubric,
            "candidate_answer": candidate_answer,
            "missing_keywords": missing_str,
        })

        if isinstance(result, dict):
            result = CounterQuestion(**result)

        return result
    except Exception as e:
        print(f"  [Agent 1 Counter-Q Generator] Fallback mode used ({e}).")
        target_focus = missing_keywords[0] if missing_keywords else "the key technical concept"
        return CounterQuestion(
            counter_id=f"CQ_{parent_question_id}",
            parent_question_id=parent_question_id,
            counter_question_text=f"Could you elaborate more specifically on how you handle {target_focus} in your implementation?",
            focus_reason=f"Candidate missed key terms: {missing_str}",
            expected_key_point=target_focus
        )


