"""Name cut parts and measure their joint points, for src/puppet/Puppet.tsx.

  ../video-studio/.venv/bin/python scripts/rig-parts.py <map.json> <out manifest.json>

map.json: {"<rig>": {"<part name>": "<path to pNN.png under public/>", ...}, ...}
Copies each part to public/puppet/<job>/<rig>/<part>.png and writes, per part: w, h and joint points measured
from the alpha: top (centre of the opaque pixels 5% from the top), bottom (same at 95%), left/right (outer
edges 22% from the top, 12% inside), centre. Rotation pivots are picked from these in the rig code and can
be nudged there by hand after looking at a --still.
"""
import sys, os, json, shutil
import numpy as np
import cv2

mp, out = sys.argv[1], sys.argv[2]
spec = json.load(open(mp))
base = os.path.dirname(out)
man = {}
for rig, parts in spec.items():
    man[rig] = {}
    os.makedirs(os.path.join(base, rig), exist_ok=True)
    for name, src in parts.items():
        dst = os.path.join(base, rig, name + '.png')
        shutil.copyfile(src, dst)
        a = cv2.imread(dst, cv2.IMREAD_UNCHANGED)[:, :, 3] > 40
        h, w = a.shape
        ys, xs = np.nonzero(a)
        y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()

        def row_centre(fr):
            y = int(y0 + (y1 - y0) * fr)
            cols = np.nonzero(a[y])[0]
            return [int(cols.mean()), y] if len(cols) else [w // 2, y]

        y22 = int(y0 + (y1 - y0) * 0.22)
        cols = np.nonzero(a[y22])[0]
        span = (cols.max() - cols.min()) if len(cols) else w
        man[rig][name] = {
            'src': os.path.relpath(dst, 'public'), 'w': w, 'h': h,
            'top': row_centre(0.05), 'bottom': row_centre(0.95), 'centre': [int(xs.mean()), int(ys.mean())],
            'left': [int(cols.min() + span * 0.12), y22] if len(cols) else [0, y22],
            'right': [int(cols.max() - span * 0.12), y22] if len(cols) else [w, y22],
        }
json.dump(man, open(out, 'w'), indent=1)
print(f'{sum(len(v) for v in man.values())} parts -> {out}')
