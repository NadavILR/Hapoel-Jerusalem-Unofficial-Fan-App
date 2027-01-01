#!/usr/bin/env python3
"""Writes the home-screen widgets' layouts, colours and backgrounds, one set for each of the app's designs.

  python3 scripts/gen-widgets.py

Do not edit res/layout/w_*.xml by hand: change this file and run it again. Every size here is for the base size
(ROW, WIDE, SMALL below, in dp); WidgetArt.java scales the whole layout to the widget's real size, so every view gets
an id. A RemoteViews layout may hold only the framework's simple views (FrameLayout, LinearLayout, TextView, ImageView,
TextClock, Chronometer). A home screen never loads an app's fonts (it inflates these layouts in a restricted context), so
every fixed text is an ImageView whose tag says how to draw it (font, size, lines, alignment, text): WidgetArt draws it in
the app, in the design's font, and the tint gives its colour by day and by night. Only what ticks by itself (the clock and
the countdown) is live text, in a font every phone has. Every design has a second set of layouts (w_*_o) with no live text
at all: the digits are images redrawn every minute (tag "dig|size|text"), and the seconds are a wheel of the sixty numbers
that the system's AnalogClock turns behind a window (tag "wheel|size"). See WidgetArt.own(). Paddings are symmetrical (left = right) and margins use start / end.
"""
import os, re
from PIL import Image, ImageColor
RES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../android/app/src/main/res/')
ROW, WIDE, SMALL = (362, 88), (362, 195), (230, 195)
NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
KEYS = dict(id='id', bg='background', g='gravity', lg='layout_gravity', o='orientation', wt='layout_weight', rot='rotation',
            vis='visibility', fg='foreground', src='src', tint='tint', dir='layoutDirection', ls='letterSpacing', how='tag')
n = 0

def dim(v): return {'m': 'match_parent', 'w': 'wrap_content'}.get(v, f'{v:g}dp' if not isinstance(v, str) else v)
def res(v, kind='drawable'): return v if v.startswith(('@', '#')) else ('@color/' if kind == 'color' else '@drawable/') + v

def E(tag, *kids, w='w', h='w', p=None, ms=0, me=0, mt=0, mb=0, **a):
    global n
    x = []
    if 'id' not in a: n += 1; a['id'] = f'z{n}'
    if a.get('wt'): w, h = (0, h) if w == 'w' or w == 0 else (w, 0)
    x.append(f'android:id="@+id/{a.pop("id")}" android:layout_width="{dim(w)}" android:layout_height="{dim(h)}"')
    if p is not None:
        ph, pt, pb = (p, p, p) if not isinstance(p, tuple) else (p[0], p[1], p[-1])
        x.append(f'android:paddingStart="{ph:g}dp" android:paddingEnd="{ph:g}dp" android:paddingTop="{pt:g}dp" android:paddingBottom="{pb:g}dp"')
    for k, v in (('Start', ms), ('End', me), ('Top', mt), ('Bottom', mb)):
        if v: x.append(f'android:layout_margin{k}="{v:g}dp"')
    for k, v in a.items():
        if v is None: continue
        if k in ('bg', 'src', 'fg'): v = res(v)
        if k == 'tint': v = res(v, 'color')
        x.append(f'android:{KEYS.get(k, k)}="{v}"')
    s = f'<{tag} {" ".join(x)}'
    return s + ' />' if not kids else s + '>\n' + '\n'.join(re.sub('^', '  ', str(k), flags=re.M) for k in kids if k) + f'\n</{tag}>'

def row(*k, **a): return E('LinearLayout', *k, **{'o': 'horizontal', 'g': 'center_vertical', 'baselineAligned': 'false', **a})
def col(*k, **a): return E('LinearLayout', *k, **{'o': 'vertical', **a})
def box(*k, **a): return E('FrameLayout', *k, **a)
def img(src=None, **a): return E('ImageView', src=src, scaleType=a.pop('scaleType', 'fitCenter'), importantForAccessibility='no', **a)
def txt(size, color, text='', font='noto_sans_hebrew', bold=False, lines=1, g=None, wt=None, **a):
    """a fixed text, drawn by WidgetArt; one that fills a row (wt) sits at the start of its place"""
    if bold and font == 'noto_sans_hebrew': font = 'noto_sans_hebrew_bold'
    elif font == 'noto_sans_hebrew': font = 'noto_sans_hebrew_regular'
    tag = '|'.join(('text', font, f'{size:g}', str(lines), 'c' if g and 'center' in g else 's', (text or '').replace('"', '&quot;')))
    im = lambda **x: E('ImageView', how=tag, scaleType='centerInside', tint=color, **x)
    if not wt: return im(**a)
    m = {k: a.pop(k) for k in ('ms', 'me') if k in a}
    return box(im(lg='start|center_vertical', **a), wt=wt, w=0, **m)
