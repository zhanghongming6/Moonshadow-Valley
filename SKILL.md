---
name: moonshadow-valley
description: 月影谷主菜单、职业选择、世界地图、角色属性、装备背包、技能树、关卡结算、主角团动画。Build or extend the offline 月影谷 campaign, 60 monster rigs, eight-direction sprite animations, custom PixelFX attacks and 12 collision-aware maps. Use for 月影谷、怪物八方向逐帧、怪物技能、关卡地图、图鉴、动态植被、天气光影、像素美术、翻滚连击、职业连招、暴击、元素反应、Boss 阶段、仇恨、夹击、伏击、战术观察、独立练级、装备与词条、职业技能树、多周目存档.
---

## Moonshadow v0.9

For playable hero art, keep art/party.png as the reference for the masked profile layers in src/frames.py. Author front and rear views, accessories and weapon motion in the rig. Use 24/20/24/12/24 frames for idle, move, attack, hurt and death. Keep foot pivots, attack time and cast sockets aligned. Run python src/frames.py, python tests/frames.py and python build.py. Inspect node tests/party.cjs strip.png at battle scale for face occlusion and bar clearance. Run node tests/scenery.cjs, node tests/interface.cjs and node tests/play.cjs.

## Moonshadow v0.8

For the seven RPG screens use src/interface.js, src/interface.css, src/workshop.js and src/campaign.js in the campaign project. Keep preview choices separate from selectJob and never award loot on rendering results. Use art/party.png and art/relics.png for menus. Rebuild the landscape with python src/moonlight.py and animated heroes with python src/frames.py. Keep the 96 px pivot grid, hood silhouettes and visible weapons. Run python build.py, python tests/frames.py, node tests/interface.cjs, node tests/progression.cjs and node tests/play.cjs. Check all five actions and eight facings in the picker.

# Moonshadow Valley

Work in a project copy containing build.py, src and art. Preserve the original. Use Python 3.9+ and Pillow 10+ for art. Run python build.py for a self-contained index.html. No server is required.

- Match the zero-based roster in src/campaign.js to src/creatures.py and src/skills.js. Preserve IDs 7, 16, 52 from src/frames.py and art/actors.json. All others use src/creatures.py. Pose local lateral, forward and height coordinates independently for E, SE, S, SW, W, NW, N, NE. Rebuild with python src/creatures.py. Each atlas covers ten species with eight rows each. Keep the five clip keys aligned with src/viewer.js and drawMonster. Leave contact at attack frame 5.
- Add a skill row in roster order with name, shape, range, footprint or projectile speed, damage, windup in ms and a valid PixelFX id. Update aim, warnings, release and flight together when adding mechanics. Use moveBy for displacement. A hit before release cancels the attack. Keep allied windups separate.
- For v0.7 keep six independent records in src/progression.js. Edit career items and branch modifiers together with src/workshop.js and docs/progression.md. Credit the original attacker on delayed or summoned kills. Keep imports versioned and validate the backup before restoring. Run node tests/progression.cjs and node tests/play.cjs. Inspect docs/inventory.jpg and docs/tree.jpg using the test fixture.
- For v0.6 edit src/tactics.js and docs/tactics.md together. Give every roster ID a plan and keep utility decisions separate from locked windups. Route hostile skills through aim and release in src/skills.js, projectile collisions and ally damage through src/battle.js. Invalidate target-specific fields on map changes. Run node tests/tactics.cjs for focus hysteresis, flanks, support, cover and boss choices, then node tests/play.cjs. Inspect docs/tactics.jpg with 战术观察 enabled.
- For v0.5 combat edit src/combat.js. Chain steps count releases, streaks count actual hits. Tag every direct, delayed and allied hit with its original element. Check all six finishers, reaction order, Shift collision, recovery, both protected thresholds and exit from each boss phase via node tests/combat.cjs. Keep the guide and docs/design.md aligned with art keys and attack values.
- Tune src/feel.js only on confirmed damage. Keep hit-stop separate from combat time. Check queued input, scene resets, simultaneous hits and reduced motion with node tests/feel.cjs.
- For v0.4 art, run python src/frames.py for six jobs and the three original enemies. Rebuild the other 57 via python src/creatures.py. Edit src/scenery.js for chapter-specific dress, climate, grass and lighting. Keep scenery in world pixels behind warnings. Reuse cached props, never write blocked from decoration, and respect calm and weather independently. Run node tests/scenery.cjs for all 12 maps, then node tests/live.cjs for real frame intervals. Inspect docs/heroes.png and docs/maps.png.
- Edit regions in src/terrain.js. Keep prop centers and hazard masks in the same coordinates as navigation. Check both enemy waves can reach the player. Update valleys and groups in src/campaign.js together.
- From the project root run python tests/frames.py and python build.py. With Playwright and Edge run node tests/skills.cjs then node tests/play.cjs. Inspect docs/maps.png and docs/matrix.jpg. The tests overwrite previews. Verify failure, restart, chapter rewards and storage. Never redistribute credentials or the original archive. Preserve src/LICENSE and src/NOTICE.md.
