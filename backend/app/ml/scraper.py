import hashlib
import random
from datetime import timedelta
import httpx
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session
from app.models import Offer, utc_now
from app.ml.classifier import ml_classifier
from app.services.notifier import notify_new_offer
from urllib.parse import urlparse

# Seed & continuous student offer sources
CORE_STUDENT_OFFERS = [
    {
        "title": "GitHub Student Developer Pack (Copilot Pro + Cloud Credits)",
        "provider": "GitHub Education",
        "description": "Free access to GitHub Pro, Copilot Pro, Namecheap domains, DigitalOcean $200 credits, and 80+ developer tools for students.",
        "url": "https://education.github.com/pack",
        "original_price": 250.0,
        "discounted_price": 0.0,
        "expires_in_hours": 720,
    },
    {
        "title": "JetBrains All Products Pack - Student License",
        "provider": "JetBrains",
        "description": "Free 1-year renewable license for PyCharm Professional, IntelliJ IDEA Ultimate, WebStorm, and DataGrip for university students.",
        "url": "https://www.jetbrains.com/community/education/",
        "original_price": 289.0,
        "discounted_price": 0.0,
        "expires_in_hours": 36,  # Triggers expiring soon demo alert
    },
    {
        "title": "Figma Professional Education Plan",
        "provider": "Figma",
        "description": "Free Figma Professional & FigJam workspace with unlimited projects and team libraries for verified students.",
        "url": "https://www.figma.com/education/",
        "original_price": 144.0,
        "discounted_price": 0.0,
        "expires_in_hours": 500,
    },
    {
        "title": "Coursera Plus Campus & Machine Learning Specialization",
        "provider": "Coursera",
        "description": "50% student discount on Coursera Plus annual access including Stanford Machine Learning and Google Career Certificates.",
        "url": "https://www.coursera.org/courseraplus",
        "original_price": 399.0,
        "discounted_price": 199.0,
        "expires_in_hours": 24,  # Expiring soon
    },
    {
        "title": "Adobe Creative Cloud All Apps Student Edition",
        "provider": "Adobe",
        "description": "Over 60% student discount on Photoshop, Illustrator, Premiere Pro, and After Effects for eligible students.",
        "url": "https://www.adobe.com/creativecloud/buy/students.html",
        "original_price": 59.99,
        "discounted_price": 19.99,
        "expires_in_hours": 180,
    },
    {
        "title": "Microsoft Azure for Students ($100 Free Credit + Free Services)",
        "provider": "Microsoft",
        "description": "Start building AI, web apps, and cloud VMs with $100 Azure credits—no credit card required for students.",
        "url": "https://azure.microsoft.com/en-us/free/students/",
        "original_price": 100.0,
        "discounted_price": 0.0,
        "expires_in_hours": 900,
    },
]

# Dynamic live feed pool simulating continuous automated web discovery
LIVE_DISCOVERY_POOL = [
    {
        "title": "100 Days of Code: Python Pro Bootcamp (Student Scholarship Coupon)",
        "provider": "Udemy",
        "description": "Complete Python course covering automation, Flask, APIs, and data science. 100% off flash student coupon.",
        "url": "https://www.udemy.com/course/100-days-of-code/",
        "original_price": 94.99,
        "discounted_price": 0.0,
        "expires_in_hours": 20,
    },
    {
        "title": "Notion Plus Education Plan with AI Add-On Discount",
        "provider": "Notion",
        "description": "Free Notion Plus workspace for students with .edu email plus 50% off Notion AI note summarization.",
        "url": "https://www.notion.so/product/notion-for-education",
        "original_price": 96.0,
        "discounted_price": 0.0,
        "expires_in_hours": 360,
    },
    {
        "title": "DataCamp Student 50% Discount - Python, SQL & AI Track",
        "provider": "DataCamp",
        "description": "Interactive data science and machine learning courses discounted by 50% for students.",
        "url": "https://www.datacamp.com/pricing/student",
        "original_price": 149.0,
        "discounted_price": 74.50,
        "expires_in_hours": 40,
    },
    {
        "title": "CS50x: Introduction to Computer Science + Free Certificate Track",
        "provider": "edX / Harvard",
        "description": "Learn C, Python, SQL, and Web Development from Harvard University completely free.",
        "url": "https://cs50.harvard.edu/x/",
        "original_price": 199.0,
        "discounted_price": 0.0,
        "expires_in_hours": 720,
    },
    {
        "title": "AWS Academy & Generative AI Practitioner Course Bundle",
        "provider": "Amazon AWS",
        "description": "Free cloud architecture labs and Generative AI student certification prep course.",
        "url": "https://aws.amazon.com/education/awseducate/",
        "original_price": 150.0,
        "discounted_price": 0.0,
        "expires_in_hours": 30,
    },
    {
        "title": "Perplexity Pro Student Year Pass (AI Research Assistant)",
        "provider": "Perplexity",
        "description": "Discounted Pro AI academic search and citation assistant for university students.",
        "url": "https://www.perplexity.ai/",
        "original_price": 200.0,
        "discounted_price": 49.0,
        "expires_in_hours": 72,
    },
]

