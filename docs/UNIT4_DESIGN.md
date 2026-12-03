# 第四单元 Schulzeit

面向约14岁中文母语学生，练习学校、学校日程和时间。主题色为淡紫色；地图是有教室、图书馆、音乐教室和楼梯的德国学校走廊。每个地点三个练习，每个练习三题，首次完成奖励分别为50、60、70金币，全单元共540金币。

| 地点 | 类型 | 练习 |
| --- | --- | --- |
| 教室 Klassenzimmer | 阅读 | 星期二课程表；整点与半点；安排放学后的共同空闲时间 |
| 图书馆 Bibliothek | 猜词 | Uhr/Stundenplan/Pause；Deutsch/Mathematik/Musik；Morgen/Nachmittag/Abend |
| 音乐教室 Musikraum | 写作 | 时间短句；学校日程和空闲时间；写给 Sirin 的四句排练约定 |

## 小故事与学习目标

Mia 在第一题前介绍朋友 Sirin。Sirin 想在放学后去音乐教室排练，三人先读课程表、再去图书馆整理词汇，最后写清排练约定。每个地点首次开始练习前各有3至4句对话，一次只显示一位发言者；两位角色的表情随台词变化。介绍不是练习答案，也不调用付费模型。

统一安排在星期二：8点开始上课；Deutsch 课中的阅读练习8:30开始；13点放学；Sirin 13:30至14点在图书馆读书；14:30至15点音乐排练。教授 am + 星期/时段、um + 钟点、von … bis …，以及 halb neun=8:30、下午 halb drei=14:30。暂不涉及音频或听力。

最终写作要求四句，分别表达：
1. 周二上课至13点。
2. 14:30有空。
3. 提议在音乐教室一起唱歌。
4. 问对方是否方便。

自然的替代句式有效；内容、时间和核心语法仍需正确。本地收录已审定的数字、德语数字与半点表达，其他合法表达沿用现有语义评估流程。课程提示与例句不把“最地道的说法”当作唯一答案。

## Sirin 与伙伴选择

Sirin14岁，喜欢读书，擅长钢琴和唱歌；气质沉静、做事认真，面对朋友会开心。使用已确认的默认蓝上衣与白裙12帧立绘，动作独立于Mia：抱书、翻书思考、书签提示、轻抬手讲解、伸手邀请、胜利手势等。API表情角色名称保持兼容，默认表情沿用随机眨眼。

必须完成音乐教室的 music-time、music-schedule、music-invitation 全部三个练习，才可在“背包 → 学习伙伴”选择 Sirin。解锁免费，不自动替换当前伙伴；也不需要购买服装。Mia与Sirin共用教学标准、金币和词卡规则。

选择 Sirin 后，地图、场景、练习、单词卡和Q&A显示她；后端模型提示切换为Sirin的身份。Mia原有服装选择保留，切回Mia时恢复。商店已提供Sirin蓝色开衫（240金币），与Mia的服装分别保存，见COSTUMES.md。

## 数据与兼容

不需要新数据库服务或API Key。原SQLite启动时自动补建 companion_preferences 与 companion_stories，按现有登录账号/访客身份隔离保存选择和已读对话；解锁资格从真实通关结果计算，不能由客户端传入。

保持 CURRENT_VERSION=2，不重置已有新版练习。新增单元接在前三单元之后；保留原账号、密码、金币流水、原文答案、服装和词卡。新增17个词条，Deutsch及有空等旧词按原ID复用。个人单词卡初始仍为空，猜对词或通关后由学生主动收录。

## 维护与验证

- 课程：schooltime_reading.py、schooltime_library.py、schooltime_music.py；元数据和词卡：schulzeit_metadata.py、schulzeit_words.py、schulzeit_cards.py。
- 伙伴：backend/app/companion_catalog.py、companion_persona.py、repositories/companions.py、routers/companions.py；前端CompanionContext、sirinAppearance、schoolStories、SchoolStory与CompanionCollection。
- 插画：frontend/public/assets/ 中四个 unit4 图片；生成提示见 unit4-image-prompts.json。使用内置 imagegen，参考用户提供的学校走廊插图，最终素材保存在D盘。
- 回归：backend/tests/test_unit4_schulzeit.py；浏览器完整流程 docs/qa-unit4.mjs、仅隔离库可用的 seed-unit4-qa.py。
