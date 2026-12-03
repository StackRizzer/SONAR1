from datetime import timedelta
from typing import Optional
from sqlalchemy.orm import Session
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.models import Offer, User, UserCourse, WishlistItem, utc_now
from app.config import EXPIRING_THRESHOLD_HOURS, SCAN_INTERVAL_MINUTES
from app.ml.classifier import ml_classifier


def _semantic_search_offers(query: str, offers: list[Offer], top_k: int = 3) -> list[tuple[Offer, float]]:
    if not offers or not query.strip():
        return []

    docs = [
        f"{o.title} {o.provider} {o.category} {o.offer_type} {o.description}"
        for o in offers
    ]
    try:
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english")
        matrix = vectorizer.fit_transform(docs + [query])
        sims = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
    except ValueError:
        return []

    q_lower = query.lower()
    scored = []
    for offer, sim in zip(offers, sims):
        boost = 0.0
        haystack = f"{offer.title} {offer.provider} {offer.category}".lower()
        for word in q_lower.split():
            if len(word) > 2 and word in haystack:
                boost += 0.2
        score = float(sim) + boost
        if score > 0.08:
            scored.append((offer, score))

    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:top_k]


def _format_offer_line(o: Offer) -> str:
    price_tag = "FREE" if o.is_free else f"{o.discount_percent}% OFF (${o.discounted_price:.2f})"
    return f"• {o.title} ({o.provider}) — {price_tag}, saves ${o.real_value_saved:.2f}"


def _answer_ml_engine_question(q_lower: str) -> Optional[dict]:
    """Precision Q&A router for any question about SONAR's ML Engine."""
    ml_triggers = (
        "ml", "machine learning", "engine", "model", "algorithm", "tfidf", "tf-idf",
        "logistic", "scikit", "sklearn", "classifier", "classify", "classification",
        "legitimacy", "score", "scoring", "threshold", "confidence", "spam", "scam",
        "reject", "rejected", "blocked", "scrape", "scraper", "crawler", "dedup",
        "duplicate", "hash", "sha", "training", "dataset", "vocab", "vocabulary",
        "pipeline", "auto-publish", "auto publish", "judge", "joblib",
        "how does sonar work", "how does it work", "how it works", "pricing parser",
    )
    if not any(t in q_lower for t in ml_triggers):
        return None

    info = ml_classifier.get_model_info()
    quick_ml_replies = [
        "How is the 0-100 legitimacy score calculated?",
        "What algorithm does the ML Engine use?",
        "Why would the ML Engine reject an offer?",
        "How does scraping & deduplication work?",
    ]

    # 1. Legitimacy Scoring / Threshold / Why Rejected
    if any(k in q_lower for k in ("score", "scoring", "threshold", "legit", "legitimacy", "reject", "rejected", "blocked", "scam", "spam", "safe", "judge", "verify")):
        reply = (
            "ML Legitimacy Judge Scoring (0–100 scale):\n"
            "• HTTPS & valid domain: +20 pts (HTTP only: +5)\n"
            f"• Trusted domain (.edu, .ac.*, or {info['trusted_domains_count']}+ verified hosts): +30 pts (unlisted: +10)\n"
            "• ML Anti-Spam Classifier (legit probability ≥ 65%): +35 pts (45–64%: +15)\n"
            "• Red-flag scan (no cracked/keygen/telegram/crypto/phishing terms): +10 pts (violation = -45 pts + instant block)\n"
            "• Price sanity (0 ≤ student price ≤ original price): +5 pts\n\n"
            f"Approval Rule: Score ≥ {info['verification_threshold']}/100 AND zero red-flag terms → VERIFIED_PUBLISHED. Otherwise → REJECTED_UNSAFE."
        )
        return {
            "intent": "ml_legitimacy",
            "reply": reply,
            "suggested_offers": [],
            "quick_replies": quick_ml_replies,
        }

    # 2. Algorithm / Architecture / Training / Vocabulary
    if any(k in q_lower for k in ("algorithm", "architecture", "tfidf", "tf-idf", "logistic", "scikit", "sklearn", "training", "dataset", "vocab", "vocabulary", "joblib")):
        reply = (
            f"Architecture: {info['architecture']}\n"
            "• Models running in parallel (3 total):\n"
            "  1. Offer Type Classifier → course | developer_tool | amenity\n"
            "  2. Category Classifier → Programming, AI & Data Science, Cloud & DevTools, Design & Creative, Productivity\n"
            "  3. Legitimacy Judge → legit | spam\n"
            f"• Live Telemetry: {info['vocabulary_size']} n-gram features trained on {info['training_samples']} curated samples, persisted via joblib (.joblib)."
        )
        return {
            "intent": "ml_architecture",
            "reply": reply,
            "suggested_offers": [],
            "quick_replies": quick_ml_replies,
        }

    # 3. Classification & Confidence Score
    if any(k in q_lower for k in ("classify", "classifier", "classification", "confidence", "category", "categories")):
        reply = (
            "How Classification & Confidence Work:\n"
            "• Input text (title + description) is vectorized into 1–2 word n-grams via TfidfVectorizer (English stop-words removed).\n"
            "• Type & Category models output calibrated probabilities using predict_proba().\n"
            "• The displayed ML Confidence % is the exact average of max(type_probability) and max(category_probability)."
        )
        return {
            "intent": "ml_classification",
            "reply": reply,
            "suggested_offers": [],
            "quick_replies": quick_ml_replies,
        }

    # 4. Price & Real-Value Extraction
    if any(k in q_lower for k in ("price", "pricing", "discount", "value", "savings", "parse", "extract")):
        reply = (
            "Price & Real-Value Extraction:\n"
            "• Regex scans text for dollar amounts ($XX.XX) if prices aren't manually provided.\n"
            "• Detects 'free' / '100% off' tokens to set discounted_price = $0.00.\n"
            "• Computes discount_percent = round(((original - student) / original) × 100) and live savings = original - student."
        )
        return {
            "intent": "ml_pricing",
            "reply": reply,
            "suggested_offers": [],
            "quick_replies": quick_ml_replies,
        }

    # 5. Scraper, Background Scheduler & Deduplication
    if any(k in q_lower for k in ("scrape", "scraper", "crawler", "dedup", "duplicate", "hash", "sha", "background", "schedule", "auto-publish", "auto publish", "submit")):
        reply = (
            "Ingestion, Scraping & Deduplication:\n"
            "• Live URL Fetch: httpx + BeautifulSoup extracts <title>, og:title, meta description, and og:site_name.\n"
            f"• Background Radar: APScheduler scans feeds automatically every {SCAN_INTERVAL_MINUTES} minutes (or on-demand via 'Sync Live Radar').\n"
            "• Deduplication: Generates a SHA-256 hash of title::provider and checks URLs to prevent duplicate entries.\n"
            "• Auto-Publish: Passing offers are saved to SQLite and immediately trigger wishlist & free-offer alerts."
        )
        return {
            "intent": "ml_scraper",
            "reply": reply,
            "suggested_offers": [],
            "quick_replies": quick_ml_replies,
        }

    # 6. General ML Engine Overview
    reply = (
        "SONAR ML Engine — 4-Stage Real-Time Pipeline:\n"
        "1. Ingestion: Scrapes URL metadata (httpx + BeautifulSoup) or periodic background feeds.\n"
        f"2. NLP Classification: {info['architecture']} ({info['vocabulary_size']} n-gram features) classifies Type & Category.\n"
        "3. Pricing Parser: Extracts retail vs. student price and computes live savings.\n"
        f"4. Legitimacy Judge: Scores 0–100 using HTTPS, trusted domains, red-flag scan, and ML anti-spam. Offers ≥ {info['verification_threshold']}/100 auto-publish instantly.\n\n"
        "Open the 'ML Engine' tab in the navbar to test any URL live."
    )
    return {
        "intent": "ml_overview",
        "reply": reply,
        "suggested_offers": [],
        "quick_replies": quick_ml_replies,
    }


