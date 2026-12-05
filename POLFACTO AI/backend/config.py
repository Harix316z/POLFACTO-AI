"""Central settings. All secrets come from environment variables (.env locally)."""
import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).parent
load_dotenv(BASE_DIR.parent / ".env")
load_dotenv(BASE_DIR / ".env")

GOOGLE_FACTCHECK_API_KEY = os.getenv("GOOGLE_FACTCHECK_API_KEY", "").strip()
ALLOWED_ORIGINS = [o.strip().rstrip("/") for o in os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
DATABASE_PATH = os.getenv("DATABASE_PATH", str(BASE_DIR / "factora.db"))
MODEL_PATH = os.getenv("MODEL_PATH", str(BASE_DIR / "models" / "fake_news_model.joblib"))
RATE_LIMIT_PER_MINUTE = int(os.getenv("RATE_LIMIT_PER_MINUTE", "10"))
REQUEST_TIMEOUT = float(os.getenv("REQUEST_TIMEOUT", "20"))
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
FEEDBACK_EXPORT_TOKEN = os.getenv("FEEDBACK_EXPORT_TOKEN", "").strip()
# "true": Gemini searches the web with Google Search and returns articles; falls back to Wikipedia if that fails.
GEMINI_USE_SEARCH = os.getenv("GEMINI_USE_SEARCH", "true").strip().lower() in ("1", "true", "yes")
# Wikimedia asks every client to identify itself with a contact URL or email in the User-Agent.
APP_CONTACT = os.getenv("APP_CONTACT", "https://polfacto-ai-frontend.vercel.app").strip()
