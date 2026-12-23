from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab import rl_config
import json, math, sys, os
from prep import build,dist_output as dist
os.chdir(build)
assert sys.argv[1] in ("Day","Night")
rl_config.invariant=1
night=sys.argv[1]=="Night"
edition=sys.argv[1]
rl_config.useA85=0
menu=json.loads(Path('items.json').read_text())
fonts=build
for alias,path in {'body':'dm-sans/DMSans_400Regular','bold':'dm-sans/DMSans_700Bold','logo':'cormorant-garamond/CormorantGaramond_700Bold','serif':'fraunces/Fraunces_400Regular','it':'fraunces/Fraunces_400Regular_Italic'}.items():
    pm.registerFont(TTFont(alias,str(fonts/(Path(path).name+'.ttf'))))
W,H=A4; mid=W/2
out=str(dist/f'Hotel-Mudita-{edition}.pdf')
c=canvas.Canvas(out,pagesize=A4,pageCompression=1,lang='en-IN')
c.setTitle(f'Hotel Mudita | {edition} Menu');c.setAuthor('Hotel Mudita, Dirang');c.setSubject('Dirang, Arunachal Pradesh • Restaurant menu')
paper='#fcf8ef';ink='#112e42';rust='#a63920';gold='#a26c2c';light='#d9cbb7';muted='#535c60';green='#206b46'
if night:
    paper='#0C2031';ink='#FFF0D6';rust='#FF9E78';gold='#DCAC65';light='#415969';muted='#CFD9DC';green='#81DBAB'
l=38;r=W-38;gutter=36;cw=(r-l-gutter)/2;right=mid+gutter/2
def fill(col):c.setFillColor(HexColor(col))
def stroke(col,w=.65):
    c.setStrokeColor(HexColor(col));c.setLineWidth(w)
def line(x1,y1,x2,y2,col=light,w=.55):
    stroke(col,w);c.line(x1,H-y1,x2,H-y2)
def box(x,y,w,h,col):
    fill(col);c.rect(x,H-y-h,w,h,fill=1,stroke=0)
def width(t,font,s,space=0):
    return pm.stringWidth(t,font,s)+space*(len(t)-1)
def text(t,x,y,font='body',sz=11,col=ink,align='left',space=0):
    dx=width(t,font,sz,space)*{'left':0,'right':1,'center':.5}[align]
    fill(col)
    obj=c.beginText(x-dx,H-y);obj.setFont(font,sz);obj.setCharSpace(space);obj.textOut(t);obj.setCharSpace(0);c.drawText(obj)
    return x-dx+width(t,font,sz,space)
def diamond(x,y,s,col):
    c.saveState();c.translate(x,H-y);c.rotate(45);fill(col);c.rect(-s/2,-s/2,s,s,stroke=0,fill=1);c.restoreState()
def lotus(x,y,w,col=rust):
    c.saveState();c.translate(x-w/2,H-y);c.scale(w/88,-w/88);stroke(col,2);c.setLineCap(1);c.setLineJoin(1)
    p=c.beginPath()
    for a,b in [(1,0),(-1,88)]:
        def move(x,y):p.moveTo(a*x+b,y)
        def curve(x1,y1,x2,y2,x3,y3):p.curveTo(a*x1+b,y1,a*x2+b,y2,a*x3+b,y3)
        move(44,42);curve(28,32,30,18,44,3)
        move(44,42);curve(26,42,19,28,16,13);curve(25,14,32,19,36,26)
        move(44,42);curve(24,46,10,38,3,26);curve(12,25,20,29,25,33)
        move(37,17);curve(35,12,30,9,28,8);p.lineTo(30*a+b,17)
        move(23,42);curve(19,45,16,45,13,45)
    p.moveTo(44,42);p.lineTo(44,18);c.drawPath(p);c.restoreState()
