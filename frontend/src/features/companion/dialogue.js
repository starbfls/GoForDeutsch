import { SCHOOL_GUIDES } from "./schoolStories";
import { FREIZEIT_GUIDES } from "./freizeitDialogue.js";
export const SCENE_GUIDES = {
  ...FREIZEIT_GUIDES,
  ...SCHOOL_GUIDES,
  clothing: {
    welcome: "Willkommen! 我想看看这里的衣服和发饰！先帮我读读尺码和价格吧。完成三个练习，还能获得一套新服装。",
    observe: "Welche Größe? 留意颜色、尺码和价格。先找原文的证据，再回答店员。",
    goal: "阅读 · 颜色、尺码与价格",
  },
  electronics: {
    welcome: "Hallo! 这家店里有 Handy、Laptop，还有不少熟悉的东西。读用途线索，猜猜它们的德语名字。",
    observe: "从功能想物品，再想德语名称。猜对之后，可以选择把这个词加入单词卡。",
    goal: "单词 · 电子产品猜词",
  },
  restaurant: {
    welcome: "Guten Appetit! 我会先看看有没有牛奶和奶油甜点！这次按 Alex 的设定练习订位、点餐和结账，把菜单上的要求说清楚。",
    observe: "Ich möchte … 从一句简单的点餐开始，把人数、食物、饮料和结账串起来。",
    goal: "写作 · 从点餐到完整对话",
  },
  bakery: {
    welcome:
      "Guten Tag! 面包店闻起来好香，我想看看奶油点心！我们先读柜台信息，再回答店员；答案的证据就在原文里。",
    observe:
      "Schau mal! 先找问题中的关键词，再回到原文找价格、数量或去向。我给线索，你来回答店员。",
    goal: "阅读 · 读材料，回答店员",
  },
  park: {
    welcome:
      "Willkommen im Park! 看看树、长椅和水面。读线索猜单词，想不起来时再要一条线索。",
    observe:
      "根据用途或特征回忆德语单词。需要时点“再给一条线索”，不会扣金币。",
    goal: "单词 · 根据线索猜词",
  },
  school: {
    welcome:
      "Hallo! 我们到 Schule 了。今天用角色 Alex 的信息练习写话，最后完成一段自我介绍。",
    observe:
      "这次你扮演 Alex，可以从 Ich heiße Alex. 开始。先写一句，再把角色卡上的年龄、课程和活动喜好连起来。",
    goal: "写作 · 从一句话到自我介绍",
  },
};
export function sceneGuide(id, companionId = "mia") {
  const guide = SCENE_GUIDES[id] || SCENE_GUIDES.bakery;
  if (companionId !== "sirin") return guide;
  return { ...guide, welcome: "Hallo. 我们一起看看这里的练习。先读清要求，再一步一步来；需要线索时可以叫我。", observe: guide.observe };
}
export function nextDestination(game) {
  const completed = new Set(game.progress.completed);
  const available = new Set(game.progress.available || []);
  const canStart = (item) => !completed.has(item.id) && available.has(item.id);
  const missions = game.data?.missions || [];
  const mission = (game.unitMissions || []).find(canStart)
    || missions.find((item) => item.id === game.progress.recommended && canStart(item))
    || missions.find(canStart);
  return game.data?.chapters.find((item) => item.id === mission?.chapter_id);
}
export function mapGreeting(game) {
  const count = game.unitCompleted;
  if (game.activeUnit?.id === "schulzeit" && !count) return game.companion.id === "sirin" ? "Willkommen! 今天一起读课程表、认识时间，再去音乐教室写个约定吧。" : "Guten Morgen! 欢迎来到第四单元 Schulzeit。我的朋友 Sirin 在教室等我们，先去认识她，再一起安排今天的时间吧。";
  if (count) return "Willkommen zurück! 这个单元已完成 " + count + "/" + game.unitMissions.length + " 个练习。今天先复习，还是去下一个地点？我陪你一起选。";
  if (game.activeUnit?.id === "freizeit") return "Hallo! 欢迎来到第三单元 Freizeit。棒球是我的爱好！我们先读训练消息，再去足球场猜词，最后在乒乓球区约好周末活动。";
  return game.activeUnit?.id === "einkaufen"
    ? "Hallo! 欢迎来到第二单元 Einkaufen。我们一起逛商场：服装店读信息，电器店猜单词，最后去餐厅写一段话。先去哪儿看看？"
    : "Guten Tag! 欢迎来到第一单元 Kennenlernen。我是 Mia。我们先看看小镇，选好地点后再一起练德语。";
}
export function mapRecommendation(game) {
  if (game.progress.completed.length === game.data?.missions.length)
    return "Gut gemacht! 所有单元都完成了。接下来可以复习单词，或者回到某个场景再独立试一次。";
  const destination = nextDestination(game);
  if (!destination) return "暂时没找到可开始的练习。先回地图看看，或者复习收录的单词吧。";
  const outsideUnit = destination.unit_id !== game.activeUnit?.id;
  const prefix = outsideUnit
    ? game.unitCompleted === game.unitMissions.length
      ? "这个单元完成啦！我们去下个单元看看。"
      : "这里的练习还未解锁，我们先完成前面的练习。"
    : "";
  return prefix + "下一站可以去" + destination.location + "。准备好再开始，Los geht’s!";
}
export function completionDialogue(run) {
  const independent = run.evidence.filter((item) => item.independent).length;
  return `Gut gemacht! 这次有 ${independent}/${run.evidence.length} 步独立完成。${independent === run.evidence.length ? "换一个情境，还能用出刚才的表达吗？" : "其余步骤也经过提示或修改完成了。哪里还拿不准，我们就再练一句！"}`;
}