def tick(size, color, tag, font, sx=None, **a):
    """live digits: the phone's own font, bold; tag "digits": WidgetArt trims the font's empty room above and below them"""
    return E(tag, fontFamily=font, textStyle='bold', textScaleX=sx, textSize=f'{size:g}dp', textColor=res(color, 'color'), maxLines=1, includeFontPadding='false',
             textLocale='en', how=None if a.get('g') == 'center' else 'digits', **a)

class D:
    """A design: its fonts and colours."""
    def __init__(s, key, num, big, body, bigbold, own=False): s.own = own; s.key, s.num, s.big, s.body, s.bb = key, 'hpj_num_' + num, big, body, bigbold; s.live = dict(font='sans-serif-condensed', sx=0.86) if key == 'studio' else dict(font='sans-serif')
    def title(s, size, color, text=None, **a): return txt(size, color, text, font=s.big, bold=s.bb, **a)
    def t(s, size, color, text=None, bold=False, **a):
        f = s.body
        if f == 'hpj_studio' and bold: f, bold = 'hpj_studio_bold', False
        return txt(size, color, text, font=f, bold=bold, **a)
    def d(s, size, color, text=None, **a): return txt(size, color, text, font=s.num, **a)
    def k(s, size, color, tag='TextView', **a): return tick(size, color, tag, **s.live, **a)
    # in a box of its own: a row that centres its views moves one whose top and bottom margins differ (the trimmed digits)
    def dig(s, size, color, text='00', **a): return E('ImageView', how=f'dig|{size:g}|{text}', scaleType='center', tint=color, importantForAccessibility='no', **a)
    def wheel(s, id, size, color='#FFFFFF', **a):
        none = '@drawable/w_none'
        return box(E('AnalogClock', id=id + 'w', w=4, h=4, lg='center', dial=none, hand_hour=none, hand_minute=none, hand_second=none, hand_secondTint=res(color, 'color'), importantForAccessibility='no'),
                   id=id, how=f'wheel|{size:g}', w=round(size), h=round(size), dir='ltr', **a)
    def time(s, size, color, **a): return box(s.dig(size, color, '00:00', id='c_time')) if s.own else box(s.k(size, color, tag='TextClock', id='c_time', format24Hour='HH:mm', format12Hour='HH:mm', **a))
    def sec(s, size, color, side, ms=0, **a):
        if s.own: return box(s.wheel('c_sec', size, color, lg='center'), id='c_secb', w=side, h=side, ms=ms, **a)
        a['ms'] = ms
        return s.k(size, color, tag='TextClock', id='c_sec', format24Hour='ss', format12Hour='ss', g='center', w=side, h=side, **a)

    def count(s, digit, label, dc, lc, cell=None, last=None, w=34, gap=4, pad=(0, 5, 4), sep=None, lgap=3, ldc=None, llc=None, stretch=False, first=None, ids=False, **a):
        """days : hours : minutes : seconds, left to right; minutes and seconds are one ticking MM:SS, each cropped to two digits"""
        out = []
        for i, lab in enumerate(('ימים', 'שעות', 'דקות', 'שניות')):
            c, l = (ldc or dc, llc or lc) if i == 3 else (dc, lc)
            if s.own: num = s.wheel(('n_dd', 'n_hh', 'n_mm', 'n_ss')[i], digit, c)
            elif i < 2: num = s.k(digit, c, text='00', id=('n_dd', 'n_hh')[i])
            else:
                e = ('start', 'end')[i - 2]
                num = box(s.k(digit, c, tag='Chronometer', id=('n_mm', 'n_ss')[i - 2], w=190, lg=e, g=e, textAlignment='viewStart' if i == 2 else 'viewEnd',
                              dir='ltr', textDirection='ltr', singleLine='true'), id=('n_mmc', 'n_ssc')[i - 2], w=round(digit * 1.1), dir='ltr')
            kids = (num, s.t(label, l, lab, mt=lgap, bold=s.key != 'studio'))
            size = dict(wt=1) if stretch else dict(w=w)
            if a.get('h') == 'm': size['h'] = 'm'  # the cells are as high as the tiles beside them
            out.append(col(*kids, g='center', **({'id': f'n_c{i + 1}'} if ids else {}), bg=(last or cell) if i == 3 else first if first and not i else cell, p=pad, ms=gap if i and not sep else 0, **size))
            if sep and i < 3: out.append(col(s.dig(digit, sep, ':') if s.own else s.k(digit, sep, text=':'), s.t(label, lc, 'ימים', vis='invisible', w=1, mt=lgap, bold=s.key != 'studio'), g='center', p=pad, w=gap))
        a['ms'], a['me'] = a.get('me', 0), a.get('ms', 0)  # a view's margins follow its own direction (left to right here)
        return row(*out, id='n_count', dir='ltr', g='center', **({'w': 'm'} if stretch else {}), **a)

    def crest(s, id, size, bg='w_disc', pad=None, **a): return img(id=id, w=size, h=size, bg=bg, p=size * .09 if pad is None else pad, **a)

