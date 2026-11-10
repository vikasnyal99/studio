"""Make an eyes-closed overlay for a painted keyframe (blinks / eyes opening on a living still).

  ../video-studio/.venv/bin/python scripts/blink-patch.py <frame.png> <frame_eyes_closed.png> <out.png> [--box x0,y0,x1,y1 ...] [--show debug.jpg]

<frame_eyes_closed> is the same picture redrawn by ChatGPT with only the eyes closed (it is never pixel-identical, so it
is SIFT-aligned onto the original first). The overlay is the ORIGINAL's size, transparent except feathered ovals around
the eyes, colour-matched to the original around each oval. In Remotion it is one more image on top of the frame whose
opacity goes 0 → 1 → 0 for a blink.

--box: eye areas in 0-1 picture units (one per face, both eyes in one box). Without --box the script finds them: the
places where the two pictures differ most after alignment (printed, check them with --show).
"""
import argparse
import numpy as np
import cv2

ap = argparse.ArgumentParser()
ap.add_argument('orig'); ap.add_argument('closed'); ap.add_argument('out')
ap.add_argument('--box', action='append', default=[])
ap.add_argument('--show')
ap.add_argument('--feather', type=float, default=0.18, help='edge softness, fraction of the box size')
a = ap.parse_args()

A = cv2.imread(a.orig, cv2.IMREAD_COLOR)
B = cv2.imread(a.closed, cv2.IMREAD_COLOR)
H, W = A.shape[:2]
B = cv2.resize(B, (W, H)) if abs(B.shape[1] / B.shape[0] - W / H) < 0.02 else B

sift = cv2.SIFT_create(6000)
g = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
k1, d1 = sift.detectAndCompute(g(B), None)
k2, d2 = sift.detectAndCompute(g(A), None)
m = cv2.BFMatcher().knnMatch(d1, d2, k=2)
good = [x for x, y in m if x.distance < 0.7 * y.distance]
src = np.float32([k1[x.queryIdx].pt for x in good]); dst = np.float32([k2[x.trainIdx].pt for x in good])
Hm, inl = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)
Bw = cv2.warpPerspective(B, Hm, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
print(f'matches {len(good)}, inliers {int(inl.sum())}')

boxes = [[float(v) for v in b.split(',')] for b in a.box]
if not boxes:  # find where the eyes changed
    d = cv2.GaussianBlur(cv2.absdiff(A, Bw).max(2).astype(np.float32), (0, 0), W / 150)
    thr = np.percentile(d, 99.6)
    n, lab, st, _ = cv2.connectedComponentsWithStats((d > thr).astype(np.uint8), 8)
    for i in np.argsort(-st[1:, 4])[:3] + 1:
        x, y, w, h, area = st[i]
        if area < (W * H) * 0.0004:
            continue
        boxes.append([(x - w * 0.4) / W, (y - h * 0.6) / H, (x + w * 1.4) / W, (y + h * 1.6) / H])
    print('auto boxes', [[round(v, 3) for v in b] for b in boxes])

alpha = np.zeros((H, W), np.float32)
out = A.copy().astype(np.float32)
for x0, y0, x1, y1 in boxes:
    X0, Y0, X1, Y1 = int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)
    cx, cy, rx, ry = (X0 + X1) / 2, (Y0 + Y1) / 2, (X1 - X0) / 2, (Y1 - Y0) / 2
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    f = a.feather / 0.5
    m_ = np.clip((1 - r) / f, 0, 1)
    m_ = m_ * m_ * (3 - 2 * m_)
    # colour match the closed patch to the original on the soft ring (lighting drift between the two renders)
    ring = (r > 0.7) & (r < 1.0)
    pa, pb = A[ring].astype(np.float32), Bw[ring].astype(np.float32)
    if len(pa) > 50:
        gain = (pa.std(0) + 1) / (pb.std(0) + 1); off = pa.mean(0) - pb.mean(0) * gain
        fixed = np.clip(Bw.astype(np.float32) * gain + off, 0, 255)
    else:
        fixed = Bw.astype(np.float32)
    sel = m_ > alpha
    out[sel] = fixed[sel]
    alpha = np.maximum(alpha, m_)
rgba = np.dstack([out.astype(np.uint8), (alpha * 255).astype(np.uint8)])
cv2.imwrite(a.out, rgba)
print('boxes', [[round(v, 3) for v in b] for b in boxes], '->', a.out)
if a.show:
    vis = []
    for x0, y0, x1, y1 in boxes:
        X0, Y0, X1, Y1 = int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)
        c1 = A[Y0:Y1, X0:X1]; c2 = (A[Y0:Y1, X0:X1] * (1 - alpha[Y0:Y1, X0:X1, None]) + out[Y0:Y1, X0:X1] * alpha[Y0:Y1, X0:X1, None]).astype(np.uint8)
        h = 260; s = h / c1.shape[0]
        vis.append(np.hstack([cv2.resize(c1, (int(c1.shape[1] * s), h)), cv2.resize(c2, (int(c2.shape[1] * s), h))]))
    wmax = max(v.shape[1] for v in vis)
    cv2.imwrite(a.show, np.vstack([cv2.copyMakeBorder(v, 0, 4, 0, wmax - v.shape[1], cv2.BORDER_CONSTANT) for v in vis]))
