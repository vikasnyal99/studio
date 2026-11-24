"""map_add_temple.py IN.jpg OUT.jpg : Panch Kedar map (MAP1) has only 4 painted temples for 5 places (user, 24 Nov:
the pins must sit ON temples). Copies the right-hand temple (no flag) onto the open ridge top at the lower right
(Rudranath, south-east of Tungnath) with a feathered mask and a soft contact shadow."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IN, OUT = sys.argv[1], sys.argv[2]
im = Image.open(IN).convert('RGB')
# source temple outline (MAP1 pixel coords): spire, tower, mandapa roof, platform
poly = [(904, 584), (910, 584), (913, 597), (922, 601), (927, 615), (934, 650), (962, 662), (964, 690),
        (836, 690), (838, 664), (850, 660), (858, 646), (871, 636), (884, 640), (886, 616), (888, 601), (900, 597)]
x0, y0, x1, y1 = 830, 578, 968, 694
src = im.crop((x0, y0, x1, y1))
m = Image.new('L', src.size, 0)
ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in poly], fill=255)
m = m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))  # erode: drops the cloud halo
# soften the platform's bottom edge into the grass
a = np.array(m, np.float32)
h = a.shape[0]
fade = np.clip((h - 1 - np.arange(h)) / 7.0, 0, 1)[:, None]
a = a * np.maximum(fade, 0.0)
m = Image.fromarray(a.astype(np.uint8))

S = 0.78
src = src.resize((int(src.width * S), int(src.height * S)), Image.LANCZOS)
m = m.resize(src.size, Image.LANCZOS)
cx, base = 872, 1214            # target: centre x, ground line y on the lower-right ridge top
px, py = cx - src.width // 2, base - src.height + 3

# soft contact shadow under the platform
sh = Image.new('L', im.size, 0)
ImageDraw.Draw(sh).ellipse((cx - 60, base - 10, cx + 62, base + 10), fill=110)
sh = sh.filter(ImageFilter.GaussianBlur(7))
dark = Image.new('RGB', im.size, (60, 55, 30))
im = Image.composite(dark, im, sh)
im.paste(src, (px, py), m)
im.save(OUT, quality=95)
print('temple at', cx / im.width, base / im.height)
