"""Offline tests. Network calls are patched ONLY inside tests; the app never serves fake data."""
import asyncio, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ["DATABASE_PATH"] = os.path.join(tempfile.mkdtemp(), "t.db")
import httpx
from fastapi.testclient import TestClient
import main, config
from engines import google_factcheck, evidence_ai
from services.result_aggregator import aggregate, classify_rating

H = {"X-Client-Id": "test-client-1234"}
EV = [{"id": 1, "title": "Test", "url": "https://en.wikipedia.org/wiki/Test", "text": "Islamabad is the capital city of Pakistan, located in the Potohar Plateau."}]
WEB = [{"id": 1, "title": "Dawn", "url": "https://www.dawn.com/news/1", "text": "Parliament passed the Example Bill on Monday evening after a long debate."},
       {"id": 2, "title": "Reuters", "url": "https://www.reuters.com/a", "text": "The Example Bill was passed by parliament on Monday, officials said."}]
OKEV = {"status": "ok", "label": "SUPPORTED", "quote": "q", "source_title": "T", "source_url": "u", "reason": "r"}
NONE = {"status": "no_match"}

def err(code, host):
    req = httpx.Request("POST", f"https://{host}/x")
    return httpx.HTTPStatusError(str(code), request=req, response=httpx.Response(code, request=req))

def setup(monkeypatch, provider="gemini", search="none", grok_search=False):
    monkeypatch.setattr(config, "AI_PROVIDER", provider); monkeypatch.setattr(config, "GEMINI_API_KEY", "x"); monkeypatch.setattr(config, "XAI_API_KEY", "x")
    monkeypatch.setattr(config, "SEARCH_PROVIDER", search); monkeypatch.setattr(config, "GROK_USE_SEARCH", grok_search)
    monkeypatch.setattr(config, "MAX_AI_CHECKS_PER_DAY", 100)
    evidence_ai._cache.clear(); evidence_ai._budget.update(day="", n=0)

# ---------- verdict logic
def test_rating_classes():
    assert classify_rating("Pants on Fire") == "false" and classify_rating("Not true") == "false"
    assert classify_rating("Partly False") == "mixed" and classify_rating("Mostly True") == "true"

def test_no_match_is_never_fake():
    assert aggregate({"status": "no_match", "results": []}, NONE, {"status": "ok", "label": "fake"})["verdict"] == "UNVERIFIED"

def test_any_single_source_can_verify():
    assert aggregate({"results": []}, OKEV, {})["verdict"] == "AUTHENTIC"
    assert aggregate({"results": [{"relevance": .9, "rating": "True"}]}, NONE, {})["verdict"] == "AUTHENTIC"

def test_conflict_is_unverified():
    assert aggregate({"results": [{"relevance": .9, "rating": "False"}]}, OKEV, {})["verdict"] == "UNVERIFIED"

def test_false_review_is_fake():
    assert aggregate({"results": [{"relevance": .8, "rating": "False"}]}, NONE, {})["verdict"] == "FAKE"

# ---------- quote and source checks
def test_quote_must_exist_in_evidence():
    good = {"label": "SUPPORTED", "evidence_id": 1, "quote": "Islamabad is the capital city of Pakistan", "reason": "x"}
    assert evidence_ai._validate(good, EV)["label"] == "SUPPORTED"
    r = evidence_ai._validate(dict(good, quote="Islamabad is the largest city in the whole world"), EV)
    assert r["label"] == "NOT_ENOUGH_INFO" and r.get("rejected")
    assert evidence_ai._validate(dict(good, evidence_id=9), EV)["label"] == "NOT_ENOUGH_INFO"

def test_web_evidence_needs_two_websites():
    q = "Parliament passed the Example Bill on Monday"
    two = {"label": "SUPPORTED", "evidence_id": 1, "evidence_ids": [1, 2], "quote": q, "reason": "r"}
    assert evidence_ai._validate(two, WEB)["label"] == "SUPPORTED"
    assert evidence_ai._validate(dict(two, evidence_ids=[1]), WEB)["label"] == "NOT_ENOUGH_INFO"

def test_parse_json_tolerates_extra_text():
    assert evidence_ai._parse_json('Here:\n```json\n{"label": "SUPPORTED", "reason": "x"}\n```')["label"] == "SUPPORTED"

# ---------- engine flows
def test_reader_with_wikipedia_only(monkeypatch):
    setup(monkeypatch)
    async def wiki(c, q): return [{k: v for k, v in EV[0].items() if k != "id"}]
    async def llm(c, s, u): return json.dumps({"label": "SUPPORTED", "evidence_id": 1, "evidence_ids": [1], "quote": "Islamabad is the capital city of Pakistan", "reason": "ok"})
    monkeypatch.setattr(evidence_ai, "_wiki_search", wiki); monkeypatch.setattr(evidence_ai, "_llm", llm)
    r = asyncio.run(evidence_ai.run("Islamabad is the capital of Pakistan"))
    assert r["status"] == "ok" and r["label"] == "SUPPORTED" and r["source_url"] and r["provider"] == "Gemini"

