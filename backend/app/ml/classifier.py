import os
import re
from urllib.parse import urlparse
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
TYPE_MODEL_PATH = os.path.join(MODEL_DIR, "offer_type_model_v2.joblib")
CAT_MODEL_PATH = os.path.join(MODEL_DIR, "category_model_v2.joblib")
LEGIT_MODEL_PATH = os.path.join(MODEL_DIR, "legitimacy_model_v2.joblib")

TRAINING_SAMPLES = [
    # Courses
    ("Complete Python Bootcamp Zero to Hero Programming Course", "course", "Programming"),
    ("CS50 Introduction to Computer Science Harvard Online Course", "course", "Programming"),
    ("Full Stack React and TypeScript Web Development Masterclass", "course", "Programming"),
    ("Machine Learning Specialization Andrew Ng Deep Learning AI", "course", "AI & Data Science"),
    ("Data Science Bootcamp Pandas Scikit Learn Neural Networks", "course", "AI & Data Science"),
    ("Prompt Engineering and Generative AI for Developers Course", "course", "AI & Data Science"),
    ("AWS Academy and Generative AI Practitioner Course Bundle", "course", "Cloud & DevTools"),
    ("Docker and Kubernetes DevOps Engineering Crash Course", "course", "Cloud & DevTools"),
    ("UI UX Design Fundamentals Figma Prototyping Bootcamp", "course", "Design & Creative"),
    ("100 Days of Code Python Pro Bootcamp Student Scholarship", "course", "Programming"),

    # Developer Tools
    ("GitHub Student Developer Pack Free Pro Copilot Domains", "developer_tool", "Cloud & DevTools"),
    ("JetBrains All Products Pack Free Student License IntelliJ PyCharm", "developer_tool", "Cloud & DevTools"),
    ("Microsoft Azure for Students Free Cloud Credits VMs", "developer_tool", "Cloud & DevTools"),
    ("AWS Educate Cloud Credits CLI SDK Sandbox Environment", "developer_tool", "Cloud & DevTools"),
    ("DigitalOcean and Namecheap Free Domain SSL Hosting for Developers", "developer_tool", "Cloud & DevTools"),
    ("Figma Professional Education Plan Prototyping Dev Mode Workspace", "developer_tool", "Design & Creative"),

    # Amenities
    ("Canva Pro for Education Free Campus Design Suite", "amenity", "Design & Creative"),
    ("Adobe Creative Cloud 60 Percent Student Discount Membership", "amenity", "Design & Creative"),
    ("Notion Plus Education Plan Free Unlimited Blocks AI Discount", "amenity", "Productivity"),
    ("Microsoft 365 Education Free Office Word Excel PowerPoint", "amenity", "Productivity"),
    ("Spotify Premium Student Half Price Discount with Hulu", "amenity", "Productivity"),
    ("Perplexity Pro Student Year Pass AI Research Assistant", "amenity", "AI & Data Science"),
    ("Grammarly Education Writing Assistant Student Discount", "amenity", "Productivity"),
]

# Legitimate vs Scam/Spam training corpus for the ML Judge
LEGITIMACY_SAMPLES = [
    ("Official GitHub Student Developer Pack verified university email free pro license", "legit"),
    ("Coursera Plus annual student discount machine learning certificate course", "legit"),
    ("Harvard CS50x free computer science course open enrollment edX", "legit"),
    ("JetBrains PyCharm IntelliJ free educational license for students and faculty", "legit"),
    ("Figma Education free workspace for verified campus students", "legit"),
    ("Microsoft Azure for students $100 cloud credit no credit card required", "legit"),
    ("Notion Plus education plan free for university students", "legit"),
    ("freeCodeCamp full stack web development certification curriculum", "legit"),
    ("Udemy Python bootcamp 100 percent off instructor scholarship coupon", "legit"),
    ("MIT OpenCourseWare introduction to algorithms free lecture notes", "legit"),
    ("Claim free iPhone and $500 gift card send whatsapp telegram message now", "spam"),
    ("Download cracked Adobe Photoshop keygen activation patch free bypass", "spam"),
    ("Urgent verify bank credit card PIN to unlock free student bitcoin bonus", "spam"),
    ("Guaranteed passive income crypto bot pay $10 fee to get free course", "spam"),
    ("Click shady link win instant cash prize no verification required", "spam"),
    ("Pirated paid courses mega dump torrent link free crack software", "spam"),
    ("Wire transfer processing fee required for free scholarship grant", "spam"),
    ("DM on Telegram for hacked Netflix Spotify lifetime account cheap", "spam"),
]

