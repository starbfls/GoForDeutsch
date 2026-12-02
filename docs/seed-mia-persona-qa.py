"""Seed a fictional account only in the explicitly isolated persona UI database."""
import os
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
directory = Path(os.environ["DATA_DIR"]).resolve()
if directory != (root / "backend/.qa-data-mia-persona-ui").resolve():
    raise RuntimeError("Use only backend/.qa-data-mia-persona-ui")
sys.path.insert(0, str(root / "backend"))
from app.curriculum import MISSIONS
from app.learning_store import LearningStore

who = sys.argv[1]
if not who.startswith("user:"):
    raise RuntimeError("A test account UUID is required")
store = LearningStore(directory / "learning.sqlite3")
for mission in MISSIONS:
    if mission["unit_id"] == "freizeit" or mission["id"] == "restaurant-conversation":
        continue
    run_id, state = store.start(who, mission["id"])
    state.update(index=3, completed=True, evidence=[
        {"step_id": s["id"], "skill": s["skill"], "independent": True, "attempts": 1, "hints": 0}
        for s in mission["steps"]
    ])
    store.save(run_id, who, mission["id"], state, 0)
print("Seeded isolated test account before Unit 2 finale.")
