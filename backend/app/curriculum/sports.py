"""Unit 3 vocabulary: sports, movement and equipment, with progressive clues."""
from .builders import mission, text_step

def guess(sid, word, clues, variants=()):
    return text_step(sid,"根据线索，写出德语单词或活动短语。","Welches Wort passt?",word,
        clues[1:]+["把动作、用途和字母线索联系起来。"],
        f"这是 {word}，试着把它放回运动情境中。",
        answers=[word,*variants],clues=clues,max_length=100,placeholder="输入德语单词或活动短语")

MISSIONS = [
    mission("sports-ballgames","认识球类活动",50,"vocabulary","用球、器材和规则辨认运动。",[
        guess("baseball","Baseball",["Man schlägt einen kleinen Ball mit einem Schläger und läuft zu den Bases.","Mia 的爱好：戴着手套接球。","8 个字母，B 开头。"],["Baseball spielen"]),
        guess("football","Fußball",["Zwei Mannschaften spielen mit einem Ball und zwei Toren.","主要用脚踢球的运动。","7 个字母，F 开头，含 ß。"],["Fußball spielen"]),
        guess("tabletennis","Tischtennis",["Man spielt mit kleinen Schlägern an einer Platte mit Netz.","球很小，两个人站在球台两侧。","11 个字母，T 开头。"],["Tischtennis spielen"]),
    ]),
    mission("sports-movement","林荫道上的活动",60,"vocabulary","从动作回忆动词和短语。",[
        guess("running","laufen",["Man bewegt sich schnell zu Fuß, ohne Fahrrad.","想一想跑道上正在做的动作。","6 个字母，l 开头。"],["joggen"]),
        guess("cycling","Fahrrad fahren",["Man bewegt sich mit zwei Rädern und Pedalen.","骑自行车：由交通工具和动词组成。","Fahrrad + 一个 f 开头的动词。"],["Rad fahren","mit dem Fahrrad fahren"]),
        guess("training","trainieren",["Man übt regelmäßig, um im Sport besser zu werden.","为了提高球技，你会反复练习。","10 个字母，t 开头。"]),
    ]),
    mission("sports-equipment","球场上的器材",70,"vocabulary","辨认接球手套、球拍和球门。",[
        guess("glove","der Handschuh",["Mia trägt ihn an einer Hand und fängt damit den Baseball.","Hand 是手，接球时戴在手上。","Hand + schuh。"],["Handschuh","Baseballhandschuh","der Baseballhandschuh"]),
        guess("racket","der Schläger",["Du hältst ihn in der Hand und schlägst damit den Ball.","乒乓球和棒球都用得到的一类器材。","8 个字母，Sch 开头，含 ä。"],["Schläger","Tischtennisschläger","der Tischtennisschläger"]),
        guess("goal","das Tor",["Beim Fußball soll der Ball hier hinein.","有球网和门框。","3 个字母，T 开头。"],["Tor","Fußballtor","das Fußballtor"]),
    ]),
]
