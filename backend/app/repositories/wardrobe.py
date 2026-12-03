"""Atomic ownership, equipment and purchases in the existing account database."""
from datetime import datetime,timezone
from fastapi import HTTPException
from app.wardrobe_catalog import outfit_by_id
from app.repositories.wallet import spend_in
# Keep existing reward/snapshot imports compatible with the learning transaction.
from app.repositories.wardrobe_state import grant_reward, shop_unlocked, character_unlocked, owned_in, snapshot_in

def require_character(db,learner,item):
    if not character_unlocked(db,learner,item["character"]):
        raise HTTPException(403,"先完成音乐教室的三个练习，解锁 Sirin 后再为她换装。")

class WardrobeRepository:
    def __init__(self,store): self.store=store
    def snapshot(self,learner):
        with self.store.connection() as db:
            grant_reward(db,learner,datetime.now(timezone.utc).isoformat())
            return snapshot_in(db,learner)
    def equip(self,learner,outfit_id):
        item=outfit_by_id(outfit_id)
        if not item:raise HTTPException(404,"没有找到这套服装。")
        now=datetime.now(timezone.utc).isoformat()
        with self.store.connection() as db:
            db.execute("BEGIN IMMEDIATE")
            grant_reward(db,learner,now)
            require_character(db,learner,item)
            if outfit_id not in owned_in(db,learner):raise HTTPException(403,"先获得这套服装，再到背包更换。")
            if item["character"]=="mia":
                db.execute("INSERT INTO wardrobe_preferences VALUES (?,?,?) ON CONFLICT(learner) DO UPDATE SET outfit_id=excluded.outfit_id,updated_at=excluded.updated_at",(learner,outfit_id,now))
            else:
                db.execute("INSERT INTO character_wardrobe_preferences VALUES (?,?,?,?) ON CONFLICT(learner,character_id) DO UPDATE SET outfit_id=excluded.outfit_id,updated_at=excluded.updated_at",(learner,item["character"],outfit_id,now))
            return snapshot_in(db,learner)
    def purchase(self,learner,outfit_id):
        item=outfit_by_id(outfit_id)
        if not item:raise HTTPException(404,"没有找到这套服装。")
        now=datetime.now(timezone.utc).isoformat()
        with self.store.connection() as db:
            db.execute("BEGIN IMMEDIATE")
            grant_reward(db,learner,now)
            if not shop_unlocked(db,learner):raise HTTPException(403,"完成服装店三个练习后开启商店。")
            require_character(db,learner,item)
            if item["source"]!="shop":raise HTTPException(409,"这套服装由任务或初始背包提供。")
            if not db.execute("SELECT 1 FROM wardrobe_items WHERE learner=? AND outfit_id=?",(learner,outfit_id)).fetchone():
                spend_in(db,learner,item["price"],"outfit:"+outfit_id,now)
                db.execute("INSERT INTO wardrobe_items VALUES (?,?,?,?)",(learner,outfit_id,"shop",now))
            return snapshot_in(db,learner)
