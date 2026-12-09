"""AI code coach (FAISS + LLM) and rubric-based code evaluation."""
import json
import llm, rag

COACH_SYSTEM = """You are a Socratic coding coach in a mock interview. NEVER write the solution or full code.
Use the retrieved concept hints to nudge the candidate in at most 3 short sentences. If their code has a bug, point at the area, not the fix."""

EVAL_SYSTEM = """You are a strict senior engineer grading interview code against a rubric. Be consistent and literal.
Return ONLY JSON with exactly these keys:
{"time_complexity": str, "space_complexity": str, "optimal_time": str, "is_optimal": bool,
 "complexity_score": 0-100, "naming_score": 0-100, "readability_score": 0-100,
 "strengths": [str], "issues": [str], "suggestion": str}
Scoring: complexity_score 100 if time is optimal, ~60 if one level worse, ~25 if much worse, 0 if code is empty/stub.
naming_score: descriptive names 100, single-letter or vague names lower. readability_score: structure, comments, no dead code.

Example input: Problem "Two Sum", code uses nested for-loops over nums.
Example output: {"time_complexity":"O(n^2)","space_complexity":"O(1)","optimal_time":"O(n)","is_optimal":false,"complexity_score":55,"naming_score":80,"readability_score":70,"strengths":["Correct brute-force logic"],"issues":["Nested loops make it quadratic"],"suggestion":"Use a hash map to look up the complement in O(1)."}"""


async def hint(title: str, desc: str, code: str, question: str) -> dict:
    found = rag.search(f"{title} {desc} {question}", 3)
    # Cheap path: a plain "give me a hint" with a strong match is answered from FAISS alone (no LLM call).
    if found and (not question.strip() or not llm.has_key()) and found[0]["score"] > 0.12:
        return {"hint": found[0]["hint"], "source": "faiss"}
    if not llm.has_key():
        return {"hint": "Break the problem into steps, write the brute force first, then ask which repeated work you can remove.", "source": "faiss"}
    ctx = "\n".join("- " + f["hint"] for f in found) or "- (no close matches)"
    text = await llm.chat_text(COACH_SYSTEM,
        f"Problem: {title}\n{desc}\n\nCandidate code:\n{code[:2500]}\n\nCandidate asks: {question or 'Give me a hint'}\n\nRetrieved hints:\n{ctx}")
    return {"hint": text, "source": "llm+faiss"}


def _n(v, d=50):
    try:
        return max(0, min(100, int(v)))
    except Exception:
        return d


async def evaluate(title: str, desc: str, code: str, passed: int, total: int) -> dict:
    r = await llm.chat_json(EVAL_SYSTEM,
        f"Problem: {title}\n{desc}\n\nCandidate code:\n{code[:4000]}\n\nHidden-test result: {passed}/{total} passed.",
        temperature=0.0, max_tokens=700)
    correctness = round(100 * passed / max(total, 1))
    cx, nm, rd = _n(r.get("complexity_score")), _n(r.get("naming_score")), _n(r.get("readability_score"))
    if passed == 0:
        cx = min(cx, 20)
    r.update({"correctness": correctness, "complexity_score": cx, "naming_score": nm, "readability_score": rd,
              "overall": round(0.55 * correctness + 0.2 * cx + 0.1 * nm + 0.15 * rd)})
    return r
