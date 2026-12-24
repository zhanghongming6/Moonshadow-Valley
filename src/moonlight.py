"""Render the title valley and campaign route at native pixel resolution."""
from PIL import Image,ImageDraw
from pathlib import Path
import random, math
art=Path(__file__).resolve().parents[1]/'art'
random.seed(81)
r=random.randint
im=Image.new('RGB',(480,270))
d=ImageDraw.Draw(im)
def grad(y,a,b,t):
    col=tuple(round(i+(j-i)*t) for i,j in zip(a,b))
    d.line((0,y,480,y),col)
def pine(x,y,h,c,light):
    d.rectangle((x-1,y-h,x+1,y),c)
    for i in range(2,9):
        top=y-h+i*h//11
        w=i*h//33+1
        d.polygon([(x,top-h//5),(x-w,top),(x,top-2),(x+w,top+1)],c)
        d.line((x-w,top,x,top-h//5),light)
def castle(x,y,n):
    for j in range(n):
        a=x+(j-n//2)*10
        h=r(11,27)+(14 if j==n//2 else 0)
        d.rectangle((a-5,y-h,a+5,y),'#152443')
        d.rectangle((a-5,y-h,a-3,y),'#39517a')
        d.polygon([(a-7,y-h),(a,y-h-15),(a+7,y-h)],'#141b3b')
        d.line((a-7,y-h,a,y-h-15),'#64b6ca')
        for b in range(y-h+3,y-1,6):d.rectangle((a-2,b,a-1,b+2),'#ffcf76')
for y in range(270):grad(y,(8,14,46),(46,173,183),min(y/156,1))
for i in range(380):
    x,y=r(0,479),r(0,134)
    d.point((x,y),'#9bccdf')
    if i%18==0:
        d.line((x-1,y,x+1,y),'white');d.line((x,y-2,x,y+2),'white')
for radius,c in [(40,'#29658a'),(35,'#418cab'),(31,'#82d2d7'),(29,'#ffefbc')]:
    d.ellipse((333-radius,68-radius,333+radius,68+radius),c)
for i in range(21):
    x,y=r(-20,20),r(-19,19)
    d.ellipse((331+x,66+y,335+x,69+y),'#ffe2a0')
for i in range(65):
    x,y=r(195,470),r(64,123)
    d.rectangle((x,y,x+r(8,52),y+r(0,2)),'#76bdc6')
for k,c in enumerate(['#32628b','#234568','#102d4a','#0b203b']):
    for x in range(480):
        y=int(85+k*24+43*math.cos((x-316)*.021+k*.4)+13*math.sin(x*.09+k)+r(-2,2))
        d.line((x,y,x,210),c)
        if k>1 and x%4==0:pine(x,y+6,r(7,24),c,c)
castle(402,143,6)
for y in range(167,270):
    grad(y,(40,133,156),(8,23,55),(y-167)/103)
    for n in range(18):
        x=r(120,470)
        d.line((x,y,x+r(1,11),y),'#ffd792' if abs(x-333)<r(4,32) else '#447ea1')
for x in range(480):
    y=round(171+max(0,89-abs(x-327))*.92+10*math.sin(x*.047))
    d.line((x,y,x,270),'#08172c')
    if x%5==0 and abs(x-327)>83:pine(x,y+12,r(15,65),'#08172c','#15435a')
for x in [6,32,61,463,478]:pine(x,242,r(136,215),'#060e22','#114159')
for i in range(420):
    x,y=r(0,479),r(211,269)
    if abs(x-327)>94 or y>253:
        d.line((x,y,x+2,y-r(1,6)),random.choice(['#124050','#126060','#11787e','#092339']))
        if i%7==0:d.rectangle((x,y-5,x+1,y-4),'#ffcc69')
im.save(art/'moon.png')
im=Image.new('RGB',(360,222),'#16365a')
d=ImageDraw.Draw(im)
for y in range(222):
    for x in range(360):
        a=x+10*math.sin(y/11)+r(-2,2)
        b=y+9*math.sin(x/16)+r(-2,2)
        h=min(a,b,360-a,222-b)-10
        if h<0:
            if r(0,38)==0:d.line((x,y,x+3,y),'#286587')
            continue
        col=['#276980','#acc99c','#25615b' if x<175 else '#754746' if y>93 else '#504873'][min(2,int(h/4))]
        d.point((x,y),col)
for i in range(155):
    x,y=r(26,331),r(28,200)
    if x<163:pine(x,y,r(8,21),'#113946','#469576')
    else:
        h=r(6,19)
        d.polygon([(x-9,y),(x,y-h),(x+9,y)],'#342d4b')
        d.line((x-8,y-1,x,y-h),'#eb8961' if y>95 else '#a19cc5',2)
for w,c in [(10,'#163753'),(6,'#4297ad')]:
    d.line([(5,128),(75,147),(139,114),(172,130),(231,70),(236,0)],c,w)
castle(278,60,4)
im.save(art/'world.png')
