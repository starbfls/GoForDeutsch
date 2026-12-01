// All outfits share the approved 12-frame action layout (4 columns, 3 rows).
const IMAGE_REVISION = "actions-v3-20261201";

function appearance(id, blinkX = 0, zoom = 1) {
  return {
    id,
    image: `/assets/characters/mia/${id}.png?v=${IMAGE_REVISION}`,
    columns: 4,
    rows: 3,
    zoom,
    offsets: { blink: [blinkX, 0] },
  };
}

export const MIA_APPEARANCE = appearance("school-uniform", 3.046);

export const OUTFIT_APPEARANCES = {
  "baseball-uniform": {
    ...appearance("baseball-uniform", 3.046, 1.1),
    labels: {
      "smile": "Mia 准备投球",
      "blink": "Mia 自然眨眼",
      "thinking": "Mia 看球思考",
      "talking": "Mia 握球讲解",
      "happy": "Mia 练习后开心地笑",
      "encourage": "Mia 碰拳鼓励",
      "celebrate": "Mia 接球庆祝",
      "wink": "Mia 帽沿致意",
      "surprised": "Mia 意外接球",
      "proud": "Mia 拍手套认可",
      "ponder": "Mia 悄声提示",
      "focus": "Mia 递球安抚"
    },
  },
  "pink-cardigan": appearance("pink-cardigan", 1.015),
  "casual-hoodie": appearance("casual-hoodie", 1.692),
  "school-uniform": MIA_APPEARANCE,
  "pink-gingham": appearance("pink-gingham", 2.707),
  "blue-gingham": appearance("blue-gingham", 2.369),
};

// Keep API expression names stable. Outfits can override gesture descriptions.
export const MIA_EXPRESSIONS = {
  smile: { cell: [0, 0], label: "Mia 默认微笑" },
  blink: { cell: [1, 0], label: "Mia 闭眼眨眼" },
  thinking: { cell: [2, 0], label: "Mia 思考" },
  talking: { cell: [3, 0], label: "Mia 摊手讲解" },
  happy: { cell: [0, 1], label: "Mia 开心" },
  encourage: { cell: [1, 1], label: "Mia 点赞鼓励" },
  celebrate: { cell: [2, 1], label: "Mia 握拳庆祝" },
  wink: { cell: [3, 1], label: "Mia 眨眼招手" },
  surprised: { cell: [0, 2], label: "Mia 惊讶" },
  proud: { cell: [1, 2], label: "Mia 鼓掌" },
  ponder: { cell: [2, 2], label: "Mia 举指提示" },
  focus: { cell: [3, 2], label: "Mia 安抚" },
};

export function miaSpriteStyle(name, outfit = "school-uniform") {
  const selected = OUTFIT_APPEARANCES[outfit] || MIA_APPEARANCE;
  const [x, y] = MIA_EXPRESSIONS[name].cell;
  const [offsetX, offsetY] = selected.offsets[name] || [0, 0];
  return {
    transform: `scale(${selected.zoom}) translate(${offsetX}%, ${offsetY}%)`,
    backgroundImage: `url("${selected.image}")`,
    backgroundSize: `${selected.columns * 100}% ${selected.rows * 100}%`,
    backgroundPosition: `${(x / (selected.columns - 1)) * 100}% ${(y / (selected.rows - 1)) * 100}%`,
  };
}
