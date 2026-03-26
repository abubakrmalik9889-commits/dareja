from __future__ import annotations

from datetime import datetime
from sqlalchemy import func

from app.core.config import settings
from app.db.session import SessionLocal
from app.models.entities import UsageEvent


class QualityAgent:
    def monitor(self) -> dict:
        db = SessionLocal()
        try:
            total_requests = int(db.query(func.count(UsageEvent.id)).scalar() or 0)
            recent_requests = int(
                db.query(func.count(UsageEvent.id))
                .filter(UsageEvent.created_at >= datetime.utcnow().replace(minute=0, second=0, microsecond=0))
                .scalar()
                or 0
            )
        finally:
            db.close()

        actions: list[str] = []
        if not settings.anthropic_api_key:
            actions.append("set ANTHROPIC_API_KEY")
        if total_requests < 1000:
            actions.append("collect more usage data before retraining")

        return {
            "status": "ok",
            "quality_score": 1.0 if settings.anthropic_api_key else 0.5,
            "issues_found": len(actions),
            "total_requests": total_requests,
            "requests_current_hour": recent_requests,
            "actions": actions,
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }


quality_agent = QualityAgent()
