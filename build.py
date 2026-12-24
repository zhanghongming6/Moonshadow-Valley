from pathlib import Path
from base64 import b64encode
root=Path(__file__).resolve().parent
def read(path):
    return (root/path).read_text('utf-8-sig')
html=read('src/scene.html')
for key,file in dict(FORGE='pixel-forge.js',FX='effects.bundle.js',LICENSE='LICENSE',NOTICE='NOTICE.md',TERRAIN='terrain.js',BATTLE='battle.js',CAMPAIGN='campaign.js').items():
    html=html.replace('@'+key+'@',read('src/'+file))
for key,file in [('ATLAS','actors'),('MOBS','monsters')]:
    html=html.replace('@'+key+'@',b64encode((root/f'art/{file}.png').read_bytes()).decode())
(root/'index.html').write_text(html.replace('@CLIPS@',read('art/actors.json')).replace('@SEED@','47'),encoding='utf8')