def generate_ulta_reply(
    db: Session,
    message: str,
    user: Optional[User] = None,
) -> dict:
    q = message.strip()
    q_lower = q.lower()
    now = utc_now()

    offers = db.query(Offer).filter(Offer.is_active.is_(True)).order_by(Offer.created_at.desc()).all()
    free_offers = [o for o in offers if o.is_free]
    courses = [o for o in offers if o.offer_type == "course"]
    dev_tools = [o for o in offers if o.offer_type == "developer_tool"]
    amenities = [o for o in offers if o.offer_type == "amenity"]

    threshold = now + timedelta(hours=EXPIRING_THRESHOLD_HOURS)
    expiring = [o for o in offers if o.expires_at and now < o.expires_at <= threshold]
    total_value = round(sum(o.real_value_saved for o in offers), 2)

    # 1. Greeting / Identity
    if any(w in q_lower for w in ("hello", "hi ", "hey", "who are you", "what is ulta", "what can you do")) or q_lower in ("hi", "hey", "help"):
        name_part = f" {user.username}" if user else ""
        reply = (
            f"Hi{name_part}! I'm ULTA, your AI guide by PROJECT:ULTA.\n\n"
            f"Live Status: {len(offers)} verified offers worth ${total_value:,.2f} in savings "
            f"({len(free_offers)} free, {len(expiring)} expiring <48h).\n\n"
            "Ask me about free courses, .edu verification, expiring deals, or anything technical about SONAR's ML Engine."
        )
        return {
            "intent": "greeting",
            "reply": reply,
            "suggested_offers": free_offers[:3],
            "quick_replies": [
                "Show all free courses",
                "How does the ML Engine work?",
                "How is the 0-100 legitimacy score calculated?",
                "No .edu email — how to claim?",
            ],
        }

    # 2. Precise ML Engine Technical & Functional Q&A
    ml_response = _answer_ml_engine_question(q_lower)
    if ml_response:
        return ml_response

    # 3. Verification / Eligibility / .edu Email Guide
    if any(k in q_lower for k in (".edu", "edu email", "student id", "eligible", "eligibility", "how to claim", "how do i claim", "without edu", "international")):
        reply = (
            "You don't always need a US `.edu` email:\n"
            "• Institutional Emails: GitHub Education, JetBrains, Figma, and Notion accept `.ac` / university domains globally (e.g., `.ac.bd`, `.edu.bd`).\n"
            "• No Campus Email: Upload a dated Student ID card or admission letter on GitHub Education & JetBrains (verified in 1–3 days).\n"
            "• Zero Verification: Harvard CS50x, freeCodeCamp, Khan Academy, and free Udemy coupons are open to everyone.\n"
            "• Coursera: Use 'Financial Aid available' on course pages for full fee waivers."
        )
        return {
            "intent": "verification_guide",
            "reply": reply,
            "suggested_offers": free_offers[:2],
            "quick_replies": [
                "Show all free courses",
                "Best developer tools",
                "How does the ML Engine work?",
            ],
        }

    # 4. Expiring Soon / Urgent Deadlines
    if any(k in q_lower for k in ("expir", "deadline", "ending", "hurry", "urgent", "soon", "last chance")):
        if expiring:
            lines = "\n".join(_format_offer_line(o) for o in expiring[:4])
            reply = f"{len(expiring)} offer(s) expiring within 48 hours:\n\n{lines}"
            suggested = expiring[:3]
        else:
            reply = "No tracked offers are expiring in the next 48 hours. Here are the top active free picks:"
            suggested = free_offers[:3]

        return {
            "intent": "expiring_soon",
            "reply": reply,
            "suggested_offers": suggested,
            "quick_replies": ["Show all free courses", "Best developer tools", "How to set wishlist alerts?"],
        }

    # 5. Personal Dashboard / Wishlist / Alert Guidance
    if any(k in q_lower for k in ("wishlist", "dashboard", "alert", "notify", "notification", "my course", "track")):
        personal_note = ""
        if user:
            c_count = db.query(UserCourse).filter(UserCourse.user_id == user.id).count()
            w_count = db.query(WishlistItem).filter(WishlistItem.user_id == user.id).count()
            personal_note = f"Your Dashboard: {c_count} tracked item(s), {w_count} wishlist alert(s).\n\n"

        reply = (
            f"{personal_note}"
            "• Heart icon: Save an offer to get 48h expiration alerts.\n"
            "• Keyword Watcher (Dashboard → Wishlist): Add keywords like 'Python' or 'AWS' to get instant alerts when matching offers drop.\n"
            "• Bookmark icon: Track courses as Saved, Enrolled, or Completed."
        )
        return {
            "intent": "dashboard_help",
            "reply": reply,
            "suggested_offers": [],
            "quick_replies": ["Show all free courses", "How does the ML Engine work?", "What's expiring soon?"],
        }

    # 6. Semantic Search + Category Recommendations
    matches = _semantic_search_offers(q, offers, top_k=3)

    if any(k in q_lower for k in ("developer tool", "dev tool", "devtools", "coding tool", "cloud", "ide")) and not matches:
        matches = [(o, 1.0) for o in dev_tools[:3]]
    elif any(k in q_lower for k in ("amenity", "amenities", "software", "discount", "perk")) and not matches:
        matches = [(o, 1.0) for o in amenities[:3]]
    elif any(k in q_lower for k in ("free course", "free courses", "all free", "learn for free", "best course")) and not matches:
        matches = [(o, 1.0) for o in [c for c in courses if c.is_free][:3]] or [(o, 1.0) for o in free_offers[:3]]

    if matches:
        matched_offers = [m[0] for m in matches]
        if "free" in q_lower:
            free_matches = [o for o in matched_offers if o.is_free]
            if free_matches:
                matched_offers = free_matches

        lines = "\n".join(_format_offer_line(o) for o in matched_offers)
        reply = f"Top matching offers in SONAR for \"{q}\":\n\n{lines}"
        return {
            "intent": "recommendation",
            "reply": reply,
            "suggested_offers": matched_offers,
            "quick_replies": [
                "No .edu email — how to claim?",
                "What's expiring soon?",
                "How does the ML Engine work?",
            ],
        }

    # 7. Smart Fallback
    reply = (
        f"No exact match for \"{q}\" across {len(offers)} live offers. Top free picks right now:\n\n"
        + "\n".join(_format_offer_line(o) for o in free_offers[:3])
        + "\n\nTip: Add this topic as a Keyword Watcher on your Dashboard for automatic alerts."
    )
    return {
        "intent": "fallback",
        "reply": reply,
        "suggested_offers": free_offers[:3],
        "quick_replies": [
            "Show free Python or AI courses",
            "How does the ML Engine work?",
            "How is the 0-100 legitimacy score calculated?",
        ],
    }