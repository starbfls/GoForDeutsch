"""School-time curriculum, persistent companion boundaries and voice selection."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from fastapi import HTTPException
from pydantic import ValidationError
from app import tutor
from app.curriculum import MISSIONS, CHAPTERS, UNITS, CURRENT_VERSION, mission_by_id, check_answer, public_step
from app.curriculum.card_links import MISSION_CARDS, GUESS_CARDS
from app.curriculum.prerequisites import available
from app.learning_store import LearningStore
from app.repositories.companions import CompanionRepository
from app.repositories.wardrobe import WardrobeRepository
from app.repositories.wallet import WalletRepository
from app.services.learning import submit_turn, _requests
from app.schemas import TurnRequest
from app.routers.companions import Selection, StorySeen
from app.companion_catalog import SIRIN_MISSIONS
from app.companion_persona import instructions_for, SIRIN

UNIT = [m for m in MISSIONS if m["unit_id"]=="schulzeit"]
def get(mid,sid):
    return next(s for s in mission_by_id(mid)["steps"] if s["id"]==sid)

class SchooltimeTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(dir=Path(__file__).resolve().parent)
        self.addCleanup(self.temp.cleanup)
        self.store=LearningStore(Path(self.temp.name)/"school.sqlite3")
        self.repo=CompanionRepository(self.store)
        self.owner="user:school-test"
        _requests.clear()

    def finish(self,mid,owner=None):
        who=owner or self.owner
        m=mission_by_id(mid)
        rid,state=self.store.start(who,mid)
        state.update(index=3,completed=True,evidence=[{"step_id":s["id"],"skill":s["skill"],"independent":True,"attempts":1,"hints":0} for s in m["steps"]])
        self.assertTrue(self.store.save(rid,who,mid,state,state["revision"]))
        return rid

    def test_structure_and_previous_runs_version(self):
        self.assertEqual(len(UNIT),9)
        self.assertEqual([m["mode"] for m in UNIT],["reading"]*3+["vocabulary"]*3+["writing"]*3)
        self.assertEqual(sum(m["reward_coins"] for m in UNIT),540)
        self.assertEqual(CURRENT_VERSION,2)
        self.assertEqual(next(u for u in UNITS if u["id"]=="schulzeit")["theme"],"purple")
        self.assertEqual([c["id"] for c in CHAPTERS if c["unit_id"]=="schulzeit"],["classroom","library","musicroom"])
        for m in UNIT:
            self.assertEqual(len(m["steps"]),3)
            for s in m["steps"]:
                self.assertTrue(check_answer(s,s["example"]),(m["id"],s["id"]))
                self.assertFalse({"answers","rubric","example","accepted_patterns"} & public_step(s).keys())
                if m["mode"]=="vocabulary":
                    self.assertIn(GUESS_CARDS[(m["id"],s["id"])],MISSION_CARDS[m["id"]])

    def test_requires_all_three_previous_units(self):
        previous={m["id"] for m in MISSIONS if m["unit_id"]!="schulzeit"}
        self.assertTrue(available(UNIT[0],previous))
        for mid in ("bakery-first","clothing-labels","baseball-notice"):
            self.assertFalse(available(UNIT[0],previous-{mid}))
        self.assertFalse(available(UNIT[0],{"tabletennis-weekend"}))

    def test_time_variants_preserve_facts(self):
        samples=[
            ("schooltime-clock","morning",["8:30","Um halb neun.","Um acht Uhr dreißig.","Die Lesezeit beginnt um 8:30 Uhr."]),
            ("schooltime-clock","rehearsal",["Um halb drei.","14:30","Die Musikprobe beginnt um vierzehn Uhr dreißig."]),
            ("schooltime-timetable","start",["Der Unterricht beginnt um acht Uhr.","8:00"]),
            ("music-time","start",["Um halb drei beginnt die Probe.","Die Probe beginnt um 14:30 Uhr."]),
            ("music-time","duration",["Wir proben von 14:30 bis 15 Uhr.","Die Probe dauert von halb drei bis drei Uhr."]),
        ]
        for mid,sid,answers in samples:
            for answer in answers: self.assertTrue(check_answer(get(mid,sid),answer),(mid,sid,answer))
        for mid,sid,answer in [
            ("schooltime-clock","morning","Um halb zehn."),
            ("schooltime-clock","rehearsal","Um 15 Uhr."),
            ("schooltime-clock","end","Nicht um 15 Uhr."),
            ("music-time","start","Die Probe beginnen um 14:30 Uhr."),
            ("music-time","duration","Die Probe ist von 15 Uhr bis 14:30 Uhr."),
        ]: self.assertFalse(check_answer(get(mid,sid),answer),(mid,sid,answer))

    def test_invitation_accepts_alternatives_and_rejects_conflicts(self):
        s=get("music-invitation","invitation")
        good="Ich habe am Dienstag bis dreizehn Uhr Unterricht. Um halb drei habe ich Zeit. Lass uns im Musikraum zusammen singen! Ist das okay?"
        self.assertTrue(check_answer(s,good))
        for bad in [good.replace("Dienstag","Montag"),good.replace("halb drei","halb zwei"),good.replace("Musikraum","Park"),good.replace("singen","laufen"),good.replace("Ist das okay?","")]:
            self.assertFalse(check_answer(s,bad),bad)

    def test_default_and_reject_locked_selection_without_coin_charge(self):
        before=WalletRepository(self.store).balance(self.owner)
        self.assertEqual(self.repo.snapshot(self.owner)["selected"],"mia")
        with self.assertRaises(HTTPException) as caught: self.repo.select(self.owner,"sirin")
        self.assertEqual(caught.exception.status_code,403)
        self.assertEqual(WalletRepository(self.store).balance(self.owner),before)

    def test_unlock_needs_all_music_lessons_not_last_only(self):
        self.finish(SIRIN_MISSIONS[-1])
        self.assertFalse(self.repo.snapshot(self.owner)["sirin_unlocked"])
        self.finish(SIRIN_MISSIONS[0])
        self.assertEqual(self.repo.snapshot(self.owner)["unlock_completed"],2)
        self.assertFalse(self.repo.snapshot(self.owner)["sirin_unlocked"])
        self.finish(SIRIN_MISSIONS[1])
        self.assertTrue(self.repo.snapshot(self.owner)["sirin_unlocked"])
        self.assertEqual(self.repo.snapshot(self.owner)["selected"],"mia")

    def test_selection_persists_and_isolates_accounts_and_mia_outfit(self):
        for mid in SIRIN_MISSIONS: self.finish(mid)
        wardrobe=WardrobeRepository(self.store)
        wardrobe.equip(self.owner,"school-uniform")
        before=WalletRepository(self.store).balance(self.owner)
        self.repo.select(self.owner,"sirin")
        reopened=CompanionRepository(LearningStore(self.store.path))
        self.assertEqual(reopened.snapshot(self.owner)["selected"],"sirin")
        self.assertEqual(reopened.snapshot("user:another")["selected"],"mia")
        self.assertFalse(reopened.snapshot("guest:another")["sirin_unlocked"])
        self.assertEqual(wardrobe.snapshot(self.owner)["equipped"],"school-uniform")
        self.assertEqual(reopened.select(self.owner,"mia")["selected"],"mia")
        self.assertEqual(WalletRepository(self.store).balance(self.owner),before)

    def test_story_acknowledgement_is_idempotent_and_does_not_unlock(self):
        self.repo.acknowledge(self.owner,"sirin-intro")
        self.repo.acknowledge(self.owner,"sirin-intro")
        state=self.repo.snapshot(self.owner)
        self.assertEqual(state["stories_seen"],["sirin-intro"])
        self.assertFalse(state["sirin_unlocked"])
        self.assertEqual(self.repo.snapshot("user:another")["stories_seen"],[])
        with self.assertRaises(HTTPException): self.repo.acknowledge(self.owner,"invented")
        with self.assertRaises(HTTPException): self.repo.select(self.owner,"invented")

    def test_reopening_additive_schema_preserves_old_progress(self):
        rid=self.finish("bakery-first")
        before=WalletRepository(self.store).balance(self.owner)
        with self.store.connection() as db:
            db.execute("DROP TABLE companion_preferences")
            db.execute("DROP TABLE companion_stories")
        reopened=LearningStore(self.store.path)
        self.assertTrue(reopened.get(rid,self.owner)[1]["completed"])
        self.assertEqual(WalletRepository(reopened).balance(self.owner),before)
        self.assertEqual(CompanionRepository(reopened).snapshot(self.owner)["selected"],"mia")

    def test_client_cannot_supply_unlocks_or_other_learner(self):
        for model,fields in [(Selection,{"companion_id":"sirin","unlocked":True}),(StorySeen,{"story_id":"sirin-intro","learner":"user:another"})]:
            with self.assertRaises(ValidationError): model(**fields)

    def test_sirin_voice_in_model_tutoring_keeps_assessment_contract(self):
        state={"companion_id":"sirin","attempts":{},"hints":{}}
        with patch.object(tutor,"request_json",return_value=(None,None)) as request:
            tutor.respond(UNIT[0]["steps"][0],state,"ask",question="你喜欢什么？")
        self.assertIn(SIRIN,request.call_args.args[0])
        self.assertNotIn("你是 Mia，",request.call_args.args[0])
        self.assertIn("不能自行改变",request.call_args.args[0])
        self.assertEqual(instructions_for(tutor.INSTRUCTIONS,{}),tutor.INSTRUCTIONS)

    def test_server_uses_selected_voice_on_real_turn(self):
        for mid in SIRIN_MISSIONS: self.finish(mid)
        self.repo.select(self.owner,"sirin")
        rid,_=self.store.start(self.owner,"bakery-first")
        with patch.object(tutor,"request_json",return_value=(None,None)) as request:
            submit_turn(self.store,TurnRequest(run_id=rid,revision=0,action="ask",question="给我线索"),self.owner)
        self.assertIn(SIRIN,request.call_args.args[0])
        self.assertEqual(self.store.get(rid,self.owner)[1]["companion_id"],"sirin")
