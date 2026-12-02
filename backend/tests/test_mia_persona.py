"""Persona consistency, bounded context and teaching boundaries without paid calls."""
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app import tutor
from app.ai.assessment_prompts import READING, WRITING
from app.ai.reading import evaluate_reading
from app.ai.writing import evaluate_writing
from app.curriculum import MISSIONS, mission_by_id
from app.learning_store import LearningStore
from app.mia_persona import PERSONA_INSTRUCTIONS, public_profile
from app.routers import learning
from app.schemas import TurnRequest
from app.services.learning import submit_turn, _requests


class MiaPersonaTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(dir=Path(__file__).resolve().parent)
        self.addCleanup(self.temp.cleanup)
        self.store = LearningStore(Path(self.temp.name) / "persona.sqlite3")
        self.state = {"attempts": {}, "hints": {}, "recent_turns": [
            {"step_id": "roll-choice", "action": "ask", "student": "先看哪里？", "mia": "先看第一行。"},
        ]}
        _requests.clear()

    def test_profile_is_authoritative_and_public_copy_is_detached(self):
        profile = public_profile()
        self.assertEqual(profile["age"], 14)
        self.assertEqual((profile["birthday"]["month"], profile["birthday"]["day"]), (6, 28))
        self.assertEqual(profile["interests"], ["收集发夹和发圈", "唱歌", "棒球"])
        self.assertEqual(profile["favorite_foods"], ["牛奶", "奶油食品"])
        profile["birthday"]["day"] = 1
        profile["topics"][0]["message"] = "changed"
        self.assertEqual(public_profile()["birthday"]["day"], 28)
        self.assertIn("6月28日", public_profile()["topics"][0]["message"])

    def test_all_model_roles_share_identity_but_preserve_assessment_rules(self):
        for prompt in [tutor.INSTRUCTIONS, READING, WRITING]:
            self.assertIn(PERSONA_INSTRUCTIONS, prompt)
            for fact in ["14岁", "6月28日", "收集发夹和发圈", "唱歌", "棒球", "牛奶", "奶油食品"]:
                self.assertIn(fact, prompt)
        self.assertIn("人物喜好只影响说话方式", WRITING)
        self.assertIn("correct 必须等于", WRITING)
        self.assertIn("evidence_line", READING)

    def test_tutoring_receives_real_recent_turns_without_prejudging_help(self):
        with patch.object(tutor, "request_json", return_value=(None, None)) as request:
            tutor.respond(MISSIONS[0]["steps"][0], self.state, "ask", question="下一步呢？")
        instructions, context, _ = request.call_args.args
        self.assertIn("天真直率", instructions)
        self.assertEqual(context["recent_turns"], self.state["recent_turns"])
        self.assertIsNone(context["correct_by_rules"])

    def test_both_assessors_receive_the_same_recent_context(self):
        samples = [(evaluate_reading, MISSIONS[0]["steps"][0]),
                   (evaluate_writing, mission_by_id("school-bag")["steps"][2])]
        for assess, step in samples:
            with patch.object(tutor, "request_json", return_value=(None, None)) as request:
                assess(step, self.state, "Ungeprüfte neue Antwort.", self.store)
            self.assertEqual(request.call_args.args[1]["recent_turns"], self.state["recent_turns"])

    def test_run_context_is_bounded_persistent_and_learner_owned(self):
        who = "user:persona-test"
        run_id, state = self.store.start(who, "bakery-first")
        with patch.object(tutor, "AI_ENABLED", False):
            for index in range(6):
                result = submit_turn(self.store, TurnRequest(run_id=run_id, revision=index, action="ask", question=f"问题{index}"), who)
        saved = self.store.get(run_id, who)[1]
        self.assertEqual(len(saved["recent_turns"]), 4)
        self.assertEqual(saved["recent_turns"][0]["student"], "问题2")
        self.assertEqual(saved["recent_turns"][-1]["mia"], result["tutor"]["message"])
        self.assertIsNone(self.store.get(run_id, "user:another"))
        _, fresh = self.store.start(who, "bakery-picnic")
        self.assertNotIn("recent_turns", fresh)
        self.assertEqual(result["progress"]["coins"], 0)
        self.assertEqual(result["index"], 0)

    def test_bootstrap_publishes_profile_for_local_companion(self):
        with patch.object(learning, "store", self.store):
            result = learning.bootstrap("guest:persona-bootstrap")
        self.assertEqual(result["companion"], public_profile())
        self.assertNotIn("PERSONA_INSTRUCTIONS", result["companion"])

    def test_offline_question_does_not_pretend_to_understand(self):
        with patch.object(tutor, "AI_ENABLED", False):
            result = tutor.respond(MISSIONS[0]["steps"][0], self.state, "ask", question="为什么这里这么写？")
        self.assertIn("预设提示", result["message"])
        self.assertIn("还不能逐句回答", result["message"])
        self.assertEqual(result["source"], "local")

    def test_correct_feedback_keeps_the_task_facts_and_rewards_unchanged(self):
        who = "user:alex"
        run_id, _ = self.store.start(who, "school-hello")
        with patch.object(tutor, "AI_ENABLED", False):
            for index, step in enumerate(mission_by_id("school-hello")["steps"]):
                result = submit_turn(self.store, TurnRequest(run_id=run_id, revision=index, action="answer", answer=step["example"]), who)
                self.assertTrue(result["correct"])
                self.assertNotIn("奶油", result["tutor"]["message"])
                self.assertNotIn("棒球", result["tutor"]["message"])
        self.assertEqual(result["progress"]["coins"], 50)
        self.assertTrue(all(item["independent"] for item in result["evidence"]))
