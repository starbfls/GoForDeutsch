"""Unit 3 vocabulary cards; existing shared words keep their original card IDs."""
DATA = [
("sport-baseball","baseball","Baseball","棒球","Mia spielt gern Baseball.","把手套接球和绕垒的画面连起来记 Baseball。","Mia 喜欢打棒球。"),
("sport-training","baseball","das Training","训练","Das Training beginnt um 15 Uhr.","想到球场边的训练公告，把 Training 与练习的时间联系起来。","训练15点开始。"),
("sport-saturday","baseball","Samstag","星期六","Am Samstag spielen wir Baseball.","把周六的日历格与棒球训练连起来；星期前加 am。","我们周六打棒球。"),
("sport-sunday","baseball","Sonntag","星期日","Am Sonntag laufen wir im Park.","Sonne 是太阳，Sonntag 是星期日；想象周日阳光下跑步。","我们星期日在公园跑步。"),
("sport-time","baseball","um 15 Uhr","在15点","Wir treffen uns um 15 Uhr.","把时钟指向15点的画面与 um 联系起来；具体时间前用 um。","我们15点见面。"),
("sport-meet","baseball","sich treffen","见面；集合","Wir treffen uns vor dem Baseballplatz.","把两个人走到同一集合点的画面与 treffen 联系起来。","我们在棒球场前集合。"),
("sport-tabletennis","football","Tischtennis","乒乓球","Wir spielen Tischtennis.","Tisch 是桌子，Tennis 是网球；桌上的球类运动是 Tischtennis。","我们打乒乓球。"),
("sport-running","football","laufen","跑步；行走","Wir laufen im Park.","想象林荫道上的跑步者：Wir laufen im Park。","我们在公园跑步。"),
("sport-cycling","football","Fahrrad fahren","骑自行车","Alex fährt gern Fahrrad.","Fahrrad 是自行车，把车轮与 fahren 的动作放在一起记。","Alex 喜欢骑自行车。"),
("sport-practice","football","trainieren","训练；练习","Wir trainieren am Samstag.","把动词 trainieren 与名词 Training 放在同一张训练计划旁记。","我们周六训练。"),
("sport-glove","football","der Handschuh","手套","Mia trägt einen Handschuh.","Hand 是手，Schuh 是鞋；给手穿的“鞋”就是 Handschuh。","Mia 戴着一只手套。"),
("sport-racket","football","der Schläger","球拍；球棒","Ich brauche einen Schläger.","schlagen 是击打；用来击球的器材是 Schläger。","我需要一个球拍。"),
("sport-goal","football","das Tor","球门","Der Ball ist im Tor.","把白色门框与球网的画面联系到 Tor。","球在球门里。"),
("sport-gladly","tabletennis","gern","喜欢做；乐意","Ich spiele gern Tischtennis.","把 gern 放在变位动词后：Ich spiele gern …，表达喜欢做某事。","我喜欢打乒乓球。"),
("sport-can","tabletennis","können","能够；会","Ich kann gut Tischtennis spielen.","像球台两端一样记住句子两端：Ich kann … spielen。","我很会打乒乓球。"),
("sport-free","tabletennis","Zeit haben","有空；有时间","Hast du am Samstag Zeit?","把空白的周六日程格与 Zeit haben 联系起来。","你周六有空吗？"),
("sport-table","tabletennis","die Tischtennisplatte","乒乓球台","Wir treffen uns an der Tischtennisplatte.","Tischtennis 加 Platte（板、台面），就是乒乓球台。","我们在乒乓球台旁集合。"),
("sport-together","tabletennis","mit mir","和我一起","Möchtest du mit mir Tischtennis spielen?","想象邀请伙伴加入同一张球台：mit mir，和我一起。","你想和我一起打乒乓球吗？"),
]
VOCABULARY = [{"id":cid,"chapter_id":chapter,"de":de,"zh":zh,"example":example,"mnemonic":mnemonic,"example_zh":translation,"emoji":""} for cid,chapter,de,zh,example,mnemonic,translation in DATA]
