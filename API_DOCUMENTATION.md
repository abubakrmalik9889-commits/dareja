# Darija AI Premium API Documentation

## Quick Start

Base URL: `https://api.darija-ai.com` (when deployed)

Authentication: Add `Authorization: Bearer <your_api_key>` to all requests.

## Tiers & Pricing

### Starter (Free)
- **Price:** $0/month
- **Limits:** 100 requests/month, 50K tokens/month
- **Features:** Basic localization, rate limited to 5 req/min
- **Support:** Community forums

### Pro ($99/month)
- **Limits:** 10K requests/month, 5M tokens/month
- **Features:** Priority support, webhooks, analytics (90 days)
- **Rate Limit:** 60 req/min
- **Batch Size:** Up to 100 items

### Business ($499/month)
- **Limits:** Unlimited requests, unlimited tokens
- **Features:** Custom models, priority support, 1-year analytics retention
- **Rate Limit:** 600 req/min
- **Batch Size:** Up to 1,000 items

### Enterprise (Custom)
- **Price:** Contact sales
- **Features:** Dedicated account manager, private deployment, custom SLAs

---

## Core Localization APIs

### POST /localize
Localize a single text to Moroccan Darija.

```bash
curl -X POST https://api.darija-ai.com/localize \
  -H "Authorization: Bearer daria_sk_..." \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Welcome to our store",
    "source_language": "en",
    "tone": "friendly"
  }'
```

**Response:**
```json
{
  "localized_text": "أهلا وسهلا بك في متجرنا",
  "confidence": 0.94,
  "model": "claude-sonnet-4-darija-v1"
}
```

**Tone Options:** `friendly`, `professional`, `marketing`, `support`, `casual`

### POST /marketing-copy
Generate marketing copy in Darija with high-impact messaging.

```bash
curl -X POST https://api.darija-ai.com/marketing-copy \
  -H "Authorization: Bearer daria_sk_..." \
  -d '{
    "text": "50% off all items this weekend",
    "source_language": "en"
  }'
```

### POST /chatbot-reply
Generate customer support responses in Darija.

```bash
curl -X POST https://api.darija-ai.com/chatbot-reply \
  -H "Authorization: Bearer daria_sk_..." \
  -d '{
    "text": "How do I return an item?",
    "source_language": "en"
  }'
```

### POST /batch-localize
Process multiple texts in one request (Pro+ only).

```bash
curl -X POST https://api.darija-ai.com/batch-localize \
  -H "Authorization: Bearer daria_sk_..." \
  -d '{
    "items": [
      {"text": "Hello", "source_language": "en", "tone": "friendly"},
      {"text": "Goodbye", "source_language": "en", "tone": "friendly"}
    ]
  }'
```

**Response:**
```json
{
  "results": [
    {"localized_text": "السلام عليكم", "confidence": 0.96},
    {"localized_text": "باي باي", "confidence": 0.92}
  ]
}
```

---

## Premium Analytics APIs

### GET /api/premium/usage-stats
Get current month's usage statistics.

```bash
curl https://api.darija-ai.com/api/premium/usage-stats \
  -H "Authorization: Bearer <token>"
```

**Response:**
```json
{
  "plan": "Pro",
  "requests": {"used": 342, "limit": 10000},
  "tokens": {"used": 1234567, "limit": 5000000},
  "rate_limit_per_minute": 60,
  "month": "2025-03"
}
```

### GET /api/premium/usage-history?days=30
Get daily usage history for the past N days.

```bash
curl "https://api.darija-ai.com/api/premium/usage-history?days=7" \
  -H "Authorization: Bearer <token>"
```

**Response:**
```json
[
  {"date": "2025-03-26", "requests": 45, "tokens": 120000},
  {"date": "2025-03-25", "requests": 67, "tokens": 180000}
]
```

### GET /api/premium/current-tier
Get current subscription tier details.

```bash
curl https://api.darija-ai.com/api/premium/current-tier \
  -H "Authorization: Bearer <token>"
```

### GET /api/premium/tier-features/{tier_name}
Get feature details for any tier.

