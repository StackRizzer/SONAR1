from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.auth import get_optional_user
from app.schemas import UltaChatRequest, UltaChatResponse
from app.services.ulta_ai import generate_ulta_reply

router = APIRouter(prefix="/api/ulta", tags=["ULTA AI"])


@router.post("/chat", response_model=UltaChatResponse)
def chat_with_ulta(
    payload: UltaChatRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    if not payload.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    return generate_ulta_reply(db, payload.message, user=current_user)