def write(path, s):
    os.makedirs(os.path.dirname(RES + path), exist_ok=True)
    open(RES + path, 'w').write('<?xml version="1.0" encoding="utf-8"?>\n' + s + '\n')

def layout(name, s):
    global n
    s = re.sub(r'^<(\w+)', r'<\1 ' + NS, s, count=1)
    write(f'layout/{name}.xml', '<!-- written by scripts/gen-widgets.py -->\n' + s); n = 0
    assert '@font' not in s

def root(d, *kids, bg, **a): return box(*kids, id='n_root', w='m', h='m', bg=bg, clipToOutline='true', dir='rtl', **a)
def inn(*k): return box(*k, id='n_in', w='m', h='m')
def none(d, size, color, **a): return d.title(size, color, 'אין משחקים קרובים', id='n_none', w='m', h='m', g='center', vis='gone', **a)
def msg(d, size, color, **a): return d.t(size, color, 'המשחק התחיל\\nלחצו לתוצאה', bold=True, id='n_msg', lines=2, g='center', vis='gone', **a)
TITLES = (('league', 'אליפויות', 2), ('state', 'גביע המדינה', 8), ('winner', 'גביע ווינר', 7), ('uleb', 'גביע יול"ב', 1), ('super', 'סופרקאפ', 1))

def live(p):
    """the live game: the app's compact score strip, one image that LiveStrip.java draws at the place's real size"""
    return E('ImageView', id='n_live', vis='gone', w='m', h='m', p=p, scaleType='fitCenter')

def strip(d, icon, num, color, h, label=None, sub=None, cell=None, gap=5, pad=0, hide=False, **a):
    """the five titles side by side; hide: their names show only when the live score leaves room for them (WidgetArt.spread)"""
    out = []
    for i, (k, lab, v) in enumerate(TITLES, 1):
        ic = img('wt_' + k, id=f'k_i{i}', w=icon, h=icon); nu = d.d(num, color, str(v), id=f'k_n{i}', ms=4)
        out.append(col(row(ic, nu, g='center'), d.t(label, sub or color, lab, id=f'k_l{i}', mt=2 if hide else 3, vis='gone' if hide else None),
                       g='center', bg=cell, wt=1, w=0, h='m', ms=gap if i > 1 else 0, p=pad))
    return row(*out, w='m', h=h, id='l_titles', **a)

# ------------------------------------------------------------------ classic: the moving red wallpaper, glass panes and the red glass card
for C, o in ((D('classic', 'classic', 'noto_sans_hebrew', 'noto_sans_hebrew', True), ''), (D('classic', 'classic', 'noto_sans_hebrew', 'noto_sans_hebrew', True, own=True), '_o')):
    def c_root(*k): return root(C, img('w_classic_wall', w='m', h='m', scaleType='centerCrop'), *k, box(w='m', h='m', id='n_edge', bg='wc_edge'), bg='wc_clip')
    def c_text(name=15, sub=11, when=True):
        return col(C.title(name, '#FFFFFF', id='n_name'), C.t(sub, '#E6FFFFFF', id='n_cs', mt=1), C.t(sub, '#E6FFFFFF', id='n_when', mt=1) if when else None, wt=1, ms=9)
    def c_pair(s): return box(C.crest('n_hc', s, lg='start|center_vertical'), C.crest('n_ac', s, lg='end|center_vertical', bg='w_disc_ring'), w=s * 1.72, h=s)
    layout('w_classic_row' + o, c_root(inn(
        row(row(c_pair(46), c_text(), w=0, wt=1, h='m', id='n_card', bg='wc_red', p=(10, 0)),
            C.count(25, 10.5, 'wc_tx', 'wc_mu', cell='wc_glass_s', w=37, gap=4, pad=(0, 10, 8), lgap=6, ms=6, h='m', ids=True), msg(C, 12, 'wc_tx', bg='wc_glass', h='m', w=120, ms=6),
            id='n_next', w='m', h='m', p=6),
        live((8, 8)),
        none(C, 16, 'wc_tx'))))

    def c_card(small):
        if small: body = col(row(c_pair(32), col(C.title(13, '#FFFFFF', id='n_name'), C.t(10.5, '#E6FFFFFF', id='n_cs'), wt=1, ms=7),
                                 col(C.t(10.5, '#FFFFFF', id='n_day', bold=True), C.d(13, '#FFFFFF', id='n_time', mt=3), g='end', ms=5), w='m'),
                             C.count(23, 9.5, '#FFFFFF', '#E6FFFFFF', cell='wc_box', gap=5, pad=(0, 6, 4), lgap=3, stretch=True, mt=6), msg(C, 11, '#FFFFFF', w='m', mt=6), id='n_next', w='m', h='m', g='center', p=(9, 0), bg='wc_red')
        else: body = row(c_pair(42), c_text(14.5, 11), C.count(23, 10, '#FFFFFF', '#E6FFFFFF', cell='wc_box', w=35, gap=4, pad=(0, 8, 5), lgap=4, ms=6), msg(C, 11, '#FFFFFF', ms=6), id='n_next', w='m', h='m', p=(8, 0), bg='wc_red')
        return box(body, live(0), none(C, 14, '#FFFFFF', bg='wc_red'), w='m', h='m')
    def c_clock(t, s): return row(C.time(t, 'wc_tx', ls='-0.03'), C.sec(s * .52, '#FFFFFF', s, bg='wc_sec', ms=6), g='center', dir='ltr')
    def c_dates(a, b): return col(C.title(a, 'wc_tx', 'יום רביעי', id='c_day'), C.t(b, 'wc_tx', '18.11.2026', id='c_greg'), C.t(b, 'wc_tx', 'ח\' בכסלו ה\'תשפ"ז', id='c_heb'), wt=1, ms=8 if a > 12 else 2, me=None if a > 12 else 4)
    layout('w_classic_clock' + o, c_root(col(
        row(img('hpj_crest', w=54, h=54), c_dates(16, 11.5), c_clock(60, 26), w='m', wt=1, h=0),
        strip(C, 18, 17, 'wc_tx', 42, label=9.5, cell='wc_glass_s', gap=5), box(c_card(False), w='m', h=66, mt=6, id='n_box'), w='m', h='m', p=(8, 6, 8))))
    layout('w_classic_clock_s' + o, c_root(col(
        row(c_dates(12, 9.5), c_clock(42, 20), w='m', wt=1, h=0),
        strip(C, 16, 14, 'wc_rtx', 26, label=7.5, cell='wc_glass_s', gap=4, hide=True), box(c_card(True), w='m', h=98, mt=5, id='n_box'), w='m', h='m', p=(7, 3, 7))))

