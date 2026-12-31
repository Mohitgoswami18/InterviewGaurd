"""
agent_evaluation.py
───────────────────
Agent 4: Technical Evaluation & Think-Aloud Agent (Module 5: Semantic Alignment)

Evaluates candidate answers against question rubrics and target keywords.
Calculates Module 5 Semantic Alignment score (S_text) and Think-Aloud code-to-speech synchronization.
"""

import os
import sys
from typing import List, Optional

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from langchain_core.prompts import ChatPromptTemplate

from schemas import InterviewQuestion, QuestionEvaluation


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
            temperature=0.1,  # Low temperature for objective scoring
            max_output_tokens=4096,
        )
    except ImportError:
        raise ImportError("langchain-google-genai is not installed.")


def calculate_keyword_density(candidate_answer: str, target_keywords: List[str]) -> tuple[float, List[str], List[str]]:
    """Calculates keyword match ratio, matched keywords, and missing keywords."""
    if not target_keywords:
        return 1.0, [], []

    answer_lower = candidate_answer.lower()
    matched = []
    missing = []

    for kw in target_keywords:
        if kw.lower() in answer_lower:
            matched.append(kw)
        else:
            missing.append(kw)

    density_score = len(matched) / len(target_keywords)
    return density_score, matched, missing


EVALUATION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a fair and accurate technical interviewer evaluating a candidate's spoken answer.

Your job: Score how well the candidate answered the given question based on the rubric and keywords.

IMPORTANT SCORING RULES:
- If the candidate gave a real, meaningful answer (even if incomplete), their score should be at least 40-60.
- Only give a score below 20 if the candidate said nothing useful, said "I don't know", or gave a completely wrong answer.
- A partial but relevant answer is worth 40-65 points.
- A good answer covering most key points is worth 65-80 points.
- An excellent answer covering all rubric points and keywords is worth 80-100 points.
- Be generous: real interviews reward genuine attempts, not just perfect answers.

Scoring Fields:
1. semantic_score (0.0-1.0): How well does the answer demonstrate understanding of the concept? (0.4+ for any genuine attempt)
2. keyword_density_score (0.0-1.0): What fraction of target keywords were mentioned?
3. think_aloud_alignment_score (0.0-1.0): Did they explain their thinking clearly? (default 0.8 if not a coding question)
4. overall_question_score (0-100): Final holistic score. MUST be based on actual answer quality, not just keywords.
5. trigger_counter_question: true ONLY if score is between 35 and 74 AND the answer had relevant content but missed some key points.

OUTPUT FORMAT - Output ONLY valid JSON:
{{
  "question_id": "string",
  "semantic_score": float (0.0-1.0),
  "keyword_density_score": float (0.0-1.0),
  "module_5_combined_score": float (0.0-1.0),
  "think_aloud_alignment_score": float (0.0-1.0),
  "overall_question_score": float (0-100),
  "matched_keywords": ["kw1", "kw2"],
  "missing_keywords": ["kw3"],
  "key_strengths": ["strength1", "strength2"],
  "areas_for_improvement": ["area1"],
  "detailed_feedback": "string (constructive, encouraging feedback in simple language)",
  "trigger_counter_question": true or false
}}"""),
    ("human", """Question ID: {question_id}
Question: {question_text}
Category: {category}
What a good answer should cover: {rubric}
Key terms to use: {target_keywords}

Candidate's Answer:
{candidate_answer}

Code Written (if any):
{code_submission}

