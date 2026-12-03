from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.ml.classifier import ml_classifier
from app.ml.scraper import analyze_and_ingest_submission
from app.schemas import OfferSubmissionIn, MLEngineAnalysisOut, MLEngineInfoOut

router = APIRouter(prefix="/api/ml", tags=["ML Engine"])


@router.get("/info", response_model=MLEngineInfoOut)
def get_ml_engine_info():
    return ml_classifier.get_model_info()


@router.post("/evaluate", response_model=MLEngineAnalysisOut)
def evaluate_and_ingest_offer(payload: OfferSubmissionIn, db: Session = Depends(get_db)):
    if not payload.url.strip().startswith(("http://", "https://")):
        raise HTTPException(status_code=400, detail="Please enter a valid URL starting with http:// or https://")
    return analyze_and_ingest_submission(db, payload.model_dump())