def test_reader_with_web_search_gives_articles(monkeypatch):
    setup(monkeypatch, search="tavily")
    async def wiki(c, q): return []
    async def web(c, claim): return [{k: v for k, v in w.items() if k != "id"} for w in WEB]
    async def llm(c, s, u): return json.dumps({"label": "SUPPORTED", "evidence_id": 1, "evidence_ids": [1, 2], "quote": "Parliament passed the Example Bill on Monday evening", "reason": "Two outlets."})
    monkeypatch.setattr(evidence_ai, "_wiki_search", wiki); monkeypatch.setattr(evidence_ai, "_web_search", web); monkeypatch.setattr(evidence_ai, "_llm", llm)
    r = asyncio.run(evidence_ai.run("Parliament passed the Example Bill on Monday"))
    assert r["label"] == "SUPPORTED" and [a["title"] for a in r["articles"]] == ["dawn.com", "reuters.com"]
    agg = aggregate({"results": []}, r, {})
    assert agg["verdict"] == "AUTHENTIC" and "Gemini" in agg["supporting"][0]["source"]

def test_wikipedia_403_does_not_hide_web_evidence(monkeypatch):
    setup(monkeypatch, search="brave")
    async def wiki(c, q): raise err(403, "en.wikipedia.org")
    async def web(c, claim): return [{k: v for k, v in w.items() if k != "id"} for w in WEB]
    async def llm(c, s, u): return json.dumps({"label": "NOT_ENOUGH_INFO", "reason": "unclear"})
    monkeypatch.setattr(evidence_ai, "_wiki_search", wiki); monkeypatch.setattr(evidence_ai, "_web_search", web); monkeypatch.setattr(evidence_ai, "_llm", llm)
    r = asyncio.run(evidence_ai.run("Another claim that is long enough"))
    assert r["status"] == "ok" and r["label"] == "NOT_ENOUGH_INFO" and "Wikipedia" in r["detail"] and len(r["articles"]) == 2

def test_gemini_tries_next_model_when_quota_is_out(monkeypatch):
    setup(monkeypatch); monkeypatch.setattr(config, "GEMINI_MODELS", ["model-a", "model-b"])
    calls, bodies = [], []
    class Fake:
        async def post(self, url, json=None, headers=None):
            calls.append(url); bodies.append(json); req = httpx.Request("POST", url)
            if "model-a" in url: return httpx.Response(429, request=req)
            return httpx.Response(200, request=req, json={"candidates": [{"content": {"parts": [{"text": '{"label": "NOT_ENOUGH_INFO"}'}]}}]})
    assert "NOT_ENOUGH_INFO" in asyncio.run(evidence_ai._call_gemini(Fake(), "s", "u")) and len(calls) == 2
    assert all("temperature" not in b["generationConfig"] for b in bodies)  # newer Gemini models removed sampling settings

def test_gemini_message_for_quota(monkeypatch):
    assert "quota used up" in evidence_ai._http_msg(err(429, "generativelanguage.googleapis.com"))

def test_grok_native_search_and_fallback(monkeypatch):
    setup(monkeypatch, provider="grok", grok_search=True)
    src = [{"title": "dawn.com", "url": "https://x/1"}, {"title": "reuters.com", "url": "https://x/2"}]
    async def srch(c, claim): return {"label": "SUPPORTED", "reason": "Two outlets."}, src
    monkeypatch.setattr(evidence_ai, "_ask_grok_search", srch)
    r = asyncio.run(evidence_ai.run("A claim that is long enough to search"))
    assert r["mode"] == "web_search" and r["provider"] == "Grok" and len(r["articles"]) == 2
    evidence_ai._cache.clear(); evidence_ai._budget.update(day="", n=0)
    async def bad(c, claim): raise err(429, "api.x.ai")
    async def wiki(c, q): return [{k: v for k, v in EV[0].items() if k != "id"}]
    async def llm(c, s, u): return json.dumps({"label": "SUPPORTED", "evidence_id": 1, "quote": "Islamabad is the capital city of Pakistan", "reason": "ok"})
    monkeypatch.setattr(evidence_ai, "_ask_grok_search", bad); monkeypatch.setattr(evidence_ai, "_wiki_search", wiki); monkeypatch.setattr(evidence_ai, "_llm", llm)
    r = asyncio.run(evidence_ai.run("Islamabad is the capital of Pakistan"))
    assert r["mode"] == "reader" and "Web search:" in r["detail"]

SAMPLE = {"output": [{"type": "reasoning"}, {"type": "message", "content": [{"type": "output_text",
    "text": 'Result: {"label": "SUPPORTED", "reason": "Two outlets [[1]](https://www.dawn.com/news/1)."}',
    "annotations": [{"type": "url_citation", "url": "https://www.dawn.com/news/1"}, {"type": "url_citation", "url": "https://www.dawn.com/news/1"}]}]}],
    "citations": ["https://www.reuters.com/a"]}

def test_extract_reads_xai_responses_shape():
    text, sources = evidence_ai._extract(SAMPLE)
    assert "[[1]]" not in text and evidence_ai._parse_json(text)["label"] == "SUPPORTED"
    assert [s["title"] for s in sources] == ["dawn.com", "reuters.com"]

def test_daily_cap_and_missing_key(monkeypatch):
    setup(monkeypatch); monkeypatch.setattr(config, "MAX_AI_CHECKS_PER_DAY", 0)
    assert asyncio.run(evidence_ai.run("A claim that is long enough to search"))["status"] == "unavailable"
    monkeypatch.setattr(config, "GEMINI_API_KEY", "")
    r = asyncio.run(evidence_ai.run("A claim that is long enough"))
    assert r["status"] == "not_configured" and "GEMINI_API_KEY" in r["detail"]

# ---------- API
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
