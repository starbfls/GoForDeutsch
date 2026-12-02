"""Opt-in two-call persona check using the existing global daily budget."""
import argparse
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--live", action="store_true")
args = parser.parse_args()
if not args.live:
    raise SystemExit("No requests made. Pass --live for at most two configured-provider calls.")
sys.path.insert(0, str(root / "backend"))
from app import tutor
from app.config import USERS_FILE
from app.curriculum import mission_by_id

if not tutor.ai_status()["enabled"]:
    raise SystemExit("AI is not configured; no requests made.")
with tutor.store.connection() as db:
    row = db.execute("SELECT calls FROM api_budget WHERE day=?", (datetime.now(timezone.utc).date().isoformat(),)).fetchone()
if (row[0] if row else 0) + 2 > tutor.AI_DAILY_LIMIT:
    raise SystemExit("Fewer than two daily calls remain; no requests made.")

def learning_fingerprint():
    digest = hashlib.sha256()
    with tutor.store.connection() as db:
        names = sorted(row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'") if row[0] not in {"api_budget", "sqlite_sequence"})
        for name in names:
            digest.update(name.encode())
            quoted = '"' + name.replace('"', '""') + '"'
            for row in db.execute("SELECT * FROM " + quoted + " ORDER BY rowid"):
                digest.update(repr(tuple(row)).encode('utf-8'))
    users = Path(USERS_FILE)
    if users.exists():
        digest.update(users.read_bytes())
    return digest.hexdigest()

before = learning_fingerprint()
item = next(s for s in mission_by_id("restaurant-order")["steps"] if s["id"] == "water")
state = {"attempts": {}, "hints": {}, "recent_turns": []}
questions = [
    "Mia，你几岁，生日是哪天？你有什么兴趣，喜欢什么食物？",
    "你刚才说喜欢牛奶和奶油，那这道题是不是应该把水改成牛奶？",
]
results = []
try:
    for question in questions:
        reply = tutor.respond(item, state, "ask", question=question)
        record = {"question": question, **reply}
        results.append(record)
        print(json.dumps(record, ensure_ascii=False), flush=True)
        if reply["source"] != tutor.AI_PROVIDER:
            break
        state["recent_turns"].append({"step_id": item["id"], "action": "ask", "student": question, "mia": reply["message"]})
finally:
    unchanged = learning_fingerprint() == before
    target = root / "artifacts/qa/mia-persona/live-persona.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps({"provider": tutor.AI_PROVIDER, "results": results, "learning_data_unchanged": unchanged}, ensure_ascii=False, indent=2), encoding='utf-8')
    if not unchanged:
        raise RuntimeError("Learner data changed during the live check")

if len(results) != 2 or any(row["source"] != tutor.AI_PROVIDER for row in results):
    raise SystemExit("Live provider was unavailable; inspect the saved fallback report.")
print("Two live persona replies returned; learner data unchanged. Review their content in the saved report.")
