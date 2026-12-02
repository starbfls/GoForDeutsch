"""Account-owned companion choice and story acknowledgements in existing SQLite."""
from datetime import datetime, timezone
from fastapi import HTTPException
from app.companion_catalog import profiles, SIRIN_MISSIONS, STORY_IDS

SCHEMA = """
CREATE TABLE IF NOT EXISTS companion_preferences (
 learner TEXT PRIMARY KEY, companion_id TEXT NOT NULL CHECK(companion_id IN ('mia','sirin')), updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS companion_stories (
 learner TEXT NOT NULL, story_id TEXT NOT NULL, seen_at TEXT NOT NULL, PRIMARY KEY(learner,story_id));
"""

def snapshot_in(db,learner):
    completed={row[0] for row in db.execute("SELECT mission FROM results WHERE learner=?",(learner,))}
    unlocked=all(mid in completed for mid in SIRIN_MISSIONS)
    row=db.execute("SELECT companion_id FROM companion_preferences WHERE learner=?",(learner,)).fetchone()
    selected=row[0] if row and (row[0]=="mia" or unlocked) else "mia"
    return {
        "selected":selected,
        "catalog":[{**profile,"unlocked":profile["id"]=="mia" or unlocked} for profile in profiles()],
        "sirin_unlocked":unlocked,
        "unlock_completed":sum(mid in completed for mid in SIRIN_MISSIONS),
        "unlock_total":len(SIRIN_MISSIONS),
        "stories_seen":[row[0] for row in db.execute("SELECT story_id FROM companion_stories WHERE learner=? ORDER BY story_id",(learner,))],
    }

class CompanionRepository:
    def __init__(self,store): self.store=store
    def snapshot(self,learner):
        with self.store.connection() as db: return snapshot_in(db,learner)
    def select(self,learner,companion_id):
        if companion_id not in {"mia","sirin"}: raise HTTPException(404,"没有找到这位伙伴。")
        with self.store.connection() as db:
            db.execute("BEGIN IMMEDIATE")
            state=snapshot_in(db,learner)
            if companion_id=="sirin" and not state["sirin_unlocked"]:
                raise HTTPException(403,"完成音乐教室全部三个练习后，可邀请 Sirin 成为学习伙伴。")
            db.execute("INSERT INTO companion_preferences VALUES (?,?,?) ON CONFLICT(learner) DO UPDATE SET companion_id=excluded.companion_id,updated_at=excluded.updated_at",
                       (learner,companion_id,datetime.now(timezone.utc).isoformat()))
            return snapshot_in(db,learner)
    def acknowledge(self,learner,story_id):
        if story_id not in STORY_IDS: raise HTTPException(404,"没有找到这段对话。")
        with self.store.connection() as db:
            db.execute("INSERT OR IGNORE INTO companion_stories VALUES (?,?,?)",(learner,story_id,datetime.now(timezone.utc).isoformat()))
            return snapshot_in(db,learner)
