# Prepare the painted-ride art (14 Nov 2026): run with ../video-studio/.venv/bin/python from animation-studio/.
# incoming ChatGPT images -> public/doc/2026-11-14-rishikesh-ride/: bg1-3.jpg (wide backgrounds, enlarged),
# auto.png (interior frame, magenta window keyed out), garland.png (cut loose so it can swing), fg_0..5.png (roadside objects).
from PIL import Image, ImageFilter
import numpy as np
SRC = 'assets/incoming/2026-11-14-rishikesh-ride/'
OUT = 'public/doc/2026-11-14-rishikesh-ride/'
for i, n in enumerate(['ride_p1_tapovan', 'ride_p2_ramjhula', 'ride_p3_triveni'], 1):
    im = Image.open(SRC + n + '.png').convert('RGB').resize((2642, 1761), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    im.save(OUT + f'bg{i}.jpg', quality=93)
# auto frame: key the flat magenta window
a = np.asarray(Image.open(SRC + 'ride_p5_auto.png').convert('RGB')).astype(np.float32)
k = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
alpha = 1 - np.clip((k - 70) / 90, 0, 1)
rgb = a.copy()
edge = alpha < 0.999
rgb[..., 0] = np.where(edge, np.minimum(rgb[..., 0], rgb[..., 1] + 70), rgb[..., 0])
rgb[..., 2] = np.where(edge, np.minimum(rgb[..., 2], rgb[..., 1] + 20), rgb[..., 2])
im = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
al = im.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)); im.putalpha(al)
im = im.resize((1147, 1920), Image.LANCZOS).crop((10, 0, 1090, 1920))
box = (38, 160, 162, 598)  # the hanging marigold + bell, below the fringe
g = im.crop(box); g.save(OUT + 'garland.png')
arr = np.asarray(im).copy(); arr[box[1]:box[3], box[0]:box[2], 3] = 0
Image.fromarray(arr, 'RGBA').save(OUT + 'auto.png')
fg = Image.open(SRC + 'ride_p4_foreground.png').convert('RGBA')
for i, (x0, x1) in enumerate([(59, 258), (269, 825), (825, 992), (1015, 1195), (1195, 1722), (1722, 2058)]):
    c = fg.crop((x0, 0, x1, fg.height)); bb = c.getbbox(); c = c.crop((bb[0], bb[1], bb[2], c.height))
    c = c.resize((c.width * 2, c.height * 2), Image.LANCZOS); c.save(OUT + f'fg_{i}.png'); print('fg', i, c.size)
print('garland', g.size, 'auto', im.size)
