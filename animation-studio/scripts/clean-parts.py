"""Make cut-out parts blend: remove the grey sheet halo, and fade a head's neck into the chest so the throat joint
doesn't show.

  ../video-studio/.venv/bin/python scripts/clean-parts.py <parts_dir> --sheet <sheet.png> [--hair hair1,hair2] [--neck head:70]

What it does to every PNG in <parts_dir> (the first run copies the originals to <parts_dir>/_orig/ and always
reads from there, so it can be re-run with other settings):
  * edge clean-up: in the outer band of each part, pixels close to the sheet's background colour become
    transparent, half-transparent edge pixels lose the background tint (colour decontamination), and the
    alpha edge is pulled in by 1 px. This removes the white/grey/beige fringe around hair and cloth.
  * --hair parts: the same key applies over the WHOLE part (the gaps between strands were filled with sheet grey).
  * --warm: only warm (beige) pixels are keyed: for silver/lavender hair that is close to the sheet grey.
  * --neck head:70: the lowest 70 px of each column fade out (bottom of the neck, the V cut and its dark outline),
    so the neck melts into the chest piece under it. The chest must have skin there (a neck stump/collarbone).
"""
import argparse, glob, os, shutil
import numpy as np
import cv2

ap = argparse.ArgumentParser()
ap.add_argument('dir')
ap.add_argument('--sheet', required=True, help='the sheet the parts were cut from (for its background colour)')
ap.add_argument('--hair', default='', help='comma list of part names keyed over the whole part')
ap.add_argument('--neck', default='', help='part:px, e.g. head:70')
ap.add_argument('--band', type=int, default=28, help='edge band (px) that gets the key')
ap.add_argument('--tol', type=float, default=22, help='colour distance from the background that is fully keyed')
ap.add_argument('--warm', action='store_true', help='key only WARM pixels (sheet beige), for silver/lavender hair close to the grey')
a = ap.parse_args()

sh = cv2.imread(a.sheet)
c = 12
bg = np.median(np.concatenate([sh[:c, :c].reshape(-1, 3), sh[:c, -c:].reshape(-1, 3),
                               sh[-c:, :c].reshape(-1, 3), sh[-c:, -c:].reshape(-1, 3)]), 0).astype(np.float32)
orig = os.path.join(a.dir, '_orig')
os.makedirs(orig, exist_ok=True)
for f in glob.glob(os.path.join(a.dir, '*.png')):
    if not os.path.exists(os.path.join(orig, os.path.basename(f))):
        shutil.copy2(f, orig)
hair = {h for h in a.hair.split(',') if h}
neck = dict((n.split(':')[0], int(n.split(':')[1])) for n in a.neck.split(',') if n)

for f in sorted(glob.glob(os.path.join(orig, '*.png'))):
    name = os.path.splitext(os.path.basename(f))[0]
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4:
        continue
    rgb = im[:, :, :3].astype(np.float32)
    al = im[:, :, 3].astype(np.float32) / 255
    solid = (al > 0.5).astype(np.uint8)
    # distance (px) from the part's outline, to limit the key to the outer band
    inside = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
    region = np.ones_like(al) if name in hair else (inside < a.band).astype(np.float32)
    d = np.linalg.norm(rgb - bg, axis=2)
    key = np.clip((d - a.tol) / (a.tol * 0.9), 0, 1)  # 0 = background colour, 1 = clearly the drawing
    if a.warm:  # cool (lavender/blue) pixels are the drawing even when close to the grey
        warmth = rgb[:, :, 2] - rgb[:, :, 0]  # R - B (OpenCV is BGR)
        key = np.maximum(key, np.clip((bg[2] - bg[0] - 6 - warmth) / 8, 0, 1))
    al = al * (1 - region * (1 - key))
    # pull the edge in by 1 px and soften it
    al = np.minimum(al, cv2.erode(al, np.ones((3, 3), np.uint8)))
    al = cv2.GaussianBlur(al, (3, 3), 0)
    # decontaminate: observed = a*C + (1-a)*bg  →  C
    m = (al > 0.02) & (al < 0.98)
    A = np.clip(al, 0.15, 1)[..., None]
    fixed = np.clip((rgb - (1 - A) * bg) / A, 0, 255)
    rgb = np.where(m[..., None], fixed, rgb)
    if name in neck:
        px = neck[name]
        h, w = al.shape
        ys = np.arange(h)[:, None].astype(np.float32)
        has = al > 0.5
        bottom = np.where(has.any(0), h - 1 - np.argmax(has[::-1], 0), -1).astype(np.float32)[None, :]
        # columns: fade from (bottom - px) to bottom; smooth the bottom line across columns first
        bottom = cv2.GaussianBlur(bottom, (0, 0), sigmaX=6)
        t = np.clip((bottom - ys) / px, 0, 1)
        fade = t * t * (3 - 2 * t)
        # only the lower part of the image (the neck), never hair/ears higher up
        low = (ys > h * 0.6).astype(np.float32)
        al = al * (1 - low * (1 - fade))
    out = np.dstack([rgb.astype(np.uint8), (np.clip(al, 0, 1) * 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(a.dir, name + '.png'), out)
    print(name, 'hair' if name in hair else '', f'neck {neck[name]}px' if name in neck else '')
