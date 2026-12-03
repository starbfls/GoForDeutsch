"""Sirin outfits: exact prices, unlock gates, separate equipment and old data."""
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from fastapi import HTTPException
from app.curriculum import MISSIONS, mission_by_id
from app.companion_catalog import SIRIN_MISSIONS
from app.learning_store import LearningStore
from app.repositories.wardrobe import WardrobeRepository
from app.repositories.wallet import WalletRepository
from app.repositories.companions import CompanionRepository
from app.wardrobe_catalog import REWARD_MISSIONS

NEW="sirin-blue-cardigan"

class SirinWardrobeTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(dir=Path(__file__).resolve().parent)
        self.addCleanup(self.temp.cleanup)
        self.store=LearningStore(Path(self.temp.name)/"wardrobe.sqlite3")
        self.repo=WardrobeRepository(self.store)
        self.who="user:sirin-wardrobe"

    def finish(self,mid):
        mission=mission_by_id(mid)
        rid,state=self.store.start(self.who,mid)
        state.update(index=3,completed=True,evidence=[])
        self.store.save(rid,self.who,mid,state,state["revision"])

    def unlock(self):
        for mid in [*REWARD_MISSIONS,*SIRIN_MISSIONS]: self.finish(mid)

    def test_catalog_price_and_character_are_server_owned(self):
        data=self.repo.snapshot(self.who)
        item=next(i for i in data["catalog"] if i["id"]==NEW)
        self.assertEqual((item["character"],item["price"],item["source"]),("sirin",240,"shop"))
        self.assertFalse(item["owned"])
        self.assertEqual(data["equipped"],"school-uniform")
        self.assertEqual(data["equipped_by_character"],{"mia":"school-uniform","sirin":"sirin-default"})

    def test_locked_character_cannot_be_bought_or_equipped(self):
        for mid in REWARD_MISSIONS: self.finish(mid)
        before=WalletRepository(self.store).balance(self.who)
        for action,outfit in [(self.repo.purchase,NEW),(self.repo.equip,"sirin-default")]:
            with self.assertRaises(HTTPException) as caught: action(self.who,outfit)
            self.assertEqual(caught.exception.status_code,403)
        self.assertEqual(WalletRepository(self.store).balance(self.who),before)

    def test_unlock_includes_default_without_purchase_and_preserves_choice(self):
        self.unlock()
        state=self.repo.snapshot(self.who)
        default=next(i for i in state["catalog"] if i["id"]=="sirin-default")
        self.assertTrue(default["owned"])
        self.assertTrue(state["character_unlocked"]["sirin"])
        self.assertFalse(next(i for i in state["catalog"] if i["id"]==NEW)["owned"])
        self.assertEqual(CompanionRepository(self.store).snapshot(self.who)["selected"],"mia")

    def test_purchase_debits_240_only_once_under_concurrent_retries(self):
        self.unlock()
        before=WalletRepository(self.store).balance(self.who)["balance"]
        with ThreadPoolExecutor(max_workers=5) as pool:
            list(pool.map(lambda _:self.repo.purchase(self.who,NEW),range(8)))
        state=self.repo.snapshot(self.who)
        self.assertEqual(state["wallet"]["balance"],before-240)
        self.assertEqual(state["wallet"]["total_spent"],240)
        self.assertTrue(next(i for i in state["catalog"] if i["id"]==NEW)["owned"])
        self.assertEqual(state["equipped_by_character"]["sirin"],"sirin-default")

    def test_two_characters_keep_independent_equipment_after_reopening(self):
        self.unlock()
        self.repo.equip(self.who,"pink-gingham")
        self.repo.purchase(self.who,NEW)
        state=self.repo.equip(self.who,NEW)
        self.assertEqual(state["equipped"],"pink-gingham")
        self.assertEqual(state["equipped_by_character"]["sirin"],NEW)
        reopened=WardrobeRepository(LearningStore(self.store.path))
        self.assertEqual(reopened.snapshot(self.who)["equipped_by_character"],state["equipped_by_character"])
        state=reopened.equip(self.who,"sirin-default")
        self.assertEqual(state["equipped_by_character"],{"mia":"pink-gingham","sirin":"sirin-default"})
        self.assertEqual(CompanionRepository(self.store).snapshot(self.who)["selected"],"mia")

    def test_unowned_and_other_account_cannot_equip(self):
        self.unlock()
        with self.assertRaises(HTTPException): self.repo.equip(self.who,NEW)
        self.repo.purchase(self.who,NEW)
        self.repo.equip(self.who,NEW)
        other=self.repo.snapshot("user:another")
        self.assertFalse(next(i for i in other["catalog"] if i["id"]==NEW)["owned"])
        self.assertEqual(other["equipped_by_character"]["sirin"],"sirin-default")
        with self.assertRaises(HTTPException): self.repo.equip("user:another",NEW)

    def test_insufficient_balance_does_not_grant_outfit_or_change_equipment(self):
        self.unlock()
        wallet=WalletRepository(self.store)
        balance=wallet.balance(self.who)["balance"]
        wallet.spend(self.who,balance-10,"qa-spend")
        with self.assertRaises(HTTPException) as caught: self.repo.purchase(self.who,NEW)
        self.assertEqual(caught.exception.status_code,409)
        self.assertEqual(caught.exception.detail,"金币余额不足。")
        state=self.repo.snapshot(self.who)
        self.assertEqual(state["wallet"]["balance"],10)
        self.assertFalse(next(i for i in state["catalog"] if i["id"]==NEW)["owned"])
        self.assertEqual(state["equipped_by_character"]["sirin"],"sirin-default")

    def test_additive_schema_preserves_old_mia_preference_and_wallet(self):
        self.finish("bakery-first")
        self.repo.equip(self.who,"school-uniform")
        before=self.repo.snapshot(self.who)["wallet"]
        with self.store.connection() as db: db.execute("DROP TABLE character_wardrobe_preferences")
        reopened=WardrobeRepository(LearningStore(self.store.path))
        state=reopened.snapshot(self.who)
        self.assertEqual(state["wallet"],before)
        self.assertEqual(state["equipped"],"school-uniform")
        self.assertEqual(state["equipped_by_character"]["sirin"],"sirin-default")

    def test_bluetenfest_catalog_has_premium_720_price(self):
        item=next(i for i in self.repo.snapshot(self.who)["catalog"] if i["id"]=="bluetenfest")
        self.assertEqual((item["character"],item["price"],item["source"]),("mia",720,"shop"))
        self.assertFalse(item["owned"])

    def test_bluetenfest_purchase_and_sirin_outfit_are_independent(self):
        for mission in MISSIONS: self.finish(mission["id"])
        self.repo.purchase(self.who,NEW)
        self.repo.equip(self.who,NEW)
        companions=CompanionRepository(self.store)
        companions.select(self.who,"sirin")
        with ThreadPoolExecutor(max_workers=5) as pool:
            list(pool.map(lambda _:self.repo.purchase(self.who,"bluetenfest"),range(8)))
        state=self.repo.equip(self.who,"bluetenfest")
        self.assertEqual(state["wallet"]["balance"],1140)
        self.assertEqual(state["wallet"]["total_spent"],960)
        self.assertEqual(state["equipped_by_character"],{"mia":"bluetenfest","sirin":NEW})
        self.assertEqual(companions.snapshot(self.who)["selected"],"sirin")
        reopened=WardrobeRepository(LearningStore(self.store.path))
        self.assertEqual(reopened.snapshot(self.who)["equipped"],"bluetenfest")
        self.assertEqual(reopened.equip(self.who,"school-uniform")["equipped_by_character"],{"mia":"school-uniform","sirin":NEW})

    def test_bluetenfest_cannot_be_granted_with_660_coins(self):
        for mission in MISSIONS[:12]: self.finish(mission["id"])
        with self.assertRaises(HTTPException) as caught: self.repo.purchase(self.who,"bluetenfest")
        self.assertEqual(caught.exception.status_code,409)
        state=self.repo.snapshot(self.who)
        self.assertEqual(state["wallet"]["balance"],660)
        self.assertFalse(next(i for i in state["catalog"] if i["id"]=="bluetenfest")["owned"])

    def test_bluetenfest_requires_shop_unlock_and_purchase_before_equip(self):
        with self.assertRaises(HTTPException) as caught: self.repo.purchase(self.who,"bluetenfest")
        self.assertEqual(caught.exception.status_code,403)
        with self.assertRaises(HTTPException) as caught: self.repo.equip(self.who,"bluetenfest")
        self.assertEqual(caught.exception.status_code,403)
