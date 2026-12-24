"""Bake nine articulated pixel rigs into directional sprite strips."""
from math import pi, sin, cos
from PIL import Image, ImageDraw, ImageFilter
from io import BytesIO
from pathlib import Path
from functools import lru_cache

# Separate fabric/helmet cutouts. Plumes, weapons and scarves stay on the moving rig.
@lru_cache(None)
def profile(kind,left):
    shapes={
      'warrior':(0,[(96,87),(112,59),(143,55),(167,65),(175,109),(157,124),(126,119),(112,101),(96,97)]),
      'mage':(1,[(81,101),(82,66),(101,40),(139,41),(166,61),(170,87),(154,92),(149,111),(104,108)]),
      'archer':(2,[(95,94),(112,53),(143,55),(171,80),(171,119),(149,131),(118,119)]),
      'assassin':(3,[(71,59),(112,34),(146,34),(177,65),(178,103),(156,119),(119,111),(92,93),(96,72)]),
      'summoner':(4,[(80,101),(99,64),(145,55),(177,81),(164,122),(130,129),(105,123),(86,151),(56,163)]),
      'paladin':(5,[(90,93),(99,66),(120,50),(148,53),(163,82),(148,91),(130,110),(111,109)])
    }
    idx,pts=shapes[kind]
    with Image.open(Path(__file__).resolve().parents[1]/'art/party.png') as sheet:
        tile=sheet.crop((idx*240,0,idx*240+240,240))
    mask=Image.new('L',tile.size)
    ImageDraw.Draw(mask).polygon(pts,255)
    cut=Image.new('RGBA',tile.size)
    cut.paste(tile,mask=mask)
    cut=cut.crop(mask.getbbox())
    h=36 if kind=='summoner' else 28
    cut=cut.resize((round(cut.width*h/cut.height),h),Image.Resampling.BOX)
    cut.putalpha(cut.getchannel('A').point(lambda v:255 if v>125 else 0))
    return cut.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if left else cut

def tween(values,u):
    x=u*(len(values)-1)
    k=min(int(x),len(values)-2)
    return values[k]+(values[k+1]-values[k])*(x-k)


SIZE=96
PIVOT=(48,72)
DIRECTIONS=['E','SE','S','SW','W','NW','N','NE']
# frame count and clip duration in seconds
CLIPS={'idle':(16,1.6),'move':(12,.52),'attack':(10,.34),'hurt':(7,.25),'death':(16,.72)}
K='#171323'
G='#ffc55a'
W='#fff9d9'
M='#50e4d9'
P='#ee69ca'
B='#4e276d'
R='#c02f52'

