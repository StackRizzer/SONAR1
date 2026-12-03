from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
)
from sqlalchemy.orm import relationship
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(80), unique=True, index=True, nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    university_email = Column(String(120), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=utc_now)

    wishlist_items = relationship("WishlistItem", back_populates="user", cascade="all, delete-orphan")
    courses = relationship("UserCourse", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")


class Offer(Base):
    __tablename__ = "offers"

    id = Column(Integer, primary_key=True, index=True)
    source_hash = Column(String(64), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False, index=True)
    provider = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    url = Column(String(500), nullable=False)

    offer_type = Column(String(30), nullable=False)  # "course" or "amenity"
    category = Column(String(80), nullable=False)
    original_price = Column(Float, default=0.0)
    discounted_price = Column(Float, default=0.0)
    discount_percent = Column(Integer, default=0)
    is_free = Column(Boolean, default=False)
    is_student_only = Column(Boolean, default=True)
    ml_confidence = Column(Float, default=0.90)

    expires_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    @property
    def real_value_saved(self) -> float:
        return round(max(0.0, self.original_price - self.discounted_price), 2)


class WishlistItem(Base):
    __tablename__ = "wishlist_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    offer_id = Column(Integer, ForeignKey("offers.id"), nullable=True)
    keyword = Column(String(120), nullable=True)  # e.g. "Python", "Figma", "AWS"
    notify_on_free_only = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="wishlist_items")
    offer = relationship("Offer")


class UserCourse(Base):
    __tablename__ = "user_courses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    offer_id = Column(Integer, ForeignKey("offers.id"), nullable=False)
    status = Column(String(30), default="Saved")  # Saved, Enrolled, Completed
    notes = Column(Text, default="")
    added_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="courses")
    offer = relationship("Offer")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    offer_id = Column(Integer, ForeignKey("offers.id"), nullable=True)
    notif_type = Column(String(40), nullable=False)  # NEW_FREE, NEW_DISCOUNT, EXPIRING_SOON, WISHLIST_MATCH
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="notifications")
    offer = relationship("Offer")