def art(i,x,y,size):
    c.saveState()
    if night:
        cx=x+size*.5; cy=H-y-size*.5
        fill('#fff3d6');stroke('#dfb574',.65)
        c.circle(cx,cy,size*.49,fill=1,stroke=1)
        stroke('#b88446',.5)
        c.circle(cx,cy,size*.46,fill=0,stroke=1)
        p=c.beginPath();p.circle(cx,cy,size*.456);c.clipPath(p,stroke=0)
        factor=[.80,.85,.87,.85,.86,.87,.885,.87,.865][i]
        size*=factor
        x=cx-size*.5
        y=H-cy-size*(.532 if i in [0,1,2,7] else .51)
    p=c.beginPath();p.rect(x,H-y-size,size,size);c.clipPath(p,stroke=0)
    c.setBlendMode('Multiply')
    c.drawImage('dishes.jpg',x-(i%3)*size,H-y-(3-i//3)*size,3*size,3*size)
    c.restoreState()
def trim(y):
    box(0,y,W,4.2,'#102C42')
    for i in range(61):
        x=mid+(i-30)*10
        diamond(x,y+2.1,2.65,'#e1b26e')
        if i%2==0:diamond(x,y+2.1,1.25,rust)
    line(0,y+4.2,W,y+4.2,gold,.58)
def icon(t,x,y,d=8):
    col=green if t=='v' else rust
    fill(col);stroke(col,.8)
    c.roundRect(x,H-y-d/2,d,d,1,stroke=1,fill=0)
    if t=='v':c.circle(x+d/2,H-y,d*.25,fill=1,stroke=0)
    elif t=='n':
        p=c.beginPath();p.moveTo(x+d/2,H-y+d*.29);p.lineTo(x+d*.78,H-y-d*.22);p.lineTo(x+d*.22,H-y-d*.22);p.close();c.drawPath(p,fill=1,stroke=0)
    else:text('?',x+d/2,y+2.15,'bold',6.5,col,'center')
def start(num,book):
    c.bookmarkPage('page'+str(num));c.addOutlineEntry(book,'page'+str(num))
    box(0,0,W,H,paper)
    if num in (1,4):
        col=ink if not night else '#ffedc8';ac=rust if not night else '#f5a16c'
        c.drawImage('day.jpg' if not night else 'night.jpg',0,H-W/3,W,W/3)
        lotus(mid,15,32,ac)
        text('HOTEL',mid,46,'bold',8.6,col,'center',3.2)
        for n in [-1,1]:line(mid+n*29,43,mid+n*47,43,ac,.58)
        text('Mudita',mid,97,'logo',63,col,'center',-2.8)
        text('DIRANG   •   ARUNACHAL PRADESH',mid,118,'bold',7.4,col,'center',1.18)
        trim(W/3)
    else:
        trim(0)
        text('RESTAURANT MENU',l,47,'bold',8.3,rust,'left',1.5)
        text('DIRANG, ARUNACHAL PRADESH',r,47,'bold',8.1,rust,'right',1.0)
        lotus(mid,15,28,rust)
        text('Hotel Mudita',mid,54,'logo',26,ink,'center',-.83)
        line(l,72,r,72)
    line(l,770,r,770)
    icon('v',l,789);text('Veg',l+13,792,'body',9.2)
    icon('n',l+43,789);text('Non-veg',l+56,792,'body',9.2)
    icon('?',l+109,789);text('Ask staff',l+122,792,'body',9.2)
    text('Prices in Indian rupees',r,792,'bold',9.2,ink,'right')
    text('Please tell your server about allergies or dietary needs before ordering.',l,812,'body',9.25,muted)
    text(str(num)+'  /  4',r,812,'bold',9.4,rust,'right',.85)
def heading(first,last,y,sz=28,x=mid,span=215):
    first+=' '
    a=width(first,'serif',sz,-.7);b=width(last,'it',sz,-.65);w=a+b
    text(first,x-w/2,y,'serif',sz,ink,'left',-.7)
    text(last,x-w/2+a,y,'it',sz,rust,'left',-.65)
    for d in [-1,1]:
        start=x+d*(w/2+15);end=x+d*span
        if abs(end-x)>w/2+22:
            diamond(start,y-sz*.26,4,gold);diamond(start+d*6,y-sz*.26,2,gold)
            line(start+d*10,y-sz*.26,end,y-sz*.26,'#c6a573',.55)
def groupheader(title,x,y):
    text(title,x,y,'serif',17,ink,'left',-.32)
    line(x,y+10,x+cw,y+10,gold,.72)
def rows(entries,x,y,dy=24,sz=11.65,w=cw):
    for j,entry in enumerate(entries):
        name,price,typ,portion=entry[:4]
        baseline=y+j*dy
        icon(typ,x,baseline-sz*.30)
        ps='Ask staff' if price is None else '₹'+str(price)
        psw=width(ps,'bold',sz)
        nameSz=sz
        if width(name,'body',nameSz)>w-psw-29:nameSz=(w-psw-29)*sz/width(name,'body',sz)
        assert nameSz>=10.4,name
        a=text(name,x+15,baseline,'body',nameSz)
        if portion and typ!='?':
            a=text(portion,a+6.5,baseline-.05,'body',9.25,muted)
        assert x+w-psw-a>=5,(name,x+w-psw-a)
        text(ps,x+w,baseline,'bold',sz if price else 10.1,('#ffdda1' if night else ink) if price else muted,'right')
        if j+1<len(entries):line(x,baseline+dy*.38,x+w,baseline+dy*.38,light,.42)
def pair(cat,header,rowY,dy,sz=11.65,names=None):
    gs=menu[cat]['groups']
    ht=max(len(g[-1]) for g in gs)-1
    line(mid,header-9,mid,rowY+ht*dy+5,light,.5)
    for i,x in enumerate([l,right]):
        groupheader(names[i] if names else gs[i][0],x,header)
        rows(gs[i][3],x,rowY,dy,sz)
def inside(cat,y,artnum,first,last):
    art(artnum,mid-39,y+3,78) if night else art(artnum,mid-45,y,90)
    heading(first,last,y+113,28)
    pair(cat,y+148,y+177,22.6,11.5)
def note(t,x,y,sz=10.5):text(t,x,y,'it',sz,muted,'left',-.13)
start(1,'Himalayan favourites and starters')
heading('Himalayan','favourites',245,28.5)
for j,x in enumerate([l,right]):
    art(j,x,257,68)
    text(menu[0]['groups'][j][0],x+80,293,'serif',20,ink,'left',-.52)
    note(['Steamed or fried','Himalayan noodle soup'][j],x+80,311)
    line(x,332,x+cw,332,gold,.7)
    rows(menu[0]['groups'][j][3],x,352,24)
line(mid,271,mid,428)
heading('To','start',508)
pair(1,544,574,26,11.8)
art(3,mid-24,434,48) if night else art(3,mid-29,425,58)
c.showPage()
start(2,'Soups, noodles and fried rice')
inside(2,83,4,'Hot','soups')
inside(4,419,6,'From the','wok')
note('Please ask about the ingredients in Mixed Hakka Noodles.',l,754,10.3)
c.showPage()
start(3,'Main course, breads and sides')
inside(3,83,5,'Main','course')
inside(5,419,7,'Breads','& sides')
c.showPage()
start(4,'Tea, coffee, shakes and desserts')
heading('Tea, coffee','& shakes',252,28)
pair(7,300,333,27,11.75)
art(2,right+cw/2-42,466,84)
line(l,562,r,562)
art(8,l+24,577,151)
text('Something',right,620,'serif',27,ink,'left',-.76)
text('sweet',right,650,'it',28,rust,'left',-.76)
line(right,666,r,666,gold,.72)
rows(menu[6]['groups'][0][3],right,691,29,12)
text('Illustrations are for reference. Portions and presentation may vary.',mid,751,'body',9.2,muted,'center')
c.showPage();c.save()

