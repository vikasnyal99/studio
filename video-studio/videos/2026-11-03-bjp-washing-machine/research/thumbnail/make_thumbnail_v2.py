"""BJP washing machine thumbnail v2 (1280x720), proof format: one leader split grey (CBI raid 2014) / bright (CLEAN?),
real News Minute headline with "23 get relief" circled. Siren red/blue glow matches the new hook.
Run from this folder: ../../../../.venv/bin/python make_thumbnail_v2.py -> ../../output/thumbnail_v2.jpg"""
import math
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

A = '../../assets/'
F = '/home/vikas/Desktop/studio/animation-studio/public/fonts/'
W, H = 1280, 720
def inter(s, wt=None):
    f = ImageFont.truetype(F + 'Inter.ttf', s)
    if wt:
        f.set_variation_by_axes([32, wt])
    return f
bang = lambda s: ImageFont.truetype(F + 'Bangers-Regular.ttf', s)


def glow(base, box, col, blur, a=170):
    m = Image.new('L', base.size, 0)
    ImageDraw.Draw(m).ellipse(box, fill=a)
    return Image.composite(Image.new('RGB', base.size, col), base, m.filter(ImageFilter.GaussianBlur(blur)))


bg = Image.new('RGB', (W, H), '#07090e')
bg = glow(bg, [-300, -100, 500, 800], '#8a0f0f', 160)
bg = glow(bg, [900, -100, 1600, 800], '#0f3a8a', 160)

# --- split portrait (Himanta Biswa Sarma, GODL-India photo used in the video) ---
src = Image.open(A + 'himanta.jpg').convert('RGB')
por = src.crop((60, 0, 1000, 1090)).resize((620, 719), Image.LANCZOS)
pw, ph = por.size
left = ImageOps.grayscale(por).convert('RGB')
left = ImageEnhance.Brightness(ImageEnhance.Contrast(left).enhance(1.25)).enhance(0.62)
# grime on the grey half
grime = Image.new('L', por.size, 0)
gd = ImageDraw.Draw(grime)
for i in range(60):
    x, y = (i * 137) % pw, (i * 89) % ph
    r = 8 + (i * 7) % 30
    gd.ellipse([x - r, y - r, x + r, y + r], fill=90 + (i * 13) % 80)
grime = grime.filter(ImageFilter.GaussianBlur(9))
left = Image.composite(Image.new('RGB', por.size, '#3a2a14'), left, grime.point(lambda v: v * 0.55))
right = ImageEnhance.Color(ImageEnhance.Brightness(por).enhance(1.12)).enhance(1.25)
# zig-zag split
mask = Image.new('L', por.size, 0)
md = ImageDraw.Draw(mask)
cx = pw // 2 + 10
pts = [(cx + (22 if k % 2 else -22), k * ph / 12) for k in range(13)]
md.polygon(pts + [(pw, ph), (pw, 0)], fill=255)
split = Image.composite(right, left, mask)
PX, PY = W - pw + 20, H - ph + 1
bg.paste(split, (PX, PY))
d = ImageDraw.Draw(bg)
d.line([(PX + x, PY + y) for x, y in pts], fill='white', width=9, joint='curve')

# sparkles on the bright half
for (sx, sy, r) in [(1180, 120, 22), (1220, 330, 14), (1110, 60, 12), (1240, 520, 18)]:
    for a in range(4):
        ang = a * math.pi / 2
        d.line([sx, sy, sx + r * math.cos(ang), sy + r * math.sin(ang)], fill='#FFF6C8', width=5)


def stamp(text, col, size, rot, at):
    f = inter(size, 900)
    tw, th = d.textbbox((0, 0), text, font=f)[2:]
    pad = 18
    im = Image.new('RGBA', (tw + 2 * pad + 12, th + 2 * pad + 12), (0, 0, 0, 0))
    sd = ImageDraw.Draw(im)
    sd.rounded_rectangle([4, 4, im.width - 5, im.height - 5], 12, fill=(0, 0, 0, 150), outline=col, width=9)
    sd.text((pad + 6, pad - 2), text, font=f, fill=col)
    im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    bg.paste(im, (at[0] - im.width // 2, at[1] - im.height // 2), im)


stamp('CBI RAID', '#FF3B3B', 54, 9, (PX + 165, PY + 470))
stamp('CLEAN?', '#3DDC84', 60, -8, (PX + 470, PY + 560))

# --- title ---
d = ImageDraw.Draw(bg)
def outlined(xy, text, f, fill, stroke=7):
    d.text(xy, text, font=f, fill=fill, stroke_width=stroke, stroke_fill='black')

outlined((44, 22), 'BJP', bang(150), '#FF9933', 8)
outlined((44, 160), 'WASHING', bang(122), 'white')
outlined((44, 272), 'MACHINE?', bang(122), 'white')

# --- proof: real headline crop with red circle ---
hl = Image.open(A + 'shot_tnm_23.png').convert('RGB').crop((30, 60, 1440, 390))
hl = hl.resize((620, int(620 * hl.height / hl.width)), Image.LANCZOS)
card = Image.new('RGB', (hl.width + 20, hl.height + 56), 'white')
card.paste(hl, (10, 10))
cd = ImageDraw.Draw(card)
cd.text((14, hl.height + 16), 'The News Minute · 3 Apr 2024 (Indian Express report)', font=inter(22), fill='#666')
# circle "23 get relief" (orig x 957-1406, y 176-273 -> card coords)
k = 620 / 1410
ex0, ey0, ex1, ey1 = 10 + (905 - 30) * k, 10 + (165 - 60) * k, 10 + (1420 - 30) * k, 10 + (285 - 60) * k
for w in range(0, 3):
    cd.ellipse([ex0 - 6 + w, ey0 - 6 + w, ex1 + 6 - w, ey1 + 6 - w], outline='#E01414', width=3)
card = card.rotate(-3, expand=True, resample=Image.BICUBIC, fillcolor=(0, 0, 0))
cm = Image.new('L', card.size, 0)
ImageDraw.Draw(cm).rectangle([0, 0, card.width, card.height], fill=255)
cm = card.convert('L').point(lambda v: 255 if v > 0 else 0)
shadow = Image.new('RGB', card.size, 'black')
bg.paste(shadow, (52, 432), cm.filter(ImageFilter.GaussianBlur(10)))
bg.paste(card, (40, 418), cm)

bg.save('../../output/thumbnail_v2.jpg', quality=93)
print('ok')
