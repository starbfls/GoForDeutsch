"""Inventory snapshots keep each character's equipment separate."""
from app.companion_catalog import SIRIN_MISSIONS
from app.wardrobe_catalog import DEFAULT_OUTFIT, DEFAULT_OUTFITS, REWARD_OUTFIT, REWARD_MISSIONS, OUTFITS, outfit_by_id
from app.repositories.wallet import balance_in

SCHEMA = """
CREATE TABLE IF NOT EXISTS character_wardrobe_preferences (
 learner TEXT NOT NULL, character_id TEXT NOT NULL, outfit_id TEXT NOT NULL, updated_at TEXT NOT NULL,
 PRIMARY KEY(learner,character_id));
"""

def completed_in(db,learner):
    return {row[0] for row in db.execute("SELECT mission FROM results WHERE learner=?",(learner,))}

def shop_unlocked(db,learner):
    return set(REWARD_MISSIONS).issubset(completed_in(db,learner))

def character_unlocked(db,learner,character):
    return character=="mia" or (character=="sirin" and set(SIRIN_MISSIONS).issubset(completed_in(db,learner)))

def grant_reward(db,learner,now):
    if shop_unlocked(db,learner):
        db.execute("INSERT OR IGNORE INTO wardrobe_items(learner,outfit_id,source,created_at) VALUES (?,?,?,?)",
                   (learner,REWARD_OUTFIT,"clothing_reward",now))

def owned_in(db,learner):
    return {DEFAULT_OUTFIT}|{default for character,default in DEFAULT_OUTFITS.items() if character_unlocked(db,learner,character)}|{
        row[0] for row in db.execute("SELECT outfit_id FROM wardrobe_items WHERE learner=?",(learner,))}

def snapshot_in(db,learner):
    completed=completed_in(db,learner)
    owned=owned_in(db,learner)
    equipment={}
    for character,default in DEFAULT_OUTFITS.items():
        row=(db.execute("SELECT outfit_id FROM wardrobe_preferences WHERE learner=?",(learner,)).fetchone()
             if character=="mia" else db.execute("SELECT outfit_id FROM character_wardrobe_preferences WHERE learner=? AND character_id=?",(learner,character)).fetchone())
        item=outfit_by_id(row[0]) if row else None
        equipment[character]=item["id"] if item and item["id"] in owned and item["character"]==character else default
    return {
        "shop_unlocked":all(mid in completed for mid in REWARD_MISSIONS),
        "equipped":equipment["mia"], "equipped_by_character":equipment,
        "character_unlocked":{character:character_unlocked(db,learner,character) for character in DEFAULT_OUTFITS},
        "unlock_completed":sum(mid in completed for mid in REWARD_MISSIONS),"unlock_total":len(REWARD_MISSIONS),
        "catalog":[{**item,"owned":item["id"] in owned} for item in OUTFITS],"wallet":balance_in(db,learner),
    }
