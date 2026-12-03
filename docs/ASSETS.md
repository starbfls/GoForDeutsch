# 素材目录

正式素材共 26 张：16 张地图／场景、9 张角色图集和 1 张 Logo。2026-12-02 按用途整理，仅移动文件并更新引用，没有重画、压缩或改变图片像素。

## 目录约定

```text
frontend/
  public/assets/
    units/
      kennenlernen/
        map.png
        scenes/{bakery,park,school}.png
      einkaufen/
        map.png
        scenes/{clothing,electronics,restaurant}.png
      freizeit/
        map.png
        scenes/{baseball,football,tabletennis}.png
      schulzeit/
        map.png
        scenes/{classroom,library,musicroom}.png
    characters/
      mia/       # 每套服装一张十二帧透明图集
      sirin/
  src/assets/
    branding/
      logo.png   # 页面标识与 favicon 共用的原图
```

public/assets 下的文件通过 /assets/ 原路径提供，单元和场景路径由 backend/app/curriculum/*metadata.py、units.py 配置。登录、注册背景及地图 CSS 的默认背景也引用第一单元地图。

src/assets 下的图片由组件导入、经 Vite 输出带内容哈希的文件。Logo 由 ProjectLogo.jsx 与 frontend/index.html 共用，不另复制到 public。frontend/dist 是构建产物，应通过 npm run build 更新，不在其中手动整理。

## 地图与场景

| 单元目录 | 地图 | scenes 内的场景 | 主题 |
| --- | --- | --- | --- |
| kennenlernen | map.png | bakery.png、park.png、school.png | 小镇／绿色 |
| einkaufen | map.png | clothing.png、electronics.png、restaurant.png | 商场／蓝色 |
| freizeit | map.png | baseball.png、football.png、tabletennis.png | 运动公园／橙色 |
| schulzeit | map.png | classroom.png、library.png、musicroom.png | 学校日程／紫色 |

地图均为 2172×724，场景均为 1536×1024。地点按钮使用现有 Lucide 图标，不把按钮或任务文字画进插画。按钮位置、镜头和窄屏坐标在 frontend/src/features/adventure/map/locations.js。

对应生成记录：[第一单元](asset-prompts-bright-v4.json)、[第二单元](asset-prompts-unit2.json)、[第三单元](asset-prompts-unit3.json)。第四单元内容与地图说明见 [UNIT4_DESIGN.md](UNIT4_DESIGN.md)。

## 角色图集

| 角色目录 | 文件 | 尺寸 |
| --- | --- | --- |
| mia | school-uniform.png、pink-gingham.png、blue-gingham.png、casual-hoodie.png、pink-cardigan.png、baseball-uniform.png | 各 1182×1330 |
| mia | bluetenfest.png | 1100×1429 |
| sirin | default.png | 1182×1330 |
| sirin | blue-cardigan.png | 1100×1429 |

每张都是 4 列×3 行的透明 PNG。十二帧用途保持一致，棒球服和花间茶会使用独立动作。不要拆出重复的单帧文件，也不要把设计稿混入运行目录。

| 行 | 第1列 | 第2列 | 第3列 | 第4列 |
| --- | --- | --- | --- | --- |
| 1 | smile 默认 | blink 闭眼 | thinking 思考 | talking 讲解 |
| 2 | happy 开心 | encourage 鼓励 | celebrate 庆祝 | wink 致意 |
| 3 | surprised 惊讶 | proud 认可 | ponder 提示 | focus 安抚 |

具体取景、比例和眨眼补偿以 miaAppearance.js、sirinAppearance.js、bluetenfestAppearance.js 为准；atlasSpriteStyle.js 负责显示，useMiaBlink.js 负责随机眨眼。服装价格与取得条件见 [COSTUMES.md](COSTUMES.md)。

## 设计稿与停用素材

- artifacts/designs：设计与原始预览；artifacts/reviews：人工审阅图；artifacts/qa：验证截图和报告。运行页面不依赖这些文件。
- 未被引用的旧 background.png 已移到 artifacts/archive/unused-assets/background.png，保留原图；artifacts 按现有 Git 规则忽略。
- 未使用的 Vite 模板 favicon.svg 已删除，当前 favicon 使用 branding/logo.png。
- 文件迁移前后路径、字节数和 SHA-256 见 [asset-reorganization.json](asset-reorganization.json)。素材图片没有完全相同的重复文件。
- 用户提供的 Downloads、E 盘参考图片保持原位。生成提示保存在 docs/asset-prompts-*.json，不放进运行素材目录。

新增单元沿用 units/<单元ID>/map.png 和 scenes/<场景ID>.png；新增服装沿用 characters/<角色>/<服装ID>.png。替换图集时同步检查表情裁切与资源版本参数。修改后在项目根目录运行 python launcher.py；后端素材路径有变化时须重启已有启动窗口。
