"""Nine school/time words; each correct guess offers voluntary collection."""
from .builders import mission
from .sports import guess

MISSIONS = [
    mission("library-schoolday","找到学校日程词",50,"vocabulary","Sirin 把书合上，先和你看看今天的安排。",[
        guess("clock","die Uhr",["Sie zeigt dir, wie spät es ist.","墙上能告诉你时间的物品。","3 个字母，U 开头。"],["Uhr"]),
        guess("timetable","der Stundenplan",["Hier stehen deine Schulfächer und ihre Zeiten.","把每天的课程和时间排在一起的表。","Stunden + Plan。"],["Stundenplan"]),
        guess("break","die Pause",["In dieser Zeit haben wir keinen Unterricht und können uns erholen.","两节课之间，可以休息一会儿。","5 个字母，P 开头。"],["Pause"]),
    ]),
    mission("library-subjects","课程名称猜词",60,"vocabulary","从课堂里做的事情，找回课程名称。",[
        guess("german","Deutsch",["In diesem Fach lernst du deutsche Wörter und Sätze.","我们现在正在学习的语言。","7 个字母，D 开头。"]),
        guess("maths","Mathematik",["In diesem Fach rechnest du mit Zahlen.","你在这节课里算数、学习几何。","也可以简称 Mathe。"],["Mathe"]),
        guess("music","Musik",["In diesem Fach singst du oder spielst ein Instrument.","Sirin 喜欢的课，可以唱歌、弹钢琴。","5 个字母，M 开头。"]),
    ]),
    mission("library-dayparts","一天中的时段",70,"vocabulary","把活动与早晨、下午、晚上联系起来。",[
        guess("morning","am Morgen",["Zu dieser Tageszeit beginnt die Schule, oft um 8 Uhr.","早晨：写出带 am 的时段短语。","am + 一个 M 开头的名词。"],["Morgen","der Morgen"]),
        guess("afternoon","am Nachmittag",["Diese Tageszeit liegt nach dem Mittag und vor dem Abend.","下午：Sirin 在这个时段去排练。","am + Nach + mittag。"],["Nachmittag","der Nachmittag"]),
        guess("evening","am Abend",["Diese Tageszeit liegt nach dem Nachmittag und vor der Nacht.","晚上：写出带 am 的时段短语。","am + 一个 A 开头的名词。"],["Abend","der Abend"]),
    ]),
]