# ------------------------------------------------------------------ flat: solid surfaces, no wallpaper, one plain red card
for F, o in ((D('flat', 'classic', 'noto_sans_hebrew', 'noto_sans_hebrew', True), ''), (D('flat', 'classic', 'noto_sans_hebrew', 'noto_sans_hebrew', True, own=True), '_o')):
    layout('w_flat_row' + o, root(F, inn(
        row(F.crest('n_hc', 62), col(F.title(15, '#FFFFFF', id='n_name'), F.count(20, 9.5, '#FFFFFF', '#EBFFFFFF', cell='wf_box', gap=4, pad=(0, 5, 3), lgap=2, stretch=True, mt=3),
            msg(F, 11.5, '#FFFFFF', mt=3), F.t(10.5, '#FFFFFF', id='n_all', mt=2), g='center', wt=1, w=0, ms=9, me=9), F.crest('n_ac', 62), id='n_next', w='m', h='m', p=(12, 0)),
        live((12, 9)), none(F, 16, '#FFFFFF')), bg='wf_red_root'))
    def f_card(h, small):
        pair = lambda: row(F.crest('n_hc', 36), F.crest('n_ac', 36, ms=4))
        text = lambda: col(F.title(13 if small else 14.5, '#FFFFFF', id='n_name'), F.t(10 if small else 11, '#FFFFFF', id='n_cs'), F.t(10 if small else 11, '#FFFFFF', id='n_when'), wt=1, ms=8)
        if small: body = col(row(pair(), text(), w='m'), F.count(19, 9, '#FFFFFF', '#EBFFFFFF', cell='wf_box', gap=4, pad=(0, 4, 2), lgap=2, stretch=True, mt=4), msg(F, 11, '#FFFFFF', w='m', mt=5), id='n_next', w='m', h='m', g='center', p=(9, 0))
        else: body = row(pair(), text(), F.count(23, 10, '#FFFFFF', '#EBFFFFFF', cell='wf_box', w=35, gap=4, pad=(0, 8, 5), lgap=4, ms=6), msg(F, 11, '#FFFFFF', ms=6), id='n_next', w='m', h='m', p=(8, 0))
        return box(body, live((7, 6)), none(F, 14, '#FFFFFF'), w='m', h=h, id='n_card', bg='wf_red')
    def f_clock(t, s): return row(F.time(t, 'wf_tx', ls='-0.03'), box(F.wheel('c_sec', s, 'wf_rtx', lg='center'), id='c_secb', w=round(s * 1.25), ms=6) if F.own else F.k(s, 'wf_rtx', tag='TextClock', id='c_sec', format24Hour='ss', format12Hour='ss', ms=6), g='bottom', dir='ltr')
    layout('w_flat_clock' + o, root(F, col(
        row(img('hpj_crest', w=54, h=54), col(F.title(16, 'wf_tx', 'יום רביעי', id='c_day'), F.t(11.5, 'wf_mu', '18.11.2026', id='c_greg'), F.t(11.5, 'wf_mu', 'ח\' בכסלו ה\'תשפ"ז', id='c_heb'), wt=1, ms=8), f_clock(60 if F.own else 62, 23 if F.own else 24), w='m', wt=1, h=0),
        strip(F, 18, 17, 'wf_tx', 42, label=9.5, sub='wf_mu', cell='wf_card', gap=5), box(f_card('m', False), w='m', h=66, mt=6, id='n_box'), w='m', h='m', p=(9, 6, 9)), bg='wf_root'))
    layout('w_flat_clock_s' + o, root(F, col(
        row(col(F.title(12, 'wf_tx', 'יום רביעי', id='c_day'), F.t(9.5, 'wf_mu', '18.11.2026', id='c_greg'), F.t(9.5, 'wf_mu', 'ח\' בכסלו ה\'תשפ"ז', id='c_heb'), wt=1, me=4), f_clock(42, 18), w='m', wt=1, h=0),
        strip(F, 16, 14, 'wf_tx', 26, label=7.5, sub='wf_mu', cell='wf_card_s', gap=4, hide=True), box(f_card('m', True), w='m', h=98, mt=5, id='n_box'), w='m', h='m', p=(8, 3, 8)), bg='wf_root'))

