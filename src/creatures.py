"""Bake hand-authored species rigs. Forward and lateral coordinates rotate before projection."""
from math import pi,sin,cos
from pathlib import Path
from PIL import Image,ImageDraw,ImageColor
import json
ROOT=Path(__file__).resolve().parents[1]
# silhouette, armour, highlight, attachment
specs="""gel 63b635 d7ff62 sprout
gel 159ee2 91ffff bubble
cap 973254 ffb692 dots
gel 237953 ff6587 thorn
bug 623d89 ffaf59 shell
fly 544396 ffe971 lamp
wing 793786 ff6590 bat
wing b94392 ffc462 bat
wing 135368 70ffdb owl
bug 543377 ff903e web
bug 176776 ffd357 horn
bug 57a32a bbf456 blade
frog 429a72 ffea84 cheek
quad 537948 abc674 shell
quad 427c41 c7de68 ridge
coil 197bc3 7cf8ee fin
fly 1d9568 fff591 lamp
bug de463e ffc976 claw
quad 3c4d79 ffe7bb ears
quad 703b37 ffaf74 tusk
wood 854525 86c938 leaves
box 7a4531 98ce4f vine
man 447745 fce5ae bow
quad e9b990 f64f58 tails
man 533357 fce4c5 sword
man 642d44 ffc158 bow
shade 333883 74ecff hood
shade 8427b7 ff82ed skull
orb 7e4a86 ffc3f5 web
book 502685 ffac3f pages
gel db3625 ffbc36 lava
man c33024 ffad24 horns
stone 41334c ff6932 cracks
quad 682d34 ff7924 ridge
bug 8d3022 ff9632 sting
wing d83922 ffc934 flame
gel 489be6 e2ffff ice
bug 407ac3 acffff spikes
quad a4c6e8 426dff ears
bug 4083b6 d8ffff claw
shade 95cfff 355dc8 mist
man 355a93 99edff spear
bug bf791d ffff82 shell
man c89453 ffe6ab wrap
coil ae5d23 ffdb59 hood
stone a97231 ffce76 bricks
orb 814926 48ecff key
box 702c82 ff9c9d teeth
wood 765135 40cc76 crown
wing 462677 ffc360 owl
coil 1174a4 75ffef crest
bug 558235 e2ff70 shell
stone 413449 ff7b20 cracks
wing e73413 ffdd4c plume
quad 502338 ff6926 twins
orb 992145 ff7890 crystal
wing 3575c6 bfffff dragon
shade 462078 c184ff sickle
man 334991 ffea94 moon
wing 762998 ffd390 moth"""
clips=dict(idle=6,move=8,attack=8,hurt=4,death=8)
ink='#170f29'
def frame(idx,d,action,i):
    kind,base,light,part=specs.splitlines()[idx].split()
    main,accent='#'+base,'#'+light
    def tone(k):
        return tuple(min(255,round(v*k)) for v in ImageColor.getrgb(main))
    dark,hi=tone(.58),tone(1.34)
    img=Image.new('RGBA',(96,96))
    draw=ImageDraw.Draw(img)
    a=d*pi/4
    fx,fy=cos(a),sin(a)
    f=i/clips[action]
    phase=f*2*pi+idx*.43
    walk=action=='move'
    step=sin(phase) if walk else 0
    lift=sin(phase)*1.4 if action=='idle' else abs(step)*3
    attack=0
    if action=='attack':
        attack=[0,-2,-4,-3,3,7,4,1][i]
        if kind in ('wing','fly','shade','book','orb'):
            lift+=[1,3,5,5,2,-2,-1,0][i]
        if kind in ('frog','quad','bug','gel'):
            lift+=[0,-2,-4,-2,3,5,2,0][i]
        if kind in ('man','stone','wood'):
            step=sin(i*pi/4)
    hurt=[-5,-4,-2,-1][i] if action=='hurt' else 0
    death=i/7 if action=='death' else 0
    flash=action=='hurt' and i<2
    fly=kind in ('fly','wing','orb','shade','book')
    z=14+lift+fly*(5+sin(phase)*2)+min(attack,0)*.5
    def point(x,y,h):
        y+=attack+hurt-death*6
        x+=death*h*.52
        return (round(48+x*fy+y*fx),round(67+(y*fy-x*fx)*.53-h*(1-death*.84)))
    def poly(points,col):
        draw.polygon([point(*p) for p in points],fill=col,outline=ink)
    def ball(x,y,h,r,b,col,outline=ink):
        X,Y=point(x,y,h)
        b=max(1,round(b*(1-death*.8)))
        draw.ellipse((X-r,Y-b,X+r,Y+b),fill=col,outline=outline)
        if r>=4 and b>=4 and col!=ink:
            rgb=ImageColor.getrgb(col) if isinstance(col,str) else col
            shadow=tuple(round(u*.68) for u in rgb)
            sheen=tuple(min(255,round(u*1.12+22)) for u in rgb)
            bounds=(X-r+1,Y-b+1,X+r-1,Y+b-1)
            draw.arc(bounds,5,134,shadow,2 if r>6 else 1)
            draw.arc(bounds,204,295,sheen,1)
            if r>=7:draw.line((X-r//2,Y-b+3,X-r//2+2,Y-b+3),sheen)
    def bar(p,q,col,w=3):
        pair=[point(*p),point(*q)]
        draw.line(pair,ink,w+2);draw.line(pair,col,w)
    def gem(x,y,h,r,col):
        ball(x,y,h,r,r,col);ball(x-1,y,h+1,1,1,'#fff6c8',None)
    def head(x,y,h,r):
        ball(x,y,h,r,r,dark);ball(x,y,h+2,r-1,r-2,main,None)
        if fy>=-.1:
            for side in (-1,1):
                if abs(fx)>.8 and side*fx<0:continue
                u=x+side*r*.42
                ball(u,y+r*.55,h+2,2,3,ink)
                ball(u,y+r*.55,h+3,1,1,accent,None)
                X,Y=point(u,y+r*.55,h+2)
                draw.point((X-1,Y-2),'#fffce8')
                draw.line((X-1,Y+2,X+1,Y+2),accent)
                if kind in ('quad','bug','stone','man'):
                    draw.line((X-side,Y-2,X+side*3,Y-4),ink,2)
                    draw.point((X+side*2,Y-4),hi)
            if attack>0:ball(x,y+r*.72,h-2,3,2,'#e9506a')
        else:
            for k in range(3):bar((x-3+k*3,y-r*.52,h+4),(x-2+k*3,y-r*.53,h),hi,1)
    if kind in ('quad','coil') or part=='sting':
        for j in range(6,0,-1):
            q=sin(phase+j*.6)*4
            h=5+j*(3.6 if part in ('sting','tails') else 1.4)
            ball(q,-j*3,h,7-j//2,5,accent if j==6 or kind=='coil' and j%2 else main)
            if part=='tails':ball(-q+6,-j*2,h,4,4,accent)
    def limbs(s):
        if kind in ('wing','fly'):
            flap=sin(phase)*(9 if walk else 5)+attack
            for j in range(2 if part in ('moth','lamp') else 1):
                tip=z+6+flap-j*15
                poly([(s*4,0,z+4),(s*14,-3,z+12-j*9),(s*23,-7,tip),(s*19,-5,tip-10),(s*13,-3,z-5),(s*5,0,z-3)],main if not j else dark)
                bar((s*7,0,z+2),(s*20,-5,tip),accent,2)
                for k in range(3):
                    bar((s*(9+k*3),-4,z+3-j*9),(s*(11+k*4),-5,tip-6-k),hi,1)
                if part in ('moth','owl','plume'):gem(s*15,-4,tip-3,3,accent)
                if part in ('flame','plume','dragon'):poly([(s*8,-4,z),(s*18,-14,z-10+flap),(s*13,-5,z+2)],accent)
        elif kind=='bug':
            for j in range(3):
                y=(j-1)*7
                knee=(s*15,y,z-2+step*s*(-1)**j*3)
                bar((s*6,y,z),knee,main)
                bar(knee,(s*19,y+4*step*s*(-1)**j,2),accent,2)
            if part in ('blade','claw','sting'):
                gem(s*12,10+attack,z,6,main)
                poly([(s*14,9,z),(s*10,17+attack,z+8),(s*9,10,z+2)],accent)
        elif kind in ('man','wood','stone','frog','quad','cap'):
            for j in range(2 if kind=='quad' else 1):
                stride=s*step*(-1)**j
                y=(j*2-1)*8 if kind=='quad' else 0
                bar((s*6,y,12),(s*7,y+stride*5,4+max(stride*4,0)),dark,5)
                ball(s*7,y+stride*5+2,3+max(stride*4,0),4,3,main)
            if kind in ('man','wood','stone','frog'):
                reach=6+attack-step*s*4
                bar((s*6,0,z+2),(s*12,reach,z-3),main,5)
                gem(s*12,reach,z-3,5 if kind!='man' else 3,accent)
                if s==1 and part in ('spear','sword','moon','bow'):
                    bar((12,reach,z-8),(12,reach+attack,z+14),accent,2)
                    if part=='bow':
                        for k in (-1,1):bar((12,reach,z+3+k*11),(12,reach+6,z+3),hi,2)
                    else:poly([(10,reach,z+10),(12,reach+attack,z+20),(15,reach,z+10)],'#e6fcff')
    far=-1 if fx>=0 else 1
    limbs(far)
    if kind in ('shade','gel'):
        for j in range(-2,3):
            ball(j*5,0,6+sin(phase+j)*2,5,5,dark)
    if kind in ('box','book'):
        for j in range(-8,10,3):bar((-13,j,z-4),(13,j,z-4),dark,7)
        for j in range(-7,10,3):bar((-13,j,z+3-(j+7)*min(0,attack)*.1),(13,j,z+3+(j+7)*max(0,attack)*.09),main,5)
        bar((-13,9,z),(13,9,z),accent,2)
        if part=='teeth':
            for j in range(-10,12,5):poly([(j,9,z),(j+2,9,z-6),(j+4,9,z)],'#fff2cd')
        gem(0,10,z,4,accent)
    else:
        r=13 if kind in ('gel','wood','stone','orb','bug') else 10
        ball(0,0,z,r,11,dark);ball(0,1,z+2,r-1,9,main,None)
        ball(-3,0,z+7,5,2,hi,None)
        if part in ('thorn','crystal','ice','spikes','ridge','cracks','bricks','shell','lava','web'):
            for j in range(-2,3):
                h=z+8-abs(j)*2
                poly([(j*5-4,-2,h),(j*6,-5,h+(11 if part in ('thorn','spikes','ice','crystal') else 5)),(j*5+3,0,h)],accent if j%2 else hi)
        if kind in ('bug','stone','quad','wood','coil'):
            for k in (-1,1):
                for j in range(3):
                    q=(k*(r-3+j%2),-2,z+5-j*4)
                    bar(q,(q[0]-k*3,-2,q[2]-2),hi if j!=1 else accent,1)
        if kind in ('man','shade'):
            for k in (-1,1):
                bar((k*8,3,z+2),(0,6,z-3),accent,1)
                ball(k*7,1,z+2,4,3,main)
            gem(0,6,z-4,3,accent)
        if kind=='gel':
            for j in range(4):
                ball(10*(-1)**j,2,z+4-j*3,2,2,hi,None)
                ball(10*(-1)**j,2,z+5-j*3,1,1,'#fffada',None)
        if kind=='orb':
            gem(0,6,z+2,8 if fy>=0 else 4,accent)
            if fy>=0:ball(0,7,z+2,2,5,ink)
            for j in range(6):
                b=j*pi/3+phase*.16
                gem(16*cos(b),-2,z+15*sin(b),3,accent)
        else:
            y=10 if kind in ('quad','bug','coil') else 4
            h=z+(9 if kind in ('man','stone','wood','shade') else 2)
            for q in ([-7,7] if part=='twins' else [0]):
                if part in ('ears','tails','horns','owl','twins','tusk','dragon','moon','horn','crest','fin','moth'):
                    for s in (-1,1):
                        poly([(q+s*2,y,h+5),(q+s*10,y-3,h+15+step),(q+s*8,y,h+2)],accent)
                head(q,y,h,6 if part=='twins' else 8)
            if kind=='frog':
                for s in (-1,1):gem(s*7,6,h+6,4,accent)
            if kind=='cap':
                ball(0,0,h+8,15,9,main)
                for j in (-1,0,1):ball(j*8,3,h+13-abs(j)*4,3,2,accent,None)
            if kind=='wood' or part=='sprout':
                for j in (-1,0,1):ball(j*7+sin(phase),-2,h+11-abs(j)*3,7 if kind=='wood' else 4,5,accent)
            if part in ('bubble','lamp','mist','plume','skull','lava'):gem(sin(phase)*5,-3,z+14,4,accent)
            if part in ('wrap','hood','moon','spear','skull'):bar((-7,y,h+5),(7,y,h+5),accent,3)
            if part=='sickle':
                bar((12,2,3),(12,5+attack,40),accent)
                poly([(12,5,40),(-6,5,42),(-13,6,32),(5,6,36),(13,5,35)],'#ded9ff')
    limbs(-far)
    # Species details above the torso, independently posed on the release key.
    if part in ('moth','plume','crown','twins','crest','dragon','moon','sickle'):
        for side in (-1,1):
            bar((side*3,1,z+10),(side*6,-1,z+17),accent,1)
        gem(0,3,z+14,3,accent)
    if part=='blade':
        for side in [-1,1]:
            poly([(13*side,8,z),(17*side,12,z+12),(8*side,19+attack,z+5),(14*side,11,z+7)],accent)
    if part in ('shell','web','bricks','wrap','cracks'):
        for j in range(-1,2):
            bar((j*5-2,-4,z+6),(j*5+1,-4,z+2),accent,1)
    if part in ('crown','leaves','vine'):
        for side in [-1,1]:
            bar((side*8,-1,z+5),(side*15,-1,z+14+step*3),dark)
            ball(side*15,-1,z+14+step*3,5,4,accent)
    if part=='pages':
        for side in [-1,1]:
            poly([(0,5,z+4),(side*12,5,z+7+lift),(side*13,-5,z+9+lift),(0,-5,z+5)],'#f9d9a2')
    if part in ('ears','tusk','twins','ridge') and fy>=-.1:
        for side in [-1,1]:
            poly([(side*5,13,z),(side*7,14,z),(side*6,16,z+(6 if part=='tusk' else -4))],'#fff6cf')
    if action=='attack':
        gem(0,13+attack,z+2,2+i%4,accent)
    if action in ('idle','move'):
        # A travelling rim highlight follows the exposed front facet.
        x,y=point(3*cos(phase),5,z+5+sin(phase)*2)
        draw.line((x,y,x+1,y),accent)
    if flash:
        alpha=img.getchannel('A')
        img=Image.blend(img,Image.new('RGBA',img.size,'#fff8ec'),.62 if not i else .32).convert('RGBA')
        # Preserve the silhouette when brightening.
        img.putalpha(alpha)
    if death:
        img.putalpha(img.getchannel('A').point(lambda v:round(v*(1-death*.95))))
        draw=ImageDraw.Draw(img)
        for j in range(7):
            x=48+round(cos(j*3.5+d)*death*24);y=62-round(death*(12+j*5))
            draw.rectangle((x,y,x+1,y+1),accent)
    left,top,right,bottom=img.getbbox()
    if right-left>62 or bottom-top>62:
        b=img.crop((left,top,right,bottom))
        b.thumbnail((62,62),Image.Resampling.NEAREST)
        tile=Image.new("RGBA",(64,64))
        tile.paste(b,((64-b.width)//2,63-b.height))
        return tile
    x=max(right-63,min(left-1,16))
    y=max(bottom-63,min(top-1,16))
    return img.crop((x,y,x+64,y+64))

if __name__=='__main__':
    meta={}
    for group in range(6):
        atlas=Image.new('RGBA',(64*sum(clips.values()),5120))
        for idx in range(group*10,group*10+10):
            if idx in (7,16,52):continue
            for d in range(8):
                x=0
                for action,n in clips.items():
                    meta[action]=dict(column=x,count=n)
                    for i in range(n):
                        atlas.paste(frame(idx,d,action,i),(x*64,(idx%10*8+d)*64))
                        x+=1
        atlas.save(ROOT/f'art/rigs{group}.png')
        print(group,flush=True)
    (ROOT/'art/rigs.json').write_text(json.dumps(meta),encoding='utf8')
