"""Companion identities and a non-purchasable, curriculum-bound unlock."""
from copy import deepcopy
from app.mia_persona import public_profile as mia_profile

SIRIN_MISSIONS = ("music-time","music-schedule","music-invitation")
STORY_IDS = {"sirin-intro","sirin-library","sirin-music"}
SIRIN = {
    "id":"sirin","name":"Sirin","age":14,
    "interests":["读书","钢琴","唱歌"],
    "traits":["冷静","认真","对朋友温暖"],
    "topics":[
        {"id":"about","label":"认识 Sirin","expression":"talking","message":"我是 Sirin，14岁。Schön, dich kennenzulernen. 我喜欢先把事情安排清楚，再慢慢做好。"},
        {"id":"interests","label":"平时喜欢什么","expression":"thinking","message":"我喜欢读书，也会弹钢琴和唱歌。Ich lese gern und spiele Klavier. 如果你找到喜欢的书，也可以告诉我。"},
        {"id":"friends","label":"你和 Mia","expression":"happy","message":"Mia 是我的朋友。她总有新点子，我会和她一起看看时间表。Zusammen macht es mehr Spaß. 和朋友一起时，我也会笑得很开心。"},
    ],
}

def profiles():
    return [{**mia_profile(),"id":"mia"},deepcopy(SIRIN)]