# Optional external RSS/HTML endpoints you can extend
EXTERNAL_RSS_FEEDS = [
    "https://www.freecodecamp.org/news/rss/",
]


def _make_hash(title: str, provider: str) -> str:
    return hashlib.sha256(f"{title.lower().strip()}::{provider.lower().strip()}".encode()).hexdigest()


def _scrape_external_feeds() -> list[dict]:
    """Attempts live RSS/HTML scraping for free/student-friendly courses; fails gracefully if offline."""
    discovered = []
    keywords = ("free", "course", "bootcamp", "student", "discount", "learn", "certification")
    try:
        with httpx.Client(timeout=5.0, follow_redirects=True) as client:
            for feed_url in EXTERNAL_RSS_FEEDS:
                resp = client.get(feed_url)
                if resp.status_code != 200:
                    continue
                soup = BeautifulSoup(resp.text, "xml")
                for item in soup.find_all("item")[:8]:
                    title = item.title.text.strip() if item.title else ""
                    link = item.link.text.strip() if item.link else feed_url
                    desc = BeautifulSoup(item.description.text if item.description else "", "html.parser").get_text(" ")[:280]
                    combined = f"{title} {desc}".lower()
                    if any(k in combined for k in keywords) and "course" in combined:
                        discovered.append({
                            "title": title[:190],
                            "provider": "freeCodeCamp",
                            "description": desc or "Free open-access programming course discovered via live RSS radar.",
                            "url": link,
                            "original_price": 49.0,
                            "discounted_price": 0.0,
                            "expires_in_hours": 168,
                        })
    except Exception:
        pass
    return discovered[:2]


def run_ml_offer_scan(db: Session, initial_seed: bool = False) -> dict:
    candidates = []
    if initial_seed:
        candidates.extend(CORE_STUDENT_OFFERS)
    else:
        # Pick 1-2 items from live discovery + live RSS scraper
        candidates.extend(random.sample(LIVE_DISCOVERY_POOL, k=min(2, len(LIVE_DISCOVERY_POOL))))
        candidates.extend(_scrape_external_feeds())

    newly_added_offers = []
    total_notifications = 0

    for raw in candidates:
        source_hash = _make_hash(raw["title"], raw["provider"])
        existing = db.query(Offer).filter(Offer.source_hash == source_hash).first()
        if existing:
            continue

        ml_meta = ml_classifier.classify(raw["title"], raw["description"])
        pricing = ml_classifier.parse_pricing(
            f"{raw['title']} {raw['description']}",
            orig=raw.get("original_price"),
            disc=raw.get("discounted_price"),
        )

        expires_at = None
        if raw.get("expires_in_hours"):
            expires_at = utc_now() + timedelta(hours=raw["expires_in_hours"])

        offer = Offer(
            source_hash=source_hash,
            title=raw["title"],
            provider=raw["provider"],
            description=raw["description"],
            url=raw["url"],
            offer_type=ml_meta["offer_type"],
            category=ml_meta["category"],
            original_price=pricing["original_price"],
            discounted_price=pricing["discounted_price"],
            discount_percent=pricing["discount_percent"],
            is_free=pricing["is_free"],
            is_student_only=True,
            ml_confidence=ml_meta["ml_confidence"],
            expires_at=expires_at,
            is_active=True,
        )
        db.add(offer)
        db.commit()
        db.refresh(offer)
        newly_added_offers.append(offer)

        total_notifications += notify_new_offer(db, offer)

    return {
        "scanned": len(candidates),
        "newly_added": len(newly_added_offers),
        "notifications_sent": total_notifications,
        "offers": newly_added_offers,
    }
    


