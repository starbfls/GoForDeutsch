import atlasSpriteStyle from "./atlasSpriteStyle.js";
import { MIA_EXPRESSIONS } from "./miaAppearance.js";

const ACTIONS = {
  smile: "抱书微笑", blink: "自然眨眼", thinking: "翻书思考",
  talking: "轻抬手讲解", happy: "面对朋友开心地笑", encourage: "伸手邀请一起尝试",
  celebrate: "比出胜利手势", wink: "抱书眨眼致意", surprised: "接住滑落的书",
  proud: "点头认可", ponder: "举书签给线索", focus: "温和安抚",
};
export const SIRIN_APPEARANCES = {
  "sirin-default": { id: "sirin-default", image: "/assets/characters/sirin/default.png?v=20261202", zoom: 1.12, widthScale: 1, blinkX: 6.091 },
  "sirin-blue-cardigan": { id: "sirin-blue-cardigan", image: "/assets/characters/sirin/blue-cardigan.png?v=20261202", zoom: 0.98, widthScale: (1100 / 4) / (1429 / 3) / (2 / 3), blinkX: -0.727,
    dimensions: [1100, 1429],
    clipPaths: { surprised: "polygon(0 0,100% 0,100% 52%,88% 52%,88% 74%,100% 74%,100% 100%,0 100%)" },
    crops: { proud: { rect: [250, 1429 * 2 / 3, 300, 1429 / 3],
      clipPath: "polygon(8.34% 0,100% 0,100% 100%,8.34% 100%,8.34% 74%,3% 74%,3% 52%,8.34% 52%)" } } },
};
export function sirinLabel(name) { return "Sirin " + ACTIONS[name]; }
export function sirinSpriteStyle(name, outfit = "sirin-default") {
  const appearance = SIRIN_APPEARANCES[outfit] || SIRIN_APPEARANCES["sirin-default"];
  return atlasSpriteStyle(name, { ...appearance, offsets: { blink: [appearance.blinkX, 0] } }, MIA_EXPRESSIONS[name].cell);
}