# ------------------------------------------------------------------ sticker album: paper pages with a fold, tilted stickers, a red countdown plate
for A, o in ((D('album', 'album', 'hpj_album', 'noto_sans_hebrew', False), ''), (D('album', 'album', 'hpj_album', 'noto_sans_hebrew', False, own=True), '_o')):
    def fold(): return box(w=26, h='m', lg='center_horizontal', bg='wa_fold')
    def stk(id, w, h, r, src=None, photo='wa_photo', pad=5, **a): return box(img(src, id=id, w='m', h='m', bg=photo, p=pad), w=w, h=h, bg='wa_sticker', p=(3.5, 3, 5), rot=r, **a)
    def plate(d, l, w, r, pad=(8, 6, 4), **a):
        return row(A.count(d, l, '#FFFFFF', '#FFFFFF', w=w, gap=9.5 if A.own else 7, pad=(0, 0, 0), sep='#FFFFFF', lgap=3), bg='wa_plate', p=pad, rot=r, id='n_plate', g='center', **a)
    layout('w_album_row' + o, root(A, fold(), inn(
        row(stk('n_hc', 64, 73, 3), col(A.title(17, 'wa_tx', id='n_name'), plate(22, 9.5, 30, -1, mt=2, mb=3), msg(A, 12, 'wa_tx', mt=3, mb=3), A.t(10.5, 'wa_tx', id='n_all', bold=True), g='center', wt=1, w=0, ms=8, me=8), stk('n_ac', 64, 73, -3), id='n_next', w='m', h='m', p=(10, 0)),
        live((9, 6)), none(A, 18, 'wa_tx')), bg='wa_root'))
    def a_titles(w, h, ic, num, label, rh, hide=False, **a):
        """the five titles, each a sticker with its number on the corner, across the page"""
        cells = []
        for i, (k, lab, v) in enumerate(TITLES, 1):
            cells.append(col(box(stk(f'k_i{i}', w, h, (-3, 2, -2, 3, -3)[i - 1], 'wta_' + k, photo='wa_foil', pad=ic),
                                 A.d(num, '#FFFFFF', str(v), id=f'k_n{i}', bg='wa_badge', p=(4.5, 2, 2), g='center', lg='top|end'), w=w + 12, h=h + 2),
                             A.t(label, 'wa_tx', lab, id=f'k_l{i}', bold=True, mt=1, vis='gone' if hide else None), g='center', wt=1, w=0, h='m'))
        return row(*cells, w='m', h=rh, id='l_titles', **a)
    def a_game(small):
        text = lambda t: col(A.title(t, 'wa_tx', id='n_name'), A.t(10, 'wa_tx', id='n_cs'), A.t(10, 'wa_tx', id='n_when', bold=True), wt=1, ms=8)
        if small: body = col(row(stk('n_hc', 37, 43, 3, pad=2), stk('n_ac', 37, 43, -3, ms=3, pad=2), text(15), w='m'), plate(22, 9.5, 34, -1, mt=5, pad=(9, 5, 3)), msg(A, 12, 'wa_tx', w='m', mt=5), id='n_next', w='m', h='m', g='center')
        else: body = row(stk('n_hc', 44, 52, 3, pad=2), stk('n_ac', 44, 52, -3, ms=3, pad=2), text(16), plate(22, 9.5, 28, -1, pad=(7, 7, 4), ms=5), msg(A, 12, 'wa_tx'), id='n_next', w='m', h='m')
        return box(body, live(0), none(A, 16, 'wa_tx'), w='m', h='m')
    def a_head(t, s, a, b, crest, p): return row(crest, col(A.title(a, '#FFFFFF', 'יום רביעי', id='c_day'), A.t(b, '#FFFFFF', '18.11.2026', id='c_greg'), A.t(b, '#FFFFFF', 'ח\' בכסלו ה\'תשפ"ז', id='c_heb'), wt=1, ms=9 if crest else 0, me=None if crest else 2),
        row(A.time(t, '#FFFFFF'), A.sec(s * .56, '#96141E', s, bg='wa_sec', ms=7, rot=4), g='center', dir='ltr'), w='m', wt=1, h=0, bg='wa_red', p=(p, 0))
    layout('w_album_clock' + o, root(A, fold(), col(a_head(54, 27, 18, 11, stk('z_cr', 44, 51, 4, 'hpj_crest', pad=1), 12),
        a_titles(34, 39, 4, 14, 9, 55, mt=5, p=(4, 0)), box(a_game(False), w='m', h=70, p=(10, 2, 5), id='n_box'), w='m', h='m'), bg='wa_root'))
    layout('w_album_clock_s' + o, root(A, col(a_head(39, 19, 13, 9, None, 11),
        a_titles(28, 33, 3, 12, 7.5, 36, hide=True, mt=4, p=(3, 0)), box(a_game(True), w='m', h=99, p=(8, 0, 5), id='n_box'), w='m', h='m'), bg='wa_root'))

