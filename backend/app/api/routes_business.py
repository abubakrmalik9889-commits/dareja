import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session
import stripe

from app.api.deps import get_current_user
from app.core.security import create_access_token, get_password_hash, verify_password
from app.core.config import settings
from app.db.session import get_db
from app.models.entities import ApiKey, Subscription, Team, UsageEvent, User, Workspace
from app.schemas.auth import LoginRequest, SignupRequest, TokenResponse, UserProfileResponse

router = APIRouter(prefix="/business", tags=["Business"])


class ApiKeyCreateResponse(BaseModel):
    api_key: str
    name: str


@router.post("/auth/signup", response_model=TokenResponse)
async def signup(payload: SignupRequest, db: Session = Depends(get_db)) -> TokenResponse:
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")

    team = Team(name=payload.team_name)
    db.add(team)
    db.flush()

    workspace = Workspace(team_id=team.id, name="Default Workspace")
    db.add(workspace)

    user = User(
        team_id=team.id,
        email=payload.email,
        full_name=payload.full_name,
        password_hash=get_password_hash(payload.password),
        role="owner",
        is_active=True,
    )
    db.add(user)

    sub = Subscription(team_id=team.id, plan_name="Starter", status="active")
    db.add(sub)

    db.commit()
    token = create_access_token(subject=payload.email)
    return TokenResponse(access_token=token)


@router.post("/auth/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.query(User).filter(User.email == payload.email, User.is_active.is_(True)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token(subject=user.email)
    return TokenResponse(access_token=token)


@router.get("/auth/me", response_model=UserProfileResponse)
async def me(current_user: User = Depends(get_current_user)) -> UserProfileResponse:
    return UserProfileResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        team_id=current_user.team_id,
    )


@router.post("/api-keys", response_model=ApiKeyCreateResponse)
async def create_api_key(
    name: str = "default",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ApiKeyCreateResponse:
    raw_key = f"daria_sk_{secrets.token_urlsafe(24)}"
    row = ApiKey(user_id=current_user.id, name=name, key=raw_key, is_active=True)
    db.add(row)
    db.commit()
    return ApiKeyCreateResponse(api_key=raw_key, name=name)


@router.get("/api-keys")
async def list_api_keys(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    rows = db.query(ApiKey).filter(ApiKey.user_id == current_user.id).order_by(ApiKey.id.desc()).all()
    return {
        "items": [
            {
                "id": r.id,
                "name": r.name,
                "key_preview": r.key[:18] + "...",
                "is_active": r.is_active,
                "created_at": r.created_at.isoformat(),
            }
            for r in rows
        ]
    }


@router.get("/usage")
async def usage(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    agg = (
        db.query(func.count(UsageEvent.id).label("requests"), func.coalesce(func.sum(UsageEvent.tokens_used), 0).label("tokens"))
        .filter(UsageEvent.user_id == current_user.id)
        .one()
    )

    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    return {
        "requests_total": int(agg.requests or 0),
        "tokens_used": int(agg.tokens or 0),
        "plan": sub.plan_name if sub else "Starter",
    }


@router.get("/plans")
async def plans() -> dict:
    from app.core.tiers import TIERS
    tiers = []
    for tier_name, tier_config in TIERS.items():
        if tier_config.price >= 0:  # Don't show enterprise in public listing
            tiers.append({
                "name": tier_name,
                "price": tier_config.price,
                "requests_per_month": tier_config.requests_per_month if tier_config.requests_per_month != -1 else "unlimited",
                "tokens_per_month": tier_config.tokens_per_month if tier_config.tokens_per_month != -1 else "unlimited",
            })
    return {"tiers": tiers}


@router.post("/billing/checkout")
async def create_checkout_session(
    plan: str = "Pro",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    from app.core.tiers import TIERS
    
    if not settings.stripe_secret_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Stripe is not configured. Set STRIPE_SECRET_KEY.",
        )

    if plan not in TIERS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid plan")

    tier_config = TIERS[plan]
    if tier_config.price < 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Enterprise plans must be requested separately")

    stripe.api_key = settings.stripe_secret_key

    try:
        session = stripe.checkout.Session.create(
            mode="subscription",
            success_url=f"{settings.frontend_url.rstrip('/')}/billing/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{settings.frontend_url.rstrip('/')}/billing/cancel",
            customer_email=current_user.email,
            line_items=[
                {
                    "price_data": {
                        "currency": "usd",
                        "product_data": {
                            "name": f"Darija AI {plan}",
                        },
                        "unit_amount": int(tier_config.price * 100),
                        "recurring": {"interval": "month"},
                    },
                    "quantity": 1,
                }
            ],
            metadata={
                "team_id": str(current_user.team_id),
                "user_id": str(current_user.id),
                "plan": plan,
            },
        )
    except stripe.error.StripeError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Stripe error: {exc.user_message or str(exc)}") from exc

    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if sub:
        sub.plan_name = plan
        sub.status = "checkout_pending"
        sub.stripe_customer_id = session.customer if isinstance(session.customer, str) else sub.stripe_customer_id
        sub.stripe_subscription_id = session.subscription if isinstance(session.subscription, str) else sub.stripe_subscription_id
    else:
        db.add(
            Subscription(
                team_id=current_user.team_id,
                plan_name=plan,
                status="checkout_pending",
                stripe_customer_id=session.customer if isinstance(session.customer, str) else None,
                stripe_subscription_id=session.subscription if isinstance(session.subscription, str) else None,
            )
        )
    db.commit()

    return {
        "status": "checkout_created",
        "plan": plan,
        "price": tier_config.price,
        "checkout_url": session.url,
        "checkout_session_id": session.id,
    }


@router.get("/billing/history")
async def get_billing_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """Get billing history and monthly charges."""
    from app.models.entities import UsageMonthly
    
    sub = db.query(Subscription).filter(Subscription.team_id == current_user.team_id).first()
    if not sub:
        return {"status": "no_subscription"}
    
    # Get monthly usage for past 12 months
    monthly_data = db.query(UsageMonthly).filter(
        UsageMonthly.team_id == current_user.team_id
    ).order_by(UsageMonthly.year_month.desc()).limit(12).all()
    
    invoices = [
        {
            "month": m.year_month,
            "requests": m.requests_count,
            "tokens": m.tokens_used,
            "cost_usd": f"${m.cost_usd:.2f}",
            "status": "paid"
        }
        for m in monthly_data
    ]
    
    return {
        "plan": sub.plan_name,
        "invoices": invoices,
        "total_this_month": len([m for m in monthly_data if m.year_month == __import__('datetime').datetime.utcnow().strftime("%Y-%m")])
    }
