from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab import rl_config
import json, math, sys, os
from prep import build,dist
os.chdir(build)
from reportlab.lib.pagesizes import A6
from qr import public_url,vector
rl_config.invariant=1
rl_config.useA85=0
fonts=build
for alias,path in {'body':'dm-sans/DMSans_400Regular','bold':'dm-sans/DMSans_700Bold','logo':'cormorant-garamond/CormorantGaramond_700Bold','serif':'fraunces/Fraunces_400Regular','it':'fraunces/Fraunces_400Regular_Italic'}.items():
    pm.registerFont(TTFont(alias,str(fonts/(Path(path).name+'.ttf'))))
W,H=A6
mid=W/2
c=canvas.Canvas(str(build/'Hotel-Mudita-Table-Card.pdf'),pagesize=A6,pageCompression=1,lang='en-IN')
c.setTitle('Hotel Mudita | Scan for the menu')
c.setAuthor('Hotel Mudita, Dirang')
paper='#fcf8ef';ink='#112e42';rust='#a63920';gold='#a26c2c';light='#d9cbb7';muted='#535c60';green='#206b46'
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

box(0,0,W,H,paper)
c.drawImage('day.jpg',0,H-W/3,W,W/3)
lotus(mid,6,18)
text('HOTEL',mid,25,'bold',5.9,ink,'center',1.9)
for d in [-1,1]: line(mid+d*19,23,mid+d*30,23,rust,.4)
text('Mudita',mid,56,'logo',39,ink,'center',-1.8)
box(0,W/3,W,4,ink)
for i in range(-16,17):
    x=mid+i*9.5
    diamond(x,W/3+2,2.2,'#e1b26e')
    if i%2==0:diamond(x,W/3+2,1.1,rust)
text('DIRANG   •   ARUNACHAL PRADESH',mid,126,'bold',7.0,muted,'center',1.04)
a='Scan for the '
b='menu'
left=mid-(width(a,'serif',23,-.65)+width(b,'it',23,-.6))/2
stop=text(a,left,156,'serif',23,ink,'left',-.65)
text(b,stop+.65,156,'it',23,rust,'left',-.6)
s=171
stroke('#cfa467',.67)
c.roundRect(mid-s/2-4,H-177-s-4,s+8,s+8,7,stroke=1,fill=0)
vector(c,mid-s/2,H-177-s,s)
text(public_url[8:-1],mid,377,'bold',11,ink,'center',.1)
c.linkURL(public_url,(42,H-388,W-42,H-364))
for d in [-1,1]:
    line(mid+d*16,399,mid+d*79,399,gold,.44)
    diamond(mid+d*8,399,2.7,gold)
diamond(mid,399,4.2,rust)
c.showPage()
c.save()
