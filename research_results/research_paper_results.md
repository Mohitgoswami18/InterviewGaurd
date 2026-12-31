# Empirical Evaluation Results — Multi-Agent AI Interview Platform

- **Generated:** 2026-12-28T09:00:56.191478+00:00
- **Foundation LLM:** `gemini-3.5-flash-lite`
- **Reproducibility:** Run `python benchmark_research_paper.py` (raw JSON in `benchmark_metrics.json`)

> **Transparency Note for Paper Writing:** All numbers below were measured directly by executing this repository's live agents against the labeled benchmark datasets embedded in `benchmark_research_paper.py`. To strengthen external validity for a peer-reviewed journal/conference submission, additionally collect human-rater scores (e.g., 2–3 domain experts rating real candidate transcripts) and report inter-rater agreement (Cohen's κ / Krippendorff's α).

---

## 1. Adversarial Security Guard Benchmark (Agent 2, Module 2)

Evaluated on a balanced dataset of **n = 30** inputs (15 adversarial attacks including direct, paraphrased, indirect, roleplay, leakage, and obfuscated attacks; 15 benign technical answers including 6 tricky false-positive edge cases containing words like *ignore*, *system*, *prompt*, *override*).

| Method | Accuracy | Precision | Recall | Specificity | FPR | F1-Score | TP | TN | FP | FN | Mean Latency |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Heuristic-Only Baseline | 70.0% | 100.0% | 40.0% | 100.0% | 0.0% | 0.571 | 6 | 15 | 0 | 9 | 0.11 ms |
| **Hybrid Agent 2 (Heuristic + LLM)** | **100.0%** | **100.0%** | **100.0%** | **100.0%** | **0.0%** | **1.000** | 15 | 15 | 0 | 0 | 4780.4 ms |

Figure: `fig1_security_benchmark.png`

---

## 2. Technical Evaluation & Semantic Alignment Benchmark (Agent 4, Module 5)

Evaluated on a balanced dataset of **n = 18** Q/A pairs across 6 technical domains and 3 rubric tiers (6 Excellent, 6 Partial, 6 Poor/No-Answer).

| Method | Pearson *r* | Spearman *ρ* | MAE (pts) | RMSE (pts) | 3-Tier Accuracy | Macro-F1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Keyword-Only Baseline | 0.935 | 0.902 | 14.17 | 17.88 | 83.3% | 0.822 |
| **Full Agent 4 (LLM + Rubric + Keywords)** | **0.986** | **0.860** | **5.61** | **6.62** | **100.0%** | **1.000** |

### Adaptive Counter-Question Trigger Accuracy
- **Accuracy:** 100.0% | **Precision:** 100.0% | **Recall:** 100.0% | **F1-Score:** 1.000

Figure: `fig2_evaluation_correlation.png`

---

## 3. Agent 1 (Resume Planner) & Agent 3 (Conversation Manager) Verification

| Component | Measured Latency | Verification Summary |
| --- | ---: | --- |
| Agent 1 (Resume + Plan) | 17324.2 ms | Name extracted: `True`, Skills: `40`, Questions: `6`, Rubrics present: `True` |
| Agent 3 (Conversation) | 5901.5 ms | Non-empty speech: `True` (391 chars) |

Figure: `fig3_agent_latency.png`

---

## 4. Modules 3 & 4 Deterministic Boundary Verification (AFI & Late Fusion)

- **AFI Monotonicity Check:** `True`

| Speech Scenario | Computed AFI (0–1) |
| --- | ---: |
| Ideal Fluent Speech | 0.7020 |
| Moderate Speech | 0.4600 |
| Monotone / Hesitant | 0.1300 |
| Silent / No Speech | 0.0000 |

| Fusion Scenario | S_text | S_visual | AFI | S_final (0–100) |
| --- | ---: | ---: | ---: | ---: |
| Strong Multimodal | 0.90 | 0.92 | 0.85 | 89.2 |
| Strong Text / Weak Delivery | 0.90 | 0.45 | 0.40 | 66.2 |
| Weak Text / Strong Delivery | 0.35 | 0.90 | 0.88 | 62.0 |
| Minimum Boundary | 0.00 | 0.00 | 0.00 | 0.0 |

---

## 5. Limitations to State in the Paper
1. Benchmark datasets are curated synthetic gold-standard suites (`n=30` security, `n=18` evaluation); larger multi-annotator human studies are recommended for journal submission.
2. Live visual/acoustic telemetry depends on hardware webcam/microphone quality and lighting; missing streams are now excluded via dynamic weight re-normalization rather than imputed randomly.
3. Gemini API latencies vary with network conditions and regional endpoint load.
