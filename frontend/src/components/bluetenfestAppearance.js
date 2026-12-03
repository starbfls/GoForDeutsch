// Approved Blütenfest poses; independent gestures keep the existing expression API.
export const BLUETENFEST_APPEARANCE = {
  id: "bluetenfest",
  image: "/assets/characters/mia/bluetenfest.png?v=20261202",
  columns: 4, rows: 3, zoom: 0.98,
  widthScale: (1100 / 4) / (1429 / 3) / (2 / 3),
  dimensions: [1100, 1429],
  offsets: { blink: [2.545, 0] },
  // The lifted tray needs a wider crop. The small inset excludes the neighboring
  // silhouette below it while retaining the complete tray at shoulder height.
  clipPaths: { encourage: "polygon(0 0,100% 0,100% 30%,92% 30%,92% 46%,100% 46%,100% 100%,0 100%)" },
  crops: {
    celebrate: { rect: [525, 1429 / 3, 300, 1429 / 3],
      clipPath: "polygon(8.34% 0,100% 0,100% 100%,8.34% 100%,8.34% 45%,0 45%,0 32%,8.34% 32%)" },
  },
  labels: {
    smile: "Mia 托盘迎接", blink: "Mia 自然眨眼",
    thinking: "Mia 看菜单思考", talking: "Mia 介绍菜单",
    happy: "Mia 扶花饰欢笑", encourage: "Mia 小指约定",
    celebrate: "Mia 举盘致意", wink: "Mia 提裙眨眼致意",
    surprised: "Mia 扶稳倾斜托盘", proud: "Mia 展示茶点",
    ponder: "Mia 轻点太阳穴提示", focus: "Mia 双手示意慢慢来",
  },
};