def _fetch_url_metadata(url: str) -> dict:
    """Attempts to scrape title, description, and provider from a submitted offer webpage."""
    parsed = urlparse(url)
    domain = parsed.netloc.replace("www.", "")
    fallback_provider = domain.split(".")[0].title() if domain else "Web Source"
    meta = {"title": "", "description": "", "provider": fallback_provider, "fetched": False}
    try:
        headers = {"User-Agent": "Mozilla/5.0 (compatible; SONAR-ML-Radar/1.0)"}
        with httpx.Client(timeout=6.0, follow_redirects=True, headers=headers) as client:
            resp = client.get(url)
            if resp.status_code == 200 and "text/html" in resp.headers.get("content-type", ""):
                soup = BeautifulSoup(resp.text, "html.parser")
                og_title = soup.find("meta", property="og:title")
                title_tag = soup.title.string.strip() if soup.title and soup.title.string else ""
                meta["title"] = (og_title["content"].strip() if og_title and og_title.get("content") else title_tag)[:190]

                og_desc = soup.find("meta", property="og:description") or soup.find("meta", attrs={"name": "description"})
                if og_desc and og_desc.get("content"):
                    meta["description"] = og_desc["content"].strip()[:320]

                og_site = soup.find("meta", property="og:site_name")
                if og_site and og_site.get("content"):
                    meta["provider"] = og_site["content"].strip()[:80]
                meta["fetched"] = True
    except Exception:
        pass
    return meta


def analyze_and_ingest_submission(db: Session, payload: dict) -> dict:
    url = payload["url"].strip()
    scraped = _fetch_url_metadata(url)

    title = (payload.get("title") or scraped["title"] or "").strip()
    description = (payload.get("description") or scraped["description"] or "").strip()
    provider = (payload.get("provider") or scraped["provider"] or "Web Source").strip()

    if not title:
        title = f"Submitted Student Offer from {provider}"
    if not description:
        description = f"Student offer submitted from {url} for automated ML verification."

    ml_meta = ml_classifier.classify(title, description)
    pricing = ml_classifier.parse_pricing(
        f"{title} {description}",
        orig=payload.get("original_price"),
        disc=payload.get("discounted_price"),
    )
    judge = ml_classifier.judge_offer_legitimacy(
        url=url,
        title=title,
        description=description,
        original_price=pricing["original_price"],
        discounted_price=pricing["discounted_price"],
    )

    source_hash = _make_hash(title, provider)
    duplicate = db.query(Offer).filter((Offer.source_hash == source_hash) | (Offer.url == url)).first()

    published_offer = None
    notifications_sent = 0

    if duplicate:
        verdict = "DUPLICATE_EXISTS"
        published_offer = duplicate
        judge["signals"].append({
            "label": "Deduplication Check",
            "status": "warn",
            "detail": "This offer or URL is already live in the SONAR index.",
        })
    elif not judge["is_legit"]:
        verdict = "REJECTED_UNSAFE"
    else:
        verdict = "VERIFIED_PUBLISHED"
        expires_at = None
        if payload.get("expires_in_hours"):
            expires_at = utc_now() + timedelta(hours=int(payload["expires_in_hours"]))

        offer = Offer(
            source_hash=source_hash,
            title=title[:200],
            provider=provider[:100],
            description=description,
            url=url,
            offer_type=ml_meta["offer_type"],
            category=ml_meta["category"],
            original_price=pricing["original_price"],
            discounted_price=pricing["discounted_price"],
            discount_percent=pricing["discount_percent"],
            is_free=pricing["is_free"],
            is_student_only=True,
            ml_confidence=ml_meta["ml_confidence"],
            expires_at=expires_at,
            is_active=True,
        )
        db.add(offer)
        db.commit()
        db.refresh(offer)
        published_offer = offer
        notifications_sent = notify_new_offer(db, offer)

    return {
        "verdict": verdict,
        "scraped_from_url": scraped["fetched"],
        "extracted_title": title,
        "extracted_provider": provider,
        "is_legit": judge["is_legit"],
        "legitimacy_score": judge["legitimacy_score"],
        "ml_legit_probability": judge["ml_legit_probability"],
        "offer_type": ml_meta["offer_type"],
        "category": ml_meta["category"],
        "ml_confidence": ml_meta["ml_confidence"],
        "pricing": pricing,
        "signals": judge["signals"],
        "published_offer": published_offer,
        "notifications_sent": notifications_sent,
    }