#!/usr/bin/env python3
"""CITY TOUR driver (city-tour skill). Run from animation-studio/ with the audio-studio venv (numpy/scipy/soundfile):

  ../audio-studio/.venv/bin/python scripts/tour.py <video> check      validate jobs/<video>/tour.json + art files
  ../audio-studio/.venv/bin/python scripts/tour.py <video> stills     contact sheets: every scene + every map page
  ../audio-studio/.venv/bin/python scripts/tour.py <video> sound      synthesize ambience + music -> out/tour/<video>/mix_raw.wav
  ../audio-studio/.venv/bin/python scripts/tour.py <video> render [ids]  render parts ONE AT A TIME, time + memory logged
  ../audio-studio/.venv/bin/python scripts/tour.py <video> assemble   dissolves + sound + loudness -> final mp4 + phone preview
  ../audio-studio/.venv/bin/python scripts/tour.py <video> all        sound, render, assemble (run in the background)

Order of the video: map intro -> scene 1 -> (map hop -> scene) ... -> map end. A scene with "hop": false follows the
previous one directly (e.g. the auto arrives, then you walk in). Map leg N is drawn on hop N.
Measurements: out/tour/<video>/measure.txt (wall time, CPU, biggest process, extra system memory, swap) per part.
"""
import json, os, re, subprocess, sys, threading, time

VIDEO = sys.argv[1] if len(sys.argv) > 1 else None
CMD = sys.argv[2] if len(sys.argv) > 2 else 'check'
if not VIDEO: print(__doc__); sys.exit(1)
JOB = f'jobs/{VIDEO}'; OUT = f'out/tour/{VIDEO}'; PARTS = f'{OUT}/parts'
TOUR = json.load(open(f'{JOB}/tour.json'))
os.makedirs(PARTS, exist_ok=True); os.makedirs(f'{OUT}/props', exist_ok=True)
MAP_DUR = {'intro': 6.0, 'end': 5.0}; HOP_DUR = 3.0


def timeline():
    T = TOUR.get('xfade', 0.7); segs = []; hop = 0
    def push(name, kind, dur, src, **kw):
        start = 0.0 if not segs else segs[-1]['start'] + segs[-1]['dur'] - T
        segs.append(dict(name=name, kind=kind, dur=round(dur, 4), start=round(start, 4), src=src, **kw))
    push('intro', 'map', MAP_DUR['intro'], 'map_intro')
    for i, sc in enumerate(TOUR['scenes']):
        if i > 0 and sc.get('hop', True):
            hop += 1; push(f'hop{hop}', 'map', HOP_DUR, f'map_hop{hop}')
        push(sc['id'], sc['kind'], sc['frames'] / 30, f"scene_{sc['id']}", frames=sc['frames'])
    push('end', 'map', MAP_DUR['end'], 'map_end')
    if hop != len(TOUR['map']['legs']): raise SystemExit(f"map has {len(TOUR['map']['legs'])} legs but the scenes need {hop} hops")
    tl = {'xfade': T, 'total': round(segs[-1]['start'] + segs[-1]['dur'], 4), 'segments': segs}
    json.dump(tl, open(f'{OUT}/timeline.json', 'w'), indent=1)
    return tl


def props(sc):
    p = f"{OUT}/props/{sc['id']}.json"
    json.dump({'spec': sc, 'art': TOUR['art']}, open(p, 'w')); return p


def check():
    tl = timeline(); bad = []
    for sc in TOUR['scenes']:
        f = f"public/{TOUR['art']}{sc['img']}"
        if not os.path.exists(f): bad.append(f'missing art {f}')
        if sc['kind'] == 'walk' and 'vp' not in sc: bad.append(f"{sc['id']}: walk scene needs vp")
    for f in ['auto.png', 'garland.png'] + [f'fg_{i}.png' for i in range(6)]:
        if not os.path.exists(f'public/tour/{f}'): bad.append(f'missing shared prop public/tour/{f}')
    print(f"{len(tl['segments'])} parts, {tl['total']:.1f} s total:")
    for s in tl['segments']: print(f"  {s['start']:6.2f}s  {s['name']:8s} {s['kind']:4s} {s['dur']:.1f}s")
    print('\n'.join(bad) if bad else 'check ok'); return not bad


