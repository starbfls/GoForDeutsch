"""Unit 3 writing: interests, an invitation and a complete weekend arrangement."""
from .builders import mission, text_step

BRIEF = {"title":"和 Mia 约一场球","facts":[
    "活动：Tischtennis spielen（打乒乓球）","星期：Samstag（周六）",
    "时间：15 Uhr（下午三点），Mia 此时有空",
    "地点：an der Tischtennisplatte（乒乓球台旁）",
]}
ACTIVITY = {"id":"activity","label":"邀请或提出一起打乒乓球","patterns":[
    r"ich (moechte|wuerde gerne?) (zusammen )?mit dir tischtennis spielen",
    r"ich (moechte|wuerde gerne?) tischtennis (zusammen )?mit dir spielen",
    r"moechtest du (mit mir |zusammen )?tischtennis spielen",
    r"hast du lust (mit mir |zusammen )?tischtennis zu spielen",
    r"(lass uns|wir koennen)( zusammen)? tischtennis spielen",
    r"spielen wir( zusammen)? tischtennis",
]}
TIME = {"id":"time","label":"约好周六15点","patterns":[
    r"wir treffen uns am samstag um (15|fuenfzehn) uhr",
    r"am samstag treffen wir uns um (15|fuenfzehn) uhr",
    r"wir treffen uns um (15|fuenfzehn) uhr am samstag",
    r"wir spielen am samstag um (15|fuenfzehn) uhr( tischtennis)?",
    r"am samstag spielen wir um (15|fuenfzehn) uhr( tischtennis)?",
]}
PLACE = {"id":"place","label":"说明在乒乓球台旁集合","patterns":[
    r"wir treffen uns (an|bei|vor) (der tischtennisplatte|den tischtennisplatten)",
    r"(an|bei|vor) (der tischtennisplatte|den tischtennisplatten) treffen wir uns",
    r"(der|unser) treffpunkt ist (an|bei|vor) (der tischtennisplatte|den tischtennisplatten)",
]}
CONFIRM = {"id":"confirm","label":"询问对方是否方便","patterns":[
    r"passt( dir)? das",r"ist das (okay|ok|in ordnung)",r"geht das( fuer dich)?",r"kannst du kommen",
]}

def write(sid, prompt, question, example, hints, *, answers=None, patterns=(), rubric=None):
    extra = {"brief":BRIEF,"max_length":1000,"accepted_patterns":list(patterns)}
    if rubric: extra["rubric"] = rubric
    return text_step(sid,prompt,question,example,hints,
        "先检查活动、时间与地点是否符合当前要求，再试着换一种正确说法。",answers=answers,**extra)

MISSIONS = [
    mission("tabletennis-interests","说说你的运动爱好",50,"writing","写出喜欢做什么、会做什么，并问问伙伴是否有空。",[
        write("interest","用一句话说你喜欢打乒乓球。","Was machst du gern?","Ich spiele gern Tischtennis.",
            ["用 spielen 表达球类活动。","gern 或 gerne 表示喜欢做某事。"],
            answers=["Ich spiele gern Tischtennis","Ich spiele gerne Tischtennis","Tischtennis spiele ich gern"],
            patterns=[r"ich spiele( sehr)? gerne? tischtennis",r"tischtennis spiele ich( sehr)? gerne?"]),
        write("ability","告诉 Mia：你很会打乒乓球。","Was kannst du gut?","Ich kann gut Tischtennis spielen.",
            ["用 Ich kann … 表达能力。","主要动词 spielen 放到句尾。"],
            answers=["Ich kann gut Tischtennis spielen","Ich kann Tischtennis gut spielen"],
            patterns=[r"ich kann( sehr)? gut tischtennis spielen",r"ich kann tischtennis( sehr)? gut spielen",r"tischtennis kann ich( sehr)? gut spielen"]),
        write("free-time","问 Mia：周六有空吗？","Frag Mia nach ihrer Zeit am Samstag.","Hast du am Samstag Zeit?",
            ["问句可以从 Hast du … 开始。","星期前用 am。"],
            answers=["Hast du am Samstag Zeit","Hast du Zeit am Samstag","Bist du am Samstag frei"],
            patterns=[r"hast du( zeit am samstag| am samstag zeit)",r"bist du am samstag frei",r"kannst du am samstag"]),
    ]),
    mission("tabletennis-invitation","把邀请写清楚",60,"writing","提出活动，约定时间，再说明集合地点。",[
        write("invite","邀请 Mia 和你一起打乒乓球。","Lade Mia zum Tischtennisspielen ein.","Möchtest du mit mir Tischtennis spielen?",
            ["可以问 Möchtest du …?，也可以提出一起活动。","mit mir 表示和我一起。"],
            answers=["Möchtest du mit mir Tischtennis spielen","Lass uns Tischtennis spielen","Hast du Lust mit mir Tischtennis zu spielen"],
            patterns=ACTIVITY["patterns"]),
        write("when","写一句话：我们周六15点见面。","Wann treffen wir uns?","Wir treffen uns am Samstag um 15 Uhr.",
            ["星期用 am，具体时间用 um。","也可以把 Am Samstag 放在句首。"],
            answers=["Wir treffen uns am Samstag um 15 Uhr","Am Samstag treffen wir uns um fünfzehn Uhr"],patterns=TIME["patterns"]),
        write("where","写一句话：我们在乒乓球台旁见面。","Wo treffen wir uns?","Wir treffen uns an der Tischtennisplatte.",
            ["Tischtennisplatte 是乒乓球台。","an der … 表示在……旁边。"],
            answers=["Wir treffen uns an der Tischtennisplatte","An der Tischtennisplatte treffen wir uns","Unser Treffpunkt ist bei der Tischtennisplatte"],patterns=PLACE["patterns"]),
    ]),
    mission("tabletennis-weekend","写好周末约定",70,"writing","把活动、日期、时间和地点写成一段完整邀请。",[
        write("two-lines","写两句话：想和 Mia 打乒乓球，约好周六15点。","Schreib einen Vorschlag und die Zeit.",
            "Ich möchte mit dir Tischtennis spielen. Wir treffen uns am Samstag um 15 Uhr.",
            ["第一句提出活动，第二句写时间。","检查 Samstag 和 15 Uhr 是否都表达清楚。"],
            rubric={"checks":[ACTIVITY,TIME],"min_sentences":2,"max_words":60}),
        write("three-lines","写三句话：提出打乒乓球，约好周六15点，并说明在球台旁集合。","Ergänze euren Treffpunkt.",
            "Möchtest du mit mir Tischtennis spielen? Wir treffen uns am Samstag um 15 Uhr. Wir treffen uns an der Tischtennisplatte.",
            ["活动、时间和地点各写一句。","读一遍，看 Mia 是否知道什么时候去哪里。"],
            rubric={"checks":[ACTIVITY,TIME,PLACE],"min_sentences":3,"max_words":75}),
        write("weekend","写四句话：邀请 Mia 打乒乓球，写明周六15点、球台旁集合，并问她是否方便。","Schreib eure Verabredung für Samstag.",
            "Möchtest du mit mir Tischtennis spielen? Wir treffen uns am Samstag um 15 Uhr. Wir treffen uns an der Tischtennisplatte. Passt das?",
            ["最后加一句确认问题。","不用照抄例句；信息和基本结构正确即可。"],
            rubric={"checks":[ACTIVITY,TIME,PLACE,CONFIRM],"min_sentences":4,"max_words":90}),
    ]),
]
