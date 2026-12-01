# 当前插画与 Mia 素材

素材由内置 image_gen 工具生成和编辑，均保存在 D 盘原项目。运行学习页面不需要图片 API Key，也不会实时生成角色图片。

## 场景

| 文件（相对于 frontend/public/assets/） | 尺寸 | 内容 |
| --- | --- | --- |
| town-panorama.png | 2172 × 724 | 明亮小镇全景：红色木构面包店、公园水池和喷泉、带钟楼的砖红学校 |
| bakery-unit1.png | 1536 × 1024 | 与地图配套的面包店内部、条纹遮阳棚和面包柜台 |
| park-unit1.png | 1536 × 1024 | 与地图配套的公园；远景可见相同的面包店和学校 |
| school-unit1.png | 1536 × 1024 | 阳光明亮的教室，窗外为同一公园 |

风格参考用户提供的两张 Gemini 图片，统一蓝天、鲜绿植被、砖红建筑和清晰的手绘动画线条。完整提示词与参考图用途见 [asset-prompts-bright-v4.json](asset-prompts-bright-v4.json)。

地图按钮继续使用现有 Lucide 图标系统。按钮位置、镜头焦点和窄屏位置在 frontend/src/features/adventure/map/locations.js；不绘制连接线。第一次点击地点进入场景，第二次明确开始练习。登录和注册背景同步使用当前全景。

## Mia：共用教学场景与服装图集

默认校服已替换为用户确认的修正版，其余四套服装按同一模板重绘。正式图片位于 frontend/public/assets/characters/mia/，每套一张1182×1330 RGBA透明PNG，4列×3行；含11个表情动作和默认微笑的闭眼帧。

| 行 | 第1列 | 第2列 | 第3列 | 第4列 |
| --- | --- | --- | --- | --- |
| 1 | smile 默认微笑 | blink 闭眼帧 | thinking 托腮思考 | talking 摊手讲解 |
| 2 | happy 开心 | encourage 点赞 | celebrate 双拳庆祝 | wink 眨眼招手 |
| 3 | surprised 惊讶 | proud 鼓掌 | ponder 举指提示 | focus 手放胸前安抚 |

保留后端已有表情名称与服装ID。新版以清楚分离的高侧马尾、利落短发和较明亮的浅桃肤色统一人物；各套保留原服装细节：粉/蓝格纹的水手领、领结和白腰带，连帽常服的波点发结、蓝发夹、胸章和红格内搭，开衫的心形发饰、黄色滚边袖条与格纹裙。

- frontend/src/components/miaAppearance.js：共用格子、每套图集和独立测量的眨眼水平补偿。统一zoom=1；资源URL带版本参数，避免继续使用浏览器缓存的旧图。
- frontend/src/components/Mia.jsx：读取当前账号服装，并在微笑时切换闭眼帧。
- frontend/src/components/useMiaBlink.js：保留随机眨眼、后台暂停及减少动态偏好。
- 场景等待时使用thinking，讲解使用talking；地图推荐使用ponder；词卡回忆时thinking、展开解释时talking。

逐格检查使用 docs/qa-mia-outfits.mjs，预览为 artifacts/reviews/characters/mia-{服装ID}-expressions.png。原图集与整合过程的历史提示词保留在既有asset-prompts文件；本次完整模板、四套重绘提示词及最终对齐参数见 [asset-prompts-mia-actions-v3.json](asset-prompts-mia-actions-v3.json)。下方各服装条目记载初次制作过程，当前动作以本节为准。

## 已清理的旧素材

已删除五张停用场景：town.png、town-unit1.png、bakery.png、park.png、school.png。

已删除四张旧角色图：mia-expressions.png、mia-expressions-v3.png、mia-extra.png、mia-idle.png。

这些旧文件合计 24,554,766 字节；运行代码和浏览器检查脚本已改用当前五个素材文件。重新构建会同时清除 dist 中的旧副本。

选中的生成结果已从工具的 C 盘输出目录移入 D 盘；本轮草稿、缓存和测试环境在验证后清理。用户原始参考图片保持原位。


## Einkaufen：商场、场景与便服

使用内置 image_gen，参考用户的现代商场与粉格便服图片；未使用用户的教学 API Key。四张配套插画采用清晰线条、明亮穹顶采光和同一建筑布局，商店以服装、耳机、餐具图形识别，无真实商标。餐厅草稿中的空白板已通过内置工具移除。

| 路径（frontend/public/assets/ 下） | 尺寸 | 用途 |
| --- | --- | --- |
| mall-unit2.png | 2172 × 724 | 蓝色主题现代商场全景 |
| clothing-unit2.png | 1536 × 1024 | 服装店与粉格便服展示 |
| electronics-unit2.png | 1536 × 1024 | 手机、电脑与配件商店 |
| restaurant-unit2.png | 1536 × 1024 | 同一商场楼上餐厅 |
| characters/mia/pink-gingham.png | 1182 × 1330 | 服装店通关奖励，12 帧透明表情图集 |
| characters/mia/blue-gingham.png | 1182 × 1330 | 商店蓝格便服，12 帧透明表情图集 |