def measure(label, cmd, env=None):
    """run one job alone; log wall time, CPU, biggest process and the extra system memory it used"""
    used = lambda: int(re.search(r'^Mem:\s+\d+\s+(\d+)', subprocess.run(['free', '-m'], capture_output=True, text=True).stdout, re.M).group(1))
    swap = lambda: int(re.search(r'^Swap:\s+\d+\s+(\d+)', subprocess.run(['free', '-m'], capture_output=True, text=True).stdout, re.M).group(1))
    base, sw0, peak, stop = used(), swap(), [0], [False]
    def sample():
        while not stop[0]: peak[0] = max(peak[0], used()); time.sleep(1)
    th = threading.Thread(target=sample); th.start()
    tf = f'{PARTS}/_time.txt'
    r = subprocess.run(['/usr/bin/time', '-v', '-o', tf, *cmd], env={**os.environ, **(env or {})}, capture_output=True, text=True)
    stop[0] = True; th.join()
    tv = open(tf).read(); g = lambda k: re.search(k + r':\s*(.+)', tv).group(1).strip()
    line = f"{label} | exit {r.returncode} | wall {g('Elapsed .wall clock. time .h:mm:ss or m:ss.')} | cpu {g('Percent of CPU this job got')} | biggest process {int(g('Maximum resident set size .kbytes.')) // 1024} MB | extra system memory {max(0, peak[0] - base)} MB (base {base} MB) | swap {sw0}->{swap()} MB"
    print(line, flush=True); open(f'{OUT}/measure.txt', 'a').write(line + '\n')
    if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit(f'{label} failed')


def map_job(page, frm, ln):
    measure(f'map_{page} {frm}-{frm + ln}s', ['node', 'scripts/tour_map.mjs', 'render'], {'VIDEO': VIDEO, 'PAGE': page, 'WC_FROM': str(frm), 'WC_LEN': str(ln)})


def render(only=None):
    tl = timeline()
    for s in tl['segments']:
        if only and s['name'] not in only: continue
        if s['kind'] != 'map':
            sc = next(x for x in TOUR['scenes'] if x['id'] == s['name'])
            measure(f"scene {s['name']}", ['node', 'scripts/comp.mjs', 'TourScene', '--props', props(sc), '--out', f"{PARTS}/{s['src']}.mp4"])
        else:
            page = s['name']; chunks = [(f, min(3, s['dur'] - f)) for f in range(0, int(s['dur'] + 0.99), 3) if s['dur'] - f > 0.01]
            for f, ln in chunks: map_job(page, f, int(ln) if ln == int(ln) else ln)
            lst = f'{PARTS}/_list.txt'
            open(lst, 'w').write(''.join(f"file 'map_{page}_{f:02d}.mp4'\n" for f, _ in chunks))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', f'{PARTS}/map_{page}.mp4'], check=True)
            for f, _ in chunks:
                for ext in ('.mp4', '.render.json'):
                    try: os.remove(f'{PARTS}/map_{page}_{f:02d}{ext}')
                    except FileNotFoundError: pass


