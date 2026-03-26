from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_user_by_api_key
from app.db.session import get_db
from app.models.entities import UsageEvent, User
from app.schemas.localization import (
    BatchLocalizeRequest,
    BatchLocalizeResponse,
    LocalizeRequest,
    LocalizeResponse,
)
from app.services.localization_service import localization_service
from app.services.usage_service import (
    check_request_limit, check_token_limit, check_rate_limit,
    record_usage, UsageLimitExceeded, RateLimitExceeded
)

router = APIRouter(tags=["Localization"])


def _estimate_tokens(*parts: str) -> int:
    total_chars = sum(len(part) for part in parts)
    return max(1, total_chars // 4)


def _track_usage(db: Session, user: User | None, endpoint: str, source_text: str, localized_text: str) -> None:
    if not user:
        return
    event = UsageEvent(
        user_id=user.id,
        endpoint=endpoint,
        tokens_used=_estimate_tokens(source_text, localized_text),
    )
    db.add(event)
    db.commit()
    
    # Also record in usage service for analytics
    try:
        tokens = _estimate_tokens(source_text, localized_text)
        record_usage(db, user.team_id, user.id, endpoint, tokens)
    except Exception:
        pass  # Don't fail if analytics fails


def _check_limits(db: Session, user: User | None, tokens_needed: int = 0) -> None:
    """Check rate limits and usage quotas before processing."""
    if not user:
        return
    
    try:
        check_rate_limit(db, user.team_id)
        check_request_limit(db, user.team_id)
        if tokens_needed > 0:
            check_token_limit(db, user.team_id, tokens_needed)
    except (UsageLimitExceeded, RateLimitExceeded) as e:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=str(e)
        )


@router.post("/localize", response_model=LocalizeResponse)
async def localize_text(
    payload: LocalizeRequest,
    current_user: User | None = Depends(get_user_by_api_key),
    db: Session = Depends(get_db),
) -> LocalizeResponse:
    _check_limits(db, current_user)
    
    try:
        localized_text, confidence, model = await localization_service.localize(
            text=payload.text,
            source_language=payload.source_language,
            tone=payload.tone,
        )
    except RuntimeError as exc:
        message = str(exc)
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE if "configured" in message.lower() else status.HTTP_502_BAD_GATEWAY
        raise HTTPException(status_code=status_code, detail=message) from exc

    _track_usage(db, current_user, "/localize", payload.text, localized_text)
    return LocalizeResponse(localized_text=localized_text, confidence=confidence, model=model)


@router.post("/marketing-copy", response_model=LocalizeResponse)
async def marketing_copy(
    payload: LocalizeRequest,
    current_user: User | None = Depends(get_user_by_api_key),
    db: Session = Depends(get_db),
) -> LocalizeResponse:
    _check_limits(db, current_user)
    
    source_text = payload.text
    try:
        localized_text, confidence, model = await localization_service.localize(
            text=source_text,
            source_language=payload.source_language,
            tone="marketing",
        )
    except RuntimeError as exc:
        message = str(exc)
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE if "configured" in message.lower() else status.HTTP_502_BAD_GATEWAY
        raise HTTPException(status_code=status_code, detail=message) from exc

    _track_usage(db, current_user, "/marketing-copy", source_text, localized_text)
    return LocalizeResponse(localized_text=localized_text, confidence=confidence, model=model)


@router.post("/chatbot-reply", response_model=LocalizeResponse)
async def chatbot_reply(
    payload: LocalizeRequest,
    current_user: User | None = Depends(get_user_by_api_key),
    db: Session = Depends(get_db),
) -> LocalizeResponse:
    _check_limits(db, current_user)
    
    source_text = payload.text
    try:
        localized_text, confidence, model = await localization_service.localize(
            text=source_text,
            source_language=payload.source_language,
            tone="support",
        )
    except RuntimeError as exc:
        message = str(exc)
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE if "configured" in message.lower() else status.HTTP_502_BAD_GATEWAY
        raise HTTPException(status_code=status_code, detail=message) from exc

    _track_usage(db, current_user, "/chatbot-reply", source_text, localized_text)
    return LocalizeResponse(localized_text=localized_text, confidence=confidence, model=model)


@router.post("/batch-localize", response_model=BatchLocalizeResponse)
async def batch_localize(
    payload: BatchLocalizeRequest,
    current_user: User | None = Depends(get_user_by_api_key),
    db: Session = Depends(get_db),
) -> BatchLocalizeResponse:
    _check_limits(db, current_user)
    
    results = []
    for item in payload.items:
        try:
            localized_text, confidence, model = await localization_service.localize(
                text=item.text,
                source_language=item.source_language,
                tone=item.tone,
            )
        except RuntimeError as exc:
            message = str(exc)
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE if "configured" in message.lower() else status.HTTP_502_BAD_GATEWAY
            raise HTTPException(status_code=status_code, detail=message) from exc

        _track_usage(db, current_user, "/batch-localize", item.text, localized_text)
        results.append(LocalizeResponse(localized_text=localized_text, confidence=confidence, model=model))
    return BatchLocalizeResponse(results=results)
