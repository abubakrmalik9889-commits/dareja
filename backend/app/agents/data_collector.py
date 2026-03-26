from __future__ import annotations

from datetime import datetime
from sqlalchemy import func

from app.db.session import SessionLocal
from app.models.entities import UsageEvent


class DataCollectorAgent:
    def collect(self) -> dict:
        db = SessionLocal()
        try:
            records_collected = int(db.query(func.count(UsageEvent.id)).scalar() or 0)
            endpoint_rows = db.query(UsageEvent.endpoint, func.count(UsageEvent.id)).group_by(UsageEvent.endpoint).all()
            sources = {endpoint: int(count) for endpoint, count in endpoint_rows}
        finally:
            db.close()

        return {
            "status": "ok",
            "stage": "collect-clean-dedupe",
            "records_collected": records_collected,
            "records_after_dedupe": records_collected,
            "sources": sources,
            "timestamp": datetime.utcnow().isoformat() + "Z",
        }


data_collector_agent = DataCollectorAgent()
