from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status

from app.classifier import FruitClassifier, ModelDependencyError
from app.config import settings
from app.feature_extraction import FeatureExtractionDependencyError, ImageDecodeError
from app.schemas import ClassificationResult


router = APIRouter()
ALLOWED_IMAGE_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def get_classifier(request: Request) -> FruitClassifier:
    classifier = getattr(request.app.state, "classifier", None)
    if classifier is None:
        classifier = FruitClassifier()
        request.app.state.classifier = classifier
    return classifier


@router.post("/classify", response_model=ClassificationResult)
async def classify_image(
    file: Annotated[UploadFile, File(description="Fruit image file")],
    classifier: Annotated[FruitClassifier, Depends(get_classifier)],
) -> ClassificationResult:
    if file.content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Unsupported file type. Upload a JPEG, PNG, or WEBP image.",
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image is empty.",
        )

    if len(image_bytes) > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Uploaded image exceeds the configured size limit.",
        )

    try:
        return classifier.predict(image_bytes, filename=file.filename)
    except ImageDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except (FeatureExtractionDependencyError, ModelDependencyError, FileNotFoundError) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
