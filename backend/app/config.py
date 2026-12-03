import os

SECRET_KEY = os.getenv("SONAR_SECRET_KEY", "sonar-dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days
DATABASE_URL = os.getenv("SONAR_DATABASE_URL", "sqlite:///./sonar.db")
SCAN_INTERVAL_MINUTES = int(os.getenv("SONAR_SCAN_INTERVAL", "10"))
EXPIRING_THRESHOLD_HOURS = 48