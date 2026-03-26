# Darija AI - Moroccan Localization Engine

Autonomous AI localization platform scaffold for Moroccan Darija with **complete premium SaaS features**.

## ✨ What's New - Full Premium Implementation

**Complete monetizable SaaS platform with:**
- ✅ **4 Pricing Tiers** - Starter (Free), Pro ($99), Business ($499), Enterprise
- ✅ **Usage Tracking** - Monthly request/token quotas with enforcement
- ✅ **Rate Limiting** - Per-tier request rate limits (5-600 req/min)
- ✅ **Webhooks** - Real-time event delivery (Pro+ only)
- ✅ **Analytics Dashboard** - Usage trends, daily metrics, billing history
- ✅ **Feature Gates** - Tier-based access to custom models, support levels
- ✅ **Billing Integration** - Stripe checkout with dynamic pricing
- ✅ **API Documentation** - Complete SDK examples (Python, JavaScript)

See `PREMIUM_FEATURES.md` for complete implementation details.

## What Is Included

- FastAPI backend with required endpoints:
	- `POST /localize`
	- `POST /marketing-copy`
	- `POST /chatbot-reply`
	- `POST /batch-localize`
- Autonomous agents endpoints:
	- `POST /agents/collect`
	- `POST /agents/train`
	- `GET /agents/quality`
- **Premium SaaS features:**
	- Usage analytics (`GET /api/premium/usage-stats`)
	- Webhook management (`POST/GET/DELETE /api/webhooks`)
	- Billing history (`GET /api/business/billing/history`)
	- Team-based rate limiting
- Next.js + Tailwind frontend with analytics & webhooks UI
- Docker compose with PostgreSQL, backend, frontend

## Project Structure

- `backend/` FastAPI API + agents + premium services
- `frontend/` Next.js dashboard with analytics & webhooks pages
- `infra/docker-compose.yml` Local full stack deployment
- `API_DOCUMENTATION.md` Complete API reference
- `PREMIUM_FEATURES.md` Implementation guide

## Local Run (Without Docker)

### 1. Backend

1. Copy `backend/.env.example` to `backend/.env`
2. Fill `ANTHROPIC_API_KEY`
3. Run migrations (SQLite auto-migrates):

```powershell
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend docs: `http://localhost:8000/docs`

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:3000`

## Testing Premium Features

```bash
# Create an API key
curl -X POST http://localhost:8000/business/api-keys \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"test"}'

# Check usage limits
curl http://localhost:8000/api/premium/usage-stats \
  -H "Authorization: Bearer <token>"

# Create a webhook (Pro+ only)
curl -X POST http://localhost:8000/api/webhooks \
  -H "Authorization: Bearer <token>" \
  -d '{
    "url": "https://webhook.site/unique-id",
    "event_types": ["request_completed"]
  }'
```

## Docker Run

1. Create `backend/.env` from `backend/.env.example`
2. Run compose:

```powershell
cd infra
docker compose up --build
```

Services:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`
- PostgreSQL: `localhost:5432`

## Pricing & Limits

| Plan | Price | Requests/mo | Tokens/mo | Rate/min | Webhooks | Analytics |
|------|-------|-------------|-----------|----------|----------|-----------|
| Starter | Free | 100 | 50K | 5 | ❌ | 7 days |
| Pro | $99 | 10K | 5M | 60 | ✅ | 90 days |
| Business | $499 | ∞ | ∞ | 600 | ✅ | 1 year |
| Enterprise | Custom | ∞ | ∞ | ∞ | ✅ | ∞ |

## Important Notes

- Current ML training and data collection are scaffolded agents (integration points ready).
- Hook these files to real crawler, Label Studio, HF datasets, and LoRA training pipeline:
	- `backend/app/agents/data_collector.py`
	- `backend/app/agents/training_agent.py`
	- `backend/app/agents/quality_agent.py`
- Set `STRIPE_SECRET_KEY` in `.env` to enable billing
- All database tables auto-created on first run
- Webhooks require HTTPS URLs (localhost:8000 for testing only via webhook.site)
