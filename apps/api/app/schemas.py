from typing import Literal

from pydantic import BaseModel, Field


FruitStatus = Literal["healthy", "rotten"]


class ClassificationResult(BaseModel):
    status: FruitStatus
    confidence: float = Field(ge=0.0, le=100.0)
    fruitName: str
    condition: str
    suggestion: str
    rawLabel: str | None = None
    modelName: str | None = None
    probabilities: dict[str, float] | None = None
    bbox: tuple[int, int, int, int] | None = None
    featureShape: list[int] | None = None
