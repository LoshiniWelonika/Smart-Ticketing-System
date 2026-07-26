"""Populate the database with a few demo tickets (runs AI triage for real,
or the keyword fallback if ANTHROPIC_API_KEY is not set). Run with:

    python seed.py
"""

from app import create_app
from models import db, Ticket, AILog
from ai_service import classify_ticket

DEMO_INQUIRIES = [
    dict(name="Priya Fernando", email="priya@brightco.lk", company="BrightCo",
         message="Hi, we're evaluating tools for our 40-person sales team and would love a demo and pricing for the annual plan."),
    dict(name="James Okafor", email="james.o@mailhost.io", company=None,
         message="I keep getting a 500 error when I try to reset my password. This is urgent, I can't log in at all."),
    dict(name="Sana Iqbal", email="sana@example.com", company="Iqbal Textiles",
         message="Just wanted to say the new dashboard update looks great, nice work team!"),
    dict(name="Diego Ramirez", email="diego@ramirezlogistics.com", company="Ramirez Logistics",
         message="Can you send over a quote for upgrading from the Starter plan to Business for 15 seats?"),
    dict(name="Anonymous", email="press@newsdesk.com", company="NewsDesk",
         message="I'm a reporter writing about AI tools for small businesses, would someone be open to a quick interview?"),
]


def run():
    app = create_app()
    with app.app_context():
        for entry in DEMO_INQUIRIES:
            ai_result = classify_ticket(entry["message"])
            ticket = Ticket(
                name=entry["name"],
                email=entry["email"],
                company=entry["company"],
                message=entry["message"],
                category=ai_result["category"],
                priority=ai_result["priority"],
                ai_confidence=ai_result["confidence"],
                ai_summary=ai_result["summary"],
                suggested_response=ai_result["suggested_response"],
                status="Open",
            )
            db.session.add(ticket)
            db.session.flush()
            db.session.add(AILog(
                ticket_id=ticket.id,
                model=ai_result["_model"],
                prompt_excerpt=entry["message"][:500],
                raw_response=ai_result.get("_raw"),
                category=ai_result["category"],
                priority=ai_result["priority"],
                confidence=ai_result["confidence"],
                latency_ms=ai_result["_latency_ms"],
                success=ai_result["_success"],
                error_message=ai_result.get("_error"),
            ))
            print(f"Created {ticket.ref}: {ticket.category} / {ticket.priority}")
        db.session.commit()
        print("Done.")


if __name__ == "__main__":
    run()
