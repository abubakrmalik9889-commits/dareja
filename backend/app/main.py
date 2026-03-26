from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes_agents import router as agents_router
from app.api.routes_business import router as business_router
from app.api.routes_health import router as health_router
from app.api.routes_localization import router as localization_router
from app.api.routes_premium import router as premium_router
from app.api.routes_webhooks import router as webhooks_router
from app.core.config import settings
from app.db.init_db import init_db
from app.services.autonomy_scheduler import start_scheduler, stop_scheduler

app = FastAPI(title=settings.app_name, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(localization_router)
app.include_router(agents_router)
app.include_router(business_router)
app.include_router(premium_router)
app.include_router(webhooks_router)


@app.on_event("startup")
async def on_startup() -> None:
    init_db()
    start_scheduler()


@app.on_event("shutdown")
async def on_shutdown() -> None:
    stop_scheduler()


@app.get("/")
async def root() -> dict:
    return {
        "name": settings.app_name,
        "docs": "/docs",
        "status": "ready",
    }
