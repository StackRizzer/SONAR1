from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Offer, WishlistItem, UserCourse, Notification
from app.schemas import (
    WishlistCreate, WishlistOut,
    UserCourseCreate, UserCourseUpdate, UserCourseOut,
    NotificationOut,
)
from app.auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


# --- Wishlist ---
@router.get("/wishlist", response_model=List[WishlistOut])
def get_wishlist(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(WishlistItem)
        .filter(WishlistItem.user_id == current_user.id)
        .order_by(WishlistItem.created_at.desc())
        .all()
    )


@router.post("/wishlist", response_model=WishlistOut)
def add_to_wishlist(
    payload: WishlistCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.offer_id and not (payload.keyword and payload.keyword.strip()):
        raise HTTPException(status_code=400, detail="Provide either an offer_id or a keyword")

    if payload.offer_id:
        existing = db.query(WishlistItem).filter(
            WishlistItem.user_id == current_user.id,
            WishlistItem.offer_id == payload.offer_id,
        ).first()
        if existing:
            return existing

    item = WishlistItem(
        user_id=current_user.id,
        offer_id=payload.offer_id,
        keyword=payload.keyword.strip() if payload.keyword else None,
        notify_on_free_only=payload.notify_on_free_only,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/wishlist/{item_id}")
def remove_wishlist(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(WishlistItem).filter(
        WishlistItem.id == item_id, WishlistItem.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Wishlist item not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


# --- User Courses ---
@router.get("/courses", response_model=List[UserCourseOut])
def get_my_courses(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(UserCourse)
        .filter(UserCourse.user_id == current_user.id)
        .order_by(UserCourse.added_at.desc())
        .all()
    )


@router.post("/courses", response_model=UserCourseOut)
def track_course(
    payload: UserCourseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    offer = db.query(Offer).filter(Offer.id == payload.offer_id).first()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    existing = db.query(UserCourse).filter(
        UserCourse.user_id == current_user.id, UserCourse.offer_id == payload.offer_id
    ).first()
    if existing:
        existing.status = payload.status
        db.commit()
        db.refresh(existing)
        return existing

    uc = UserCourse(
        user_id=current_user.id,
        offer_id=payload.offer_id,
        status=payload.status,
        notes=payload.notes,
    )
    db.add(uc)
    db.commit()
    db.refresh(uc)
    return uc


@router.patch("/courses/{course_id}", response_model=UserCourseOut)
def update_course(
    course_id: int,
    payload: UserCourseUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    uc = db.query(UserCourse).filter(
        UserCourse.id == course_id, UserCourse.user_id == current_user.id
    ).first()
    if not uc:
        raise HTTPException(status_code=404, detail="Course entry not found")
    uc.status = payload.status
    if payload.notes is not None:
        uc.notes = payload.notes
    db.commit()
    db.refresh(uc)
    return uc


@router.delete("/courses/{course_id}")
def delete_course(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    uc = db.query(UserCourse).filter(
        UserCourse.id == course_id, UserCourse.user_id == current_user.id
    ).first()
    if not uc:
        raise HTTPException(status_code=404, detail="Course entry not found")
    db.delete(uc)
    db.commit()
    return {"deleted": True}


# --- Notifications ---
@router.get("/notifications", response_model=List[NotificationOut])
def get_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )


@router.post("/notifications/read-all")
def mark_all_read(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(
        Notification.user_id == current_user.id, Notification.is_read.is_(False)
    ).update({"is_read": True})
    db.commit()
    return {"status": "ok"}