def pose(kind,action,i,count,direction,texture):
    im=Image.new('RGBA',(SIZE,SIZE))
    pen=ImageDraw.Draw(im)
    angle=direction*pi/4
    dx,dy=cos(angle),sin(angle)
    phase=i/count*2*pi
    u=i/(count-1)
    idle=action=='idle'
    walk=action=='move'
    attack=action=='attack'
    hurt=action=='hurt'
    death=action=='death'
    fall=max(0,min(1,(u-.12)*1.6)) if death else 0
    recoil=tween([0,.74,1,.86,.52,.18,0],u) if hurt else 0
    if death: recoil=sin(pi*min(1,u*2.1))
    if attack:
        if kind=='mage':
            thrust=tween([0,-.23,-.45,-.28,.32,1,.95,.63,.24,0],u)
        elif kind=='warrior':
            thrust=tween([0,-.22,-.38,-.44,-.2,.4,1,.88,.72,.4,.18,0],u)
        elif kind=='archer':
            thrust=tween([0,-.08,-.12,-.17,-.21,-.25,-.27,-.29,.42,.23,.08,0],u)
        elif kind=='assassin':
            thrust=tween([0,-.22,-.32,.1,.7,1,.7,.32,.15,.05,0,0],u)
        elif kind=='summoner':
            thrust=tween([0,-.08,-.22,-.3,-.18,.1,.55,.94,1,.85,.52,.31,.14,0],u)
        elif kind=='paladin':
            thrust=tween([0,-.12,-.27,-.4,-.53,-.6,-.5,.07,1,.93,.67,.39,.15,.05,0,0],u)
        elif kind=='eye':
            thrust=tween([0,-.05,-.12,-.19,-.27,-.3,-.29,-.15,.08,.45,.38,.21,.07,0],u)
        elif kind=='boss':
            thrust=tween([0,-.05,-.12,-.21,-.32,-.44,-.54,-.6,-.65,-.61,-.25,.72,.53,.31,.14,0],u)
        else:
            thrust=tween([0,-.06,-.14,-.21,-.33,-.43,-.49,-.41,-.08,1,.98,.7,.37,.1,.03,0],u)
    else: thrust=0
    wind=sin(phase) if idle or walk else sin(pi*u)
    # Orthographic projection from the actor's local axes. Draw the far limbs first.
    player=kind not in ('beast','eye','boss')
    stride=sin(phase) if walk else 0
    rise=cos(phase) if walk else 0
    advance=thrust*(5 if player else 8)-recoil*4
    X,Y=PIVOT
    origin=(X+dx*advance,Y+dy*advance*.62)
    def at(s,f,z):
        f-=fall*(z*.33+1)
        return (round(origin[0]+s*dy+f*dx),round(origin[1]-7*fall+.56*(f*dy-s*dx)-z*(1-.92*fall)))
    def off(p,x,y):return (round(p[0]+x),round(p[1]+y))
    def dot(p,a,b,col):
        x,y=p
        pen.ellipse((x-a,y-b,x+a,y+b),col)
    def line(a,b,w,col):pen.line((a,b),col,w)
    def poly(pts,col,edge=K):pen.polygon(pts,col,edge)
    def shape(p,pts,col,edge=K):
        poly([off(p,*q) for q in pts],col,edge)
    def rod(a,b,w,col):
        line(a,b,w+2,K);line(a,b,w,col)
    def gem(p,r,pal):
        dot(p,r,r,K);dot(p,r-1,r-1,pal[1]);dot(off(p,-1,-1),r-2,r-2,pal[2])
        dot(off(p,-1,-2),1,1,W)
    def ball(p,w,h,pal):
        dot(p,w,h,K);dot(p,w-1,h-1,pal[0])
        dot(off(p,0,-1),w-2,h-2,pal[1])
        dot(off(p,-1,-2),w-3,h-3,pal[2])
        if w>=6:dot(off(p,-w*.3,-h*.55),max(1,w//3),max(1,h//5),pal[3])
    def star(p,r,col):
        shape(p,[(0,-r),(2,-2),(r,0),(2,2),(0,r),(-2,2),(-r,0),(-2,-2)],col,None)
        dot(p,1,1,W)
    def crescent(p,r,sign):
        pts=[(round(sign*r*cos(j*.22)),round(r*sin(j*.22))) for j in range(5,24)]
        pts += [(round(sign*r*(.37+.72*cos(j*.22))),round(r*.72*sin(j*.22))) for j in range(22,5,-1)]
        shape(p,pts,G)
        line(off(p,-sign*(r-2),-1),off(p,-sign*(r-3),-r*.52),2,W)
    def ribbon(a,b,c,w,pal):
        pts=[]
        for n in range(13):
            k=n/12
            pts.append(tuple(round((1-k)**2*a[l]+2*k*(1-k)*b[l]+k*k*c[l]) for l in (0,1)))
        pen.line(pts,K,w+2);pen.line(pts,pal[1],w);pen.line([off(p,0,-w//3) for p in pts],pal[2],max(1,w//2))
    gold=('#864221','#cd7731','#ffb946','#ffe48c')
    steel=('#423852','#756d85','#b6b0b6','#eee8de')
    red=('#551c3a','#9c2540','#d43d49','#ff7153')
    teal=('#11394a','#136577','#199894','#51d6c0')
    green=('#173036','#294b3b','#426540','#83a853')
    violet=('#292047','#3e3167','#554481','#8070ae')
    navy=('#17142c','#25213c','#38334c','#665469')
    leather=('#382132','#623a2e','#9b5934','#da9150')
    ivory=('#504567','#9c98b5','#e1dbea','#fff7dc')
    flesh='#ffcf97'
    socket=[]
    if player:
        knight=kind=='warrior'
        holy=kind=='paladin'
        mage=kind=='mage'
        ranger=kind=='archer'
        rogue=kind=='assassin'
        moon=kind=='summoner'
        metal=holy or knight
        cloth={'warrior':navy,'paladin':leather,'mage':teal,'archer':green,'assassin':red,'summoner':ivory}[kind]
        bob=(1.35*wind if idle else 1.45*sin(2*phase-.65) if walk else -2*thrust)-3*recoil
        sway=1.6*stride if walk else .65*wind if idle else 0
        def body(s,f,z):
            f+=z*(.09*thrust+.06*walk+.095*rogue-.12*recoil)
            return at(s+sway*z/40,f,z+bob-(3 if rogue else 0))
        def cape():
            if rogue or mage:return
            if moon:
                for side in [-1,1]:
                    pts=[body(side*7,-6,39),body(side*12,-8,29),body(side*13+wind*4,-16,16),body(side*8,-12,20),body(0,-6,32)]
                    poly(pts,violet[1]);pen.line(pts[:3],violet[2],2)
            left=[];right=[]
            for j in range(12):
                f=-4-j*(1.25+.36*walk);z=30-j*1.9+j*.14*sin(phase-j*.4)
                edge=7+.72*j;wave=sin(phase-j*.25)*j*.25
                left.append(body(-edge+wave,f,z));right.append(body(edge+wave,f,z))
            poly(left+right[::-1],cloth[1] if not moon else ivory[3])
            pen.line(left,G if knight or holy else '#47599c' if moon else green[2],2)
            pen.line(right,cloth[2],2)
            for edge in (left,right):
                pen.line([off(q,1 if edge is left else -1,-1) for q in edge[4:]],gold[2] if metal else ivory[2] if moon else green[3],1)
            for j in (3,7,10):
                a,b=left[j],right[j]
                line(a,off(a,(b[0]-a[0])*.25,1),1,cloth[2])
            if moon:crescent(body(0,-15,16),4,1)
            if ranger:
                base=body(6,-6,16)
                for j in [-1,0,1]:
                    tip=body(-9+j*3,-9,38+j+wind)
                    rod(base,tip,1,gold[1]);rod(tip,off(tip,-2,-4),2,ivory[2])
                rod(base,body(-7,-8,31),6,leather[2])
                line(body(-7,-8,31),body(-6,-8,29),6,gold[2])
        def scarf():
            a=body(0,-3,29)
            pts=[body(2*sin(j*.4+phase),-j-3,29+2*sin(j*.32-phase)-j*.11) for j in range(24)]
            pen.line(pts,K,7);pen.line(pts,red[1],5);pen.line([off(p,0,-1) for p in pts],red[2],3)
            dot(a,3,2,red[3])
        if dy>=-.1:cape()
        if (mage or rogue) and dy>0 and abs(dx)<.3:scarf()
        for side in sorted([-1,1],key=lambda s:-s*dx):
            step=side*stride*(9 if rogue else 7)
            foot=at(side*5,step+side*thrust*2,3+6*max(0,rise*side)**1.5)
            knee=body(side*5,3+step*.55,10)
            rod(body(side*4,0,14),knee,5,navy[1])
            rod(knee,foot,5,steel[1] if metal else leather[1])
            ball(foot,4,3,steel if knight else leather if not rogue else navy)
            line(off(foot,-2,-3),off(foot,2,-3),2,G if holy else steel[2] if knight else cloth[1])
        sign=1 if dx>=0 else -1
        def weapon(side):
            shoulder=body(side*8,0,26)
            front=5-side*stride*4
            hand=body(side*10,front,17)
            if mage or moon:
                if side>0:
                    rod(shoulder,hand,5,cloth[0]);dot(hand,3,3,K);dot(hand,2,2,flesh)
                    return
                hand=body(-9,10+thrust*5,20+2*wind)
                base=body(-9,3+thrust,4+5*thrust)
                tip=body(-7,24+2*thrust,37-8*thrust+2*wind)
                if abs(dx)>.3 and dy>.3:
                    tip=off(tip,sign*(8 if dx>0 else 4),-2)
                socket.extend((tip[0]-X,tip[1]-Y))
                rod(shoulder,hand,5,cloth[1]);rod(base,tip,4,leather[1])
                for k in (.13,.2,.72,.81):
                    q=off(base,(tip[0]-base[0])*k,(tip[1]-base[1])*k)
                    line(off(q,-2,0),off(q,2,0),2,G)
                line(off(base,-1,0),off(tip,-1,0),1,gold[2])
                if moon:
                    crescent(tip,7,1 if dx>=0 else -1)
                    dot(off(tip,-3,8),2,2,G)
                    rod(off(tip,1,8),off(tip,1+wind*3,15),1,ivory[3])
                else:
                    dot(tip,7,7,K);dot(tip,6,6,G);gem(tip,5,teal);star(off(tip,-1,-1),3,"#baffff")
                    line(off(tip,-4,5),off(tip,3,5),1,gold[1])
                dot(hand,4,4,K);dot(hand,3,3,flesh)
                if attack:
                    for n in range(5):
                        a=n*1.256+u*5;dot(off(tip,cos(a)*(7+4*u),sin(a)*(7+4*u)),1,1,W)
                return
            if ranger:
                draw=sin(min(1,u*1.5)*pi/2) if attack and u<.67 else 0
                hand=body(side*4,24+4*draw if side<0 else 6-10*draw,19+wind)
                rod(shoulder,hand,4,green[1]);dot(hand,3,3,K);dot(hand,2,2,flesh)
                if side<0:
                    pull=body(6,6-10*draw,19+wind)
                    for n in [-1,1]:
                        end=body(-3,19+draw*3,19+n*14+wind)
                        mid=body(-3,23+draw*4,19+n*8+wind)
                        line(end,pull,1,'#d0b69a');rod(end,mid,3,leather[2]);rod(mid,hand,3,leather[1])
                        line(mid,hand,1,G);dot(mid,1,1,gold[3])
                    gem(hand,3,green)
                    if attack and u<=.73:
                        tip=body(-3,32,19+wind);line(pull,tip,1,W);dot(tip,2,1,steel[2])
                return
            if holy and side>0:
                p=body(8,17+3*thrust,19)
                rod(shoulder,p,6,steel[1])
                for n,col in [(0,gold[2]),(2,'#59546a')]:
                    shape(p,[(0,-14+n),(10-n,-9+n),(9-n,5),(6-n,10),(0,15-n),(-6+n,10),(-9+n,5),(-10+n,-9+n)],col,K if not n else gold[3])
                for side in (-1,1):
                    line(off(p,side*7,-6),off(p,side*6,4),1,steel[1])
                    dot(off(p,side*7,-7),1,1,W)
                star(p,8,G);line(off(p,0,-10),off(p,0,10),1,W)
                return
            if metal and side>0:
                rod(shoulder,hand,6,steel[1]);ball(hand,4,4,steel);return
            cut=thrust if side<0 else (sin(pi*max(0,u-.32)*1.55) if attack else 0)
            hand=body(side*(11-4*cut),front+7*cut,18+4*cut)
            rod(shoulder,hand,5,steel[1] if metal else flesh)
            if holy:
                tip=body(-14,9+10*cut,32-19*max(0,cut)-6*min(0,cut))
                rod(hand,tip,2,G)
                x,y=tip;pen.rectangle((x-7,y-5,x+7,y+5),steel[2],K)
                for n in [-5,5]:line(off(tip,n,-4),off(tip,n,4),2,G)
                star(tip,4,W);gem(tip,3,gold)
            else:
                if rogue:
                    tip=body(side*(22-22*cut),12+9*cut+side*7,9+13*cut+side*2)
                    width=3
                else:
                    tip=body(-4+18*cut,30+2*cut,10+23*wind if attack else 10-stride*3)
                    width=4
                vx,vy=tip[0]-hand[0],tip[1]-hand[1]
                length=max(1,(vx*vx+vy*vy)**.5);nx,ny=-vy/length,vx/length
                def blade(k,b):return off(hand,k*vx+b*nx,k*vy+b*ny)
                poly([blade(0,-width),blade(.78,-width),tip,blade(.78,width),blade(0,width)],steel[2])
                poly([blade(.13,0),blade(.78,0),tip,blade(.78,width),blade(.13,width)],steel[1],None)
                line(blade(.13,-width+1),blade(.79,-width+1),1,W)
                line(blade(.16,0),blade(.94,0),1,steel[3])
                rod(blade(.13,-width-1),blade(.13,width+1),2,G if knight else steel[2])
            if not holy:gem(blade(.16,0),2,gold if knight else red)
            ball(hand,4,4,steel if metal else leather)
        def near(side):
            if holy and side>0:return dy>=-.01
            return dy*6-dx*side*10>=0
        for side in [-1,1]:
            if not near(side) or (holy and side<0 and not attack):weapon(side)
        col=steel if knight else gold if holy else navy if rogue else cloth
        for j in range(17):
            p=body(0,0,29-j)
            r=10+(j//4 if moon else j//7)
            line(off(p,-r,0),off(p,r,0),2,K)
            line(off(p,-r+1,0),off(p,r-1,0),2,col[1])
            line(off(p,-r*.6,0),off(p,r*.5,0),2,col[3 if moon else 2])
            line(off(p,-r*.5,0),off(p,-r*.5+1,0),2,col[3])
            if j>=14:
                line(off(p,-r+1,0),off(p,r-1,0),1,G if mage or moon else red[2] if rogue else col[1])
        dot(body(0,0,20),9,2,'#424575' if moon else leather[0]);dot(body(0,6,21),2,1,G)
        if moon:
            p=body(0,0,20)
            for side in [-1,1]:
                poly([p,off(p,side*8,0),off(p,side*13,12-9*fall),off(p,side*2,12-9*fall)],ivory[3])
                line(off(p,side*4,2),off(p,side*6,11-9*fall),2,'#595a99')
            dot(p,2,1,G)
        if moon:
            crescent(body(8,3,12),3,1)
        if dy>=0 and ranger:
            rod(body(-7,2,26),body(7,2,16),3,leather[1])
            line(body(-7,2,27),body(7,2,17),1,leather[3])
        if dy<-.1:cape()
        if knight or holy:
            for side in [-1,1]:
                pt=body(side*12,-3,23)
                ball(pt,6,5,steel)
                line(off(pt,-4,2),off(pt,4,2),2,G)
        if knight and dy>=0:
            p=body(0,0,25)
            dot(p,7,3,steel[1]);dot(off(p,0,-1),6,2,steel[2]);dot(off(p,-2,-2),3,1,steel[3])
            dot(off(p,3,0),1,1,G)
        head=body(0,0,39)
        if metal:
            ribbon(body(0,-1,49),body(2,-9,56+wind),body(3+wind*3,-21,44+wind*3),8,leather if holy else gold)
        if ranger:
            for j in [0,1]:
                p=body(0,-8,44)
                q=body(4+j*5,-21+j*5,47+j*4+wind)
                rod(p,q,5,green[2]);line(p,q,2,green[3])
                line(off(q,0,1),off(q,1,3),1,green[1])
        if rogue:
            poly([body(0,-3,50),body(0,-19,46),body(0,-8,38)],red[2])
        if moon:
            crescent(off(head,-sign*11,-6),13,sign)
            dot(body(0,-12,34),2,2,G)
            rod(body(0,-12,32),body(wind*4,-14,26),3,ivory[3])
        # Broad silhouettes and a single dark face plane stay legible at play scale.
        fabric=steel if metal else violet if moon else cloth
        ball(head,15,14,fabric)
        if not metal and not moon:
            shape(head,[(-13,-3),(-10,-10),(-5,-13),(4,-13),(10,-10),(13,-4),(8,-6),(-2,-7)],fabric[2])
            line(off(head,-8,-9),off(head,-2,-11),2,fabric[3])
        if metal:
            line(off(head,-11,-5),off(head,-5,-10),3,steel[3])
            line(off(head,-5,-10),off(head,2,-11),2,W)
            if holy:
                line(off(head,-12,-4),off(head,12,-4),3,G)
                line(off(head,0,-12),off(head,0,0),3,G)
        if direction==2:
            mask=off(head,0,3)
            if knight:
                shape(mask,[(-10,-4),(1,-6),(6,-9),(10,-5),(10,6),(3,9),(-8,6)],steel[2])
                line(off(mask,-8,-4),off(mask,6,-8),2,W)
                for n in [-4,1,6]:line(off(mask,n,-2),off(mask,n,4),3,K)
                ball(off(mask,-sign*10,-2),3,3,gold)
            else:
                rim=G if ranger or mage or holy else red[3] if rogue else violet[2]
                def arch(pos,color):
                    shape(pos,[(-10,4),(-8,-3),(-2,-9),(3,-9),(9,-3),(10,5),(5,9),(-6,9)],color)
                arch(mask,rim)
                face=off(mask,dx,3)
                arch(face,K)
                skin=off(face,dx,1)
                dot(skin,7,5,flesh)
                line(off(skin,-7,-4),off(skin,6,-4),3,K)
                for n in (-1,1):
                    eye=off(skin,dx+n*dy*4,0)
                    if death or hurt or idle and .68<u<.76:
                        line(off(eye,-1,0),off(eye,1,0),1,K)
                    else:dot(eye,1,3,K)
                if moon:
                    ribbon(off(head,-sign*10,6),off(head,0,2),off(head,sign*6,-6),6,violet)
                    ball(off(head,-sign*10,7),3,3,gold)
        if moon:
            line(off(head,-10,-6),off(head,-3,-10),2,violet[3])
        if direction in (0,1,3,4):
            patch=profile(kind,dx<0)
            im.alpha_composite(patch,off(head,-patch.width//2+sign*(3 if abs(dy)<.1 else 2),-14))
            if mage:
                cheek=off(head,sign*9,6)
                dot(cheek,4,4,flesh)
                line(off(cheek,-4,-3),off(cheek,4,-3),2,K)
                dot(off(cheek,sign,0),1,2,K)
        if metal and dy<-.1:
            plume=leather if holy else gold
            ribbon(off(head,0,-11),off(head,-sign*5,-18),off(head,-sign*9+wind*2,-3+wind*3),7,plume)
            ball(off(head,0,-11),3,3,gold)
        if dy<-.1:
            for n in (-1,1):
                line(off(head,n*12,-4),off(head,n*9,6),1,fabric[1])
                line(off(head,n*9,6),off(head,n*4,10),2,fabric[1])
            if metal:
                line(off(head,-12,4),off(head,12,4),2,G if holy else steel[1])
                for n in (-9,0,9):dot(off(head,n,4),1,1,gold[2])
            if moon:
                for n in (-8,-4,4,8):
                    ribbon(off(head,n,4),off(head,n+wind*4,16),off(head,n+wind*5,22-abs(n)),3,violet)
        if mage or rogue:
            if dy<=0 and abs(dx)<.3:scarf()
            if abs(dx)>.3:
                tail=body(0,-26,26+wind*3)
                ribbon(body(0,-1,29),body(0,-13,31+wind*2),tail,6,red)
            dot(body(0,1,29),9,3,red[1]);dot(body(0,2,30),8,2,red[2])
        if moon:
            p=body(0,1,28)
            for side in [-1,1]:
                line(off(p,side*9,-2),off(p,0,3),5,ivory[3])
                line(off(p,side*9,0),off(p,0,5),1,G)
            dot(off(p,0,2),1,1,G)
        # Raised seams and fittings follow the same head and belt sockets as the rig.
        accent={'warrior':'#72e7ff','paladin':'#fff2a5','mage':'#7bffea','archer':'#cbff76','assassin':'#ff6f72','summoner':'#e18eff'}[kind]
        if mage or rogue:
            line(body(-7,2,29),body(7,2,30),3,red[3])
        if holy or knight:
            for side in (-1,1):
                shoulder=body(side*12,-4,21 if abs(dx)>.3 else 23)
                ball(shoulder,7,6,steel)
                line(off(shoulder,-6,3),off(shoulder,6,3),2,G)
                line(off(shoulder,-4,-3),off(shoulder,0,-4),2,W)
                dot(off(shoulder,side*5,2),1,1,gold[1])
        if dy>=0:
            badge=body(0,7,19)
            line(off(badge,-6,-1),off(badge,6,-1),1,leather[3])
            for k in (-5,-3,3,5):pen.point(off(badge,k,0),G)
            if rogue or mage or ranger:
                for side in (-1,1):
                    flap=body(side*8,1,15)
                    shape(flap,[(-3,-1),(3,-1),(side*4,5),(-2,4)],red[1] if rogue else cloth[2])
                    line(off(flap,-2,4),off(flap,2,4),1,red[2] if rogue else gold[2])
            shape(badge,[(0,-3),(3,0),(0,3),(-3,0)],G)
            dot(badge,1,1,accent);pen.point(off(badge,0,-1),W)
        elif not metal:
            for k in (-1,1):line(off(head,k*5,6),off(head,0,9),1,gold[2])
        for side in [-1,1]:
            if near(side) and not (holy and side<0 and not attack):weapon(side)


    elif kind=='beast':
        pink=('#521947','#922668','#d34a9e','#ff9fdc')
        h=15+wind*1.5+max(0,stride)*6+3*thrust-recoil*3
        def fin(s):
            lift=wind*6+thrust*7
            pts=[at(9*s,0,h+3),at(17*s,-7,h+12+lift),at(19*s,-15,h+14+lift),at(18*s,-12,h+3),at(16*s,-16,h-7+lift),at(9*s,-4,h-5)]
            poly(pts,pink[0]);poly([pts[0],pts[1],pts[2],pts[4],pts[5]],pink[1])
            line(pts[0],pts[1],2,pink[2]);line(pts[1],pts[2],2,pink[3])
        for s in [-1,1]:
            if -s*dx<=0:fin(s)
            foot=at(s*6,s*stride*5,3+max(0,stride)*6)
            rod(at(s*6,0,h-6),foot,2,pink[0]);ball(foot,4,3,pink)
        center=at(0,0,h)
        ball(center,15,11,pink)
        for side in (-1,1):
            for j in range(3):
                dot(off(center,side*(8+j*2),-6+j*2),1,1,pink[3])
        if dy>=-.01:
            eye=off(center,8*dx,1+dy)
            dot(eye,7 if dy<.1 else 10,6,K)
            for side in [-1,1]:
                if side<0 and dy<.1:continue
                p=off(eye,dx*2+side*4*dy,0)
                dot(p,1,0 if death or hurt or idle and i==9 else 3,G)
                dot(off(p,0,-1),1,1,'#ffe580')
            if texture is not None and dy>.9 and not death:
                im.alpha_composite(texture,(eye[0]-9,eye[1]-4))
            if thrust>.3:
                for j in [-2,2]:dot(off(eye,j,5),1,1,W)
        for side in sorted([-1,1],key=lambda a:-a*dx):
            a=at(side*8,1,h+4);b=at(side*12,-2,h+10);tip=at(side*13,-6,h+15+wind)
            poly([off(a,-3,0),tip,off(b,2,1),off(a,2,1)],gold[1]);line(a,tip,2,G)
            if -side*dx>.01:fin(side)
    elif kind=='eye':
        jade=('#003144','#007778','#00bb98','#57f8cc')
        h=19+wind*2+stride*2+thrust*3-recoil*4
        center=at(0,0,h)
        tail=at(0,-14,h)
        for j in [-1,1]:
            a=at(0,-23+wind*2,h+j*7)
            poly([tail,a,at(0,-15,h+j*8)],jade[2])
        ball(center,14,13,jade)
        root=at(0,0,h+9);tip=at(0,-12+wind*2,h+20)
        poly([off(root,-4,0),tip,at(0,-4,h+18),off(root,3,0)],jade[1])
        line(root,tip,2,jade[2])
        for side in [-1,1]:
            fin=at(side*12,-1,h)
            dot(fin,4,3,G);dot(off(fin,-1,-1),2,1,W)
        if dy>=-.01:
            eye=off(center,dx*7,dy*2)
            dot(eye,11,11,K);dot(eye,10,10,G);dot(eye,8,9,K)
            iris=off(eye,dx,0)
            height=2 if hurt or death or idle and i==7 else 8
            dot(iris,7,height,'#68e8cf');dot(off(iris,dx*2,0),5,height-1,K)
            dot(off(iris,dx*2-2,-3),2,2,W)
            if attack and i<9:gem(off(iris,dx*6,dy*6),3+i//3,teal)
        else:
            for j in range(3):
                p=at(0,-10,h-5+j*5)
                line(off(p,-5,-2),p,2,jade[1]);line(p,off(p,5,-2),2,jade[1])
        rod(at(0,0,h-10),at(0,-5+wind*3,h-17),3,jade[2])
    else:
        basalt=('#211b32','#362b46','#53405a','#896275')
        hot='#ff6519'
        z=22+abs(stride)*3+wind-5*max(0,thrust)-4*recoil
        def rock(p,r):
            points=[(-r,-r*.45),(-r*.5,-r),(r*.5,-r),(r,-r*.4),(r*.85,r*.6),(r*.25,r),(-r*.7,r*.8),(-r,r*.2)]
            shape(p,points,basalt[0])
            shape(p,[(x*.87,y*.85-1) for x,y in points],basalt[1],None)
            shape(p,[(x*.8-1,y*.7-2) for x,y in points[:4]]+[(0,0),(-r*.65,r*.2)],basalt[2],None)
            line(off(p,-r*.5,-r+1),off(p,r*.4,-r+1),1,basalt[3])
        def crack(a,b,m):
            for width,col in [(4,'#a52e29'),(2,hot),(1,'#ffb725')]:
                pen.line([a,m,b],col,width)
        def fist(side):
            shoulder=at(side*17,0,z+6)
            hand=at(side*20,5+12*thrust-4*side*stride,10+side*stride*5+max(0,-thrust)*33)
            elbow=((shoulder[0]+hand[0])//2,(shoulder[1]+hand[1])//2)
            rock(shoulder,10);rock(elbow,9)
            crack(off(shoulder,-6,-6),off(elbow,5,3),off(shoulder,-1,3))
            rock(hand,10)
            crack(off(hand,-9,0),off(hand,9,-1),off(hand,2,-5))
            for j in [-5,0,5]:rock(off(hand,j,4),4)
        for side in [-1,1]:
            foot=at(9*side,side*stride*6,5+max(0,side*rise*5))
            rod(at(8*side,0,z-4),foot,9,basalt[1]);rock(foot,6)
            if -dx*side<-.1:fist(side)
        rock(at(0,0,z),16)
        for j in [-2,-1,0,1,2]:
            a=at(j*7,-6,z+10-abs(j)*2)
            tip=at(j*10,-10,z+25-abs(j)*3+wind)
            poly([off(a,-6,2),tip,off(a,6,2)],basalt[2])
            line(a,tip,3,hot);rock(a,7)
            crack(off(a,-5,-2),off(a,4,4),off(a,-1,3))
        core=at(0,6,z+2)
        crack(off(core,-13,-6),off(core,13,-6),off(core,0,6))
        crack(off(core,0,6),off(core,3,-12),off(core,-4,-2))
        head=at(0,13,z+10)
        rock(head,10)
        if direction==2:
            mask=off(head,dx*4,2)
            dot(mask,7,5,basalt[0])
            for side in [-1,1]:
                if side<0 and dy<.1:continue
                p=off(mask,side*4*dy+dx*2,-1)
                line(off(p,-2,side),off(p,2,-side),3,hot);dot(p,1,1,G)
        for side in [-1,1]:
            if -dx*side>=-.1:fist(side)
        if attack:
            for j in range(10):dot(at(j*4-18,0,(i*3+j*7)%38+4),1,1,hot if j%2 else G)
    if kind in ('boss','eye'):
        palette=('#ffae3a','#fff5a2') if kind=='boss' else ('#91fff2','#f3ffe4')
        hub=head if kind=='boss' else at(0,0,18+wind*2)
        for j in (-1,1):
            for k in range(3):
                dot(off(hub,j*(7+k),-6+k*3),1,1,palette[0])
                pen.point(off(hub,j*(7+k),-7+k*3),palette[1])
    # A dark silhouette keeps cloth and limbs legible against saturated terrain.
    matte=Image.new('RGBA',im.size,K)
    matte.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(3)))
    im=Image.alpha_composite(matte,im)
    pen=ImageDraw.Draw(im)


    if hurt and i in (0,1):
        alpha=im.getchannel('A')
        im=Image.blend(im,Image.new('RGBA',im.size,'#fff4cd'),.64 if i==0 else .28)
        im.putalpha(alpha)
    if death and u>.45:
        fade=(u-.45)/.55
        px=im.load()
        for x in range(SIZE):
            for y in range(SIZE):
                if ((x*137+y*71+x*y*13)%101)/101<fade:px[x,y]=(0,0,0,0)
        for j in range(14):
            dot(off(origin,sin(j*35+direction)*fade*22,-fade*(15+j*2)),1,1,{'assassin':P,'summoner':M,'paladin':G,'warrior':G,'archer':M,'mage':G,'beast':P,'boss':'#ff6223','eye':M}[kind])
    return im,socket

def bake(path):
    texture=None
    if path is not None:
        with Image.open(path) as source:
            texture=source.convert('RGBA').resize((32,24),Image.Resampling.NEAREST).crop((7,11,25,19))
    atlas=Image.new('RGBA',(SIZE*64,SIZE*120))
    clips={}
    tips=[]
    for slot,kind in enumerate(('warrior','mage','archer','assassin','summoner','paladin','beast','eye','boss')):
        clips[kind]={}
        for action,(n,seconds) in CLIPS.items():
            if kind=='beast' and action=='attack':n,seconds=16,.75
            if kind=='eye' and action=='attack':n,seconds=14,.84
            if kind=='boss' and action=='attack':n,seconds=16,1.28
            if kind=='warrior' and action=='attack':n,seconds=12,.46
            if kind=='archer' and action=='attack':n,seconds=12,.42
            if kind=='assassin' and action=='attack':n,seconds=12,.36
            if kind=='summoner' and action=='attack':n,seconds=14,.56
            if kind=='paladin' and action=='attack':n,seconds=16,.64
            if slot<6:
                n=dict(idle=24,move=20,attack=24,hurt=12,death=24)[action]
            column=(slot//3)*24
            row=(len(clips[kind])+5*(slot%3))*8
            clips[kind][action]=dict(column=column,row=row,count=n,seconds=seconds)
            for d in range(8):
                for i in range(n):
                    frame,socket=pose(kind,action,i,n,d,texture)
                    if kind=='mage' and action=='attack' and i==int(n*.24/seconds):tips.append(socket)
                    bounds=frame.getbbox()
                    if not bounds or min(bounds)<1 or max(bounds)>=SIZE:
                        raise ValueError((kind,action,d,i,bounds))
                    atlas.paste(frame,(SIZE*(column+i),SIZE*(row+d)))
    buf=BytesIO()
    atlas.save(buf,'PNG')
    return buf.getvalue(),dict(size=SIZE,pivot=PIVOT,directions=DIRECTIONS,castOffsets=tips,clips=clips)




if __name__=='__main__':
    import json
    art=Path(__file__).resolve().parents[1]/'art'
    png,metadata=bake(None)
    (art/'actors.png').write_bytes(png)
    (art/'actors.json').write_text(json.dumps(metadata,indent=2),encoding='utf8')
