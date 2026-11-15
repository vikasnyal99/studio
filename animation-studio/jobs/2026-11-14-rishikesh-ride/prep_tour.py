# Prepare the final-tour paintings (14 Nov 2026). Run from animation-studio/ with ../audio-studio/.venv/bin/python.
from PIL import Image, ImageFilter
SRC = 'assets/incoming/2026-11-14-rishikesh-ride/'
OUT = 'public/doc/2026-11-14-rishikesh-ride/'
for src, dst in [('tour_p7_bajrang', 'walk_bajrang'), ('tour_p8_swarg', 'walk_swarg'), ('tour_p9_beatles', 'walk_beatles'), ('tour_p10_janki', 'walk_janki')]:
    Image.open(SRC + src + '.png').convert('RGB').resize((1280, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2)).save(OUT + dst + '.jpg', quality=93)
Image.open(SRC + 'tour_p11_oldtown.png').convert('RGB').resize((2642, 1761), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2)).save(OUT + 'bg_oldtown.jpg', quality=93)
print('ok')
