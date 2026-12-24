from PIL import Image
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
clips=json.loads((root/'art/rigs.json').read_text())
preview=Image.new('RGBA',(640,384),'#20243a')
dupes=[];same=[];cuts=0
for group in range(6):
 a=Image.open(root/f'art/rigs{group}.png')
 for j in range(10):
  idx=group*10+j
  if idx in (7,16,52):continue
  for act,m in clips.items():
   dirs=set()
   for d in range(8):
    x=m['column']*64;y=(j*8+d)*64
    strip=a.crop((x,y,x+m['count']*64,y+64))
    dirs.add(strip.tobytes())
    frames=set()
    for i in range(m['count']):
     b=strip.crop((i*64,0,i*64+64,64))
     assert b.getbbox()
     l,u,r,v=b.getbbox()
     cuts+=int(l==0 or u==0 or r==64 or v==64)
     frames.add(b.tobytes())
     if act=='idle' and d==1 and i==0:preview.alpha_composite(b,(j*64,group*64))
    if len(frames)<2:same.append((idx,d,act))
   if len(dirs)<8:dupes.append((idx,act,len(dirs)))
old=Image.open(root/'art/actors.png')
meta=json.loads((root/'art/actors.json').read_text())['clips']
for kind in list(meta)[:6]:
 for action,clip in meta[kind].items():
  directions=set()
  for direction in range(8):
   x,y=clip['column']*96,(clip['row']+direction)*96
   frames=set()
   for i in range(clip['count']):
    tile=old.crop((x+i*96,y,x+i*96+96,y+96))
    bounds=tile.getbbox()
    assert bounds and min(bounds)>0 and max(bounds)<96,(kind,action,direction,i)
    frames.add(tile.tobytes())
   assert len(frames)>1,(kind,action,direction)
   directions.add(frozenset(frames))
  assert len(directions)==8,(kind,action,len(directions))
print('6 heroes x 5 actions x 8 directions passed')
for idx,kind in [(7,'beast'),(16,'eye'),(52,'boss')]:
 clip=meta[kind]['idle']
 x=clip['column']*96;y=(clip['row']+1)*96
 b=old.crop((x,y,x+96,y+96))
 b=b.crop(b.getbbox());b.thumbnail((46,46),Image.Resampling.NEAREST)
 preview.alpha_composite(b,((idx%10)*64+32-b.width//2,(idx//10)*64+51-b.height))
preview.save(root/'docs/creatures.png')
print('duplicates',len(dupes),dupes[:20],'static',len(same),same[:10],'edge',cuts)

assert not dupes and not same and not cuts
