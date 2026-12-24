from pathlib import Path
from base64 import b64encode
root=Path(__file__).resolve().parent
def read(path):
    return (root/path).read_text('utf-8-sig')
html=read('src/scene.html')
for key,file in dict(UI="interface.js",THEME="interface.css",RPG="progression.js",WORKSHOP="workshop.js",TACTICS="tactics.js",COMBAT="combat.js",SCENERY="scenery.js",FEEL="feel.js",VIEWER="viewer.js",SKILLS='skills.js',FORGE='pixel-forge.js',FX='effects.bundle.js',LICENSE='LICENSE',NOTICE='NOTICE.md',TERRAIN='terrain.js',BATTLE='battle.js',CAMPAIGN='campaign.js').items():
    html=html.replace('@'+key+'@',read('src/'+file))
html=html.replace('@RIGS@',read('art/rigs.json'))
for key,file in [('MOON','moon'),('WORLD','world'),('PARTY','party'),('RELICS','relics'),('ATLAS','actors'),('MOBS','monsters')]+[(f'RIG{i}',f'rigs{i}') for i in range(6)]:
    html=html.replace('@'+key+'@',b64encode((root/f'art/{file}.png').read_bytes()).decode())
(root/'index.html').write_text(html.replace('@CLIPS@',read('art/actors.json')).replace('@SEED@','47'),encoding='utf8')
