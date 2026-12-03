# 两位伙伴的服装

商店和背包顶部可切换 Mia / Sirin。购买后到背包为对应角色换装；伙伴选择与服装选择分开，两位角色的穿着分别保存。默认预览使用微笑表情，眨眼按原有随机间隔进行。

| 角色 | 新服装 | 金币 | 表情动作 |
| --- | --- | --- | --- |
| Sirin | 蓝色开衫 | 240 | 与默认十二帧对应：抱书、翻书、讲解、开心、邀请、胜利、眨眼、惊讶、认可、书签提示、安抚 |
| Mia | 花间茶会 · Blütenfest | 720 | 侧编发与花饰，独立的菜单、托盘、茶点及手势动作 |

Sirin 仍需先完成第四单元音乐教室的三个练习，免费解锁为伙伴后才可购买和穿她的服装。Mia 花间茶会沿用服装店商店解锁条件。购买仅改变服装，不改变教学标准、关卡解锁或答题奖励。

## 数据保存

沿用 backend/data 的现有 SQLite。启动时只增补 character_wardrobe_preferences 表保存 Sirin 的当前穿着，Mia 原有 wardrobe_preferences 保持；所有权和扣款继续使用 wardrobe_items / wallet_transactions。返回 equipped_by_character，同时保留旧 equipped 字段表示 Mia 的穿着。按账号隔离、服务器定价，重复购买不会再次扣款；余额不足沿用中德文气泡。

不需要新增数据库、API Key 或依赖。重启 python launcher.py 会加载新商品和自动补表；现有账号、学习进度、原始作答、金币与服装保留。

## 图片与显示配置

- Sirin 图集：frontend/public/assets/characters/sirin/blue-cardigan.png。
- Mia 图集：frontend/public/assets/characters/mia/bluetenfest.png。
- 都使用内置 imagegen 生成。Sirin 只换服装、保持原十二种用途与姿势；Mia沿用已确认的花间茶会设计。
- 提示词：[Sirin](asset-prompts-sirin-blue-cardigan.json)、[Mia](asset-prompts-mia-bluetenfest.json)。
- atlasSpriteStyle.js 统一处理图集比例和每帧取景；sirinAppearance.js 与 bluetenfestAppearance.js 各自维护服装配置。展开的手和托盘使用较宽取景与边缘裁切，避免相邻图块残片，原始图片保留。
- Mia 原全身设计与编号设计稿仍保留在 artifacts/designs/mia-bluetenfest/。

## 复查

后端 test_sirin_wardrobe.py 覆盖商品价格、伙伴解锁、幂等并发购买、余额不足、账号隔离、各角色独立穿着、恢复默认和旧表补建。完整后端134项测试通过。

浏览器脚本 qa-sirin-wardrobe.mjs / qa-bluetenfest.mjs 使用仅限 backend/.qa-data-* 的 seed-sirin-wardrobe-qa.py 生成测试账号，AI关闭。分别验证购买、扣款、重复请求、角色选择、换装、地图/场景/词卡/Q&A同步、随机眨眼、刷新保存、恢复默认、另一角色穿着不受影响、320/390px布局。报告与截图分别保存在 artifacts/qa/sirin-wardrobe/ 和 artifacts/qa/bluetenfest/。