def stills():
    tl = timeline(); sheets = []
    for sc in TOUR['scenes']:
        d = sc['frames'] / 30
        subprocess.run(['node', 'scripts/comp.mjs', 'TourScene', '--props', props(sc), '--sheet', f'1,{d / 2:.1f},{d - 0.6:.1f}', '--scale', '0.25'], check=True, capture_output=True)
        os.replace('out/sheets/TourScene.jpg', f"{OUT}/sheet_{sc['id']}.jpg"); sheets.append(f"{OUT}/sheet_{sc['id']}.jpg")
    for s in tl['segments']:
        if s['kind'] != 'map': continue
        ts = '1.2,3,5.8' if s['name'] == 'intro' else '0.5,2.5,4.8' if s['name'] == 'end' else '0.4,1.5,2.9'
        subprocess.run(['node', 'scripts/tour_map.mjs', 'sheet', ts], env={**os.environ, 'VIDEO': VIDEO, 'PAGE': s['name']}, check=True, capture_output=True)
        os.replace(f'{PARTS}/sheet.png', f"{OUT}/sheet_map_{s['name']}.png"); sheets.append(f"{OUT}/sheet_map_{s['name']}.png")
    from PIL import Image
    ims = [Image.open(p).convert('RGB') for p in sheets]; w = max(i.width for i in ims)
    ims = [i.resize((w, int(i.height * w / i.width))) for i in ims]
    cols = 2; rows = (len(ims) + 1) // 2; hh = max(i.height for i in ims)
    sheet = Image.new('RGB', (w * cols, hh * rows), 'black')
    for k, i in enumerate(ims): sheet.paste(i, ((k % cols) * w, (k // cols) * hh))
    sheet.thumbnail((2400, 4000)); sheet.save(f'{OUT}/stills.jpg', quality=82); print(f'{OUT}/stills.jpg')


def sound():
    sys.path.insert(0, 'scripts'); import tour_sound
    tl = timeline(); t0 = time.time()
    for line in tour_sound.build_mix(TOUR, tl, OUT, root='..'): print(line)
    print(f'sound: {time.time() - t0:.0f} s -> {OUT}/mix_raw.wav')


def assemble():
    tl = timeline(); segs, T = tl['segments'], tl['xfade']; ins, ch = [], []
    for i, s in enumerate(segs):
        ins += ['-i', f"{PARTS}/{s['src']}.mp4"]
        ch.append(f"[{i}:v]fps=30,scale=1080:1920,setsar=1,format=yuv420p,trim=duration={s['dur']},settb=AVTB,setpts=PTS-STARTPTS[v{i}]")
    prev = 'v0'
    for i in range(1, len(segs)):
        lab = f'x{i}' if i < len(segs) - 1 else 'vout'
        ch.append(f"[{prev}][v{i}]xfade=transition=fade:duration={T}:offset={segs[i]['start']:.4f}[{lab}]"); prev = lab
    tmp = f'{OUT}/_video.mp4'; final = f'{OUT}/{VIDEO}.mp4'; prev_ = f'{OUT}/{VIDEO}_preview.mp4'
    measure('join video', ['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(ch), '-map', '[vout]', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', tmp])
    m = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{OUT}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', m, re.S).group(0))
    ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000,aformat=channel_layouts=stereo"
    measure('add sound', ['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-i', f'{OUT}/mix_raw.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', ln, '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final])
    os.remove(tmp)
    measure('phone preview', ['ffmpeg', '-v', 'error', '-y', '-i', final, '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-maxrate', '3M', '-bufsize', '6M', '-c:a', 'copy', '-movflags', '+faststart', prev_])
    lu = subprocess.run(['ffmpeg', '-hide_banner', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(final, '|', ' '.join(re.findall(r'^\s+(I:\s+\S+ LUFS|Peak:\s+\S+ dBFS)', lu, re.M)))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', final, '-vf', 'fps=1/3.7,scale=150:-1,tile=10x2', '-frames:v', '1', f'{OUT}/strip.jpg'])
    print(f'{OUT}/strip.jpg')


if CMD == 'check': sys.exit(0 if check() else 1)
elif CMD == 'stills': stills()
elif CMD == 'sound': sound()
elif CMD == 'render': render(set(sys.argv[3:]) or None)
elif CMD == 'assemble': assemble()
elif CMD == 'all':
    if not check(): sys.exit(1)
    open(f'{OUT}/measure.txt', 'w').close(); t0 = time.time(); sound(); render(); assemble()
    print(f'ALL DONE in {(time.time() - t0) / 60:.1f} min')
else: print(__doc__); sys.exit(1)
