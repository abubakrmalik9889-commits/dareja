"""Premium analytics and feature endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.entities import User, Subscription, UsageEvent
from app.services.usage_service import get_usage_stats
from app.core.tiers import get_tier_config
from datetime import datetime, timedelta

router = APIRouter(prefix="/premium", tags=["Premium"])


class UsageStatsResponse(BaseModel):
    plan: str
    requests: dict
    tokens: dict
    rate_limit_per_minute: int | str
    month: str


class TierFeaturesResponse(BaseModel):
    name: str
    price: int
    features: dict


@router.get("/usage-stats", response_model=UsageStatsResponse)
async def get_usage_stats_endpoint(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UsageStatsResponse:
    """Get current usage statistics for the user's team."""
    stats = get_usage_stats(db, current_user.team_id)
    if not stats:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No subscription found for this user"
        )
    return UsageStatsResponse(**stats)


@router.get("/tier-features/{tier_name}", response_model=TierFeaturesResponse)
async def get_tier_features(tier_name: str) -> TierFeaturesResponse:
    """Get features for a specific tier."""
    tier = get_tier_config(tier_name)
    return TierFeaturesResponse(
        name=tier.name,
        price=tier.price,
        features={
            "requests_per_month": tier.requests_per_month if tier.requests_per_month != -1 else "unlimited",
            "tokens_per_month": tier.tokens_per_month if tier.tokens_per_month != -1 else "unlimited",
            "batch_size_limit": tier.batch_size_limit,
            "concurrent_requests": tier.concurrent_requests,
            "custom_models": tier.custom_models,
            "priority_support": tier.priority_support,
            "webhook_support": tier.webhook_support,
            "analytics_retention_days": tier.analytics_retention_days,
            "rate_limit_per_minute": tier.rate_limit_per_minute if tier.rate_limit_per_minute != -1 else "unlimited",
        }
    )


class DailyUsageResponse(BaseModel):
    date: str
    requests: int
    tokens: int


@router.get("/usage-history", response_model=list[DailyUsageResponse])
async def get_usage_history(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[DailyUsageResponse]:
    """Get daily usage history for the past N days."""
    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="No subscription")
    
    tier = get_tier_config(sub.plan_name)
    if days > tier.analytics_retention_days:
        days = tier.analytics_retention_days
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Group usage events by date
    events = db.query(UsageEvent).filter(
        UsageEvent.user_id.in_(
            db.query(User.id).filter(User.team_id == current_user.team_id)
        ),
        UsageEvent.created_at >= start_date
    ).all()
    
    daily_usage = {}
    for event in events:
        date_key = event.created_at.strftime("%Y-%m-%d")
        if date_key not in daily_usage:
            daily_usage[date_key] = {"requests": 0, "tokens": 0}
        daily_usage[date_key]["requests"] += 1
        daily_usage[date_key]["tokens"] += event.tokens_used
    
    return [
        DailyUsageResponse(date=date, **data)
        for date, data in sorted(daily_usage.items())
    ]


class CurrentTierResponse(BaseModel):
    plan: str
    price: int
    next_billing_date: str | None


@router.get("/current-tier", response_model=CurrentTierResponse)
async def get_current_tier(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CurrentTierResponse:
    """Get current subscription tier."""
    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="No subscription")
    
    tier = get_tier_config(sub.plan_name)
    return CurrentTierResponse(
        plan=sub.plan_name,
        price=tier.price,
        next_billing_date=None  # TODO: fetch from Stripe
    )
