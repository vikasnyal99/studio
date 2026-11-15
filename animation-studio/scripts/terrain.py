#!/usr/bin/env python3
"""Real terrain for a 3D war map (src/war3d/War3D.tsx), from free public elevation data.

  ~/tools/mocap-venv/bin/python scripts/terrain.py <name> --center <lat>,<lon> --km <width> \
      [--place "Khamnor, Rajasthan" --place "..."] [--rivers] [--style parchment|earth|night]

Writes into public/terrain/:
  <name>_h.png   height grid (512x288; 16-bit height packed in red+green)
  <name>_c.jpg   painted map texture (height tints + hill shading + rivers)
  <name>.json    box, heights, size in km, looked-up places with their map position (x,y in %), credits

Sources (credit them in the video description):
  heights  AWS Terrain Tiles "terrarium" (Mapzen; SRTM and other public sets), no key needed
  places   OpenStreetMap Nominatim (only the place names you pass are sent)
  rivers   OpenStreetMap via Overpass (only the map box is sent)
The map is always 16:9. x runs west->east, y runs north->south, both 0..100 like the 2D war map.
"""
import argparse
import io
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request

import cv2
import numpy as np

UA = {'User-Agent': 'terrain-map-script/1.0'}
GW, GH = 512, 288
TW, TH = 2560, 1440


def fetch(url, data=None, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:  # noqa
            if k == tries - 1:
                raise
            time.sleep(2 + 2 * k)


def merc(lat, lon, z):
    n = 2 ** z * 256
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def unmerc_lat(y, z):
    n = 2 ** z * 256
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))


def ramp(h, stops):
    """Piecewise-linear colour ramp. h in 0..1, stops = [(pos, (r,g,b)), ...]."""
    out = np.zeros(h.shape + (3,), np.float32)
    for (p0, c0), (p1, c1) in zip(stops[:-1], stops[1:]):
        m = (h >= p0) & (h <= p1)
        u = ((h - p0) / max(1e-6, p1 - p0))[m][:, None]
        out[m] = np.array(c0, np.float32) * (1 - u) + np.array(c1, np.float32) * u
    return out


