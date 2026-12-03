from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# --- Auth ---
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    university_email: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    university_email: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Offers ---
class OfferOut(BaseModel):
    id: int
    title: str
    provider: str
    description: str
    url: str
    offer_type: str
    category: str
    original_price: float
    discounted_price: float
    discount_percent: int
    real_value_saved: float
    is_free: bool
    is_student_only: bool
    ml_confidence: float
    expires_at: Optional[datetime]
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class LiveStatsOut(BaseModel):
    total_offers: int
    free_offers: int
    discounted_offers: int
    expiring_soon_count: int
    total_live_value_saved: float


# --- Wishlist & Courses ---
class WishlistCreate(BaseModel):
    offer_id: Optional[int] = None
    keyword: Optional[str] = None
    notify_on_free_only: bool = False


class WishlistOut(BaseModel):
    id: int
    offer_id: Optional[int]
    keyword: Optional[str]
    notify_on_free_only: bool
    created_at: datetime
    offer: Optional[OfferOut] = None

    model_config = {"from_attributes": True}


class UserCourseCreate(BaseModel):
    offer_id: int
    status: str = "Enrolled"
    notes: str = ""


class UserCourseUpdate(BaseModel):
    status: str
    notes: Optional[str] = None


class UserCourseOut(BaseModel):
    id: int
    offer_id: int
    status: str
    notes: str
    added_at: datetime
    offer: OfferOut

    model_config = {"from_attributes": True}


# --- Notifications ---
class NotificationOut(BaseModel):
    id: int
    offer_id: Optional[int]
    notif_type: str
    title: str
    message: str
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ScanResultOut(BaseModel):
    scanned: int
    newly_added: int
    notifications_sent: int
    offers: List[OfferOut]
    
# --- ML Engine ---
class OfferSubmissionIn(BaseModel):
    url: str
    title: Optional[str] = None
    provider: Optional[str] = None
    description: Optional[str] = None
    original_price: Optional[float] = None
    discounted_price: Optional[float] = None
    expires_in_hours: Optional[int] = 168


class MLSignalOut(BaseModel):
    label: str
    status: str  # pass, warn, fail
    detail: str


class MLEngineAnalysisOut(BaseModel):
    verdict: str  # VERIFIED_PUBLISHED, REJECTED_UNSAFE, DUPLICATE_EXISTS
    scraped_from_url: bool
    extracted_title: str
    extracted_provider: str
    is_legit: bool
    legitimacy_score: int
    ml_legit_probability: float
    offer_type: str
    category: str
    ml_confidence: float
    pricing: dict
    signals: List[MLSignalOut]
    published_offer: Optional[OfferOut] = None
    notifications_sent: int


class MLEngineInfoOut(BaseModel):
    architecture: str
    classifiers: List[str]
    vocabulary_size: int
    training_samples: int
    verification_threshold: int
    trusted_domains_count: int

# --- ULTA AI Assistant ---
class UltaChatRequest(BaseModel):
    message: str


class UltaChatResponse(BaseModel):
    intent: str
    reply: str
    suggested_offers: List[OfferOut]
    quick_replies: List[str]