Rate this answer honestly and fairly. Remember: a real attempt deserves at least 40 points."""),
])


def run_evaluation_agent(
    question: InterviewQuestion,
    candidate_answer: str,
    code_submission: Optional[str] = None,
    think_aloud_transcript: Optional[str] = None,
    llm=None
) -> QuestionEvaluation:
    """Run Agent 4 (Technical Evaluation Agent)."""
    print(f"  [Agent 4 Evaluation Agent] Evaluating answer for question {question.question_id}...")

    kw_score, matched_kw, missing_kw = calculate_keyword_density(candidate_answer, question.target_keywords)

    if llm is None:
        llm = _build_llm()

    # Use raw LLM output + manual JSON extraction (more robust than strict JsonOutputParser)
    import re, json as _json
    from langchain_core.output_parsers import StrOutputParser
    raw_chain = EVALUATION_PROMPT | llm | StrOutputParser()

    kw_str = ", ".join(question.target_keywords) if question.target_keywords else "None"
    code_str = code_submission if code_submission else "No code submitted."

    # Assess answer quality before calling LLM to have a fallback baseline
    answer_words = candidate_answer.strip().split()
    answer_length = len(answer_words)
    answer_lower = candidate_answer.lower().strip()
    
    # Check if this is a genuine attempt or a "can't answer" signal
    cannot_answer_phrases = [
        "don't know", "dont know", "no idea", "not sure", "cannot answer",
        "can't answer", "skip", "pass", "no clue", "i give up", "i don't have",
        "haven't worked", "not familiar", "i am not sure", "unsure", "n/a"
    ]
    is_genuine_attempt = (
        answer_length >= 10 and
        not any(p in answer_lower for p in cannot_answer_phrases)
    )
    
    # Keyword-based floor score for genuine attempts
    keyword_floor = max(0.35, kw_score) if is_genuine_attempt else kw_score
    
    try:
        raw_output = raw_chain.invoke({
            "question_id": question.question_id,
            "question_text": question.question_text,
            "category": question.category,
            "rubric": question.evaluation_rubric,
            "target_keywords": kw_str,
            "candidate_answer": candidate_answer,
            "code_submission": code_str,
        })

        # Robustly extract JSON from LLM output (try strict parse first before any cleanup)
        json_text = raw_output.strip()
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)```', json_text)
        if json_match:
            json_text = json_match.group(1).strip()
        else:
            brace_match = re.search(r'\{[\s\S]*\}', json_text)
            if brace_match:
                json_text = brace_match.group(0).strip()

        try:
            raw_dict = _json.loads(json_text)
        except _json.JSONDecodeError:
            # Minimal safe cleanup only if strict JSON parsing fails (e.g. trailing commas)
            cleaned = re.sub(r',\s*([}\]])', r'\1', json_text)
            cleaned = re.sub(r'([{,]\s*)_(\w+)(\s*:)', r'\1"\2"\3', cleaned)
            raw_dict = _json.loads(cleaned)
        result = QuestionEvaluation(
            question_id=raw_dict.get('question_id', question.question_id),
            semantic_score=float(raw_dict.get('semantic_score', 0.5)),
            keyword_density_score=float(raw_dict.get('keyword_density_score', kw_score)),
            module_5_combined_score=float(raw_dict.get('module_5_combined_score', 0.5)),
            think_aloud_alignment_score=float(raw_dict.get('think_aloud_alignment_score', 0.8)),
            overall_question_score=float(raw_dict.get('overall_question_score', 50.0)),
            matched_keywords=raw_dict.get('matched_keywords', matched_kw),
            missing_keywords=raw_dict.get('missing_keywords', missing_kw),
            key_strengths=raw_dict.get('key_strengths', []),
            areas_for_improvement=raw_dict.get('areas_for_improvement', []),
            detailed_feedback=str(raw_dict.get('detailed_feedback', 'Answer evaluated.')),
            trigger_counter_question=bool(raw_dict.get('trigger_counter_question', False)),
        )

        # Merge keyword data
        if not result.matched_keywords:
            result.matched_keywords = matched_kw
        if not result.missing_keywords:
            result.missing_keywords = missing_kw

        # Trust the LLM's rubric-grounded score directly (only fall back if completely missing)
        llm_score = result.overall_question_score
        if 0.0 <= llm_score <= 100.0 and (llm_score > 0.0 or not is_genuine_attempt):
            final_score = llm_score
        else:
            s_text = 0.5 * result.semantic_score + 0.5 * max(result.keyword_density_score, kw_score)
            final_score = round(s_text * 100.0, 1)

        result.overall_question_score = round(max(0.0, min(100.0, final_score)), 1)
        result.module_5_combined_score = round(result.overall_question_score / 100.0, 3)

        if result.keyword_density_score < kw_score:
            result.keyword_density_score = kw_score

        # Stop follow-up cycle: Only trigger for partial answers (35 to 74).
        # Perfect answers (>= 75) or cannot-answer (< 35) should NOT trigger follow-ups.
        if 35.0 <= result.overall_question_score < 75.0 and len(result.missing_keywords) > 0:
            result.trigger_counter_question = True
        else:
            result.trigger_counter_question = False

        print(f"  [Agent 4 Evaluation Agent] [SUCCESS] Score: {result.overall_question_score}/100 | Genuine Attempt: {is_genuine_attempt} | KW: {len(matched_kw)}/{len(question.target_keywords)} | Counter-Q: {result.trigger_counter_question}")
        return result

    except Exception as e:
        print(f"  [Agent 4 Evaluation Agent] Evaluation error: {e}. Using deterministic keyword fallback.")
        # Fallback: use keyword scoring with generous floor for genuine answers
        if is_genuine_attempt:
            s_text = round(0.4 + 0.5 * kw_score, 2)  # At least 40% for genuine attempt
        else:
            s_text = round(0.1 + 0.3 * kw_score, 2)  # Low score for no-answer
        score_val = round(s_text * 100, 1)
        trigger_cq = (35.0 <= score_val < 75.0 and len(missing_kw) > 0)
        
        feedback = (
            f"You gave a {answer_length}-word answer covering {len(matched_kw)} of {len(question.target_keywords)} key concepts."
            if is_genuine_attempt
            else f"The question was not answered. Try to explain what you know about the topic next time."
        )
        return QuestionEvaluation(
            question_id=question.question_id,
            semantic_score=max(0.35, kw_score) if is_genuine_attempt else kw_score,
            keyword_density_score=kw_score,
            module_5_combined_score=s_text,
            think_aloud_alignment_score=0.85 if not code_submission else 0.80,
            overall_question_score=score_val,
            matched_keywords=matched_kw,
            missing_keywords=missing_kw,
            key_strengths=["Made a genuine attempt to answer."] if is_genuine_attempt else [],
            areas_for_improvement=missing_kw[:3] if missing_kw else ["Practice explaining concepts out loud."],
            detailed_feedback=feedback,
            trigger_counter_question=trigger_cq
        )