TRUSTED_DOMAINS = {
    "github.com", "education.github.com", "coursera.org", "edx.org", "udemy.com",
    "jetbrains.com", "figma.com", "microsoft.com", "azure.microsoft.com",
    "aws.amazon.com", "adobe.com", "notion.so", "canva.com", "datacamp.com",
    "freecodecamp.org", "khanacademy.org", "codecademy.com", "harvard.edu",
    "mit.edu", "stanford.edu", "perplexity.ai", "spotify.com", "google.com",
    "cloud.google.com", "kaggle.com", "huggingface.co", "deeplearning.ai",
}

RED_FLAG_KEYWORDS = [
    "cracked", "keygen", "pirated", "torrent", "wire transfer", "gift card",
    "whatsapp", "telegram", "crypto giveaway", "bitcoin", "bank pin", "ssn",
    "hacked account", "lifetime crack",
]


class OfferMLClassifier:
    def __init__(self):
        self.type_pipeline = self._load_or_train(TYPE_MODEL_PATH, TRAINING_SAMPLES, target_idx=1)
        self.cat_pipeline = self._load_or_train(CAT_MODEL_PATH, TRAINING_SAMPLES, target_idx=2)
        self.legit_pipeline = self._load_or_train(LEGIT_MODEL_PATH, LEGITIMACY_SAMPLES, target_idx=1)

    def _load_or_train(self, path: str, samples: list, target_idx: int) -> Pipeline:
        if os.path.exists(path):
            return joblib.load(path)

        texts = [item[0] for item in samples]
        labels = [item[target_idx] for item in samples]

        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), stop_words="english")),
            ("clf", LogisticRegression(C=3.0, max_iter=500)),
        ])
        pipeline.fit(texts, labels)
        joblib.dump(pipeline, path)
        return pipeline

    def get_model_info(self) -> dict:
        type_vocab = len(self.type_pipeline.named_steps["tfidf"].vocabulary_)
        legit_vocab = len(self.legit_pipeline.named_steps["tfidf"].vocabulary_)
        return {
            "architecture": "TF-IDF Vectorizer (1-2 n-grams) + L2 LogisticRegression",
            "classifiers": [
                "Offer Type Classifier (course | developer_tool | amenity)",
                "Topic Category Classifier (5 academic/tech domains)",
                "Legitimacy & Anti-Spam Judge (legit | spam)",
            ],
            "vocabulary_size": type_vocab + legit_vocab,
            "training_samples": len(TRAINING_SAMPLES) + len(LEGITIMACY_SAMPLES),
            "verification_threshold": 60,
            "trusted_domains_count": len(TRUSTED_DOMAINS),
        }

    def classify(self, title: str, description: str) -> dict:
        text = f"{title} {description}".strip()
        offer_type = self.type_pipeline.predict([text])[0]
        type_conf = float(max(self.type_pipeline.predict_proba([text])[0]))

        category = self.cat_pipeline.predict([text])[0]
        cat_conf = float(max(self.cat_pipeline.predict_proba([text])[0]))

        confidence = round((type_conf + cat_conf) / 2.0, 2)
        return {
            "offer_type": offer_type,
            "category": category,
            "ml_confidence": confidence,
        }

    @staticmethod
    def parse_pricing(raw_text: str, orig: float = None, disc: float = None) -> dict:
        text_lower = raw_text.lower()
        original_price = orig if orig is not None else 0.0
        discounted_price = disc if disc is not None else 0.0

        if original_price == 0.0:
            prices = [float(p) for p in re.findall(r"\$(\d+(?:\.\d{1,2})?)", raw_text)]
            if len(prices) >= 2:
                original_price = max(prices)
                discounted_price = min(prices)
            elif len(prices) == 1:
                original_price = prices[0]

        if "free" in text_lower or "100% off" in text_lower:
            if disc is None:
                discounted_price = 0.0

        is_free = discounted_price == 0.0 and original_price > 0.0
        if original_price > 0:
            discount_percent = round(((original_price - discounted_price) / original_price) * 100)
        else:
            discount_percent = 100 if "free" in text_lower else 0
            is_free = "free" in text_lower

        return {
            "original_price": round(original_price, 2),
            "discounted_price": round(discounted_price, 2),
            "discount_percent": max(0, min(100, int(discount_percent))),
            "is_free": is_free,
        }

    def judge_offer_legitimacy(
        self, url: str, title: str, description: str, original_price: float, discounted_price: float
    ) -> dict:
        signals = []
        score = 0
        combined = f"{title} {description} {url}".lower()

        # 1. URL & Protocol Check
        parsed = urlparse(url.strip())
        domain = parsed.netloc.lower().replace("www.", "")
        if parsed.scheme == "https" and domain:
            score += 20
            signals.append({"label": "HTTPS & Valid Domain", "status": "pass", "detail": f"Secured via HTTPS ({domain})"})
        elif parsed.scheme == "http" and domain:
            score += 5
            signals.append({"label": "Unencrypted HTTP", "status": "warn", "detail": f"Domain {domain} does not enforce HTTPS"})
        else:
            signals.append({"label": "Invalid URL", "status": "fail", "detail": "URL format could not be verified"})

        # 2. Trusted Provider / Academic Domain Check
        is_trusted_domain = any(domain == d or domain.endswith(f".{d}") for d in TRUSTED_DOMAINS) or domain.endswith(".edu") or ".ac." in domain
        if is_trusted_domain:
            score += 30
            signals.append({"label": "Trusted Education/Tech Provider", "status": "pass", "detail": f"{domain} matches known academic or developer domain"})
        else:
            score += 10
            signals.append({"label": "Unlisted Domain", "status": "warn", "detail": f"{domain or 'Unknown'} is not on the core whitelist — relying on NLP content analysis"})

        # 3. ML Anti-Spam / Legitimacy Probability
        classes = list(self.legit_pipeline.classes_)
        probs = self.legit_pipeline.predict_proba([f"{title} {description}"])[0]
        legit_prob = float(probs[classes.index("legit")])
        if legit_prob >= 0.65:
            score += 35
            signals.append({"label": "ML Legitimacy Classifier", "status": "pass", "detail": f"{round(legit_prob * 100)}% probability of authentic educational/student offer"})
        elif legit_prob >= 0.45:
            score += 15
            signals.append({"label": "ML Legitimacy Classifier", "status": "warn", "detail": f"Borderline ML confidence ({round(legit_prob * 100)}%)"})
        else:
            signals.append({"label": "ML Anti-Spam Alert", "status": "fail", "detail": f"Text resembles spam/scam patterns ({round(legit_prob * 100)}% legit probability)"})

        # 4. Red Flag Token Scan
        found_flags = [kw for kw in RED_FLAG_KEYWORDS if kw in combined]
        if found_flags:
            score -= 45
            signals.append({"label": "Red-Flag Scan", "status": "fail", "detail": f"Detected high-risk terms: {', '.join(found_flags)}"})
        else:
            score += 10
            signals.append({"label": "Red-Flag Scan", "status": "pass", "detail": "Zero pirated, crypto-scam, or phishing keywords detected"})

        # 5. Pricing Consistency Check
        if discounted_price < 0 or original_price < 0 or (original_price > 0 and discounted_price > original_price):
            score -= 20
            signals.append({"label": "Pricing Consistency", "status": "fail", "detail": "Discounted price exceeds original value or is negative"})
        else:
            score += 5
            signals.append({"label": "Pricing Consistency", "status": "pass", "detail": "Extracted pricing and savings ratio are mathematically valid"})

        score = max(0, min(100, score))
        is_legit = score >= 60 and not found_flags

        return {
            "is_legit": is_legit,
            "legitimacy_score": score,
            "ml_legit_probability": round(legit_prob, 2),
            "signals": signals,
        }


ml_classifier = OfferMLClassifier()