# 月影谷 · 十二月印

单人俯视角像素动作游戏 · v0.9 · 中文桌面浏览器

[下载单文件游戏](https://raw.githubusercontent.com/zhanghongming6/Moonshadow-Valley/main/index.html)（右键另存为 index.html，双击打开） · [游戏开发文档](docs/design.md) · [60 种怪物图集](art/monsters.png)

## v0.9 · 六位旅者

![战斗角色动态预览](docs/party.gif)

上图由游戏绘制函数分次绘制六位旅者，展示待机、转向跑动和出招。实际玩法仍是单人切换职业。打开职业选择即可逐个预览待机、移动、攻击、受击和死亡。[八方向图集](docs/heroes.png)

![战斗实机](docs/battle.jpg)

点击「踏入山谷」即可观看召唤师自动战斗。按 WASD 接管移动，按 1、2、3 施法。清场后挑战守印者，选择祝福进入下一关。图鉴和特效库打开时战斗暂停。

![关卡入口](docs/start.jpg)

## v0.8 · 月下启程

![主菜单](docs/home.jpg)
![六位旅者](docs/choose.jpg)

职业选择可预览五组八方向动作，确认后切换出战职业。世界地图可查看十二关守印者与普通怪物。战斗中从主菜单返回会保留现场，按 B 管理职业成长。

[世界地图](docs/world.jpg) · [角色属性](docs/stats.jpg) · [装备背包](docs/inventory.jpg) · [技能树](docs/tree.jpg) · [关卡结算](docs/result.jpg)

## v0.7 · 六份独立的职业成长

按 **B** 或点击等级按钮打开旅者行囊。六职业分别练级、穿戴和加点。通关后选择新旅程保留全部职业成长，重置关卡与祝福。Boss 必掉精良以上装备，背包按获得时间倒序排列，点职业名可查看其他职业，不会改变当前战斗职业。

![职业背包](docs/inventory.jpg)
![职业技能树](docs/tree.jpg)

**备份进度**　行囊 → 存档 → 导出存档。在另一台设备、浏览器或文件路径打开游戏时可导入 JSON。浏览器保存的是当前关卡起点和永久成长，战斗中途读档会重新开始本关。相同存储范围内自动读取 v0.6 关卡与祝福。

[经验、装备和六职业专精表](docs/progression.md) · 本轮采用 awesome-gamedev-agent-skills 的 RPG、Save Systems、Game UI/UX 工作流。

## 怪物战术

勾选画面底部的「战术观察」。金色虚线指向玩家，青色虚线指向召唤物。敌人脚下显示战术分工和当前行动。在图鉴里点击怪物可以查看它的战斗偏好。翼兽与魔眼能吸引火力，也会受伤和阵亡。

![战术观察](docs/tactics.jpg)

[60 种怪物战术参数](docs/tactics.md) · [仇恨、协同与 Boss 选招](docs/design.md)

本轮使用 awesome-gamedev-agent-skills 的 Game AI、Behavior Trees and Utility AI、Web Game Playtest 方法。自动战斗现在会更早开始施法。

## 连招与守印者

按 Shift 沿移动方向翻滚。按高亮技能编号衔接终结技，点「战斗手册」查阅职业顺序、元素反应和暴击规则。金盾出现时先避开守印者的转阶段招式。

![守印者转阶段](docs/boss.jpg)

本轮采用 awesome-gamedev-agent-skills 的 Input Systems、Game AI、Game Feel 和 Web Game Playtest 工作流。职业数值与测试方法见[开发文档](docs/design.md)。

## 山谷的十二种天气

六职业和 60 种怪物重新生成了战斗图集。打开怪物图鉴可对照原画查看五种动作。场景增加随风起伏的植被、桥灯、晶体光晕、投影、雨雪和飘叶。底部「天气」独立开关粒子，「减少动态与顿帧」同时静止环境动画。

![六职业八方向](docs/heroes.png)

按 [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) 的 Level Design、Shader Programming 与 Web Game Playtest 方法，在可达性检查后布置装饰，用统一场景坐标计算光影，并在离线浏览器验收。

## 战斗反馈

采用 awesome-gamedev-agent-skills 的 Game Feel 分级反馈。蓄力进度、打断提示和伤害数字随战斗事件显示。画面下方可调整震动、减少动态与顿帧、弱化技能闪光，偏好保存在浏览器。弱化选项仅降低战斗中 PixelFX 的混合强度，图鉴、特效预览和帧内高光仍保留。

## 怪物与场景

打开怪物图鉴，点选生灵即可同时预览八方向与五类动作。每种敌人有专属招式、伤害、前摇和 PixelFX 效果。战场预警提供走位提示。

![十二关地图](docs/maps.png)
![八方向动作](docs/matrix.jpg)

[技能和数值表](docs/skills.md) · [Codex Skill](SKILL.md) · [战斗形象](docs/creatures.png)

## 开发

- 已提交可离线运行的 index.html。修改 src 或 art 后在仓库根目录运行 `python build.py`，仅需 Python 3.9+ 标准库。
- 浏览器回归测试需要 Edge 与 Node.js。运行 `npm install --no-save --package-lock=false playwright`，依次运行 `node tests/skills.cjs` 与 `node tests/play.cjs`。会更新地图预览和实机截图。
- 重新生成 57 套程序动画需 Pillow 10+。运行 `python src/creatures.py`、`python tests/frames.py`、`python build.py`。
- 设计与验收使用 [gamedev-skills / awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) 的 Game Docs、Game Loop、Level Design、Web Game Playtest，具体应用见开发文档。
- 特效使用 [PixelFX](https://github.com/patch-gg/pixelfx)，见 [许可](src/LICENSE) 和 [致谢](src/NOTICE.md)。像素生成器来自 [Pixel Forge](https://github.com/KodoRe/pixel-forge)（MIT，KodoRe，许可条款见 src/LICENSE）。怪物图集取自项目提供的 Moonshadow Valley 美术设定包，素材权利归原权利人。


### 重建与检查

在仓库根目录使用 Python 3.9+、Pillow 10+、Node.js、Playwright 和 Edge。按顺序运行以下命令。无需重新生成图片即可直接打开已提交的 index.html。

```sh
python src/frames.py
python src/creatures.py
python tests/frames.py
python build.py
node tests/scenery.cjs
node tests/skills.cjs
node tests/interface.cjs
node tests/progression.cjs
node tests/tactics.cjs
node tests/combat.cjs
node tests/feel.cjs
node tests/play.cjs
node tests/live.cjs
```