# ------------------------------------------------------------------ studio: a grey studio wall, sharp slabs, condensed type, big digits
# P: from the widget's edge; everything on the wall and on the dark band under it is a slab with the app's own corner (4)
P, G = 8, 8
# Hapoel's crest is on a red tile and the opponent's on a white one: WidgetArt.tiles() picks them, with the corners that follow the widget's own
def s_row(S): return root(S, inn(
    row(img(id='n_hc', w=72, h='m', bg='ws_white', p=6), col(S.title(19, '#FFFFFF', id='n_name'), S.count(22 if S.own else 20, 11.5 if S.own else 11, '#FFFFFF', '#D9FFFFFF', cell='ws_slab', last='ws_red_s', ldc='#FFFFFF', llc='#FFFFFF', gap=4, pad=(0, 4, 2), lgap=2, stretch=True, mt=0),
        msg(S, 15, '#FFFFFF', mt=3), S.t(12, '#D9FFFFFF', id='n_all', mt=2), g='center', wt=1, w=0, ms=9, me=9), img(id='n_ac', w=72, h='m', bg='ws_white', p=6), id='n_next', w='m', h='m', p=8),
    live(8), none(S, 26, '#FFFFFF')), bg='ws_ink_root')
def s_game(S, h, small, pad, **a):
    tile = lambda id, **a: img(id=id, w=44 if not small else 40, h='m' if not small else 40, bg='ws_white', p=3, **a)
    head = lambda: (tile('n_hc'), tile('n_ac', ms=4),
        col(S.title(22 if not small else 19, '#FFFFFF', id='n_name'), S.t(13.5 if not small else 12.5, '#D9FFFFFF', id='n_cs', mt=1), S.t(13.5 if not small else 12.5, '#D9FFFFFF', id='n_when', mt=1 if not small else 0), wt=1, ms=7))
    cnt = lambda **a: S.count(32 if not small else 23 if S.own else 22, 13 if not small else 11, '#FFFFFF', '#D9FFFFFF', cell='ws_slab', ids=True, first='ws_slab_l_19', last='ws_red_r_19' if small else 'ws_red_s', ldc='#FFFFFF', llc='#FFFFFF', gap=4, lgap=4 if not small else 3, **a)
    if small: body = col(row(*head(), w='m'), cnt(stretch=True, mt=4, pad=(0, 4, 1)), msg(S, 15, '#FFFFFF', w='m', mt=5, bg='ws_slab', p=(8, 3)), id='n_next', w='m', h='m', g='center')
    else: body = row(*head(), cnt(w=36, h='m', pad=(0, 7, 4), ms=6), msg(S, 14, '#FFFFFF', ms=8, bg='ws_slab', p=(14, 9)), id='n_next', w='m', h='m')
    return box(body, live(None), none(S, 22, '#FFFFFF'), w='m', h=h, id='n_box', bg='ws_ink', p=pad, **a)
def s_clock(S, t, s):
    sec = box(S.wheel('c_sec', s * .72, lg='center'), id='c_secb', w=s, h=s, bg='ws_red_s', ms=7) if S.own else \
        S.k(s * .72, '#FFFFFF', tag='TextClock', id='c_sec', format24Hour='ss', format12Hour='ss', g='center', w=s, h=s, bg='ws_red_s', ms=7)
    return row(S.time(t, 'ws_tx'), sec, g='bottom', dir='ltr')
