# 第三单元 · Freizeit

面向约14岁的中文母语学生，继续A1水平。主题是运动公园里的周末活动与约定，暖橙色界面；三个场景各3个练习、每个练习3小题，共9个练习27小题。每个场景奖励50/60/70金币，首次通关总计540金币；重复通关沿用幂等发奖。

| 场景 | 练习 | 核心目标 |
| --- | --- | --- |
| 棒球场 · 阅读 | 训练公告、伙伴消息、选择训练 | 找日期、整点时间、集合地点；区分人物兴趣；结合空闲时间读信息 |
| 足球场 · 猜词 | 球类、林荫道活动、器材 | Baseball/Fußball/Tischtennis；laufen/Fahrrad fahren/trainieren；Handschuh/Schläger/Tor |
| 乒乓球区 · 写作 | 爱好与能力、邀请、周末约定 | gern、können、am Samstag、um 15 Uhr；从一句话到四句邀请 |

Mia把棒球作为兴趣，在地图和场景中给对应引导。她周六15点有空，写作最后要约好打乒乓球、周六15点、球台旁集合，并询问是否方便。仅检查当前题目明确要求的信息；参考句不是唯一答案。普通短答、同义表达和正确语序通过已审定答案族确认，其余阅读/写作沿用现有语义评估。段落明确2/3/4句，长度上限60/75/90词。

新阅读题和写作题在各自模块保存accepted_patterns；这些规则和答案示例不通过public_step发给客户端。猜词保持本地判断，逐条展开线索；同义目标词和活动短语有审定别名。18张新增词条提供中文、例句和记忆联想；与旧单元共享的Fußball、Bank继续使用原卡ID。初始库仍为空，猜对可主动收录，通关候选默认不勾选；收录不调用LLM。

进入顺序：地图点击地点放大 → 场景预览 → 明确点“开始练习”。尚未解锁的场景可预览，任务按钮禁用。新单元首题要求此前所有单元练习完成，后续按原顺序解锁。既有课程版本保持2，不替换旧题、不重置原进度或已收录卡。数据库无需迁移，学习位置、原文答案和金币自动沿用现有保存流程。

棒球训练服仍是独立的480金币商店商品。第三单元不会强制换装或自动发放该服装；Mia始终读取账号当前穿着。

代码分工：

- curriculum/freizeit_metadata.py：单元、场景与图片。
- curriculum/baseball.py、sports.py、tabletennis.py：三种任务。
- curriculum/freizeit_words.py、freizeit_cards.py：词条与显式收录映射。
- curriculum/prerequisites.py：单元边界，保留已开始旧练习的兼容。
- frontend/features/adventure/map/locations.js、styles/theme.css：地图位置与主题。
- frontend/features/companion/freizeitDialogue.js：Mia的本单元引导。

本次设计参考前期已查阅的Prima系列“时间→兴趣→约定”进阶思路，具体材料、题目和插画均为本项目新编；不包含教材扫描页或音频。四张插画由内置image_gen生成，提示词见asset-prompts-unit3.json。
