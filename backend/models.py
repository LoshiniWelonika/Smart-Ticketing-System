import uuid
from datetime import datetime

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


def gen_ticket_ref():
    """Human-friendly ticket reference, e.g. TCK-3F9A2B."""
    return f"TCK-{uuid.uuid4().hex[:6].upper()}"


class Ticket(db.Model):
    __tablename__ = "tickets"

    id = db.Column(db.Integer, primary_key=True)
    ref = db.Column(db.String(20), unique=True, nullable=False, default=gen_ticket_ref)

    # Submitter info
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), nullable=False)
    company = db.Column(db.String(160), nullable=True)
    message = db.Column(db.Text, nullable=False)

    # AI-derived fields
    category = db.Column(db.String(30), nullable=False, default="General")
    priority = db.Column(db.String(20), nullable=False, default="Normal")
    ai_confidence = db.Column(db.Float, nullable=False, default=0.0)
    ai_summary = db.Column(db.Text, nullable=True)
    suggested_response = db.Column(db.Text, nullable=True)

    # Workflow
    status = db.Column(db.String(20), nullable=False, default="Open")  # Open, In Progress, Resolved, Closed

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    ai_logs = db.relationship("AILog", backref="ticket", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "ref": self.ref,
            "name": self.name,
            "email": self.email,
            "company": self.company,
            "message": self.message,
            "category": self.category,
            "priority": self.priority,
            "ai_confidence": self.ai_confidence,
            "ai_summary": self.ai_summary,
            "suggested_response": self.suggested_response,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class AILog(db.Model):
    """Audit trail of every AI call made against a ticket."""

    __tablename__ = "ai_logs"

    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey("tickets.id"), nullable=False)

    model = db.Column(db.String(60), nullable=False)
    prompt_excerpt = db.Column(db.Text, nullable=True)
    raw_response = db.Column(db.Text, nullable=True)
    category = db.Column(db.String(30), nullable=True)
    priority = db.Column(db.String(20), nullable=True)
    confidence = db.Column(db.Float, nullable=True)
    latency_ms = db.Column(db.Integer, nullable=True)
    success = db.Column(db.Boolean, default=True)
    error_message = db.Column(db.Text, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "ticket_id": self.ticket_id,
            "model": self.model,
            "category": self.category,
            "priority": self.priority,
            "confidence": self.confidence,
            "latency_ms": self.latency_ms,
            "success": self.success,
            "error_message": self.error_message,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