def s_dates(S, a, b, ms): return col(S.title(a, 'ws_tx', 'יום רביעי', id='c_day'), S.t(b, 'ws_mu', '18.11.2026', id='c_greg', mt=2), S.t(b, 'ws_mu', 'ח\' בכסלו ה\'תשפ"ז', id='c_heb', mt=1), wt=1, ms=ms)
for S, o in ((D('studio', 'studio', 'hpj_studio_bold', 'hpj_studio', False), ''), (D('studio', 'studio', 'hpj_studio_bold', 'hpj_studio', False, own=True), '_o')):
    layout('w_studio_row' + o, s_row(S))
    layout('w_studio_clock' + o, root(S, col(
        col(row(box(img('hpj_crest', w=54, h=54, lg='center'), w=60, h='m', id='c_crest', bg='ws_red_tr_19'), s_dates(S, 21, 13, 9), box(s_clock(S, 85 if S.own else 79, 30), ms=8), w='m', wt=1, h=0),
            strip(S, 20, 24 if S.own else 22, 'ws_tx', 42, label=13 if S.own else 12.5, sub='ws_mu', cell='ws_pn', gap=5, pad=(0, 2, 0), mt=G), w='m', wt=1, h=0, bg='ws_wall', p=(P, P, P)), s_game(S, 70, False, (P, P, P)), w='m', h='m'), bg='ws_clip'))
    layout('w_studio_clock_s' + o, root(S, col(
        col(row(s_dates(S, 18, 12, 0), s_clock(S, 54 if S.own else 52, 24), w='m', wt=1, h=0),
            strip(S, 17, 20, 'ws_tx', 25, label=9.5, sub='ws_mu', cell='ws_pn', gap=4, hide=True, mt=4), w='m', wt=1, h=0, bg='ws_wall', p=(8, 7, 5)), s_game(S, 104, True, (8, 6, 7)), w='m', h='m'), bg='ws_clip'))

# ------------------------------------------------------------------ the titles' icons in gold: the shapes of cw_t_*.png, light at the top.
# wt_*: a deep gold on the light surfaces of the day, a bright one at night; wta_*: always bright, on the album's burgundy stickers
def gold(folder, name, k, top, bottom):
    a = Image.open(f'{RES}/drawable-nodpi/cw_t_{k}.png').convert('RGBA').getchannel('A')
    up = Image.linear_gradient('L').resize(a.size)
    im = Image.merge('RGB', [up.point(lambda y, t=t, b=b: round(t + (b - t) * y / 255)) for t, b in zip(ImageColor.getrgb(top), ImageColor.getrgb(bottom))])
    im.putalpha(a); os.makedirs(f'{RES}/{folder}', exist_ok=True); im.save(f'{RES}/{folder}/{name}_{k}.png', optimize=True)
for k in ('league', 'state', 'winner', 'uleb', 'super', 'eurocup'):
    gold('drawable-nodpi', 'wt', k, '#D9A21B', '#9A6B00'); gold('drawable-night-nodpi', 'wt', k, '#FFEBA6', '#F0BC45'); gold('drawable-nodpi', 'wta', k, '#FFEBA6', '#F0BC45')

# ------------------------------------------------------------------ colours (day, night) and backgrounds
COLORS = dict(wc_tx=('#1F1F1F', '#FFFFFF'), wc_mu=('#CC282828', '#D9FFFFFF'), wc_rtx=('#96141E', '#FFFFFF'), wc_gl=('#C7FFFFFF', '#24FFFFFF'), wc_ge=('#F2FFFFFF', '#38FFFFFF'), wc_ln=('#59282828', '#59FFFFFF'),
    wf_bgc=('#E5E5E5', '#010101'), wf_cd=('#FFFFFF', '#1B1B1E'), wf_tx=('#282828', '#FFFFFF'), wf_mu=('#B8282828', '#C7FFFFFF'), wf_rtx=('#96141E', '#FF6B63'),
    wa_bgc=('#E5E5E5', '#1C1A1B'), wa_tx=('#282828', '#FFFFFF'), wa_mu=('#B8282828', '#C7FFFFFF'), wa_rtx=('#96141E', '#FF7A72'), wa_fd=('#1F282828', '#59000000'), wa_ln=('#59282828', '#59FFFFFF'),
    ws_a=('#F2F2F2', '#33373E'), ws_b=('#D4D4D4', '#17191D'), ws_pnc=('#FFFFFF', '#3A3F47'), ws_tx=('#15171A', '#F5F5F5'), ws_mu=('#4A4E55', '#D0D0D0'), ws_rtx=('#96141E', '#FF6B63'), ws_inkc=('#15171A', '#0B0C0E'), ws_slc=('#2C3036', '#25282E'))
for i, d in enumerate(('values', 'values-night')):
    write(f'{d}/widget_colors.xml', '<!-- written by scripts/gen-widgets.py: the widgets\' colours; the phone\'s dark mode takes values-night -->\n<resources>\n' + ''.join(f'    <color name="{k}">{v[i]}</color>\n' for k, v in COLORS.items()) + '</resources>')
