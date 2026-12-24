# 月影谷 · 十二月印

单人俯视角像素动作游戏 · v0.1 · 中文桌面浏览器

[下载单文件游戏](https://raw.githubusercontent.com/zhanghongming6/Moonshadow-Valley/main/index.html)（右键另存为 index.html，双击打开） · [游戏开发文档](docs/design.md) · [60 种怪物图集](art/monsters.png)

![战斗实机](docs/battle.jpg)

点击「踏入山谷」即可观看召唤师自动战斗。按 WASD 接管移动，按 1、2、3 施法。清场后挑战守印者，选择祝福进入下一关。图鉴和特效库打开时战斗暂停。

![关卡入口](docs/start.jpg)

## 开发

- 已提交可离线运行的 index.html。修改 src 或 art 后在仓库根目录运行 `python build.py`，仅需 Python 3.9+ 标准库。
- 浏览器回归测试需要 Edge 与 Node.js。运行 `npm install --no-save --package-lock=false playwright`，再运行 `node tests/play.cjs`。会更新两张实机截图。
- 设计与验收使用 [gamedev-skills / awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) 的 Game Docs、Game Loop、Level Design、Web Game Playtest，具体应用见开发文档。
- 特效使用 [PixelFX](https://github.com/patch-gg/pixelfx)，见 [许可](src/LICENSE) 和 [致谢](src/NOTICE.md)。像素生成器来自 [Pixel Forge](https://github.com/KodoRe/pixel-forge)（MIT，KodoRe，许可条款见 src/LICENSE）。怪物图集取自项目提供的 Moonshadow Valley 美术设定包，素材权利归原权利人。
