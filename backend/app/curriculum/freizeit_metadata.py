"""Unit 3: a connected sports park, with stable scene and lesson IDs."""
UNIT = {"id":"freizeit","number":3,"title":"Freizeit","available":True,"theme":"orange","map_image":"/assets/units/freizeit/map.png","map_label":"运动公园学习地图","scenes":["baseball","football","tabletennis"]}
CHAPTERS = [
    {"id":"baseball","unit_id":"freizeit","number":1,"title":"棒球场","location":"棒球场","de":"Baseballplatz","map_de":"Baseball","description":"阅读 · 训练与周末约定","mode":"reading","mode_label":"阅读","image":"/assets/units/freizeit/scenes/baseball.png","expression":"smile","map":{"x":0.33,"y":0.51}},
    {"id":"football","unit_id":"freizeit","number":2,"title":"足球场","location":"足球场","de":"Fußballplatz","map_de":"Fußball","description":"单词 · 运动与器材","mode":"vocabulary","mode_label":"猜词","image":"/assets/units/freizeit/scenes/football.png","expression":"encourage","map":{"x":0.68,"y":0.43}},
    {"id":"tabletennis","unit_id":"freizeit","number":3,"title":"乒乓球区","location":"乒乓球区","de":"Tischtennis","description":"写作 · 邀请与约时间","mode":"writing","mode_label":"写作","image":"/assets/units/freizeit/scenes/tabletennis.png","expression":"wink","map":{"x":0.65,"y":0.8}},
]
