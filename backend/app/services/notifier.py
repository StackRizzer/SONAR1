from datetime import timedelta
from sqlalchemy.orm import Session
from app.models import User, Offer, WishlistItem, UserCourse, Notification, utc_now
from app.config import EXPIRING_THRESHOLD_HOURS


def _create_notification_if_unique(
    db: Session, user_id: int, offer_id: int, notif_type: str, title: str, message: str
) -> bool:
    recent_cutoff = utc_now() - timedelta(hours=24)
    exists = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.offer_id == offer_id,
            Notification.notif_type == notif_type,
            Notification.created_at >= recent_cutoff,
        )
        .first()
    )
    if exists:
        return False

    notif = Notification(
        user_id=user_id,
        offer_id=offer_id,
        notif_type=notif_type,
        title=title,
        message=message,
    )
    db.add(notif)
    return True


def notify_new_offer(db: Session, offer: Offer) -> int:
    sent = 0
    users = db.query(User).all()
    if not users:
        return 0

    searchable = f"{offer.title} {offer.description} {offer.provider} {offer.category}".lower()

    # 1. Check wishlist keyword matches first
    matched_user_ids = set()
    wishlists = db.query(WishlistItem).filter(WishlistItem.keyword.isnot(None)).all()
    for wl in wishlists:
        kw = (wl.keyword or "").strip().lower()
        if not kw or kw not in searchable:
            continue
        if wl.notify_on_free_only and not offer.is_free:
            continue

        msg = (
            f"Wishlist match for '{wl.keyword}': {offer.title} by {offer.provider} is now "
            + ("FREE!" if offer.is_free else f"{offer.discount_percent}% OFF (${offer.discounted_price}).")
        )
        if _create_notification_if_unique(
            db, wl.user_id, offer.id, "WISHLIST_MATCH", f"Wishlist Alert: {wl.keyword}", msg
        ):
            sent += 1
            matched_user_ids.add(wl.user_id)

    # 2. General alert for new free or steep-discount courses/amenities
    for user in users:
        if user.id in matched_user_ids:
            continue
        if offer.is_free:
            notif_type = "NEW_FREE"
            title = f"New Free {offer.offer_type.title()}: {offer.provider}"
            msg = f"{offer.title} (worth ${offer.original_price:.0f}) is currently FREE for students!"
        elif offer.discount_percent >= 40:
            notif_type = "NEW_DISCOUNT"
            title = f"{offer.discount_percent}% Student Discount: {offer.provider}"
            msg = f"{offer.title} dropped from ${offer.original_price:.2f} to ${offer.discounted_price:.2f}."
        else:
            continue

        if _create_notification_if_unique(db, user.id, offer.id, notif_type, title, msg):
            sent += 1

    db.commit()
    return sent


def check_expiring_offers(db: Session) -> int:
    now = utc_now()
    threshold = now + timedelta(hours=EXPIRING_THRESHOLD_HOURS)

    expiring_offers = (
        db.query(Offer)
        .filter(
            Offer.is_active.is_(True),
            Offer.expires_at.isnot(None),
            Offer.expires_at > now,
            Offer.expires_at <= threshold,
        )
        .all()
    )

    sent = 0
    users = db.query(User).all()
    for offer in expiring_offers:
        hours_left = max(1, int((offer.expires_at - now).total_seconds() // 3600))
        # Prioritize users tracking/wishlisting the offer, plus notify registered users
        interested_ids = {
            row.user_id
            for row in db.query(WishlistItem).filter(WishlistItem.offer_id == offer.id).all()
        } | {
            row.user_id
            for row in db.query(UserCourse).filter(UserCourse.offer_id == offer.id).all()
        }

        target_users = [u for u in users if u.id in interested_ids] or users
        for user in target_users:
            title = f"Expiring Soon ({hours_left}h left)"
            msg = f"Hurry! '{offer.title}' ({'FREE' if offer.is_free else f'{offer.discount_percent}% OFF'}) expires in ~{hours_left} hours."
            if _create_notification_if_unique(db, user.id, offer.id, "EXPIRING_SOON", title, msg):
                sent += 1

    db.commit()
    return sent