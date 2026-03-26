from __future__ import annotations

from datetime import datetime
from sqlalchemy import func

from app.db.session import SessionLocal
from app.models.entities import UsageEvent


class TrainingAgent:
    def train_and_evaluate(self) -> dict:
        db = SessionLocal()
        try:
            sample_count = int(db.query(func.count(UsageEvent.id)).scalar() or 0)
        finally:
            db.close()

        threshold = 1000
        ready_for_training = sample_count >= threshold
        return {
            "status": "ready" if ready_for_training else "waiting_for_data",
            "model_name": "darija-production",
            "method": "external-pipeline",
            "samples_available": sample_count,
            "samples_required": threshold,
            "ready_for_training": ready_for_training,
            "deployed": False,
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }


training_agent = TrainingAgent()
