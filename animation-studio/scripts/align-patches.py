"""Turn mouth / eye patches into head-sized overlays that sit exactly on the puppet head.

  ../video-studio/.venv/bin/python scripts/align-patches.py <head.png> <ref_patch.png> <out_dir> name=patch.png ...

<ref_patch> is the patch that matches the painted head (mouth X "rest" or eyes "open"). SIFT matches it onto
the head, the same similarity transform is applied to every listed patch (they share size and angle on the
sheet), and each is written as <out_dir>/<name>.png at the HEAD's size with a feathered oval edge, so in
Remotion a mouth/eye swap is just one more <Img> stacked on the head. Prints the fit quality.
"""
import sys, os
import numpy as np
import cv2

head_p, ref_p, out = sys.argv[1:4]
pairs = [s.split('=', 1) for s in sys.argv[4:]]
head = cv2.imread(head_p, cv2.IMREAD_UNCHANGED)
ref = cv2.imread(ref_p, cv2.IMREAD_UNCHANGED)
H, W = head.shape[:2]

sift = cv2.SIFT_create()
g = lambda im: cv2.cvtColor(im[:, :, :3], cv2.COLOR_BGR2GRAY)
k1, d1 = sift.detectAndCompute(g(ref), None)
k2, d2 = sift.detectAndCompute(g(head), head[:, :, 3] if head.shape[2] == 4 else None)
m = cv2.BFMatcher().knnMatch(d1, d2, k=2)
good = [x for x, y in m if x.distance < 0.75 * y.distance]
src = np.float32([k1[x.queryIdx].pt for x in good]); dst = np.float32([k2[x.trainIdx].pt for x in good])
M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4)
if M is None:
    sys.exit(f'no fit ({len(good)} matches)')
scale = float(np.hypot(M[0, 0], M[1, 0]))
print(f'matches {len(good)}, inliers {int(inl.sum())}, scale {scale:.3f}, shift {M[0,2]:.0f},{M[1,2]:.0f}')

os.makedirs(out, exist_ok=True)
for name, p in pairs:
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3:
        im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    h, w = im.shape[:2]
    # feathered oval: the patch fades to nothing at its rectangle edge so no seam shows
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    feather = np.clip((1.0 - r) / 0.22, 0, 1)
    im[:, :, 3] = (im[:, :, 3].astype(np.float32) * feather).astype(np.uint8)
    warped = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    if head.shape[2] == 4:  # never paint outside the head silhouette
        warped[:, :, 3] = np.minimum(warped[:, :, 3], head[:, :, 3])
    cv2.imwrite(os.path.join(out, f'{name}.png'), warped)
print(f'{len(pairs)} overlays -> {out}')
