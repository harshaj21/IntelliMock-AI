"""Thin async wrapper around the Groq API."""
import json, os, re
from dotenv import load_dotenv
from groq import AsyncGroq

load_dotenv()
# Groq retired llama-3.3-70b-versatile on 16 Aug 2026. Any Groq chat model ID can be set in .env.
MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
_client = None


def has_key() -> bool:
    return bool(os.getenv("GROQ_API_KEY"))


def client() -> AsyncGroq:
    global _client
    if _client is None:
        key = os.getenv("GROQ_API_KEY")
        if not key:
            raise RuntimeError("GROQ_API_KEY is not set. Add it to backend/.env and restart the server.")
        _client = AsyncGroq(api_key=key)
    return _client


def _opts(max_tokens: int) -> dict:
    """gpt-oss models are reasoning models: keep reasoning short and leave token room for the answer."""
    if "gpt-oss" in MODEL:
        return {"max_tokens": max_tokens + 1500, "extra_body": {"reasoning_effort": "low"}}
    return {"max_tokens": max_tokens}


async def chat_json(system: str, user: str, temperature: float = 0.4, max_tokens: int = 1200) -> dict:
    """Ask for a strict JSON object and parse it (with a regex fallback)."""
    r = await client().chat.completions.create(
        model=MODEL,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
        temperature=temperature,
        response_format={"type": "json_object"},
        **_opts(max_tokens),
    )
    txt = r.choices[0].message.content or "{}"
    try:
        return json.loads(txt)
    except json.JSONDecodeError:
        m = re.search(r"\{.*\}", txt, re.S)
        if not m:
            raise ValueError("The model returned invalid JSON")
        return json.loads(m.group(0))


async def chat_text(system: str, user: str, temperature: float = 0.5, max_tokens: int = 300) -> str:
    r = await client().chat.completions.create(
        model=MODEL,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
        temperature=temperature,
        **_opts(max_tokens),
    )
    return (r.choices[0].message.content or "").strip()