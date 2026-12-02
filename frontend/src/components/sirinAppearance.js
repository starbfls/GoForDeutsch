import { MIA_EXPRESSIONS } from "./miaAppearance.js";

const ACTIONS = {
  smile: "抱书微笑", blink: "自然眨眼", thinking: "翻书思考",
  talking: "轻抬手讲解", happy: "面对朋友开心地笑", encourage: "伸手邀请一起尝试",
  celebrate: "比出胜利手势", wink: "抱书眨眼致意", surprised: "接住滑落的书",
  proud: "点头认可", ponder: "举书签给线索", focus: "温和安抚",
};
export function sirinLabel(name) { return "Sirin " + ACTIONS[name]; }
export function sirinSpriteStyle(name) {
  const [x, y] = MIA_EXPRESSIONS[name].cell;
  return {
    // The approved closed-eye drawing sits 18 source pixels left of the idle frame.
    transform: "scale(1.12) translate(" + (name === "blink" ? "6.091%" : "0") + ", 0)",
    backgroundImage: 'url("/assets/characters/sirin/default.png?v=20261202")',
    backgroundSize: "400% 300%",
    backgroundPosition: (x / 3) * 100 + "% " + (y / 2) * 100 + "%",
  };
}
