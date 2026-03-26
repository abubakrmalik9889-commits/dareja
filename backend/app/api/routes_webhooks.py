"""Webhook management endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, HttpUrl
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.entities import User, Subscription, Webhook
from app.services.webhook_service import (
    create_webhook, get_webhooks, delete_webhook
)

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])


class WebhookCreateRequest(BaseModel):
    url: HttpUrl
    event_types: list[str] = ["request_completed"]


class WebhookResponse(BaseModel):
    id: int
    url: str
    event_types: str
    is_active: bool
    created_at: str

    class Config:
        from_attributes = True


@router.post("", response_model=WebhookResponse, status_code=status.HTTP_201_CREATED)
async def create_webhook_endpoint(
    payload: WebhookCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WebhookResponse:
    """Create a new webhook for your subscription."""
    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="No subscription found")
    
    # Check if tier supports webhooks
    from app.core.tiers import get_tier_config
    tier = get_tier_config(sub.plan_name)
    if not tier.webhook_support:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Webhooks not available on {sub.plan_name} plan"
        )
    
    webhook = create_webhook(db, sub.id, str(payload.url), payload.event_types)
    return WebhookResponse.from_orm(webhook)


@router.get("", response_model=list[WebhookResponse])
async def list_webhooks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WebhookResponse]:
    """List all webhooks for your subscription."""
    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if not sub:
        return []
    
    webhooks = get_webhooks(db, sub.id)
    return [WebhookResponse.from_orm(w) for w in webhooks]


@router.delete("/{webhook_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_webhook_endpoint(
    webhook_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Delete a webhook."""
    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="No subscription found")
    
    webhook = db.query(Webhook).filter(
        Webhook.id == webhook_id,
        Webhook.subscription_id == sub.id
    ).first()
    if not webhook:
        raise HTTPException(status_code=404, detail="Webhook not found")
    
    delete_webhook(db, webhook_id)
