"""Offline tests. Network engines are patched ONLY inside tests; the app never serves fake data."""
import asyncio, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ["DATABASE_PATH"] = os.path.join(tempfile.mkdtemp(), "t.db")
from fastapi.testclient import TestClient
import main, config
from engines import google_factcheck, evidence_ai
from services.result_aggregator import aggregate, classify_rating

H = {"X-Client-Id": "test-client-1234"}
EV = [{"id": 1, "title": "Test", "url": "https://en.wikipedia.org/wiki/Test", "text": "Islamabad is the capital city of Pakistan, located in the Potohar Plateau."}]
OKEV = {"status": "ok", "label": "SUPPORTED", "quote": "q", "source_title": "T", "source_url": "u", "reason": "r"}
NONE = {"status": "no_match"}

def test_rating_classes():
    assert classify_rating("Pants on Fire") == "false" and classify_rating("Not true") == "false"
    assert classify_rating("Partly False") == "mixed" and classify_rating("Mostly True") == "true"

def test_no_match_is_never_fake():
    assert aggregate({"status": "no_match", "results": []}, NONE, {"status": "ok", "label": "fake"})["verdict"] == "UNVERIFIED"

def test_any_single_source_can_verify():
    assert aggregate({"results": []}, OKEV, {})["verdict"] == "AUTHENTIC"
    assert aggregate({"results": [{"relevance": .9, "rating": "True"}]}, NONE, {})["verdict"] == "AUTHENTIC"

def test_conflict_is_unverified():
    g = {"results": [{"relevance": .9, "rating": "False"}]}
    assert aggregate(g, OKEV, {})["verdict"] == "UNVERIFIED"

def test_false_review_is_fake():
    assert aggregate({"results": [{"relevance": .8, "rating": "False"}]}, NONE, {})["verdict"] == "FAKE"

def test_quote_must_exist_in_evidence():
    good = {"label": "SUPPORTED", "evidence_id": 1, "quote": "Islamabad is the capital city of Pakistan", "reason": "x"}
    assert evidence_ai._validate(good, EV)["label"] == "SUPPORTED"
    fake = dict(good, quote="Islamabad is the largest city in the whole world")
    r = evidence_ai._validate(fake, EV)
    assert r["label"] == "NOT_ENOUGH_INFO" and r.get("rejected")
    assert evidence_ai._validate(dict(good, evidence_id=9), EV)["label"] == "NOT_ENOUGH_INFO"

def test_evidence_engine_flow(monkeypatch):
    monkeypatch.setattr(config, "GEMINI_API_KEY", "x")
    async def wiki(c, q): return EV
    async def gem(c, claim, ev): return {"label": "SUPPORTED", "evidence_id": 1, "quote": "Islamabad is the capital city of Pakistan", "reason": "ok"}
    monkeypatch.setattr(evidence_ai, "_wiki_search", wiki); monkeypatch.setattr(evidence_ai, "_ask_gemini", gem)
    evidence_ai._cache.clear()
    r = asyncio.run(evidence_ai.run("Islamabad is the capital of Pakistan"))
    assert r["status"] == "ok" and r["label"] == "SUPPORTED" and r["source_url"]

def test_api_end_to_end_with_failed_services(monkeypatch):
    async def down(*a, **k): raise RuntimeError("offline")
    monkeypatch.setattr(google_factcheck, "run", down); monkeypatch.setattr(evidence_ai, "run", down)
    with TestClient(main.app) as c:
        assert c.post("/api/verify", json={"text": "hi"}, headers=H).status_code == 422
        assert c.post("/api/verify", json={"url": "ftp://x"}, headers=H).status_code == 422
        txt = "The government announced on Monday that all schools in the capital will close for two weeks because of heavy smog, officials said. " * 2
        r = c.post("/api/verify", json={"text": txt}, headers=H)
        assert r.status_code == 200, r.text
        j = r.json()
        assert j["verdict"] == "UNVERIFIED" and j["engines"]["ml"]["status"] == "ok"
        assert len(c.get("/api/history", headers=H).json()) == 1
        assert c.get(f"/api/history/{j['id']}", headers={"X-Client-Id": "someone-else-99"}).status_code == 404
        assert c.delete("/api/history", headers=H).json()["deleted"] == 1


def test_feedback_is_anonymous_and_validated(monkeypatch):
    good = {"navigation": 5, "clarity": 4, "steps": 5, "sources": 3, "confidence": 4, "comment": "Clear steps."}
    with TestClient(main.app) as c:
        assert c.post("/api/feedback", json=dict(good, clarity=7)).status_code == 422
        assert c.post("/api/feedback", json=good).json() == {"ok": True}
        assert c.get("/api/feedback/export?token=x").status_code == 404
        monkeypatch.setattr(config, "FEEDBACK_EXPORT_TOKEN", "secret-token")
        assert c.get("/api/feedback/export?token=wrong").status_code == 404
        r = c.get("/api/feedback/export?token=secret-token")
        assert r.status_code == 200 and "Clear steps." in r.text and "text/csv" in r.headers["content-type"]
