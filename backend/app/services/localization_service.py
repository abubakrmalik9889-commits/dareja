from __future__ import annotations

import httpx
from typing import Any
from app.core.config import settings

class LocalizationService:
    @staticmethod
    def _build_system_prompt(source_language: str, tone: str) -> str:
        return (
            "You are a professional Moroccan Darija localization engine. "
            "Convert the user text into natural Moroccan Darija written in Arabic script. "
            "Keep meaning exact, keep names/brands unchanged, do not add explanations, and return only the localized text. "
            f"Source language: {source_language}. Requested tone: {tone}."
        )

    async def localize(self, text: str, source_language: str, tone: str) -> tuple[str, float, str]:
        if settings.google_api_key:
            return await self._localize_gemini(text, source_language, tone)
        
        if settings.anthropic_api_key:
            return await self._localize_anthropic(text, source_language, tone)
            
        raise RuntimeError("No LLM API Key (Google or Anthropic) is configured")

    async def _localize_gemini(self, text: str, source_language: str, tone: str) -> tuple[str, float, str]:
        # Using v1 endpoint instead of v1beta
        url = f"https://generativelanguage.googleapis.com/v1/models/{settings.google_model}:generateContent?key={settings.google_api_key}"
        
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": f"System Directive: {self._build_system_prompt(source_language, tone)}\n\nUser Input: {text.strip()}"}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.1,
                "maxOutputTokens": 1000,
            }
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(url, json=payload)

        if response.status_code >= 400:
            raise RuntimeError(f"Gemini API Error: {response.text}")

        data = response.json()
        try:
            localized = data['candidates'][0]['content']['parts'][0]['text'].strip()
            return localized, 0.95, settings.google_model
        except (KeyError, IndexError):
            raise RuntimeError("Gemini returned an unexpected response structure")

    async def _localize_anthropic(self, text: str, source_language: str, tone: str) -> tuple[str, float, str]:
        request_body = {
            "model": settings.anthropic_model,
            "max_tokens": 1200,
            "temperature": 0.1,
            "system": self._build_system_prompt(source_language=source_language, tone=tone),
            "messages": [{"role": "user", "content": text.strip()}],
        }

        async with httpx.AsyncClient(timeout=settings.anthropic_timeout_seconds) as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": settings.anthropic_api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json=request_body,
            )

        if response.status_code >= 400:
            raise RuntimeError("Anthropic request failed")

        data = response.json()
        try:
            localized = data['content'][0]['text'].strip()
            return localized, 0.9, data.get("model", settings.anthropic_model)
        except (KeyError, IndexError):
            raise RuntimeError("Anthropic returned an empty response")

localization_service = LocalizationService()
