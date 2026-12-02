// Short authored dialogue, shared by replay and first-time scene entry.
export const SCHOOL_STORIES = {
  classroom: {
    id: "sirin-intro", title: "认识 Sirin",
    turns: [
      { who: "mia", expression: "happy", text: "Das ist Sirin, meine Freundin. 这是我的朋友 Sirin，她和我们同岁，喜欢读书，也很会弹钢琴！" },
      { who: "sirin", expression: "talking", text: "Hallo. Schön, dich kennenzulernen. 下午我想去音乐教室排练，先一起看看今天的课程表吧。" },
      { who: "mia", expression: "encourage", text: "这次我一定看准时间！Wann haben wir Zeit? 我们什么时候都有空呢？" },
      { who: "sirin", expression: "happy", text: "那就一起找找。先读课程表，不用着急。Wir haben Zeit." },
    ],
  },
  library: {
    id: "sirin-library", title: "图书馆里的便签",
    turns: [
      { who: "mia", expression: "thinking", text: "halb neun……我刚才差点看成九点半了。Sirin，你在书里夹的是什么？" },
      { who: "sirin", expression: "ponder", text: "一张时间便签。halb neun 是八点半。把单词和今天要做的事情放在一起，会比较好记。" },
      { who: "mia", expression: "happy", text: "找到啦！先猜几张词卡，下午再一起去音乐教室。Bis später!" },
    ],
  },
  musicroom: {
    id: "sirin-music", title: "音乐教室的约定",
    turns: [
      { who: "sirin", expression: "talking", text: "Die Probe beginnt um halb drei. 排练下午两点半开始。我弹钢琴，你和 Mia 可以一起唱歌。" },
      { who: "mia", expression: "happy", text: "Ja, gern! 我们先把时间和活动写清楚，这样就不会记错了。" },
      { who: "sirin", expression: "happy", text: "写好后就告诉我。Zusammen macht es mehr Spaß. 有朋友在，我也很开心。" },
    ],
  },
};
export const SCHOOL_GUIDES = {
  classroom: { welcome: "Guten Morgen! 今天认识我的朋友 Sirin，一起读课程表，看看放学后什么时候有空。", observe: "先找星期、课程与钟点。halb neun 是8:30，注意与9:30区分。", goal: "阅读 · 课程表与时间" },
  library: { welcome: "Sirin 在图书馆等我们。先从用途和活动线索猜词，再把想复习的词收进单词卡。", observe: "把单词放回今天的安排里：上什么课，什么时候休息，下午去哪里。", goal: "单词 · 学校与时段" },
  musicroom: { welcome: "Sirin 已经准备好琴谱了。我们写清学校日程、排练时间和邀请，约好一起唱歌。", observe: "具体时间用 um，星期用 am，起止时间用 von … bis …。先写一句，再连成一段。", goal: "写作 · 日程与排练约定" },
};
