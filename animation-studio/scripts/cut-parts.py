"""Cut a puppet parts sheet (separate parts on flat grey #BDB8AE) into transparent PNGs, one per part.

  ../video-studio/.venv/bin/python scripts/cut-parts.py <sheet.png> <out_dir> [--min 1500] [--tol 26]

Finds every blob that differs from the background colour (sampled from the sheet's corners), keeps blobs
bigger than --min pixels, crops each with a soft alpha edge and writes <out_dir>/p01.png … in reading order
(top-to-bottom rows, then left-to-right), plus <out_dir>/_index.jpg: the sheet with each part's number and box.
Name the parts afterwards (rename pNN.png → head.png etc.) by looking at _index.jpg.
"""
import sys, os, argparse
import numpy as np
import cv2

ap = argparse.ArgumentParser()
ap.add_argument('sheet'); ap.add_argument('out')
ap.add_argument('--min', type=int, default=1500, help='smallest part in pixels')
ap.add_argument('--tol', type=float, default=26, help='colour distance from background that counts as a part')
ap.add_argument('--pad', type=int, default=6)
a = ap.parse_args()

img = cv2.imread(a.sheet, cv2.IMREAD_COLOR)
h, w = img.shape[:2]
c = 12
corners = np.concatenate([img[:c, :c].reshape(-1, 3), img[:c, -c:].reshape(-1, 3),
                          img[-c:, :c].reshape(-1, 3), img[-c:, -c:].reshape(-1, 3)])
bg = np.median(corners, axis=0)
dist = np.linalg.norm(img.astype(np.float32) - bg, axis=2)
mask = (dist > a.tol).astype(np.uint8) * 255
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
# fill holes inside parts (skin close to the grey) by filling each outer contour
cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
filled = np.zeros_like(mask)
cv2.drawContours(filled, [k for k in cnts if cv2.contourArea(k) >= a.min], -1, 255, cv2.FILLED)
# ...but only SMALL holes (a pale highlight inside skin). A big enclosed gap (inside a bow, between an arm and
# the body) is real background and stays see-through.
hn, hl, hs, _ = cv2.connectedComponentsWithStats(((filled > 0) & (mask == 0)).astype(np.uint8), 8)
for i in range(1, hn):
    if hs[i][4] > 2500:
        filled[hl == i] = 0
# soft alpha: inside the filled shape, fade pixels that are almost background colour at the edge
soft = np.clip((dist - a.tol * 0.5) / (a.tol * 0.8), 0, 1)
edge = cv2.dilate(filled, np.ones((3, 3), np.uint8)) - cv2.erode(filled, np.ones((7, 7), np.uint8))
alpha = filled.astype(np.float32) / 255
alpha = np.where(edge > 0, alpha * soft, alpha)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)

n, lab, stats, _ = cv2.connectedComponentsWithStats(filled, 8)
boxes = [tuple(stats[i][:4]) + (i,) for i in range(1, n) if stats[i][4] >= a.min]
rowh = max(1, h // 6)
boxes.sort(key=lambda b: (b[1] // rowh, b[0]))
os.makedirs(a.out, exist_ok=True)
idx = img.copy()
for k, (x, y, bw, bh, li) in enumerate(boxes, 1):
    x0, y0 = max(0, x - a.pad), max(0, y - a.pad)
    x1, y1 = min(w, x + bw + a.pad), min(h, y + bh + a.pad)
    own = cv2.dilate((lab[y0:y1, x0:x1] == li).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    rgba = np.dstack([img[y0:y1, x0:x1], (alpha[y0:y1, x0:x1] * own * 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(a.out, f'p{k:02d}.png'), rgba)
    cv2.rectangle(idx, (x, y), (x + bw, y + bh), (0, 0, 255), 2)
    cv2.putText(idx, str(k), (x + 4, y + 30), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 3)
cv2.imwrite(os.path.join(a.out, '_index.jpg'), cv2.resize(idx, (w * 1000 // w, h * 1000 // w)))
print(f'{len(boxes)} parts -> {a.out} (bg {bg.round().astype(int).tolist()})')
