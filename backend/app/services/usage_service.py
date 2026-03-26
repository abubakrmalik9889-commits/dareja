"""Usage tracking and rate limiting service."""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.core.tiers import get_tier_config
from app.models.entities import UsageEvent, UsageMonthly, Subscription
from app.db.session import SessionLocal


class UsageLimitExceeded(Exception):
    """Raised when usage quota is exceeded."""
    pass


class RateLimitExceeded(Exception):
    """Raised when rate limit is exceeded."""
    pass


def get_current_month_key() -> str:
    """Get current month in YYYY-MM format."""
    now = datetime.utcnow()
    return now.strftime("%Y-%m")


def get_monthly_usage(db: Session, team_id: int) -> UsageMonthly:
    """Get or create monthly usage record."""
    month_key = get_current_month_key()
    usage = db.query(UsageMonthly).filter(
        UsageMonthly.team_id == team_id,
        UsageMonthly.year_month == month_key
    ).first()
    
    if not usage:
        usage = UsageMonthly(team_id=team_id, year_month=month_key)
        db.add(usage)
        db.commit()
    
    return usage


def check_request_limit(db: Session, team_id: int) -> None:
    """Check if team has hit monthly request limit."""
    sub = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if not sub:
        raise UsageLimitExceeded("No subscription found")
    
    tier = get_tier_config(sub.plan_name)
    if tier.requests_per_month == -1:
        return  # unlimited
    
    usage = get_monthly_usage(db, team_id)
    if usage.requests_count >= tier.requests_per_month:
        raise UsageLimitExceeded(
            f"Monthly request limit ({tier.requests_per_month}) exceeded"
        )


def check_token_limit(db: Session, team_id: int, tokens_needed: int) -> None:
    """Check if team can use tokens without exceeding limit."""
    sub = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if not sub:
        raise UsageLimitExceeded("No subscription found")
    
    tier = get_tier_config(sub.plan_name)
    if tier.tokens_per_month == -1:
        return  # unlimited
    
    usage = get_monthly_usage(db, team_id)
    if usage.tokens_used + tokens_needed > tier.tokens_per_month:
        remaining = tier.tokens_per_month - usage.tokens_used
        raise UsageLimitExceeded(
            f"Token limit exceeded. Remaining: {remaining}, Needed: {tokens_needed}"
        )


def check_rate_limit(db: Session, team_id: int) -> None:
    """Check if team exceeds rate limit (requests per minute)."""
    sub = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if not sub:
        raise RateLimitExceeded("No subscription found")
    
    tier = get_tier_config(sub.plan_name)
    if tier.rate_limit_per_minute == -1:
        return  # unlimited
    
    one_minute_ago = datetime.utcnow() - timedelta(minutes=1)
    recent_count = db.query(UsageEvent).filter(
        UsageEvent.user_id.in_(
            db.query(UsageEvent.user_id).filter(
                UsageEvent.created_at >= one_minute_ago
            )
        )
    ).count()
    
    if recent_count >= tier.rate_limit_per_minute:
        raise RateLimitExceeded(
            f"Rate limit ({tier.rate_limit_per_minute} req/min) exceeded"
        )


def record_usage(db: Session, team_id: int, user_id: int, endpoint: str, tokens: int) -> None:
    """Record a usage event."""
    usage = get_monthly_usage(db, team_id)
    usage.requests_count += 1
    usage.tokens_used += tokens
    db.commit()
    
    event = UsageEvent(user_id=user_id, endpoint=endpoint, tokens_used=tokens)
    db.add(event)
    db.commit()


def get_usage_stats(db: Session, team_id: int) -> dict:
    """Get current month's usage stats."""
    sub = db.query(Subscription).filter(Subscription.team_id == team_id).first()
    if not sub:
        return {}
    
    tier = get_tier_config(sub.plan_name)
    usage = get_monthly_usage(db, team_id)
    
    return {
        "plan": sub.plan_name,
        "requests": {
            "used": usage.requests_count,
            "limit": tier.requests_per_month if tier.requests_per_month != -1 else "unlimited"
        },
        "tokens": {
            "used": usage.tokens_used,
            "limit": tier.tokens_per_month if tier.tokens_per_month != -1 else "unlimited"
        },
        "rate_limit_per_minute": tier.rate_limit_per_minute if tier.rate_limit_per_minute != -1 else "unlimited",
        "month": get_current_month_key(),
    }