miaAppearance.js 的 OUTFIT_APPEARANCES 分别指定图集、显示比例和闭眼对齐参数；MIA_EXPRESSIONS 的名称与顺序共用。地图、场景和词卡中的 Mia 读取账号当前穿着；背包预览通过 outfit 属性指定服装并使用 smile。

完整初始及修订提示词：[asset-prompts-unit2.json](asset-prompts-unit2.json)。浏览器表情预览：artifacts/reviews/characters/mia-pink-gingham-expressions.png、artifacts/reviews/characters/mia-blue-gingham-expressions.png。


## 连帽常服 · casual-hoodie

新增商店服装，售价与蓝格便服相同，为240金币。使用用户 Mirai_ML_Anime_Profile.png 作为衣服参考，现有粉格图集作为角色身份与格子顺序参考，由内置 image_gen 生成。

成品：frontend/public/assets/characters/mia/casual-hoodie.png，1182×1330，RGBA透明，4列×3行。保留白色短袖连帽外套、深蓝条纹、红色格纹内搭、波点发结、蓝色发夹及蓝裙上缘，包含相同11种表情与闭眼帧。默认预览为smile，表情与随机眨眼使用现有组件。

完整提示词：[asset-prompts-casual-hoodie.json](asset-prompts-casual-hoodie.json)。浏览器逐格预览：artifacts/reviews/characters/mia-casual-hoodie-expressions.png；商店与背包：artifacts/README.md、hoodie-backpack.png。生成原件已移入D盘，用户Downloads中的参考图未修改。


## 粉色开衫 · pink-cardigan

参考用户 Mirain1.jpg，以现有连帽常服图集锁定角色脸型、画风与表情格子，由内置 image_gen 生成。保留粉色长袖开衫、黄色滚边和袖条、白衬衫领、细红领结、格纹裙上缘及粉色发饰。

文件：frontend/public/assets/characters/mia/pink-cardigan.png，1182×1330，RGBA透明，4列×3行，相同11种表情和闭眼帧。商店价格240金币，购买后在背包选择，默认预览smile，保留随机眨眼与账号穿着保存。

完整提示词：asset-prompts-pink-cardigan.json。浏览器逐格预览：artifacts/reviews/characters/mia-pink-cardigan-expressions.png。用户原始JPG未修改，工具C盘生成原件已移至D盘。

## 项目标识与 favicon

直接使用 frontend/src/assets/logo.png 原图。ProjectLogo.jsx / projectLogo.css 组合共享的页面标识；侧栏、登录、注册和注册成功页使用同一图片。frontend/index.html 的 PNG favicon 引用同一源文件，Vite生产构建输出到 /assets/logo-内容哈希.png，现有FastAPI静态目录即可提供。不重新生成或改绘原logo，不额外复制一份到public。

浏览器验证生产 favicon 的 PNG 类型、SHA-256 与原logo一致，以及页面图标和favicon实际URL相同。截图：artifacts/README.md、project-logo-login.png、project-logo-register-mobile.png、project-logo-welcome.png。


## 棒球训练服 · baseball-uniform

售价480金币，沿用服装店通关后开启商店、购买后进背包的规则。使用已确认的原创棒球服及独立12帧预览，不再重绘。正式图集：frontend/public/assets/characters/mia/baseball-uniform.png，1182×1330 RGBA透明PNG，4列×3行。

表情名称与教学场景保持兼容，但使用独立动作：smile准备投球、blink同姿势眨眼、thinking看球思考、talking握球讲解、happy练习后的笑、encourage碰拳鼓励、celebrate接球庆祝、wink帽沿致意、surprised意外接球、proud拍手套认可、ponder悄声提示、focus递球安抚。miaAppearance.js支持每套服装覆盖动作描述，Mia.jsx据此生成无障碍标签。显示zoom=1.1，闭眼水平补偿3.046%。

无需数据库迁移，库存与穿着仍按原账号保存，服务器负责480定价与原子扣款。完整生成过程及接入参数：asset-prompts-baseball-uniform.json；逐格预览：artifacts/reviews/characters/mia-baseball-uniform-expressions.png。


## Freizeit：运动公园

参考用户提供的运动公园图片，由内置image_gen生成相互对应的全景和三个近景，采用明亮、清楚的手绘动画插图风格。全景保留棒球场、足球场与红色跑道、乒乓球台、林荫道上的跑步者和骑行者；近景沿用同一树木、看台、小镇与山丘。

| 文件（frontend/public/assets/下） | 尺寸 | 内容 |
| --- | --- | --- |
| sportpark-unit3.png | 2172×724 | 第三单元运动公园全景 |
| baseball-unit3.png | 1536×1024 | 棒球场入口、训练器材与看台 |
| football-unit3.png | 1536×1024 | 足球场、跑道和骑行道 |
| tabletennis-unit3.png | 1536×1024 | 林荫下的乒乓球台与集合区域 |

暖橙色主题与答对后的绿色继续按钮分开。按钮使用现有Lucide图标，不绘制文字到插画里。窄屏坐标单独适配，保留地图放大与二次明确开始练习。

完整提示词：[asset-prompts-unit3.json](asset-prompts-unit3.json)。当前页面截图：artifacts/qa/unit3/；素材与历史预览的整理索引：artifacts/README.md。
