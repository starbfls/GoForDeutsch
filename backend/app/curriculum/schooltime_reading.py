"""Three short texts: timetable, half hours, and an achievable rehearsal plan."""
from .builders import mission, text_step

TIMETABLE = {"title":"星期二的课程表","lines":[
    "Am Dienstag beginnt der Unterricht um 8 Uhr.",
    "Von 8 Uhr bis 8:45 Uhr haben wir Deutsch.",
    "Um 9 Uhr haben wir Mathematik.",
    "Von 10 Uhr bis 10:15 Uhr ist Pause.",
    "Der Unterricht endet um 13 Uhr.",
]}
NOTE = {"title":"Sirin 的时间便签","lines":[
    "Im Deutschunterricht beginnt die Lesezeit um 8:30 Uhr: halb neun.",
    "Am Nachmittag liest Sirin um 13:30 Uhr in der Bibliothek.",
    "Um 14:30 Uhr beginnt die Musikprobe: halb drei am Nachmittag.",
    "Die Musikprobe endet um 15 Uhr.",
]}
PLAN = {"title":"放学后的约定","lines":[
    "Am Dienstag hat Mia bis 13 Uhr Unterricht.",
    "Sirin liest von 13:30 Uhr bis 14 Uhr in der Bibliothek.",
    "Um 14:30 Uhr haben Mia und Sirin Zeit.",
    "Sie treffen sich im Musikraum und singen zusammen.",
    "Sirin spielt auch Klavier.",
]}

def time_patterns(prefix, value):
    """Reviewed full matches; optional sentence prefixes never accept arbitrary facts."""
    return [rf"({prefix} )?(um )?({value})( uhr)?"]

def read(sid,prompt,question,example,answers,passage,line,hints,patterns=()):
    return text_step(sid,prompt,question,example,hints,
        f"信息在第 {line} 行；核对题目问的是课程、时间还是地点。",
        answers=answers,passage=passage,evidence_line=line,speaker="Sirin",
        accepted_patterns=list(patterns),max_length=300)

MISSIONS = [
    mission("schooltime-timetable","读懂星期二课程表",50,"reading","和 Mia、Sirin 一起找到上课与休息时间。",[
        read("start","星期二几点开始上课？","Wann beginnt der Unterricht am Dienstag?","Um 8 Uhr.",
            ["8","8:00","acht Uhr","Der Unterricht beginnt um acht Uhr"],TIMETABLE,1,
            ["先找 beginnt 后面的时间。","具体钟点前用 um。"],
            time_patterns(r"(der unterricht|die schule|er) beginnt( am dienstag)?",r"8( 00)?|acht")),
        read("subject","9点是什么课？","Welches Fach haben wir um 9 Uhr?","Mathematik.",
            ["Mathematik","Mathe","Wir haben um 9 Uhr Mathematik","Um neun Uhr haben wir Mathe"],TIMETABLE,3,
            ["找到 9 Uhr 对应的一行。","这是一门与数字有关的课程。"],
            [r"(wir haben (um (9|neun) uhr )?|um (9|neun) uhr haben wir )?(mathematik|mathe)"]),
        read("break","课间休息几点开始？","Wann beginnt die Pause?","Um 10 Uhr.",
            ["10","10:00","zehn Uhr","Die Pause beginnt um zehn Uhr"],TIMETABLE,4,
            ["Pause 是课间休息。","von … bis … 中，第一个时间是开始。"],
            time_patterns(r"(die pause|sie) beginnt",r"10( 00)?|zehn")),
    ]),
    mission("schooltime-clock","读懂半点",60,"reading","halb neun 是8点半，halb drei 是2点半。",[
        read("morning","上午阅读时间几点开始？","Wann beginnt die Lesezeit am Morgen?","Um halb neun.",
            ["8:30","8 Uhr 30","Um acht Uhr dreißig","Die Lesezeit beginnt um 8:30 Uhr"],NOTE,1,
            ["halb 表示距离下一个整点还差半小时。","halb neun 是8点半，不是9点半。"],
            time_patterns(r"(die lesezeit|sie) beginnt( am morgen)?",r"halb neun|8 30|8 uhr 30|acht uhr dreissig")),
        read("rehearsal","下午音乐排练几点开始？","Wann beginnt die Musikprobe am Nachmittag?","Um 14:30 Uhr.",
            ["14:30","14 Uhr 30","Um halb drei","Um vierzehn Uhr dreißig","Die Musikprobe beginnt um halb drei"],NOTE,3,
            ["找到 Musikprobe。","下午的 halb drei 对应24小时制14:30。"],
            time_patterns(r"(die musikprobe|sie) beginnt( am nachmittag)?",r"14 30|14 uhr 30|vierzehn uhr dreissig|halb drei")),
        read("end","排练几点结束？","Wann endet die Musikprobe?","Um 15 Uhr.",
            ["15","15:00","Um fünfzehn Uhr","Die Musikprobe endet um 15 Uhr"],NOTE,4,
            ["endet 表示结束。","别把开始时间当作结束时间。"],
            time_patterns(r"(die musikprobe|sie) endet",r"15( 00)?|fuenfzehn|drei")),
    ]),
    mission("schooltime-plan","安排放学后的时间",70,"reading","先确认双方有空，再找到见面的地点。",[
        read("free","Mia 和 Sirin 什么时候都有空？","Wann haben Mia und Sirin Zeit?","Um 14:30 Uhr.",
            ["14:30","Um halb drei","Mia und Sirin haben um 14:30 Uhr Zeit","Sie haben um halb drei Zeit"],PLAN,3,
            ["比较上课、阅读和排练的时间。","第三行直接写出了共同空闲的时间。"],
            [r"(um )?(14 30|halb drei)( uhr)?",r"(mia und sirin|sirin und mia|sie) haben um (14 30( uhr)?|halb drei) zeit"]),
        read("place","她们在哪里见面？","Wo treffen sie sich?","Im Musikraum.",
            ["Im Musikraum","Sie treffen sich im Musikraum","Mia und Sirin treffen sich im Musikraum"],PLAN,4,
            ["找 treffen sich 后面的地点。","Musik + Raum，是哪间教室？"],
            [r"((mia und sirin|sirin und mia|sie) treffen sich )?im musikraum",r"im musikraum treffen (sie sich|sich mia und sirin)"]),
        read("instrument","Sirin 会演奏什么乐器？","Welches Instrument spielt Sirin?","Klavier.",
            ["Klavier","Das Klavier","Sie spielt Klavier","Sirin spielt auch Klavier"],PLAN,5,
            ["最后一行有乐器名称。","钢琴的德语是一个 K 开头的词。"],
            [r"(das )?klavier",r"(sirin|sie) spielt( auch)? klavier"]),
    ]),
]
