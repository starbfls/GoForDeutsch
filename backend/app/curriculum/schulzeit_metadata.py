"""Unit 4: a school day leading to a rehearsal with Sirin."""
UNIT = {"id":"schulzeit","number":4,"title":"Schulzeit","available":True,"theme":"purple","map_image":"/assets/units/schulzeit/map.png","map_label":"学校走廊学习地图","scenes":["classroom","library","musicroom"]}
CHAPTERS = [
    {"id":"classroom","unit_id":"schulzeit","number":1,"title":"教室","location":"教室","de":"Klassenzimmer","map_de":"Klasse","description":"阅读 · 课程表与时间","mode":"reading","mode_label":"阅读","image":"/assets/units/schulzeit/scenes/classroom.png","expression":"smile","map":{"x":0.33,"y":0.48}},
    {"id":"library","unit_id":"schulzeit","number":2,"title":"图书馆","location":"图书馆","de":"Bibliothek","map_de":"Bibliothek","description":"单词 · 学校与时段","mode":"vocabulary","mode_label":"猜词","image":"/assets/units/schulzeit/scenes/library.png","expression":"thinking","map":{"x":0.52,"y":0.46}},
    {"id":"musicroom","unit_id":"schulzeit","number":3,"title":"音乐教室","location":"音乐教室","de":"Musikraum","map_de":"Musik","description":"写作 · 安排与邀请","mode":"writing","mode_label":"写作","image":"/assets/units/schulzeit/scenes/musicroom.png","expression":"happy","map":{"x":0.69,"y":0.47}},
]
