# 產生圖文選單圖片 2500x1686（4 欄 x 2 列）：python3 make_image.py
from PIL import Image, ImageDraw, ImageFont
W, H = 2500, 1686
INK=(31,47,74); TEAL=(42,140,128); GOLD=(201,164,92); BG=(234,242,248); CARD=(250,248,243)
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
font=ImageFont.truetype(F,96,index=3); small=ImageFont.truetype(F,56,index=3)
items=[('本月車險','car'),('下個月車險','car2'),('車險名冊','folder'),('傳到期提醒','send'),
       ('本月生日','cake'),('待辦事項','todo'),('匯率','fx'),('早報','news')]
im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
cw, ch = W//4, H//2
def icon(kind, cx, cy, s=150):
    if kind in ('car','car2'):
        d.rounded_rectangle((cx-s,cy-s*0.2,cx+s,cy+s*0.5),40,fill=(110,170,230))
        d.polygon([(cx-s*0.6,cy-s*0.2),(cx-s*0.35,cy-s*0.65),(cx+s*0.4,cy-s*0.65),(cx+s*0.65,cy-s*0.2)],fill=(110,170,230))
        d.polygon([(cx-s*0.45,cy-s*0.22),(cx-s*0.28,cy-s*0.52),(cx+s*0.32,cy-s*0.52),(cx+s*0.5,cy-s*0.22)],fill=(220,238,252))
        for x in (cx-s*0.55,cx+s*0.55): d.ellipse((x-38,cy+s*0.35,x+38,cy+s*0.35+76),fill=INK)
        if kind=='car2': d.ellipse((cx+s*0.7,cy-s*0.9,cx+s*1.15,cy-s*0.45),fill=TEAL); d.text((cx+s*0.92,cy-s*0.68),'→',font=small,fill='white',anchor='mm')
    elif kind=='folder':
        d.rounded_rectangle((cx-s,cy-s*0.6,cx+s,cy+s*0.6),30,fill=(240,200,100)); d.rounded_rectangle((cx-s,cy-s*0.8,cx-s*0.2,cy-s*0.4),20,fill=(240,200,100))
        d.rounded_rectangle((cx-s*0.7,cy-s*0.4,cx+s*0.7,cy+s*0.35),20,fill='white')
        for i in range(3): d.rectangle((cx-s*0.5,cy-s*0.2+i*45,cx+s*0.5-i*40,cy-s*0.2+i*45+16),fill=(200,200,210))
    elif kind=='send':
        d.polygon([(cx-s,cy),(cx+s,cy-s*0.8),(cx+s*0.4,cy+s*0.8),(cx+s*0.05,cy+s*0.15)],fill=TEAL)
        d.polygon([(cx+s*0.05,cy+s*0.15),(cx+s,cy-s*0.8),(cx-s*0.1,cy+s*0.6)],fill=(30,110,100))
    elif kind=='cake':
        d.rounded_rectangle((cx-s,cy-s*0.1,cx+s,cy+s*0.7),30,fill=(245,210,150)); d.rectangle((cx-s,cy+s*0.15,cx+s,cy+s*0.3),fill=(230,120,110))
        for x in (cx-s*0.5,cx,cx+s*0.5):
            d.rectangle((x-12,cy-s*0.55,x+12,cy-s*0.1),fill=(120,170,230)); d.ellipse((x-18,cy-s*0.8,x+18,cy-s*0.55),fill=(255,170,40))
    elif kind=='todo':
        d.rounded_rectangle((cx-s*0.8,cy-s,cx+s*0.8,cy+s),30,fill='white',outline=INK,width=14)
        for i in range(3):
            y=cy-s*0.55+i*s*0.55
            d.rounded_rectangle((cx-s*0.55,y-28,cx-s*0.25,y+28),8,outline=INK,width=10)
            if i<2: d.line([(cx-s*0.5,y),(cx-s*0.42,y+18),(cx-s*0.27,y-22)],fill=TEAL,width=14)
            d.rectangle((cx-s*0.1,y-10,cx+s*0.55,y+10),fill=(180,186,196))
    elif kind=='fx':
        d.ellipse((cx-s,cy-s*0.8,cx+s*0.2,cy+s*0.4),fill=(245,200,70)); d.text((cx-s*0.4,cy-s*0.2),'$',font=font,fill=INK,anchor='mm')
        d.ellipse((cx-s*0.2,cy-s*0.3,cx+s,cy+s*0.9),fill=(120,200,170)); d.text((cx+s*0.4,cy+s*0.3),'¥',font=font,fill=INK,anchor='mm')
    elif kind=='news':
        d.rounded_rectangle((cx-s,cy-s*0.75,cx+s*0.8,cy+s*0.8),24,fill='white',outline=INK,width=14)
        d.rectangle((cx-s*0.75,cy-s*0.5,cx+s*0.55,cy-s*0.25),fill=(110,170,230))
        for i in range(3): d.rectangle((cx-s*0.75,cy-s*0.05+i*55,cx+s*0.1,cy-s*0.05+i*55+18),fill=(180,186,196))
        d.rectangle((cx+s*0.2,cy-s*0.05,cx+s*0.55,cy+s*0.45),fill=(140,210,170))
        d.ellipse((cx+s*0.6,cy-s*1.15,cx+s*1.05,cy-s*0.7),fill=(255,160,60))
for i,(label,kind) in enumerate(items):
    c,r=i%4,i//4; x0,y0=c*cw,r*ch
    d.rounded_rectangle((x0+24,y0+24,x0+cw-24,y0+ch-24),50,fill=CARD)
    icon(kind,x0+cw//2,y0+ch//2-90)
    d.text((x0+cw//2,y0+ch-170),label,font=font,fill=INK,anchor='mm')
im.save('richmenu.png',optimize=True)
print('ok', im.size)
