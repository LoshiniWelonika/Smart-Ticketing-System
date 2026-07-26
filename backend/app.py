from datetime import datetime

from flask import Flask, request, jsonify
from flask_cors import CORS

from config import Config
from models import db, Ticket, AILog
from ai_service import classify_ticket, CATEGORIES, PRIORITIES

STATUSES = ["Open", "In Progress", "Resolved", "Closed"]


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

    with app.app_context():
        db.create_all()

    register_routes(app)
    return app


def register_routes(app):
    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "time": datetime.utcnow().isoformat()})

    @app.post("/api/tickets")
    def create_ticket():
        data = request.get_json(silent=True) or {}

        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip()
        message = (data.get("message") or "").strip()
        company = (data.get("company") or "").strip() or None

        errors = {}
        if not name:
            errors["name"] = "Name is required."
        if not email or "@" not in email:
            errors["email"] = "A valid email is required."
        if not message or len(message) < 5:
            errors["message"] = "Please describe your inquiry (min 5 characters)."
        if errors:
            return jsonify({"errors": errors}), 400

        # 1. Run AI triage
        ai_result = classify_ticket(message)

        # 2. Create the ticket record with AI-derived fields
        ticket = Ticket(
            name=name,
            email=email,
            company=company,
            message=message,
            category=ai_result["category"],
            priority=ai_result["priority"],
            ai_confidence=ai_result["confidence"],
            ai_summary=ai_result["summary"],
            suggested_response=ai_result["suggested_response"],
            status="Open",
        )
        db.session.add(ticket)
        db.session.flush()  # get ticket.id before commit

        # 3. Log the AI call for auditing
        log = AILog(
            ticket_id=ticket.id,
            model=ai_result["_model"],
            prompt_excerpt=message[:500],
            raw_response=ai_result.get("_raw"),
            category=ai_result["category"],
            priority=ai_result["priority"],
            confidence=ai_result["confidence"],
            latency_ms=ai_result["_latency_ms"],
            success=ai_result["_success"],
            error_message=ai_result.get("_error"),
        )
        db.session.add(log)
        db.session.commit()

        return jsonify(ticket.to_dict()), 201

    @app.get("/api/tickets")
    def list_tickets():
        query = Ticket.query

        category = request.args.get("category")
        status = request.args.get("status")
        priority = request.args.get("priority")
        search = request.args.get("q")

        if category and category in CATEGORIES:
            query = query.filter(Ticket.category == category)
        if status and status in STATUSES:
            query = query.filter(Ticket.status == status)
        if priority and priority in PRIORITIES:
            query = query.filter(Ticket.priority == priority)
        if search:
            like = f"%{search}%"
            query = query.filter(
                db.or_(
                    Ticket.name.like(like),
                    Ticket.email.like(like),
                    Ticket.message.like(like),
                    Ticket.ref.like(like),
                )
            )

        tickets = query.order_by(Ticket.created_at.desc()).all()
        return jsonify([t.to_dict() for t in tickets])

    @app.get("/api/tickets/<int:ticket_id>")
    def get_ticket(ticket_id):
        ticket = Ticket.query.get_or_404(ticket_id)
        payload = ticket.to_dict()
        payload["ai_logs"] = [log.to_dict() for log in ticket.ai_logs]
        return jsonify(payload)

    @app.patch("/api/tickets/<int:ticket_id>")
    def update_ticket(ticket_id):
        ticket = Ticket.query.get_or_404(ticket_id)
        data = request.get_json(silent=True) or {}

        if "status" in data:
            if data["status"] not in STATUSES:
                return jsonify({"errors": {"status": f"Must be one of {STATUSES}"}}), 400
            ticket.status = data["status"]

        if "category" in data:
            if data["category"] not in CATEGORIES:
                return jsonify({"errors": {"category": f"Must be one of {CATEGORIES}"}}), 400
            ticket.category = data["category"]

        if "priority" in data:
            if data["priority"] not in PRIORITIES:
                return jsonify({"errors": {"priority": f"Must be one of {PRIORITIES}"}}), 400
            ticket.priority = data["priority"]

        if "suggested_response" in data:
            ticket.suggested_response = data["suggested_response"]

        db.session.commit()
        return jsonify(ticket.to_dict())

    @app.delete("/api/tickets/<int:ticket_id>")
    def delete_ticket(ticket_id):
        ticket = Ticket.query.get_or_404(ticket_id)
        db.session.delete(ticket)
        db.session.commit()
        return jsonify({"deleted": ticket_id})

    @app.get("/api/stats")
    def stats():
        total = Ticket.query.count()
        by_category = {
            c: Ticket.query.filter_by(category=c).count() for c in CATEGORIES
        }
        by_status = {
            s: Ticket.query.filter_by(status=s).count() for s in STATUSES
        }
        by_priority = {
            p: Ticket.query.filter_by(priority=p).count() for p in PRIORITIES
        }
        avg_confidence_row = db.session.query(db.func.avg(Ticket.ai_confidence)).scalar()
        avg_confidence = round(float(avg_confidence_row), 3) if avg_confidence_row else 0.0

        return jsonify(
            {
                "total": total,
                "by_category": by_category,
                "by_status": by_status,
                "by_priority": by_priority,
                "avg_ai_confidence": avg_confidence,
            }
        )


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=Config.FLASK_PORT, debug=True)
