"""Premium tier definitions and feature gates."""
from dataclasses import dataclass
from typing import Literal

TierName = Literal["Starter", "Pro", "Business", "Enterprise"]


@dataclass
class TierConfig:
    """Configuration for each pricing tier."""
    name: TierName
    price: int  # USD per month
    requests_per_month: int  # -1 = unlimited
    tokens_per_month: int  # -1 = unlimited
    batch_size_limit: int
    concurrent_requests: int
    custom_models: bool
    priority_support: bool
    webhook_support: bool
    analytics_retention_days: int
    rate_limit_per_minute: int


TIERS: dict[TierName, TierConfig] = {
    "Starter": TierConfig(
        name="Starter",
        price=0,
        requests_per_month=100,
        tokens_per_month=50000,
        batch_size_limit=10,
        concurrent_requests=1,
        custom_models=False,
        priority_support=False,
        webhook_support=False,
        analytics_retention_days=7,
        rate_limit_per_minute=5,
    ),
    "Pro": TierConfig(
        name="Pro",
        price=99,
        requests_per_month=10000,
        tokens_per_month=5000000,
        batch_size_limit=100,
        concurrent_requests=10,
        custom_models=False,
        priority_support=True,
        webhook_support=True,
        analytics_retention_days=90,
        rate_limit_per_minute=60,
    ),
    "Business": TierConfig(
        name="Business",
        price=499,
        requests_per_month=-1,  # unlimited
        tokens_per_month=-1,  # unlimited
        batch_size_limit=1000,
        concurrent_requests=100,
        custom_models=True,
        priority_support=True,
        webhook_support=True,
        analytics_retention_days=365,
        rate_limit_per_minute=600,
    ),
    "Enterprise": TierConfig(
        name="Enterprise",
        price=-1,  # custom pricing
        requests_per_month=-1,
        tokens_per_month=-1,
        batch_size_limit=-1,
        concurrent_requests=1000,
        custom_models=True,
        priority_support=True,
        webhook_support=True,
        analytics_retention_days=730,
        rate_limit_per_minute=-1,
    ),
}


def get_tier_config(tier_name: str) -> TierConfig:
    """Get tier configuration, default to starter."""
    return TIERS.get(tier_name, TIERS["Starter"])  # type: ignore
