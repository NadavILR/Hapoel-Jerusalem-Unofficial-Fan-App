#!/usr/bin/env python3
"""Builds the widgets' fonts (res/font/hpj_*.ttf) from the app's web fonts: python3 scripts/gen-widget-fonts.py
Needs fonttools and brotli. The digits are made equally wide, so the countdown does not move; hpj_num_* hold digits only,
with no empty room above and below them. All the sources are under the SIL Open Font License 1.1 (notices inside)."""
import os
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.fontBuilder import FontBuilder
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
F=R+'/www/fonts/'; OUT=R+'/android/app/src/main/res/font/'
HEB=[*range(0x5D0,0x5EB),0x5F3,0x5F4,0x27,0x22]; NUM=[*range(0x30,0x3A)]; 
def build(name, file, parts, asc, desc, notice):
    # parts: (font, chars, scale) – the first font holding a character wins
    order=['.notdef','space']; cmap={0x20:'space',0xA0:'space'}; gl={}; hm={}
    p=TTGlyphPen(None); gl['.notdef']=p.glyph(); gl['space']=TTGlyphPen(None).glyph(); hm['.notdef']=(500,0); hm['space']=(0,0)
    for font,chars,sc in parts:
        k=1000/font['head'].unitsPerEm*sc; gs=font.getGlyphSet(); cm=font.getBestCmap()
        digits=max([gs[cm[c]].width for c in NUM if c in cm] or [0])
        for c in chars:
            if c not in cm: continue
            if c==0x20:
                if hm['space'][0]==0: hm['space']=(round(gs[cm[c]].width*k),0)
                continue
            if c in cmap: continue
            g=gs[cm[c]]; w=g.width; dx=0
            if c in NUM: dx=(digits-w)/2; w=digits   # tabular digits: the countdown must not move
            n='u%04X'%c; pen=TTGlyphPen(None); rec=DecomposingRecordingPen(gs); g.draw(rec); rec.replay(TransformPen(Cu2QuPen(pen,1,reverse_direction=False),(k,0,0,k,dx*k,0)))
            gl[n]=pen.glyph(); hm[n]=(round(w*k),0); order.append(n); cmap[c]=n
    # direction and other marks take no room
    for c in (0x200E,0x200F): n='u%04X'%c; order.append(n); gl[n]=TTGlyphPen(None).glyph(); hm[n]=(0,0); cmap[c]=n
    fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
    hm={n:(w,gl[n].xMin if getattr(gl[n],'numberOfContours',0) else 0) for n,(w,_) in hm.items()}
    fb.setupHorizontalMetrics(hm); fb.setupHorizontalHeader(ascent=asc,descent=-desc)
    fb.setupNameTable(dict(familyName=name,styleName='Regular',copyright=notice,licenseDescription='SIL Open Font License 1.1',licenseInfoURL='https://openfontlicense.org'))
    fb.setupOS2(sTypoAscender=asc,sTypoDescender=-desc,usWinAscent=asc,usWinDescent=desc); fb.setupPost(); fb.save(OUT+file+'.ttf')
    print(file,len(cmap),os.path.getsize(OUT+file+'.ttf'),''.join(chr(c) for c in HEB+NUM+[*b':.-+'] +[0x2013,0xB7,0x25CF] if c not in cmap))
    for ch in 'Hא0ל': 
        g=gl.get('u%04X'%ord(ch)); print(' ',ch,getattr(g,'yMin',None),getattr(g,'yMax',None),hm.get('u%04X'%ord(ch)))
LAT=[*range(0x20,0x7F),*range(0xA0,0x180),0x2013,0x2014,0x2019,0xB7,0x2022,0x25CF,0x2212]
sh,sl=TTFont(F+'secular-one-hebrew-400-normal.woff2'),TTFont(F+'secular-one-latin-400-normal.woff2')
build('HPJ Album','hpj_album',[(sl,LAT,1),(sh,HEB,1)],900,260,'Secular One, Copyright 2016 The Secular One Project Authors')
def noto(f,wg): v=TTFont(F+f); print([ (a.axisTag,a.minValue,a.maxValue) for a in v['fvar'].axes]); return instantiateVariableFont(v,{'wdth':62.5,'wght':wg})
N='Sofia Sans Extra Condensed, Copyright 2019 The Sofia Sans Project Authors; Noto Sans Hebrew, Copyright 2022 The Noto Project Authors'
for file,so,wg in(('hpj_studio_bold','800',800),('hpj_studio','500',480)):
    s=TTFont(F+f'sofia-sans-extra-condensed-latin-{so}-normal.woff2'); r=.79
    build('HPJ Studio',file,[(s,LAT,1),(noto('prime-hebrew-wdth.woff2',wg),HEB,r),(noto('prime-latin-wdth.woff2',wg),LAT,r)],820,200,N)

D=[*NUM,0x20,0x3A,0x2D,0x2E,0x2013,0x2212]
b=TTFont(OUT+'noto_sans_hebrew_bold.ttf')
build('HPJ Classic Digits','hpj_num_classic',[(b,D,1)],735,20,'Noto Sans Hebrew, Copyright 2022 The Noto Project Authors')
build('HPJ Album Digits','hpj_num_album',[(sl,D,1)],700,35,'Secular One, Copyright 2016 The Secular One Project Authors')
s=TTFont(F+'sofia-sans-extra-condensed-latin-800-normal.woff2')
build('HPJ Studio Digits','hpj_num_studio',[(s,D,1)],680,20,N)

# the app itself, "Sticker Album": Secular One has no equally wide digits, so the countdown and the game clock get these
build('Secular Tab','hpj_tab_tmp',[(sl,NUM,1)],sl['hhea'].ascent,-sl['hhea'].descent,'Secular One, Copyright 2016 The Secular One Project Authors')
w=TTFont(OUT+'hpj_tab_tmp.ttf'); w.flavor='woff2'; w.save(F+'secular-one-digits-tab.woff2'); os.remove(OUT+'hpj_tab_tmp.ttf')
