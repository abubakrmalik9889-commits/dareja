from typing import List, Literal

from pydantic import BaseModel, Field


SourceLanguage = Literal["English", "French", "Modern Standard Arabic"]
TargetLanguage = Literal["Moroccan Darija"]
ToneType = Literal["neutral", "casual", "formal", "marketing", "support", "tourism"]


class LocalizeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    source_language: SourceLanguage
    target_language: TargetLanguage = "Moroccan Darija"
    tone: ToneType = "neutral"


class BatchLocalizeRequest(BaseModel):
    items: List[LocalizeRequest] = Field(min_length=1, max_length=100)


class LocalizeResponse(BaseModel):
    localized_text: str
    confidence: float
    model: str


class BatchLocalizeResponse(BaseModel):
    results: List[LocalizeResponse]
