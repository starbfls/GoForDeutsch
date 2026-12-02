"""Reviewed mnemonic cards; no automatic collection."""
DATA = [
("time-clock","classroom","die Uhr","钟；表","Es ist halb neun.","把钟面上的8点半与 halb neun 连起来：还差半小时到9点。","现在是8点半。"),
("time-timetable","classroom","der Stundenplan","课程表","Ich lese den Stundenplan.","Stunden 是课时，Plan 是安排；把课程与钟点排成一张表。","我读课程表。"),
("time-break","classroom","die Pause","休息；课间","Um zehn Uhr ist Pause.","想象两节课之间按下暂停键，把休息时段与 Pause 联系起来。","十点是课间休息。"),
("time-tuesday","classroom","Dienstag","星期二","Am Dienstag haben wir Musik.","把周二的日历格与音乐课联系起来，星期前加 am。","我们周二有音乐课。"),
("time-half","classroom","halb neun","八点半","Es ist halb neun.","指针还差半圈到9点：halb neun 是8:30，注意不是9:30。","现在是八点半。"),
("time-lesson","classroom","der Unterricht","课堂教学；上课","Der Unterricht endet um 13 Uhr.","把课堂上的老师、同学与上课时段连起来记 Unterricht。","十三点放学。"),
("time-maths","library","Mathematik","数学","Um neun Uhr haben wir Mathematik.","把数字、算式与课程名称一起记，日常也说 Mathe。","九点我们上数学课。"),
("time-music","library","Musik","音乐","Sirin mag Musik.","把 Sirin 弹琴和唱歌的画面与 Musik 联系起来。","Sirin 喜欢音乐。"),
("time-morning","library","am Morgen","在早晨","Am Morgen gehe ich zur Schule.","把晨光和去学校的路连起来；时段前用 am。","我早晨去学校。"),
("time-afternoon","library","am Nachmittag","在下午","Am Nachmittag lesen wir.","nach 是之后，Mittag 是中午；中午之后是 Nachmittag。","我们下午阅读。"),
("time-evening","library","am Abend","在晚上","Am Abend lese ich ein Buch.","想象晚饭后灯下读书，把画面与 Abend 联系起来。","我晚上读一本书。"),
("time-library","library","die Bibliothek","图书馆","Sirin liest in der Bibliothek.","把借书、书架和安静阅读的场景连起来记 Bibliothek。","Sirin 在图书馆读书。"),
("time-rehearsal","musicroom","die Probe","排练","Die Probe beginnt um halb drei.","把约定的排练时间写在钢琴旁，把 Probe 与反复练习联系起来。","排练两点半开始。"),
("time-musicroom","musicroom","der Musikraum","音乐教室","Wir treffen uns im Musikraum.","Musik 是音乐，Raum 是房间；组合成音乐教室。","我们在音乐教室见面。"),
("time-sing","musicroom","singen","唱歌","Mia und Sirin singen zusammen.","把两位伙伴一起开口唱歌的画面与 singen 联系起来。","Mia 和 Sirin 一起唱歌。"),
("time-piano","musicroom","Klavier spielen","弹钢琴","Sirin spielt Klavier.","把黑白琴键与动作 spielen 连在一起记，不加冠词。","Sirin 弹钢琴。"),
("time-fromto","musicroom","von … bis …","从……到……","Die Probe ist von 14:30 Uhr bis 15 Uhr.","在时间线上画起点和终点：von 开始，bis 截止。","排练从14:30到15点。"),
]
VOCABULARY = [{"id":cid,"chapter_id":chapter,"de":de,"zh":zh,"example":example,"mnemonic":mnemonic,"example_zh":translation,"emoji":""} for cid,chapter,de,zh,example,mnemonic,translation in DATA]
