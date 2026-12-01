"""Unit 3 reading: notice, messages and matching free time to a training plan."""
from .builders import mission, text_step

NOTICE = {"title":"棒球训练公告","lines":[
    "Am Samstag trainieren wir Baseball.",
    "Das Training beginnt um 15 Uhr.",
    "Wir treffen uns vor dem Baseballplatz.",
    "Bitte bring einen Handschuh mit.",
]}
MESSAGES = {"title":"Mia 和 Alex 的周末消息","lines":[
    "Mia spielt gern Baseball.",
    "Alex fährt gern Fahrrad.",
    "Am Sonntag laufen Mia und Alex im Park.",
    "Sie treffen sich um 10 Uhr an der Bank.",
]}
PLAN = {"title":"哪场训练适合 Mia？","lines":[
    "Am Samstag beginnt das Fußballtraining um 14 Uhr.",
    "Das Baseballtraining beginnt um 15 Uhr.",
    "Mia hat am Samstag erst ab 15 Uhr Zeit.",
    "Deshalb geht Mia zum Baseballtraining.",
    "Mia und Alex treffen sich vor dem Baseballplatz.",
]}

def read(sid, prompt, question, example, answers, passage, line, hints, patterns=()):
    return text_step(sid, prompt, question, example, hints,
        f"信息在第 {line} 行，结合问题核对活动、日期、时间或地点。",
        answers=answers, passage=passage, evidence_line=line, speaker="训练伙伴",
        accepted_patterns=list(patterns), max_length=300)

MISSIONS = [
    mission("baseball-notice","读懂训练公告",50,"reading","找到日期、时间和集合地点。",[
        read("day","棒球训练安排在星期几？","An welchem Tag ist das Training?","Am Samstag.",
            ["Samstag","Am Samstag","Das Training ist am Samstag","Wir trainieren am Samstag"],NOTICE,1,
            ["先找星期名称。","Samstag 表示星期六。"],
            [r"(das (baseball)?training (ist|findet) am samstag( statt)?|am samstag (ist|findet) das (baseball)?training( statt)?)"]),
        read("time","训练几点开始？","Wann beginnt das Training?","Um 15 Uhr.",
            ["15 Uhr","15","15:00","Um 15 Uhr","Um fünfzehn Uhr","Das Training beginnt um 15 Uhr","Es beginnt um fünfzehn Uhr"],NOTICE,2,
            ["找 beginnt 后面的时间。","um 后接具体时间。"],
            [r"((das (baseball)?training|es) (beginnt|startet|faengt)( um)? |um )?(15|fuenfzehn)( 00)?( uhr)?( an)?"]),
        read("meeting","大家在哪里集合？","Wo treffen wir uns?","Vor dem Baseballplatz.",
            ["Vor dem Baseballplatz","Wir treffen uns vor dem Baseballplatz","Am Eingang des Baseballplatzes"],NOTICE,3,
            ["第 3 行告诉你集合地点。","vor dem … 表示在……前面。"],
            [r"(wir treffen uns |der treffpunkt ist )?vor dem baseballplatz",r"vor dem baseballplatz treffen wir uns"]),
    ]),
    mission("baseball-messages","读懂伙伴的消息",60,"reading","区分人物、爱好和约定时间。",[
        read("mia-hobby","Mia 喜欢什么运动？","Was spielt Mia gern?","Baseball.",
            ["Baseball","Mia spielt gern Baseball","Sie spielt gerne Baseball","Baseball spielen"],MESSAGES,1,
            ["看 Mia 所在的一行。","spielen 后面的运动名称就是线索。"],
            [r"(mia|sie) spielt( sehr)? gerne? baseball"]),
        read("alex-hobby","Alex 喜欢做什么？","Was macht Alex gern?","Fahrrad fahren.",
            ["Fahrrad fahren","Alex fährt gern Fahrrad","Er fährt gerne Fahrrad","Rad fahren"],MESSAGES,2,
            ["这里不是 Mia 的爱好。","fährt Fahrrad 表示骑自行车。"],
            [r"(alex|er) faehrt( sehr)? gerne?( mit dem)? (fahrrad|rad)",r"(fahrrad|rad)( fahren)?"]),
        read("sunday-time","星期日大家几点见面？","Um wie viel Uhr treffen sie sich am Sonntag?","Um 10 Uhr.",
            ["10","10 Uhr","Um 10 Uhr","Um zehn Uhr","Sie treffen sich um 10 Uhr","Mia und Alex treffen sich um zehn Uhr"],MESSAGES,4,
            ["最后一行有时间和地点。","这次只需要回答时间。"],
            [r"((sie|mia und alex|alex und mia) treffen sich( am sonntag)? (um )?|um )?(10|zehn)( 00)?( uhr)?"]),
    ]),
    mission("baseball-plan","选出合适的训练",70,"reading","对照训练表和 Mia 的空闲时间。",[
        read("football-time","足球训练几点开始？","Wann beginnt das Fußballtraining?","Um 14 Uhr.",
            ["14","14 Uhr","Um 14 Uhr","Um vierzehn Uhr","Das Fußballtraining beginnt um 14 Uhr"],PLAN,1,
            ["看足球训练对应的第一行。","别把棒球训练时间当作足球训练时间。"],
            [r"((das fussballtraining|es) (beginnt|startet|faengt)( um)? |um )?(14|vierzehn)( 00)?( uhr)?( an)?"]),
        read("fits","按 Mia 的空闲时间，她参加哪项训练？","Welches Training passt für Mia?","Das Baseballtraining.",
            ["Baseball","Baseballtraining","Das Baseballtraining","Mia geht zum Baseballtraining","Sie kann am Baseballtraining teilnehmen"],PLAN,4,
            ["比较前两行时间和 Mia 有空的时间。","她从 15 点起才有空。"],
            [r"(das )?baseball(training)?",r"(mia|sie) (geht zum|besucht das|waehlt das) baseballtraining"]),
        read("partners","最后约好见面的两个人是谁？","Wer trifft sich vor dem Baseballplatz?","Mia und Alex.",
            ["Mia und Alex","Alex und Mia","Mia und Alex treffen sich vor dem Baseballplatz","Alex und Mia treffen sich vor dem Baseballplatz"],PLAN,5,
            ["最后一行提到了两个人。","用 und 把两个名字连起来。"],
            [r"(mia und alex|alex und mia)( treffen sich( vor dem baseballplatz)?)?"]),
    ]),
]
