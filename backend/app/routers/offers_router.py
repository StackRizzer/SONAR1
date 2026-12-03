from datetime import timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Offer, utc_now
from app.schemas import OfferOut, LiveStatsOut, ScanResultOut
from app.ml.scraper import run_ml_offer_scan
from app.services.notifier import check_expiring_offers
from app.config import EXPIRING_THRESHOLD_HOURS

router = APIRouter(prefix="/api/offers", tags=["Offers"])


@router.get("", response_model=List[OfferOut])
def list_offers(
    offer_type: Optional[str] = Query(None, description="course, developer_tool, or amenity"),
    category: Optional[str] = Query(None),
    pricing: Optional[str] = Query(None, description="free or discounted"),
    expiring_soon: bool = Query(False),
    search: Optional[str] = Query(None),
    sort: str = Query("newest", description="newest, savings, discount, expiring"),
    db: Session = Depends(get_db),
):
    now = utc_now()
    query = db.query(Offer).filter(Offer.is_active.is_(True))

    if offer_type in ("course", "developer_tool", "amenity"):
        query = query.filter(Offer.offer_type == offer_type)
    if category:
        query = query.filter(Offer.category.ilike(f"%{category}%"))
    if pricing == "free":
        query = query.filter(Offer.is_free.is_(True))
    elif pricing == "discounted":
        query = query.filter(Offer.is_free.is_(False), Offer.discount_percent > 0)
    if expiring_soon:
        threshold = now + timedelta(hours=EXPIRING_THRESHOLD_HOURS)
        query = query.filter(
            Offer.expires_at.isnot(None),
            Offer.expires_at > now,
            Offer.expires_at <= threshold,
        )
    if search:
        like = f"%{search}%"
        query = query.filter(
            Offer.title.ilike(like)
            | Offer.provider.ilike(like)
            | Offer.category.ilike(like)
            | Offer.description.ilike(like)
        )

    if sort == "savings":
        query = query.order_by((Offer.original_price - Offer.discounted_price).desc())
    elif sort == "discount":
        query = query.order_by(Offer.discount_percent.desc())
    elif sort == "expiring":
        query = query.order_by(Offer.expires_at.is_(None), Offer.expires_at.asc())
    else:
        query = query.order_by(Offer.created_at.desc())

    return query.all()


@router.get("/stats", response_model=LiveStatsOut)
def live_stats(db: Session = Depends(get_db)):
    now = utc_now()
    threshold = now + timedelta(hours=EXPIRING_THRESHOLD_HOURS)
    offers = db.query(Offer).filter(Offer.is_active.is_(True)).all()

    free_offers = sum(1 for o in offers if o.is_free)
    discounted_offers = sum(1 for o in offers if not o.is_free and o.discount_percent > 0)
    expiring_soon = sum(1 for o in offers if o.expires_at and now < o.expires_at <= threshold)
    total_saved = round(sum(o.real_value_saved for o in offers), 2)

    return LiveStatsOut(
        total_offers=len(offers),
        free_offers=free_offers,
        discounted_offers=discounted_offers,
        expiring_soon_count=expiring_soon,
        total_live_value_saved=total_saved,
    )


@router.post("/scan", response_model=ScanResultOut)
def trigger_live_scan(db: Session = Depends(get_db)):
    result = run_ml_offer_scan(db, initial_seed=False)
    expiring_sent = check_expiring_offers(db)
    result["notifications_sent"] += expiring_sent
    return result