def shape(name, fill=None, r=0, stroke=None, grad=None, oval=False, sw=1, bl=0, br=0, tl=0, tr=0):
    f = f'<gradient android:angle="{grad[2]}" android:startColor="{res(grad[0], "color")}" android:endColor="{res(grad[1], "color")}" />' if grad else f'<solid android:color="{res(fill, "color")}" />' if fill else ''
    s = f'<stroke android:width="{sw}dp" android:color="{res(stroke, "color")}" />' if stroke else ''
    c = f'<corners android:radius="{r}dp"' + (f' android:bottomLeftRadius="{bl}dp"' if bl else '') + (f' android:bottomRightRadius="{br}dp"' if br else '') + (f' android:topLeftRadius="{tl}dp"' if tl else '') + (f' android:topRightRadius="{tr}dp"' if tr else '') + ' />' if r else ''
    write(f'drawable/{name}.xml', f'<shape {NS} android:shape="{"oval" if oval else "rectangle"}">{f}{s}{c}</shape>')
shape('w_disc', '#FFFFFF', oval=True); shape('w_disc_ring', '#FFFFFF', oval=True, stroke='#96141E', sw=2)
shape('wc_clip', '#282828', r=28); shape('wc_edge', r=28, stroke='wc_ge'); shape('wc_red', r=20, grad=('#E02424', '#96141E', 315), stroke='#4DFFFFFF'); shape('wc_glass', 'wc_gl', r=16, stroke='wc_ge'); shape('wc_glass_s', 'wc_gl', r=11, stroke='wc_ge'); shape('wc_glass_l', 'wc_gl', r=11, stroke='wc_ge', tl=21, bl=21); shape('wc_glass_r', 'wc_gl', r=11, stroke='wc_ge', tr=21, br=21)
# lying down
shape('wc_edge_land', r=38, stroke='wc_ge'); shape('wc_red_land', r=29, grad=('#E02424', '#96141E', 315), stroke='#4DFFFFFF'); shape('wf_red_land', '#D21919', r=27)
shape('wc_glass_l_land', 'wc_gl', r=11, stroke='wc_ge', tl=30, bl=30); shape('wc_glass_r_land', 'wc_gl', r=11, stroke='wc_ge', tr=30, br=30)
shape('wc_box', '#29FFFFFF', r=10, stroke='#40FFFFFF'); shape('wc_sec', '#D21919', r=8); shape('wc_line', 'wc_ln')
shape('wf_red_root', '#D21919', r=28); shape('wf_root', 'wf_bgc', r=28); shape('wf_red', '#D21919', r=18); shape('wf_card', 'wf_cd', r=12); shape('wf_card_s', 'wf_cd', r=9); shape('wf_box', '#96141E', r=9)
shape('wa_root', 'wa_bgc', r=28); shape('wa_red', '#D21919'); shape('wa_plate', '#D21919', r=5); shape('wa_badge', '#D21919'); shape('wa_sec', '#FFFFFF', r=3); shape('wa_photo', r=2, grad=('#F6E1DF', '#EFC0BC', 315)); shape('wa_foil', r=2, grad=('#A81722', '#7A0F17', 315)); shape('wa_line', 'wa_ln')
write('drawable/wa_fold.xml', f'<shape {NS} android:shape="rectangle"><gradient android:startColor="#00000000" android:centerColor="@color/wa_fd" android:endColor="#00000000" /></shape>')
write('drawable/wa_sticker.xml', f'<layer-list {NS}>\n  <item><shape android:shape="rectangle"><solid android:color="#2E000000" /><corners android:radius="4dp" /></shape></item>\n  <item android:bottom="2dp" android:left="0.7dp" android:right="0.7dp"><shape android:shape="rectangle"><solid android:color="#FFFFFF" /><corners android:radius="3.5dp" /></shape></item>\n</layer-list>')
# the widget's corner: 28, as the phone itself rounds widgets. The wall and the dark band are beside each other, not one
# over the other: each pixel of the rounded edge is painted once (a light line showed around the dark band's corners)
shape('ws_clip', '#00000000', r=28); shape('ws_wall', grad=('ws_a', 'ws_b', 270)); shape('w_none', '#00000000'); shape('ws_red', '#D21919'); shape('ws_red_s', '#D21919', r=4); shape('ws_white', '#FFFFFF', r=4); shape('ws_pn', 'ws_pnc', r=4); shape('ws_ink', 'ws_inkc'); shape('ws_slab', 'ws_slc', r=4)
# slabs that lie in the widget's own round corners follow them, in one distance: the corner less the margin, which grows with the widget (WidgetArt.corner)
for R in (*range(16, 23), *range(25, 32)):  # the phone upright; lying down (the corner is larger beside what is in it)
    shape(f'ws_slab_l_{R}', 'ws_slc', r=4, bl=R); shape(f'ws_red_tr_{R}', '#D21919', r=4, tr=R); shape(f'ws_red_tl_{R}', '#D21919', r=4, tl=R)
    for k, v in (('red', '#D21919'), ('white', '#FFFFFF')):
        shape(f'ws_{k}_r_{R}', v, r=4, br=R); shape(f'ws_{k}_l_{R}', v, r=4, bl=R); shape(f'ws_{k}_rr_{R}', v, r=4, tr=R, br=R); shape(f'ws_{k}_ll_{R}', v, r=4, tl=R, bl=R)
shape('ws_ink_root', 'ws_inkc', r=28)
