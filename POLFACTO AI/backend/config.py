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
FEEDBACK_EXPORT_TOKEN = os.getenv("FEEDBACK_EXPORT_TOKEN", "").strip()
# Wikimedia asks every client to identify itself with a contact URL or email in the User-Agent.
APP_CONTACT = os.getenv("APP_CONTACT", "https://polfacto-ai-frontend.vercel.app").strip()
XAI_API_KEY = os.getenv("XAI_API_KEY", "").strip()
GROK_MODEL = os.getenv("GROK_MODEL", "grok-4.7").strip()
# "true": Grok searches the web and returns articles; falls back to Wikipedia passages if that fails.
GROK_USE_SEARCH = os.getenv("GROK_USE_SEARCH", "true").strip().lower() in ("1", "true", "yes")
# Safety cap so a busy day cannot empty your prepaid xAI credits (resets each UTC day or on restart).
MAX_AI_CHECKS_PER_DAY = int(os.getenv("MAX_AI_CHECKS_PER_DAY", "200"))

# ---- AI reader: "gemini" (free tier available) or "grok" (paid prepaid credits)
AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini").strip().lower()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
# Comma-separated; if the first model is out of quota or retired, the next one is tried.
GEMINI_MODELS = [m.strip() for m in os.getenv("GEMINI_MODELS", "gemini-3.5-flash-lite,gemini-3.5-flash").split(",") if m.strip()]
# ---- Web search for evidence: "auto" picks Tavily (free key, no card) then Brave (card needed); "none" = Wikipedia only
SEARCH_PROVIDER = os.getenv("SEARCH_PROVIDER", "auto").strip().lower()
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "").strip()
BRAVE_API_KEY = os.getenv("BRAVE_API_KEY", "").strip()
