"""Seed only an explicitly isolated Sirin wardrobe QA database."""
import os
import sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
directory=Path(os.environ["DATA_DIR"]).resolve()
if not directory.is_relative_to(root/"backend") or not directory.name.startswith(".qa-data-"):
    raise RuntimeError("Use an isolated backend/.qa-data-* directory.")
sys.path.insert(0,str(root/"backend"))
from app.curriculum import MISSIONS
from app.learning_store import LearningStore
store=LearningStore(directory/"learning.sqlite3")
owner="guest:"+sys.argv[1]
missions=MISSIONS[:12] if len(sys.argv)>2 and sys.argv[2]=="locked" else MISSIONS
for mission in missions:
    rid,state=store.start(owner,mission["id"])
    state.update(index=len(mission["steps"]),completed=True,evidence=[])
    store.save(rid,owner,mission["id"],state,state["revision"])