```bash
curl https://api.darija-ai.com/api/premium/tier-features/Business
```

---

## Webhooks API (Pro+ Only)

### POST /api/webhooks
Create a webhook to receive real-time event notifications.

```bash
curl -X POST https://api.darija-ai.com/api/webhooks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-api.com/webhooks/darija",
    "event_types": ["request_completed", "batch_completed"]
  }'
```

### GET /api/webhooks
List all active webhooks for your subscription.

```bash
curl https://api.darija-ai.com/api/webhooks \
  -H "Authorization: Bearer <token>"
```

### DELETE /api/webhooks/{webhook_id}
Delete a webhook.

```bash
curl -X DELETE https://api.darija-ai.com/api/webhooks/123 \
  -H "Authorization: Bearer <token>"
```

### Webhook Event Format

When an event occurs, we POST this JSON to your webhook URL:

```json
{
  "event": "request_completed",
  "timestamp": "2025-03-26T10:30:45.123Z",
  "data": {
    "request_id": "req_abc123xyz",
    "user_id": 42,
    "endpoint": "/localize",
    "source_text": "Hello world",
    "localized_text": "مرحبا بالعالم",
    "tokens_used": 156,
    "confidence": 0.95,
    "duration_ms": 342
  }
}
```

**Event Types:**
- `request_completed` - Single localization finished
- `batch_completed` - Batch job finished  
- `model_trained` - Custom model training complete
- `quota_warning` - Approaching usage limit

---

## Error Handling

### Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request (invalid parameters) |
| 401 | Authentication failed |
| 403 | Forbidden (feature not available on your plan) |
| 429 | Rate limited or quota exceeded |
| 500 | Server error |
| 503 | Service unavailable (API keys not configured) |

### Error Response

```json
{
  "detail": "Monthly request limit (100) exceeded"
}
```

---

## Client Libraries

### Python SDK

```bash
pip install darija-ai
```

```python
from darija_ai import DarijaClient

client = DarijaClient(api_key="daria_sk_...")

# Single request
result = client.localize(
    text="Hello world",
    source_language="en",
    tone="friendly"
)
print(result.localized_text)  # "مرحبا بالعالم"

# Batch request
results = client.batch_localize([
    {"text": "Hello", "source_language": "en"},
    {"text": "Goodbye", "source_language": "en"}
])

# Analytics
stats = client.get_usage_stats()
print(f"Requests used: {stats.requests['used']}/{stats.requests['limit']}")

# Webhooks
webhook = client.create_webhook(
    url="https://your-api.com/webhooks",
    event_types=["request_completed"]
)
```

### JavaScript SDK

```bash
npm install @darija-ai/sdk
```

```javascript
import { DarijaClient } from '@darija-ai/sdk';

const client = new DarijaClient({
  apiKey: 'daria_sk_...'
});

// Single request
const result = await client.localize({
  text: 'Hello world',
  sourceLanguage: 'en',
  tone: 'friendly'
});

console.log(result.localizedText); // "مرحبا بالعالم"

// Batch request
const results = await client.batchLocalize([
  { text: 'Hello', sourceLanguage: 'en' },
  { text: 'Goodbye', sourceLanguage: 'en' }
]);

// Analytics
const stats = await client.getUsageStats();
console.log(`Requests: ${stats.requests.used}/${stats.requests.limit}`);
```

---

## Billing & Overage

- All plans include unlimited support via docs and dashboard
- Token usage is calculated as characters / 4 (approximate)
- Exceeding your tier's limits results in 429 HTTP responses
- Upgrade anytime via the dashboard; changes take effect immediately

---

## Rate Limiting

The `X-RateLimit-*` headers are included in responses:

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 58
X-RateLimit-Reset: 1711360000
```

When rate limited, retry after the `X-RateLimit-Reset` timestamp.

---

## Support

- **Email:** support@darija-ai.com
- **Slack Community:** [Join our workspace](#)
- **Documentation:** https://docs.darija-ai.com
- **Status Page:** https://status.darija-ai.com
