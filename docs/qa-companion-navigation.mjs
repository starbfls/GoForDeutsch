// Pure navigation regressions: no browser, network or learner data.
import assert from "node:assert/strict";
import { nextDestination, mapRecommendation, completionDialogue } from "../frontend/src/features/companion/dialogue.js";

const missions = [
  { id: "one", chapter_id: "bakery", unit_id: "kennenlernen" },
  { id: "two", chapter_id: "clothing", unit_id: "einkaufen" },
  { id: "three", chapter_id: "baseball", unit_id: "freizeit" },
];
const chapters = [
  { id: "bakery", unit_id: "kennenlernen", location: "面包店" },
  { id: "clothing", unit_id: "einkaufen", location: "服装店" },
  { id: "baseball", unit_id: "freizeit", location: "棒球场" },
];
const game = (unit, completed, available, recommended) => ({
  data: { missions, chapters }, activeUnit: { id: unit },
  unitMissions: missions.filter((m) => m.unit_id === unit),
  unitCompleted: missions.filter((m) => m.unit_id === unit && completed.includes(m.id)).length,
  progress: { completed, available, recommended },
});

const locked = game("freizeit", [], ["one"], "one");
assert.equal(nextDestination(locked).id, "bakery");
assert.match(mapRecommendation(locked), /还未解锁/);
const finished = game("einkaufen", ["one", "two"], ["one", "two", "three"], "three");
assert.equal(nextDestination(finished).id, "baseball");
assert.match(mapRecommendation(finished), /这个单元完成啦/);
const active = game("freizeit", ["one", "two"], ["three"], "three");
assert.equal(nextDestination(active).id, "baseball");
const allDone = game("freizeit", ["one", "two", "three"], ["one", "two", "three"], "one");
assert.equal(nextDestination(allDone), undefined);
assert.match(mapRecommendation(allDone), /所有单元都完成/);
assert.match(completionDialogue({ evidence: [{ independent: false }] }), /提示或修改完成/);
assert.doesNotMatch(completionDialogue({ evidence: [{ independent: false }] }), /下一次可以先自己/);
console.log("Companion navigation regressions passed (locked unit, next unit, active unit, all done, help feedback).");
