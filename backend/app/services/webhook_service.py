"""Webhook delivery and event handling service."""
import json
import httpx
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.entities import Webhook, WebhookDelivery


async def send_webhook_event(db: Session, team_id: int, event_type: str, payload: dict) -> None:
    """Send webhook event to all active webhooks for a team."""
    from app.models.entities import Subscription
    
    sub = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if not sub:
        return
    
    webhooks = db.query(Webhook).filter(
        Webhook.subscription_id == sub.id,
        Webhook.is_active.is_(True)
    ).all()
    
    for webhook in webhooks:
        # Check if webhook is subscribed to this event type
        event_types = webhook.event_types.split(",")
        if event_type not in event_types:
            continue
        
        # Send the webhook event
        await _deliver_webhook(db, webhook, event_type, payload)


async def _deliver_webhook(db: Session, webhook: Webhook, event_type: str, payload: dict) -> None:
    """Deliver a single webhook event."""
    payload_json = json.dumps(payload)
    
    delivery = WebhookDelivery(
        webhook_id=webhook.id,
        event_type=event_type,
        payload_json=payload_json,
    )
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                webhook.url,
                json=payload,
                headers={"Content-Type": "application/json"}
            )
            delivery.status_code = response.status_code
            delivery.response_json = response.text[:1000]  # limit response size
    except Exception as e:
        delivery.status_code = 0
        delivery.response_json = str(e)[:500]
    
    db.add(delivery)
    db.commit()


def create_webhook(db: Session, subscription_id: int, url: str, event_types: list[str]) -> Webhook:
    """Create a new webhook."""
    webhook = Webhook(
        subscription_id=subscription_id,
        url=url,
        event_types=",".join(event_types),
        is_active=True,
    )
    db.add(webhook)
    db.commit()
    return webhook


def get_webhooks(db: Session, subscription_id: int) -> list[Webhook]:
    """Get all webhooks for a subscription."""
    return db.query(Webhook).filter(Webhook.subscription_id == subscription_id).all()


def delete_webhook(db: Session, webhook_id: int) -> bool:
    """Delete a webhook."""
    webhook = db.query(Webhook).filter(Webhook.id == webhook_id).first()
    if webhook:
        db.delete(webhook)
        db.commit()
        return True
    return False
