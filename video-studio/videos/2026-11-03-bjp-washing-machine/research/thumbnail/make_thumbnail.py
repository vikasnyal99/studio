"""BJP washing machine thumbnail (1280x720): leaders go in grey with case stamps, come out bright.
Run: ../../../../.venv/bin/python make_thumbnail.py  (from this folder) -> ../../output/thumbnail.jpg"""
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

A = '../../assets/'
F = '/home/vikas/Desktop/studio/animation-studio/public/fonts/'
W, H = 1280, 720
inter = lambda s: ImageFont.truetype(F + 'Inter.ttf', s)
bang = lambda s: ImageFont.truetype(F + 'Bangers-Regular.ttf', s)
try:
    inter_b = lambda s: ImageFont.truetype(F + 'Inter.ttf', s, layout_engine=ImageFont.Layout.BASIC)
except Exception:
    inter_b = inter

# background: dark with saffron glow
bg = Image.new('RGB', (W, H), '#0b0f17')
glow = Image.new('L', (W, H), 0)
ImageDraw.Draw(glow).ellipse([320, 160, 960, 840], fill=150)
glow = glow.filter(ImageFilter.GaussianBlur(140))
bg = Image.composite(Image.new('RGB', (W, H), '#6a3a10'), bg, glow)

# machine from the video's own animation frame
m = Image.open('machine_frame.png').convert('RGB').crop((620, 205, 1290, 1015))
m = m.resize((int(m.width * 0.72), int(m.height * 0.72)), Image.LANCZOS)
mask = Image.new('L', m.size, 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, m.width - 1, m.height - 1], 34, fill=255)
mx, my = 400, 140
bg.paste(m, (mx, my), mask)


def card(img, w, h, grey, border):
    p = ImageOps.fit(Image.open(A + img).convert('RGB'), (w, h), centering=(0.5, 0.2))
    if grey:
        p = ImageEnhance.Brightness(ImageOps.grayscale(p).convert('RGB')).enhance(0.7)
    c = Image.new('RGBA', (w + 16, h + 16), border)
    c.paste(p, (8, 8))
    return c


def stamp(d, xy, text, col, size, rot, base):
    f = bang(size)
    tw, th = d.textbbox((0, 0), text, font=f)[2:]
    s = Image.new('RGBA', (tw + 36, th + 30), (0, 0, 0, 0))
    sd = ImageDraw.Draw(s)
    sd.rounded_rectangle([3, 3, tw + 32, th + 26], 10, fill=(0, 0, 0, 200), outline=col, width=6)
    sd.text((18, 8), text, font=f, fill=col)
    s = s.rotate(rot, expand=True, resample=Image.BICUBIC)
    base.paste(s, xy, s)


d = ImageDraw.Draw(bg)
# going in (left): grey, stained, stamped
left = card('ajit.jpg', 230, 290, True, '#777777').rotate(-7, expand=True, resample=Image.BICUBIC)
bg.paste(left, (40, 230), left)
stamp(d, (10, 225), 'ED', (255, 59, 59), 64, 10, bg)
stamp(d, (120, 455), 'MSC BANK', (255, 59, 59), 50, -8, bg)
# coming out (right): bright with gold border
right = card('himanta.jpg', 230, 290, False, '#FFD84A').rotate(7, expand=True, resample=Image.BICUBIC)
gl = Image.new('L', (W, H), 0)
ImageDraw.Draw(gl).rounded_rectangle([960, 230, 1250, 590], 30, fill=200)
gl = gl.filter(ImageFilter.GaussianBlur(30))
bg = Image.composite(Image.new('RGB', (W, H), '#FFD84A'), bg, gl)
bg.paste(right, (990, 245), right)
d = ImageDraw.Draw(bg)
stamp(d, (985, 520), 'CLEAN?', (61, 220, 132), 66, 6, bg)
# arrows in / out
for (x0, x1) in [(305, 385), (900, 980)]:
    d.polygon([(x0, 400), (x1 - 30, 400), (x1 - 30, 380), (x1, 418), (x1 - 30, 456), (x1 - 30, 436), (x0, 436)], fill='#FFD84A')

# headline
def outlined(xy, text, f, fill, stroke=8):
    d.text(xy, text, font=f, fill=fill, stroke_width=stroke, stroke_fill='black')

outlined((40, 18), 'BJP', inter(92), '#FF9933')
d.text((40, 18), 'BJP', font=inter(92), fill='#FF9933')
outlined((215, 18), 'WASHING MACHINE?', bang(104), 'white')
# number badge
nb = bang(86); rb = bang(46)
nw = d.textbbox((0, 0), '23/25', font=nb)[2]
rw = d.textbbox((0, 0), 'RELIEF?', font=rb)[2]
d.rounded_rectangle([24, 606, 24 + 26 + nw + 18 + rw + 22, 704], 18, fill='#FFD84A')
d.text((44, 610), '23/25', font=nb, fill='#111111')
d.text((44 + nw + 18, 618), 'ko', font=inter(24), fill='#111111')
d.text((44 + nw + 18, 646), 'RELIEF?', font=rb, fill='#C62828')
d.text((W - 330, H - 34), 'Indian Express report, Apr 2024', font=inter(20), fill='#d8d2c6')

bg.save('../../output/thumbnail.jpg', quality=92)
print('../../output/thumbnail.jpg')
