"""align_edit.py BASE.png EDIT.png OUT.png : warp a ChatGPT pose/expression edit onto its base picture.

ChatGPT edits often come back slightly rescaled / shifted (Daksha's smirk was 6 % smaller -> the swap looked like a
zoom, user complained 25 Nov 2026). This finds the similarity transform (scale + rotation + shift) from SIFT matches,
warps the edit onto the base frame and matches its colours to the base, so a whole-frame swap only shows the change.
Prints the measured scale / shift. Run with ../video-studio/.venv/bin/python.
"""
import sys
import cv2
import numpy as np

base_p, edit_p, out_p = sys.argv[1:4]
A = cv2.imread(base_p, cv2.IMREAD_COLOR)
B = cv2.imread(edit_p, cv2.IMREAD_COLOR)
B = cv2.resize(B, (A.shape[1], A.shape[0]), interpolation=cv2.INTER_LANCZOS4)
g = lambda x: cv2.cvtColor(x, cv2.COLOR_BGR2GRAY)
s = cv2.SIFT_create(6000)
k1, d1 = s.detectAndCompute(g(A), None)
k2, d2 = s.detectAndCompute(g(B), None)
m = cv2.BFMatcher().knnMatch(d2, d1, k=2)
good = [x for x, y in m if x.distance < 0.7 * y.distance]
M, inl = cv2.estimateAffinePartial2D(np.float32([k2[x.queryIdx].pt for x in good]),
                                     np.float32([k1[x.trainIdx].pt for x in good]), ransacReprojThreshold=3.0)
sc = float(np.hypot(M[0, 0], M[1, 0]))
W = cv2.warpAffine(B, M, (A.shape[1], A.shape[0]), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
# colour match (mean / std per channel in Lab) to the base
la, lw = cv2.cvtColor(A, cv2.COLOR_BGR2LAB).astype(np.float32), cv2.cvtColor(W, cv2.COLOR_BGR2LAB).astype(np.float32)
for c in range(3):
    lw[..., c] = (lw[..., c] - lw[..., c].mean()) / (lw[..., c].std() + 1e-6) * la[..., c].std() + la[..., c].mean()
W = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
cv2.imwrite(out_p, W)
print(f'{edit_p.split("/")[-1]}: scale {sc:.3f} shift ({M[0, 2]:+.1f},{M[1, 2]:+.1f}) inliers {int(inl.sum())}/{len(good)}')
