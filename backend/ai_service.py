"""
AI triage service.

Sends the customer's inquiry to Claude and asks for a structured JSON
classification: category, priority, confidence, a one-line summary, and a
draft reply the support/sales team can edit and send. Every call (success
or failure) is logged by the caller into the ai_logs table for auditing.
"""

import json
import time

from anthropic import Anthropic, APIError

from config import Config

CATEGORIES = ["Sales", "Support", "General"]
PRIORITIES = ["Low", "Normal", "High", "Urgent"]

SYSTEM_PROMPT = f"""You are a triage assistant for a small company's inbound inquiry desk.
Given a customer's message, classify it and draft a helpful first reply.

Respond with ONLY a JSON object (no markdown fences, no commentary) matching this schema:
{{
  "category": one of {CATEGORIES},
  "priority": one of {PRIORITIES},
  "confidence": number between 0 and 1 (your confidence in the category choice),
  "summary": a single sentence (<20 words) summarizing what the customer wants,
  "suggested_response": a short, friendly draft reply (2-4 sentences) a human agent could edit and send
}}

Guidance:
- "Sales" = pricing questions, demo requests, purchase intent, upgrades, partnerships.
- "Support" = bugs, errors, how-to questions, account/technical issues from existing users.
- "General" = anything else (feedback, press, jobs, unclear intent).
- "priority" should be "Urgent" only for outages, security issues, or angry/at-risk customers.
"""


def _fallback_classify(message: str) -> dict:
    """Simple keyword heuristic used if the AI call fails or no API key is set,
    so the app still works end-to-end without a live key."""
    text = message.lower()
    sales_kw = ["price", "pricing", "quote", "demo", "buy", "purchase", "upgrade", "plan", "cost"]
    support_kw = ["error", "bug", "broken", "not working", "issue", "crash", "help", "login", "reset", "fail"]

    if any(k in text for k in sales_kw):
        category = "Sales"
    elif any(k in text for k in support_kw):
        category = "Support"
    else:
        category = "General"

    urgent = any(k in text for k in ["urgent", "down", "outage", "asap", "immediately", "critical"])

    return {
        "category": category,
        "priority": "Urgent" if urgent else "Normal",
        "confidence": 0.4,  # low confidence, since this is a heuristic, not the AI
        "summary": (message[:120] + "...") if len(message) > 120 else message,
        "suggested_response": (
            "Thanks for reaching out — a member of our team will review your message "
            "and follow up shortly."
        ),
    }


def classify_ticket(message: str) -> dict:
    """
    Returns a dict: category, priority, confidence, summary, suggested_response,
    plus metadata (_model, _latency_ms, _success, _error, _raw) for logging.
    """
    start = time.time()

    if not Config.ANTHROPIC_API_KEY:
        result = _fallback_classify(message)
        result.update(
            _model="fallback-heuristic",
            _latency_ms=int((time.time() - start) * 1000),
            _success=True,
            _error=None,
            _raw=None,
        )
        return result

    try:
        client = Anthropic(api_key=Config.ANTHROPIC_API_KEY)
        response = client.messages.create(
            model=Config.AI_MODEL,
            max_tokens=400,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": f"Customer message:\n\n{message}"}],
        )
        raw_text = "".join(block.text for block in response.content if block.type == "text").strip()

        # Strip accidental markdown fences just in case
        cleaned = raw_text.replace("```json", "").replace("```", "").strip()
        parsed = json.loads(cleaned)

        category = parsed.get("category") if parsed.get("category") in CATEGORIES else "General"
        priority = parsed.get("priority") if parsed.get("priority") in PRIORITIES else "Normal"
        confidence = float(parsed.get("confidence", 0.5))
        confidence = max(0.0, min(1.0, confidence))

        result = {
            "category": category,
            "priority": priority,
            "confidence": confidence,
            "summary": parsed.get("summary", ""),
            "suggested_response": parsed.get("suggested_response", ""),
            "_model": Config.AI_MODEL,
            "_latency_ms": int((time.time() - start) * 1000),
            "_success": True,
            "_error": None,
            "_raw": raw_text,
        }
        return result

    except (APIError, json.JSONDecodeError, ValueError, KeyError) as exc:
        result = _fallback_classify(message)
        result.update(
            _model=Config.AI_MODEL,
            _latency_ms=int((time.time() - start) * 1000),
            _success=False,
            _error=str(exc),
            _raw=None,
        )
        return result
