"""Write a school-day plan and invite Sirin to a short rehearsal."""
from .builders import mission, text_step

BRIEF = {"title":"和 Sirin 的排练约定","facts":[
    "星期：Dienstag（周二）；上课至13 Uhr",
    "共同有空的时间：14:30 Uhr（下午两点半）",
    "地点：im Musikraum（音乐教室）；活动：zusammen singen（一起唱歌）",
    "排练：14:30–15:00；Sirin 会弹钢琴，你和 Mia 可以唱歌",
]}
SCHOOL = {"id":"school","label":"说明周二上课至13点","patterns":[
    r"ich habe am dienstag bis (13|dreizehn) uhr unterricht",
    r"am dienstag habe ich bis (13|dreizehn) uhr unterricht",
    r"(mein|der) unterricht endet am dienstag um (13|dreizehn) uhr",
    r"am dienstag endet (mein|der) unterricht um (13|dreizehn) uhr",
]}
FREE = {"id":"free","label":"说明14:30有空","patterns":[
    r"ich habe( am dienstag)? um (14 30( uhr)?|vierzehn uhr dreissig|halb drei) zeit",
    r"um (14 30( uhr)?|vierzehn uhr dreissig|halb drei) habe ich( am dienstag)? zeit",
    r"(am dienstag )?bin ich um (14 30( uhr)?|halb drei) frei",
]}
SING = {"id":"sing","label":"提出在音乐教室一起唱歌","patterns":[
    r"(wir koennen|lass uns)( zusammen)? im musikraum( zusammen)? singen",
    r"(wir koennen|lass uns)( zusammen)? singen im musikraum",
    r"(moechtest du|wollen wir)( mit mir| zusammen)? im musikraum( zusammen)? singen",
    r"im musikraum koennen wir( zusammen)? singen",
    r"ich moechte( mit dir| zusammen)? im musikraum( zusammen)? singen",
]}
CONFIRM = {"id":"confirm","label":"问对方是否方便","patterns":[
    r"passt( dir)? das",r"ist das (okay|ok|in ordnung)",r"geht das( fuer dich)?",r"kannst du kommen",
]}

def write(sid,prompt,question,example,hints,answers=None,patterns=(),rubric=None):
    extra={"brief":BRIEF,"max_length":1000,"accepted_patterns":list(patterns)}
    if rubric: extra["rubric"]=rubric
    return text_step(sid,prompt,question,example,hints,
        "时间和活动要与约定一致；可以换一种正确说法。",answers=answers,**extra)

MISSIONS = [
    mission("music-time","说清排练时间",50,"writing","从一个钟点写起，帮 Mia 记住排练时间。",[
        write("clock","替 Mia 练一句时间表达：现在是8点半。","Wie spät ist es?","Es ist halb neun.",
            ["Es ist … 表达现在的时间。","halb neun 对应8:30。"],
            ["Es ist halb neun","Es ist 8:30 Uhr","Es ist acht Uhr dreißig"],
            [r"es ist (halb neun|8 30( uhr)?|acht uhr dreissig)"]),
        write("start","写一句话：排练14:30开始。","Wann beginnt die Probe?","Die Probe beginnt um 14:30 Uhr.",
            ["以 Die Probe beginnt … 开始。","下午两点半也可以写成 halb drei。"],
            ["Die Probe beginnt um halb drei","Die Musikprobe beginnt um vierzehn Uhr dreißig"],
            [r"(die (musik)?probe|sie) beginnt um (14 30( uhr)?|vierzehn uhr dreissig|halb drei)",
             r"um (14 30( uhr)?|vierzehn uhr dreissig|halb drei) beginnt die (musik)?probe"]),
        write("duration","写一句话：排练从14:30到15点。","Von wann bis wann ist die Probe?","Die Probe ist von 14:30 Uhr bis 15 Uhr.",
            ["用 von … bis … 写开始和结束时间。","bis 后面接结束的钟点。"],
            ["Die Probe dauert von halb drei bis drei Uhr","Wir proben von 14:30 bis 15 Uhr"],
            [r"(die (musik)?probe (ist|dauert)|wir proben) von (14 30( uhr)?|halb drei|vierzehn uhr dreissig) bis (15|fuenfzehn|drei)( uhr)?"]),
    ]),
    mission("music-schedule","写出你的日程",60,"writing","先上课，再约好有空的时间和活动。",[
        write("school","告诉 Sirin：你周二上课到13点。","Wann endet dein Unterricht am Dienstag?","Am Dienstag habe ich bis 13 Uhr Unterricht.",
            ["星期用 am，截止时间用 bis。","也可以用 Unterricht endet … 表达。"],patterns=SCHOOL["patterns"]),
        write("free","告诉 Sirin：你14:30有空。","Wann hast du Zeit?","Ich habe um 14:30 Uhr Zeit.",
            ["有空是 Zeit haben。","把 Um halb drei 放句首也可以。"],patterns=FREE["patterns"]),
        write("sing","邀请 Sirin 在音乐教室一起唱歌。","Was können wir im Musikraum machen?","Wir können im Musikraum zusammen singen.",
            ["可以提出 Wir können … 或 Lass uns …。","singen 放在句尾；地点用 im Musikraum。"],patterns=SING["patterns"]),
    ]),
    mission("music-invitation","给 Sirin 写个约定",70,"writing","把学校日程、有空时间和排练邀请连起来。",[
        write("two","写两句话：周二上课到13点，14:30有空。","Schreib deinen Plan für Dienstag.",
            "Am Dienstag habe ich bis 13 Uhr Unterricht. Um 14:30 Uhr habe ich Zeit.",
            ["上课的结束时间与有空时间各写一句。","检查 Dienstag、13 Uhr 和14:30。"],
            rubric={"checks":[SCHOOL,FREE],"min_sentences":2,"max_words":60}),
        write("three","写三句话：周二上课到13点，14:30有空，提议在音乐教室一起唱歌。","Ergänze eure Musikprobe.",
            "Am Dienstag habe ich bis 13 Uhr Unterricht. Um halb drei habe ich Zeit. Lass uns im Musikraum zusammen singen!",
            ["第三句说明地点和活动。","不用照抄例句，信息与语法要正确。"],
            rubric={"checks":[SCHOOL,FREE,SING],"min_sentences":3,"max_words":75}),
        write("invitation","写四句话：说明周二上课到13点、14:30有空，提议在音乐教室一起唱歌，并询问是否方便。","Schreib Sirin eine kurze Nachricht.",
            "Am Dienstag habe ich bis 13 Uhr Unterricht. Um 14:30 Uhr habe ich Zeit. Wir können im Musikraum zusammen singen. Passt das?",
            ["最后加一个确认问题。","四句分别写学校日程、空闲时间、活动地点和确认。"],
            rubric={"checks":[SCHOOL,FREE,SING,CONFIRM],"min_sentences":4,"max_words":90}),
    ]),
]
