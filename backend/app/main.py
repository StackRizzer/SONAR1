from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler
from app.routers import auth_router, offers_router, dashboard_router, ml_router

from app.database import Base, engine, SessionLocal
from app.config import SCAN_INTERVAL_MINUTES
from app.ml.scraper import run_ml_offer_scan
from app.services.notifier import check_expiring_offers
from app.routers import auth_router, offers_router, dashboard_router
from app.routers import auth_router, offers_router, dashboard_router, ml_router, ulta_router


def scheduled_radar_job():
    db = SessionLocal()
    try:
        run_ml_offer_scan(db, initial_seed=False)
        check_expiring_offers(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        run_ml_offer_scan(db, initial_seed=True)
        check_expiring_offers(db)
    finally:
        db.close()

    scheduler = BackgroundScheduler()
    scheduler.add_job(scheduled_radar_job, "interval", minutes=SCAN_INTERVAL_MINUTES, id="sonar_ml_scan")
    scheduler.start()
    try:
        yield
    finally:
        scheduler.shutdown()


app = FastAPI(
    title="SONAR API - Student Offer & Notification Automated Radar",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(offers_router.router)
app.include_router(dashboard_router.router)
app.include_router(ml_router.router)
app.include_router(ulta_router.router)


@app.get("/api/health")
def health():
    return {"status": "online", "service": "SONAR"}