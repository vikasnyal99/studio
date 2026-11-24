"""Pose-step background lock (23 Nov 2026).

  /home/vikas/Desktop/studio/video-studio/.venv/bin/python scripts/posemask.py OUT_DIR BASE.png POSE2.png [POSE3.png ...]

A pose step is a ChatGPT EDIT of the set's first frame (same shot, only the pose/expression changed). ChatGPT redraws
the whole picture, so the background drifts a little between steps. This script keeps the background of BASE fixed:
for every pose frame it
  1. aligns it to BASE (ECC, euclidean: small shift/rotation; scale is matched first),
  2. finds where it really differs from BASE (Lab difference, cleaned, small specks dropped),
  3. writes OUT_DIR/<pose>.png as RGBA: the aligned pose pixels with a soft-edged alpha only where it changed.
In Remotion: draw BASE, then the overlay of the current pose on top -> the background never jumps.
Also writes <pose>_preview.jpg (overlay on BASE) and <pose>_mask.jpg, and prints how much of the frame changed.
If more than ~55% changed, the edit redrew the scene: use that frame whole (crossfade) instead of the overlay.
"""
import os, sys
import cv2
import numpy as np


def align(base, img):
    if img.shape[:2] != base.shape[:2]:
        img = cv2.resize(img, (base.shape[1], base.shape[0]), interpolation=cv2.INTER_AREA)
    s = 0.25
    g0 = cv2.cvtColor(cv2.resize(base, None, fx=s, fy=s), cv2.COLOR_BGR2GRAY).astype(np.float32)
    g1 = cv2.cvtColor(cv2.resize(img, None, fx=s, fy=s), cv2.COLOR_BGR2GRAY).astype(np.float32)
    warp = np.eye(2, 3, dtype=np.float32)
    try:
        _, warp = cv2.findTransformECC(g0, g1, warp, cv2.MOTION_EUCLIDEAN,
                                       (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-5), None, 5)
        warp[:, 2] /= s
    except cv2.error:
        warp = np.eye(2, 3, dtype=np.float32)
    out = cv2.warpAffine(img, warp, (base.shape[1], base.shape[0]),
                         flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    return out, warp


def color_match(base, img):
    """ChatGPT edits drift in overall colour (sky a bit bluer etc.). Match the pose frame's Lab mean/std to the base,
    measured on the parts that barely changed, so the overlay blends in and the diff only sees the real pose change."""
    a = cv2.cvtColor(base, cv2.COLOR_BGR2LAB).astype(np.float32)
    b = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    d = np.abs(cv2.GaussianBlur(a, (0, 0), 6) - cv2.GaussianBlur(b, (0, 0), 6)).sum(axis=2)
    calm = d < np.percentile(d, 60)
    out = b.copy()
    for c in range(3):
        ma, sa = a[..., c][calm].mean(), a[..., c][calm].std() + 1e-6
        mb, sb = b[..., c][calm].mean(), b[..., c][calm].std() + 1e-6
        out[..., c] = (b[..., c] - mb) * (sa / sb) + ma
    return cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def change_mask(base, img, thr=16.0):
    h, w = base.shape[:2]
    a = cv2.GaussianBlur(cv2.cvtColor(base, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), 3)
    b = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), 3)
    d = np.abs(a - b)
    d = d[..., 0] * 1.0 + d[..., 1] * 1.5 + d[..., 2] * 1.5
    m = (d > thr).astype(np.uint8)
    k = max(3, (min(h, w) // 200) | 1)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((k * 5, k * 5), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    min_area = h * w * 0.0015
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= min_area:
            keep[lab == i] = 1
    # fill holes inside changed shapes (a face that moved is all "changed", even flat skin inside it)
    cnts, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    filled = np.zeros_like(keep)
    cv2.drawContours(filled, cnts, -1, 1, thickness=cv2.FILLED)
    grow = max(9, min(h, w) // 45)
    filled = cv2.dilate(filled, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow)))
    alpha = cv2.GaussianBlur(filled.astype(np.float32), (0, 0), grow / 2.5)
    return np.clip(alpha, 0, 1), float(filled.mean())


def main():
    out_dir, base_p, poses = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(out_dir, exist_ok=True)
    base = cv2.imread(base_p)
    for p in poses:
        img = cv2.imread(p)
        al, warp = align(base, img)
        al = color_match(base, al)
        alpha, frac = change_mask(base, al)
        name = os.path.splitext(os.path.basename(p))[0]
        rgba = np.dstack([al, (alpha * 255).astype(np.uint8)])
        cv2.imwrite(os.path.join(out_dir, name + ".png"), rgba)
        prev = (al * alpha[..., None] + base * (1 - alpha[..., None])).astype(np.uint8)
        cv2.imwrite(os.path.join(out_dir, name + "_preview.jpg"), prev, [cv2.IMWRITE_JPEG_QUALITY, 85])
        cv2.imwrite(os.path.join(out_dir, name + "_mask.jpg"), (alpha * 255).astype(np.uint8))
        shift = f"shift=({warp[0, 2]:+.1f},{warp[1, 2]:+.1f})px"
        verdict = "OVERLAY ok" if frac < 0.55 else "REDRAWN: use whole frame (crossfade)"
        print(f"{name}: changed {frac*100:4.1f}% of frame, {shift} -> {verdict}")


if __name__ == "__main__":
    main()
