# SONAR — Student Offer & Notification Automated Radar

**Engineered by PROJECT:ULTA**

**SONAR** is a full-stack, machine-learning-powered platform that continuously discovers, classifies, verifies, and tracks free and discounted student courses, developer tools, and campus amenities in real time—complete with live savings telemetry, expiration alerts, a personal student dashboard, an interactive **ML Engine** submission console, and **ULTA**, an intelligent AI student assistant.

---

## Key Features

### 1. Continuous ML Radar & Value Extraction

- **Automated Classification**: Uses `scikit-learn` (`TfidfVectorizer` with 1–2 n-grams + `LogisticRegression`) to categorize offers into **Courses**, **Developer Tools**, and **Amenities** across 5 technical/academic domains (`Programming`, `AI & Data Science`, `Cloud & DevTools`, `Design & Creative`, `Productivity`).
- **Live Pricing & Real Savings**: Automatically parses retail price vs. student price, computes discount percentages, and tracks total live monetary value available across the platform.
- **Background Scheduling**: `APScheduler` periodically scans configured feeds and RSS sources, deduplicates via `SHA-256` hashing, and automatically adds new verified deals.

### 2. Interactive ML Engine & Auto-Publisher

- Transparent **4-Stage Pipeline Explorer** showing live model telemetry (vocabulary size, verification threshold, trusted hosts).
- **Submit Any Offer URL**: Users can submit a free or discounted course URL they found online. SONAR scrapes page metadata (`httpx` + `BeautifulSoup`), classifies it, and runs an **ML Legitimacy Judge (0–100 score)**:
  - `+20` HTTPS & valid domain (`+5` HTTP)
  - `+30` Trusted academic/tech domain whitelist (`.edu`, `.ac.*`, 27+ verified providers)
  - `+35` ML Anti-Spam LogisticRegression classifier (`>= 65%` legit probability)
  - `+10` Red-flag keyword scan (`-45` & instant block for cracked/pirated/scam terms)
  - `+5` Pricing consistency check
- Offers scoring **`>= 60/100`** with zero red flags are **automatically published** to SONAR and trigger user notifications.

### 3. ULTA AI Assistant

- Built-in intelligent student guide (`ULTA`) backed by live SQLite data + TF-IDF cosine similarity retrieval.
- Answers student questions on free courses, `.edu` / student ID verification alternatives, expiring deals, and wishlist setup.
- Provides precise, telemetry-backed technical answers about SONAR's ML Engine architecture, scoring math, confidence calculation, and scraping/deduplication pipeline.

### 4. Student Dashboard & Notification System

- **My Tracked Courses & Tools**: Track claimed items as `Saved`, `Enrolled`, or `Completed` with total personal savings calculated automatically.
- **Wishlist & Keyword Watchers**: Bookmark specific offers or add custom keyword alerts (e.g., `Python`, `AWS`, `Figma`, with optional _Free Only_ filter) to get notified the moment a matching deal drops.
- **Smart Alerts**: Real-time notification bell and alert log for `NEW_FREE`, `NEW_DISCOUNT`, `WISHLIST_MATCH`, and `EXPIRING_SOON` (`< 48 hours` remaining).

### 5. Minimal Futuristic UI & Cross-Device Responsiveness

- Built with **React + Vite + Tailwind CSS**, using `Space Grotesk`, `Inter`, and `JetBrains Mono` typography.
- **Dark Mode default** with instant Light/Dark theme toggle.
- Dynamic **Typewriter** radar readout, quick category filter pills (`All Offers`, `Courses`, `Developer Tools`, `Amenity`, `AI & Data`, `Design`, `Free Only`, `Expiring Soon`), sorting, live countdown timers, and mobile-first responsive layout (including a full-screen mobile chat sheet for ULTA AI).

---

## Project Structure

