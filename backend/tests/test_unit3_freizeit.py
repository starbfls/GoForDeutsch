"""Unit 3 boundaries, meaning-preserving variants and review-card links."""
import unittest
from app.curriculum import MISSIONS, VOCABULARY, UNITS, CHAPTERS, CURRENT_VERSION, check_answer, mission_by_id, public_step
from app.curriculum.card_links import MISSION_CARDS, GUESS_CARDS
from app.curriculum.prerequisites import available

def step(mid, sid):
    return next(s for s in mission_by_id(mid)["steps"] if s["id"] == sid)

class FreizeitTests(unittest.TestCase):
    def test_authored_structure_and_existing_version(self):
        lessons = [m for m in MISSIONS if m["unit_id"] == "freizeit"]
        self.assertEqual(len(lessons), 9)
        self.assertEqual([m["mode"] for m in lessons], ["reading"]*3+["vocabulary"]*3+["writing"]*3)
        self.assertEqual(sum(len(m["steps"]) for m in lessons), 27)
        self.assertEqual(sum(m["reward_coins"] for m in lessons), 540)
        self.assertEqual(CURRENT_VERSION, 2)
        self.assertEqual(next(u for u in UNITS if u["id"] == "freizeit")["theme"], "orange")
        self.assertEqual([c["id"] for c in CHAPTERS if c["unit_id"]=="freizeit"], ["baseball","football","tabletennis"])

    def test_requires_all_previous_units_not_only_last_lesson(self):
        first = mission_by_id("baseball-notice")
        self.assertFalse(available(first, {"restaurant-conversation"}))
        previous = {m["id"] for m in MISSIONS if m["unit_id"] != "freizeit"}
        self.assertTrue(available(first, previous))
        self.assertFalse(available(first, previous-{"bakery-first"}))
        self.assertFalse(available(first, previous-{"clothing-labels"}))
        self.assertTrue(available(first, (), {"baseball-notice"}))
        self.assertFalse(available(mission_by_id("sports-ballgames"), previous))

    def test_reading_variants_and_wrong_facts(self):
        positives = [
            ("baseball-notice","day",["Samstag","Das Training ist am Samstag."]),
            ("baseball-notice","time",["Um fünfzehn Uhr.","Das Baseballtraining beginnt um 15 Uhr.","15:00"]),
            ("baseball-notice","meeting",["Wir treffen uns vor dem Baseballplatz.","Vor dem Baseballplatz treffen wir uns."]),
            ("baseball-messages","mia-hobby",["Sie spielt gerne Baseball."]),
            ("baseball-messages","alex-hobby",["Er fährt gerne Rad.","Rad fahren"]),
            ("baseball-messages","sunday-time",["Mia und Alex treffen sich um zehn Uhr."]),
            ("baseball-plan","fits",["Mia besucht das Baseballtraining."]),
        ]
        for mid,sid,answers in positives:
            for answer in answers:
                self.assertTrue(check_answer(step(mid,sid),answer),(mid,sid,answer))
        negatives = [
            ("baseball-notice","day","Am Montag."),
            ("baseball-notice","time","Um 14 Uhr."),
            ("baseball-notice","meeting","Nicht vor dem Baseballplatz."),
            ("baseball-plan","fits","Das Fußballtraining."),
        ]
        for mid,sid,answer in negatives:
            self.assertFalse(check_answer(step(mid,sid),answer),(mid,sid,answer))

    def test_activity_phrases_and_shared_vocabulary(self):
        for sid,answer in [("cycling","Rad fahren"),("running","joggen")]:
            self.assertTrue(check_answer(step("sports-movement",sid),answer))
        self.assertTrue(check_answer(step("sports-equipment","glove"),"der Baseballhandschuh"))
        self.assertFalse(check_answer(step("sports-equipment","glove"),"die Handschuh"))
        ids={word["id"] for word in VOCABULARY}
        for mission in [m for m in MISSIONS if m["unit_id"]=="freizeit"]:
            self.assertTrue(set(MISSION_CARDS[mission["id"]]) <= ids)
            for s in mission["steps"]:
                self.assertNotIn("accepted_patterns", public_step(s))
                if mission["mode"]=="vocabulary":
                    self.assertIn(GUESS_CARDS[(mission["id"],s["id"])], MISSION_CARDS[mission["id"]])
        self.assertEqual(GUESS_CARDS[("sports-ballgames","football")], "school-football")

    def test_invitation_alternatives_and_required_information(self):
        final=step("tabletennis-weekend","weekend")
        good="Lass uns Tischtennis spielen! Am Samstag treffen wir uns um fünfzehn Uhr. Bei der Tischtennisplatte treffen wir uns. Ist das okay?"
        self.assertTrue(check_answer(final,good))
        for bad in [
            good.replace("Samstag","Sonntag"),
            good.replace("fünfzehn","vierzehn"),
            good.replace("Tischtennis spielen","Fußball spielen"),
            good.rsplit("Ist das okay?",1)[0],
        ]:
            self.assertFalse(check_answer(final,bad),bad)
        self.assertTrue(check_answer(step("tabletennis-interests","free-time"),"Bist du am Samstag frei?"))