STYLES = {
    'parchment': [(0, (138, 152, 98)), (0.3, (176, 174, 116)), (0.55, (214, 194, 138)), (0.8, (196, 152, 106)), (1, (150, 104, 80))],
    'earth': [(0, (110, 140, 88)), (0.25, (150, 160, 100)), (0.5, (190, 172, 118)), (0.75, (170, 132, 98)), (1, (150, 118, 100))],
    'night': [(0, (44, 58, 74)), (0.4, (62, 76, 92)), (0.75, (88, 96, 108)), (1, (124, 126, 132))],
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('name')
    ap.add_argument('--center', required=True, help='lat,lon of the middle of the map')
    ap.add_argument('--km', type=float, required=True, help='map width in km (height is 9/16 of it)')
    ap.add_argument('--place', action='append', default=[], help='a place to look up and mark (repeat)')
    ap.add_argument('--rivers', action='store_true')
    ap.add_argument('--style', default='parchment', choices=list(STYLES))
    ap.add_argument('--out', default='public/terrain')
    a = ap.parse_args()

    lat0, lon0 = [float(v) for v in a.center.split(',')]
    kmw = a.km
    kmh = kmw * 9 / 16
    dlon = kmw / (111.32 * math.cos(math.radians(lat0)))
    west, east = lon0 - dlon / 2, lon0 + dlon / 2
    # pick the zoom whose pixels are closest to the texture we want
    z = int(np.clip(round(math.log2(TW * 360 / (dlon * 256))), 6, 14))
    cx, cy = merc(lat0, lon0, z)
    x0, x1 = merc(lat0, west, z)[0], merc(lat0, east, z)[0]
    hpx = (x1 - x0) * 9 / 16
    y0, y1 = cy - hpx / 2, cy + hpx / 2
    north, south = unmerc_lat(y0, z), unmerc_lat(y1, z)

    tx0, tx1, ty0, ty1 = int(x0 // 256), int(x1 // 256), int(y0 // 256), int(y1 // 256)
    ntiles = (tx1 - tx0 + 1) * (ty1 - ty0 + 1)
    print(f'zoom {z}: {ntiles} tiles, box W{west:.4f} S{south:.4f} E{east:.4f} N{north:.4f} ({kmw:.1f} x {kmh:.1f} km)', file=sys.stderr)
    cache = os.path.expanduser('~/.cache/terrain-tiles')
    os.makedirs(cache, exist_ok=True)
    big = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            cp = os.path.join(cache, f'{z}_{tx}_{ty}.png')  # tiles are kept, so re-runs are quick
            if os.path.exists(cp):
                raw = open(cp, 'rb').read()
            else:
                raw = fetch(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png')
                open(cp, 'wb').write(raw)
            im = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR).astype(np.float32)  # BGR
            big[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = im[..., 2] * 256 + im[..., 1] + im[..., 0] / 256 - 32768
    px0, py0 = x0 - tx0 * 256, y0 - ty0 * 256
    M = np.float32([[TW / (x1 - x0), 0, -px0 * TW / (x1 - x0)], [0, TH / (y1 - y0), -py0 * TH / (y1 - y0)]])
    elev = cv2.warpAffine(big, M, (TW, TH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    elev = cv2.GaussianBlur(elev, (0, 0), 1.2)
    lo, hi = float(elev.min()), float(elev.max())

    # height grid for the 3D mesh
    grid = cv2.resize(elev, (GW, GH), interpolation=cv2.INTER_AREA)
    q = np.clip((grid - lo) / max(1.0, hi - lo) * 65535, 0, 65535).astype(np.uint16)
    hp = np.zeros((GH, GW, 3), np.uint8)
    hp[..., 2] = q >> 8  # red (OpenCV is BGR)
    hp[..., 1] = q & 255
    os.makedirs(a.out, exist_ok=True)
    cv2.imwrite(os.path.join(a.out, a.name + '_h.png'), hp)

    # painted texture: height tint x hill shading (sun from the north-west) + soft slope darkening + paper grain
    mpp = kmw * 1000 / TW
    gy, gx = np.gradient(elev, mpp)
    zf = 2.2
    slope = np.arctan(zf * np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    az, alt = math.radians(315), math.radians(42)
    shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
    shade = np.clip((shade - 0.25) / 0.75, 0, 1.25)
    hn = np.clip((elev - np.percentile(elev, 1)) / max(1.0, np.percentile(elev, 99.5) - np.percentile(elev, 1)), 0, 1)
    # half "by rank": a wide plain with one tall ridge would otherwise be a single flat colour
    order = np.argsort(np.argsort(cv2.resize(hn, (TW // 4, TH // 4)).ravel())).reshape(TH // 4, TW // 4).astype(np.float32) / (TW * TH / 16)
    hn = 0.5 * hn + 0.5 * cv2.resize(order, (TW, TH), interpolation=cv2.INTER_LINEAR)
    col = ramp(hn, STYLES[a.style])
    col *= (0.42 + 0.74 * shade)[..., None]
    col *= (1 - 0.22 * np.clip(slope / 0.9, 0, 1))[..., None]
    rng = np.random.default_rng(7)
    grain = cv2.GaussianBlur(rng.normal(0, 1, (TH, TW)).astype(np.float32), (0, 0), 1.1) * 3 + cv2.resize(cv2.GaussianBlur(rng.normal(0, 1, (TH // 8, TW // 8)).astype(np.float32), (0, 0), 3), (TW, TH), interpolation=cv2.INTER_CUBIC) * 9
    col += grain[..., None]
    img = np.clip(col, 0, 255).astype(np.uint8)[..., ::-1].copy()  # -> BGR

    to_xy = lambda lat, lon: ((merc(lat, lon, z)[0] - x0) / (x1 - x0), (merc(lat, lon, z)[1] - y0) / (y1 - y0))
    credits = ['Terrain: AWS Terrain Tiles (Mapzen, SRTM)']
    rivers = []
    if a.rivers:
        try:
            ql = f'[out:json][timeout:40];(way["waterway"="river"]({south},{west},{north},{east}););out geom;'
            res = None
            for host in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'):
                try:
                    res = json.loads(fetch(host, data=urllib.parse.urlencode({'data': ql}).encode(), tries=1))
                    break
                except Exception as e:  # noqa
                    print(f'  {host.split("/")[2]}: {e}', file=sys.stderr)
            if res is None:
                raise RuntimeError('all Overpass servers busy; run again later')
            water = (150, 132, 92) if a.style != 'night' else (120, 96, 60)
            for el in res.get('elements', []):
                pts = [to_xy(g['lat'], g['lon']) for g in el.get('geometry', [])]
                if len(pts) < 2:
                    continue
                rivers.append({'name': el.get('tags', {}).get('name:en') or el.get('tags', {}).get('name') or '', 'pts': [[round(x * 100, 2), round(y * 100, 2)] for x, y in pts]})
                cv2.polylines(img, [np.int32([[x * TW, y * TH] for x, y in pts])], False, water, 7, cv2.LINE_AA)
                cv2.polylines(img, [np.int32([[x * TW, y * TH] for x, y in pts])], False, tuple(min(255, c + 40) for c in water), 3, cv2.LINE_AA)
            credits.append('Rivers: © OpenStreetMap contributors')
            print(f'rivers: {len(rivers)} ways', file=sys.stderr)
        except Exception as e:  # noqa
            print(f'rivers skipped ({e})', file=sys.stderr)
    cv2.imwrite(os.path.join(a.out, a.name + '_c.jpg'), img, [cv2.IMWRITE_JPEG_QUALITY, 92])

    places = []
    for name in a.place:
        try:
            res = json.loads(fetch('https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': name, 'format': 'json', 'limit': 1})))
            time.sleep(1.1)  # Nominatim: one request per second
            if not res:
                print(f'place not found: {name}', file=sys.stderr)
                continue
            lat, lon = float(res[0]['lat']), float(res[0]['lon'])
            x, y = to_xy(lat, lon)
            inside = 0 <= x <= 1 and 0 <= y <= 1
            places.append({'query': name, 'found': res[0].get('display_name', ''), 'lat': lat, 'lon': lon, 'x': round(x * 100, 2), 'y': round(y * 100, 2), 'inside': inside,
                           'elev': round(float(elev[int(np.clip(y, 0, 0.999) * TH), int(np.clip(x, 0, 0.999) * TW)])) if inside else None})
            print(f"  {name}: {lat:.4f},{lon:.4f} -> x {x * 100:.1f} y {y * 100:.1f}{'' if inside else '  (OUTSIDE the map)'}", file=sys.stderr)
        except Exception as e:  # noqa
            print(f'place lookup failed for {name}: {e}', file=sys.stderr)
    if places:
        credits.append('Places: © OpenStreetMap contributors (Nominatim)')
    meta = {'name': a.name, 'center': [lat0, lon0], 'box': {'west': west, 'south': south, 'east': east, 'north': north}, 'km': [round(kmw, 2), round(kmh, 2)],
            'elev': [round(lo), round(hi)], 'grid': [GW, GH], 'style': a.style, 'places': places, 'rivers': rivers, 'credits': credits}
    with open(os.path.join(a.out, a.name + '.json'), 'w') as f:
        json.dump(meta, f, indent=1)
    print(f"public/terrain/{a.name}: {kmw:.0f} x {kmh:.1f} km, heights {lo:.0f}-{hi:.0f} m, {len(places)} places, {len(rivers)} river lines")


if __name__ == '__main__':
    main()