```text
SONAR/
├── README.md
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py
│       ├── main.py                  # FastAPI entrypoint, CORS, lifespan & APScheduler
│       ├── config.py                # Environment & app configuration
│       ├── database.py              # SQLAlchemy engine & session management
│       ├── models.py                # User, Offer, WishlistItem, UserCourse, Notification
│       ├── schemas.py               # Pydantic v2 request/response schemas
│       ├── auth.py                  # JWT + bcrypt authentication
│       ├── ml/
│       │   ├── __init__.py
│       │   ├── classifier.py        # 3-model TF-IDF + LogisticRegression & Legitimacy Judge
│       │   └── scraper.py           # Continuous gatherer, RSS scraper & URL submission analyzer
│       ├── services/
│       │   ├── __init__.py
│       │   ├── notifier.py          # Wishlist matcher, new-offer & expiring-soon alerts
│       │   └── ulta_ai.py           # ULTA AI RAG + intent NLU & ML Engine Q&A engine
│       └── routers/
│           ├── __init__.py
│           ├── auth_router.py       # /api/auth/*
│           ├── offers_router.py     # /api/offers/*
│           ├── dashboard_router.py  # /api/dashboard/*
│           ├── ml_router.py         # /api/ml/*
│           └── ulta_router.py       # /api/ulta/*
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── OfferCard.jsx
        │   ├── NotificationBell.jsx
        │   ├── TypewriterText.jsx
        │   └── UltaAssistant.jsx
        └── pages/
            ├── HomePage.jsx
            ├── MLEnginePage.jsx
            ├── DashboardPage.jsx
            └── AuthPage.jsx
```

---

## Tech Stack

| Layer                | Technologies                                                                        |
| :------------------- | :---------------------------------------------------------------------------------- |
| **Frontend**         | React 18, Vite 6, Tailwind CSS 3, Lucide Icons                                      |
| **Backend**          | Python, FastAPI, Uvicorn, Pydantic v2, APScheduler                                  |
| **Machine Learning** | scikit-learn (`TfidfVectorizer`, `LogisticRegression`, `cosine_similarity`), Joblib |
| **Scraping**         | HTTPX, BeautifulSoup4                                                               |
| **Database & Auth**  | SQLAlchemy 2.0, SQLite (PostgreSQL-ready), PyJWT, bcrypt                            |

---

## Getting Started

### Prerequisites

- **Python 3.10 – 3.14**
- **Node.js 18+** and **npm**

---

### 1. Backend Setup (`SONAR/backend`)

```bash
cd SONAR/backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (Command Prompt):**
  ```bat
  venv\Scripts\activate.bat
  ```
- **Windows (PowerShell):**
  If script execution is restricted, allow local scripts for your user first:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  venv\Scripts\activate
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

Install dependencies and run the FastAPI server:

```bash
pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- Backend runs at: `http://localhost:8000`
- Interactive API docs (Swagger UI): `http://localhost:8000/docs`

---

### 2. Frontend Setup (`SONAR/frontend`)

Open a new terminal window:

```bash
cd SONAR/frontend
npm install
npm run dev
```

- Frontend runs at: `http://localhost:5173`

---

## API Overview

| Endpoint                       | Method                  | Description                                                                             |
| :----------------------------- | :---------------------- | :-------------------------------------------------------------------------------------- |
| `/api/auth/register`           | `POST`                  | Register a student account & receive JWT                                                |
| `/api/auth/login`              | `POST`                  | Login & receive JWT                                                                     |
| `/api/offers`                  | `GET`                   | List offers with `offer_type`, `category`, `pricing`, `expiring_soon`, `search`, `sort` |
| `/api/offers/stats`            | `GET`                   | Live metrics (total value saved, free count, expiring count)                            |
| `/api/offers/scan`             | `POST`                  | Trigger an on-demand ML radar scan                                                      |
| `/api/ml/info`                 | `GET`                   | Live ML model architecture, vocabulary size & thresholds                                |
| `/api/ml/evaluate`             | `POST`                  | Submit a URL/offer for ML classification, legitimacy scoring & auto-publish             |
| `/api/ulta/chat`               | `POST`                  | Chat with ULTA AI for course advice or ML Engine Q&A                                    |
| `/api/dashboard/courses`       | `GET/POST/PATCH/DELETE` | Manage tracked courses & tools                                                          |
| `/api/dashboard/wishlist`      | `GET/POST/DELETE`       | Manage saved offers & keyword alerts                                                    |
| `/api/dashboard/notifications` | `GET`                   | Fetch user alerts (`EXPIRING_SOON`, `WISHLIST_MATCH`, `NEW_FREE`, etc.)                 |

---

## Configuration (Optional Environment Variables)

| Variable              | Default                | Description                                                |
| :-------------------- | :--------------------- | :--------------------------------------------------------- |
| `SONAR_SECRET_KEY`    | dev secret             | JWT signing key (set a strong random string in production) |
| `SONAR_DATABASE_URL`  | `sqlite:///./sonar.db` | Database connection string (supports PostgreSQL URLs)      |
| `SONAR_SCAN_INTERVAL` | `10`                   | Background ML radar scan interval in minutes               |

---

## License & Ownership

Built and maintained by **PROJECT:ULTA**.
