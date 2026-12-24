---
name: moonshadow-valley
description: Build or extend the offline 月影谷 campaign, 60 monster rigs, eight-direction sprite animations, custom PixelFX attacks and 12 collision-aware maps. Use for 月影谷、怪物八方向逐帧、怪物技能、关卡地图、图鉴、动态植被、天气光影、像素美术、翻滚连击、职业连招、暴击、元素反应、Boss 阶段.
---

# Moonshadow Valley

Work in a project copy containing build.py, src and art. Preserve the original. Use Python 3.9+ and Pillow 10+ for art. Run python build.py for a self-contained index.html. No server is required.

- Match the zero-based roster in src/campaign.js to src/creatures.py and src/skills.js. Preserve IDs 7, 16, 52 from src/frames.py and art/actors.json. All others use src/creatures.py. Pose local lateral, forward and height coordinates independently for E, SE, S, SW, W, NW, N, NE. Rebuild with python src/creatures.py. Each atlas covers ten species with eight rows each. Keep the five clip keys aligned with src/viewer.js and drawMonster. Leave contact at attack frame 5.
- Add a skill row in roster order with name, shape, range, footprint or projectile speed, damage, windup in ms and a valid PixelFX id. Update aim, warnings, release and flight together when adding mechanics. Use moveBy for displacement. A hit before release cancels the attack. Keep allied windups separate.
- For v0.5 combat edit src/combat.js. Chain steps count releases, streaks count actual hits. Tag every direct, delayed and allied hit with its original element. Check all six finishers, reaction order, Shift collision, recovery, both protected thresholds and exit from each boss phase via node tests/combat.cjs. Keep the guide and docs/design.md aligned with art keys and attack values.
- Tune src/feel.js only on confirmed damage. Keep hit-stop separate from combat time. Check queued input, scene resets, simultaneous hits and reduced motion with node tests/feel.cjs.
- For v0.4 art, run python src/frames.py for six jobs and the three original enemies. Rebuild the other 57 via python src/creatures.py. Edit src/scenery.js for chapter-specific dress, climate, grass and lighting. Keep scenery in world pixels behind warnings. Reuse cached props, never write blocked from decoration, and respect calm and weather independently. Run node tests/scenery.cjs for all 12 maps, then node tests/live.cjs for real frame intervals. Inspect docs/heroes.png and docs/maps.png.
- Edit regions in src/terrain.js. Keep prop centers and hazard masks in the same coordinates as navigation. Check both enemy waves can reach the player. Update valleys and groups in src/campaign.js together.
- From the project root run python tests/frames.py and python build.py. With Playwright and Edge run node tests/skills.cjs then node tests/play.cjs. Inspect docs/maps.png and docs/matrix.jpg. The tests overwrite previews. Verify failure, restart, chapter rewards and storage. Never redistribute credentials or the original archive. Preserve src/LICENSE and src/NOTICE.md.
