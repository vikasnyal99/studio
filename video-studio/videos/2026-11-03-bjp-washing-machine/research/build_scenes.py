import json
V = '/home/vikas/Desktop/studio/video-studio/videos/2026-11-03-bjp-washing-machine/'
DUR = 432.88

def m(t):  # original-recording second -> edited narration second
    if t < 125.80: return round(t, 2)
    if t < 126.90: return 125.80
    if t < 135.70: return round(t - 1.10, 2)
    if t < 136.84: return round(135.70 - 1.10, 2)
    return round(t - 2.24, 2)

IEcr = 'The Indian Express investigation, 3 April 2024 (via The News Minute)'
GODL = ' / Wikimedia Commons · GODL-India'
cr = {
 'himanta': "Photo: President's Secretariat" + GODL, 'ajit': "Photo: Prime Minister's Office" + GODL,
 'suvendu': "Photo: Vice President's Secretariat" + GODL, 'sarnaik': 'Photo: Pratap Sarnaik / Wikimedia Commons · CC0',
 'anna': 'Photo: ramesh_lalwani / Wikimedia Commons · CC BY 2.0', 'shinde': 'Photo: Real96kmaratha / Wikimedia Commons · CC BY-SA 4.0',
 'uddhav': 'Photo: Cxtnl / Wikimedia Commons · CC0', 'bombay_hc': 'Photo: Pinakpani / Wikimedia Commons · CC BY-SA 4.0',
 'lok_sabha': 'Photo: Ministry of Parliamentary Affairs' + GODL, 'cbi_bldg': 'Photo: Pulakit Singh / Wikimedia Commons · CC BY-SA 4.0',
 'ed_office': 'Photo: Sharadindu Bhattacharya / Wikimedia Commons · CC BY-SA 4.0',
}
vc = {  # fair-use news excerpts, credited on screen
 'v_mamata_in': 'Video: NDTV / YouTube (excerpt)', 'v_mamata_out': 'Video: NDTV / YouTube (excerpt)',
 'v_himanta_cbi': 'Video: The Arup Edit / YouTube (excerpt)', 'v_himanta_bjp': 'Video: Himanta Biswa Sarma / YouTube (excerpt)',
 'v_ajit_oath': 'Video: WION / YouTube (excerpt)', 'v_ajit_sign': 'Video: WION / YouTube (excerpt)',
 'v_sarnaik_raid': 'Video: India TV / YouTube (excerpt)', 'v_sarnaik_son': 'Video: India TV / YouTube (excerpt)',
 'v_narada_cash': 'Video: DD News / YouTube (excerpt) · Narada sting footage', 'v_suvendu_join': 'Video: CNN-News18 / YouTube (excerpt)',
 'v_mn_2325': 'Video: Mirror Now / YouTube (excerpt)', 'v_mn_cases': 'Video: Mirror Now / YouTube (excerpt)',
 'v_mn_closed': 'Video: Mirror Now / YouTube (excerpt)', 'v_mn_ajit': 'Video: Mirror Now / YouTube (excerpt)',
}

def clip(t, name, frm=0, cap=None, zoom=1.04, **k):
    s = {'t': t, 'type': 'clip', 'clip': name + '.mp4', 'from': frm, 'zoom': zoom, 'credit': vc.get(name, '')}
    if cap: s['cap'] = cap
    s.update(k); return s

def proof(t, name):
    return {'t': t, 'type': 'clip', 'clip': name + '.mp4', 'from': 0, 'zoom': 1.0}

# ---- scenes in ORIGINAL recording seconds ----
S = [
 # HOOK
 {'t': 0, 'type': 'photo', 'img': 'ed_office.jpg', 'move': 'in', 'cap': ['Corruption ke aarop', '<b>ED</b> aur <b>CBI</b>', 3.9], 'credit': cr['ed_office']},
 clip(5.2, 'v_sarnaik_son', 0, ['Raid · questioning', 'Agency <b>action</b>', 6.6]),
 clip(8.5, 'v_mn_ajit', 0, None),
 ('proof', 10.6, 'k_corrupt'),
 clip(13.1, 'v_ajit_sign', 0, ['Phir ek din', 'Party <b>switch</b>', 13.6]),
 ('proof', 17.4, 'k_phir'),
 clip(28.3, 'v_mamata_in', 0, ['Kolkata · 29 March 2023', '"Washing machine <b>BJP</b>"', 28.6]),
 ('washer', 32.9, 'wash_hook'),
 clip(39.6, 'v_mamata_out', 0, ['Kaale kapde andar', 'Safed <b>bahar</b>', 40.0]),
 {'t': 43.0, 'type': 'balance', 'label': 'Sach kya hai?', 'left': ['megaphone', 'Propaganda?', 43.3], 'right': ['file-text', 'Documented cases', 45.9], 'tilt': [[44.5, -6], [46.6, 9]], 'under': ['Aaj ki <b>case files</b>', 49.8]},
 # IE REPORT
 {'t': 53.3, 'type': 'card', 'img': 'shot_tnm_23.png', 'chip': 'The News Minute · 3 April 2024', 'cap': ['The Indian Express investigation', '<b>April 2024</b>', 56.1]},
 clip(60.8, 'v_mn_2325', 0, None, 1.0),
 {'t': 67.0, 'type': 'icons', 'bg': 'cbi_bldg.jpg', 'label': 'Central agencies ki jaanch', 'tiles': [['search', 'CBI', 67.4], ['briefcase', 'ED', 68.0], ['banknote', 'Income Tax', 68.6]], 'under': ['Corruption <b>investigations</b>', 69.8]},
 ('proof', 71.8, 'd_25'),
 clip(86.9, 'v_mn_cases', 0, None, 1.0),
 # HIMANTA
 {'t': 95.4, 'type': 'title', 'label': 'Case 01 · Assam', 'title': 'Hua kya tha?', 'size': 120, 'at': 95.6, 'dur': 0.7, 'pop': True, 'bg': 'himanta.jpg'},
 {'t': 98.9, 'type': 'person', 'bg': 'cbi_bldg.jpg', 'img': 'himanta.jpg', 'name': 'Himanta Biswa Sarma', 'role': 'Assam ke Chief Minister', 'at': 99.6, 'cap': ['2014', 'Tab <b>Congress</b> mein', 105.4], 'credit': cr['himanta'] + ' · ' + cr['cbi_bldg']},
 clip(107.9, 'v_himanta_cbi', 0, ['Saradha chit fund case', 'CBI office <b>pahunche</b> (file)', 108.2]),
 {'t': 112.2, 'type': 'timeline', 'label': 'Himanta Biswa Sarma · Saradha', 'events': [['Aug 2014', 'CBI raid', 112.6], ['Nov 2014', 'CBI questioning', 116.3]]},
 {'t': 119.4, 'type': 'icons', 'label': 'Saradha chit fund scam', 'bg': 'cbi_bldg.jpg', 'tiles': [['users', 'Aam investors', 120.3], ['trending-down', 'Paisa doob gaya', 121.5], ['file-text', 'Irregularities', 122.5]]},
 clip(125.0, 'v_himanta_bjp', 0, ['August 2015', '<b>BJP</b> mein shaamil', 127.0]),
 {'t': 130.1, 'type': 'card', 'img': 'shot_nen_himanta.png', 'chip': 'Northeast Now · 4 February 2019'},
 {'t': 134.0, 'type': 'card', 'img': 'shot_mp_sarma.png', 'chip': 'Millennium Post · 5 February 2019', 'cap': ['IE, April 2024', 'Koi <b>notable progress</b> nahi', 136.9]},
 {'t': 139.3, 'type': 'balance', 'label': 'Ek baat clear', 'left': ['clock', 'Progress nahi', 141.2], 'right': ['gavel', 'Acquittal nahi', 142.8], 'tilt': [[142.0, -6], [143.5, 0]], 'under': ['Par <b>timeline</b> par debate', 144.2]},
 # AJIT PAWAR
 {'t': 147.4, 'type': 'person', 'bg': 'bombay_hc.jpg', 'img': 'ajit.jpg', 'name': 'Ajit Pawar', 'role': 'NCP · Maharashtra', 'at': 149.4, 'cap': ['Maharashtra State Co-op Bank', 'MSC Bank <b>case</b>', 151.0], 'credit': cr['ajit'] + ' · ' + cr['bombay_hc']},
 {'t': 154.5, 'type': 'chain', 'label': 'Aarop kya the?', 'nodes': [['Co-op bank loans', 155.0], ['Sugar factories', 156.8], ['Recovery · auction · sale', 159.4]]},
 {'t': 162.6, 'type': 'timeline', 'label': 'Ajit Pawar · MSC Bank case', 'events': [['Aug 2019', 'HC ke baad EOW FIR', 163.0], ['2020', 'EOW closure report', 173.4], ['2022', 'Govt badli: aage jaanch', 177.2]]},
 clip(183.5, 'v_ajit_oath', 0, ['2 July 2023', 'NDA govt mein <b>Deputy CM</b>', 184.6]),
 {'t': 191.7, 'type': 'timeline', 'label': 'Ajit Pawar · aage kya hua', 'events': [['Jul 2023', 'Deputy CM', 191.9], ['Jan 2024', 'EOW: dobara closure', 192.9, True], ['Feb 2026', 'Court: closure accept', 195.6]]},
 {'t': 196.4, 'type': 'card', 'img': 'shot_fpj_mscb.png', 'chip': 'Free Press Journal · 27 February 2026', 'cap': ['27 Feb 2026 · Special court', 'Closure report <b>accept</b>', 197.6]},
 {'t': 203.0, 'type': 'person', 'img': 'anna.jpg', 'bg': 'bombay_hc.jpg', 'name': 'Anna Hazare', 'role': 'Protest petition: reject', 'at': 203.4, 'credit': cr['anna']},
 {'t': 208.3, 'type': 'balance', 'label': 'Important distinction', 'left': ['gavel', 'Judicial decision', 210.2], 'right': ['link', 'Political timeline', 216.4], 'tilt': [[213.0, -7], [217.0, 6]], 'under': ['<b>Washing machine</b> debate ko fuel', 218.6]},
 # SARNAIK
 {'t': 221.9, 'type': 'person', 'bg': 'ed_office.jpg', 'img': 'sarnaik.jpg', 'name': 'Pratap Sarnaik', 'role': 'Shiv Sena MLA · Thane', 'at': 222.4, 'credit': cr['sarnaik'] + ' · ' + cr['ed_office']},
 clip(224.3, 'v_sarnaik_raid', 2, ['24 November 2020', 'ED <b>raid</b>', 225.0]),
 {'t': 228.2, 'type': 'card', 'img': 'shot_hit_sarnaik_raid.png', 'chip': 'The Hitavada · 25 November 2020', 'cap': ['Security services company', 'Money laundering <b>case</b>', 230.0]},
 {'t': 234.2, 'type': 'card', 'img': 'shot_fpj_sarnaik_letter.png', 'chip': 'Free Press Journal · 20 June 2021', 'cap': ['June 2021 · Uddhav ko letter', 'BJP se <b>reconciliation</b>', 240.4]},
 {'t': 245.3, 'type': 'collage', 'imgs': [['uddhav.jpg', 245.5], ['shinde.jpg', 248.0]], 'cap': ['2022 · Shiv Sena split', '<b>Shinde</b> camp + BJP govt', 249.0], 'credit': cr['uddhav'] + ' · ' + cr['shinde']},
 {'t': 255.1, 'type': 'timeline', 'label': 'Pratap Sarnaik · timeline', 'events': [['Nov 2020', 'ED raid', 255.4], ['Jun 2021', 'Letter to Uddhav', 256.6], ['Jun 2022', 'Shinde camp', 257.6], ['Sep 2022', 'EOW closure accept', 258.6, True]]},
 # SUVENDU
 {'t': 267.3, 'type': 'person', 'bg': 'lok_sabha.jpg', 'img': 'suvendu.jpg', 'name': 'Suvendu Adhikari', 'role': 'Pehle TMC · ab BJP', 'at': 267.8, 'cap': ['Bengal', 'Narada <b>sting</b> case', 273.9], 'credit': cr['suvendu'] + ' · ' + cr['lok_sabha']},
 clip(276.4, 'v_narada_cash', 0, ['Narada sting (2016 mein saamne aaya)', 'Camera par <b>cash</b>?', 277.0]),
 {'t': 285.4, 'type': 'timeline', 'label': 'Suvendu Adhikari · Narada', 'events': [['2017', 'CBI FIR', 285.6], ['Aug 2019', 'Speaker se sanction maanga', 287.7]]},
 clip(296.0, 'v_suvendu_join', 0, ['19 December 2020 · Midnapore', 'Amit Shah ki rally mein <b>BJP</b>', 296.3]),
 {'t': 299.7, 'type': 'card', 'img': 'shot_fpj_suvendu.png', 'chip': 'Free Press Journal · 19 December 2020', 'cap': ['IE, April 2024', 'Sanction <b>pending</b>', 302.6]},
 {'t': 305.4, 'type': 'pills', 'bg': 'lok_sabha.jpg', 'label': 'Toh status kya?', 'pills': [['Case open', 305.6], ['Sawaal bhi', 307.6]], 'join': '+'},
 # OTHER SIDE
 {'t': 310.5, 'type': 'title', 'label': 'Doosra paksh', 'title': 'Agencies ka jawab', 'size': 110, 'at': 310.8, 'dur': 0.7, 'pop': True, 'bg': 'cbi_bldg.jpg'},
 {'t': 316.5, 'type': 'icons', 'bg': 'cbi_bldg.jpg', 'label': 'CBI officials (Indian Express ko)', 'tiles': [['search', 'Evidence', 318.6], ['gavel', 'Tabhi action', 321.0]], 'join': '→'},
 {'t': 323.4, 'type': 'icons', 'bg': 'ed_office.jpg', 'label': 'ED officials', 'tiles': [['file-text', 'FIR / scheduled offence', 328.2], ['briefcase', 'Phir PMLA case', 330.0]], 'join': '→'},
 {'t': 333.1, 'type': 'balance', 'label': 'Aur ye bhi sach', 'left': ['refresh-cw', 'Party badli', 335.0], 'right': ['scale', 'Innocent nahi', 336.5], 'tilt': [[336.8, 0]]},
 {'t': 339.5, 'type': 'pills', 'bg': 'cbi_bldg.jpg', 'label': 'Har leader ko clean chit nahi', 'pills': [['Y.S. Chowdary · TDP', 345.0], ['Jyoti Mirdha · Congress', 346.2]], 'under': ['Inke case mein <b>let-up</b> ka saboot nahi', 348.6]},
 ('proof', 350.2, 'd_95'),
 {'t': 364.0, 'type': 'icons', 'bg': 'ed_office.jpg', 'label': 'ED ka jawab', 'tiles': [['ban', 'Political bias: reject', 364.4], ['scale', 'Evidence + legal process', 366.8]], 'join': '+'},
 # PATTERN
 ('washer', 370.1, 'wash_recap'),
 ('proof', 380.4, 'k_questions'),
 {'t': 401.2, 'type': 'icons', 'label': 'Jawab kahan se milega?', 'tiles': [['search', 'Transparent investigation', 403.3], ['book-open', 'Court records', 406.0], ['scale', 'Consistent action', 407.1]], 'bg': 'bombay_hc.jpg'},
 {'t': 409.0, 'type': 'pills', 'bg': 'lok_sabha.jpg', 'label': 'Democracy mein sabse zaroori', 'pills': [['BJP', 411.6], ['Congress', 413.3], ['TMC', 413.8], ['Koi bhi party', 415.0]], 'under': ['Kanoon <b>sab ke liye ek</b>', 417.4]},
 {'t': 422.0, 'type': 'balance', 'label': 'Investigation sab ki', 'left': ['flag', 'Opposition', 422.3], 'right': ['landmark', 'Ruling party', 424.9], 'tilt': [[425.5, 0]], 'under': ['Innocent ko <b>court</b> se relief', 427.5]},
 {'t': 431.0, 'type': 'title', 'label': 'Kanoon ki nazar mein', 'title': 'Party ka colour nahi, <b>evidence</b> ka weight', 'size': 82, 'at': 431.3, 'dur': 1.2, 'bg': 'bombay_hc.jpg'},
]

scenes = []
for s in S:
    if isinstance(s, tuple):
        kind, t, name = s
        scenes.append(proof(t, name) if kind == 'proof' else {'t': t, 'type': 'clip', 'clip': name + '.mp4', 'from': 0, 'zoom': 1.0, 'credit': 'Animation · photos: GODL-India (Wikimedia Commons)'})
    else:
        scenes.append(s)

def mapall(o):
    if isinstance(o, dict):
        return {k: (m(v) if k in ('t', 'at') and isinstance(v, (int, float)) else mapall(v)) for k, v in o.items()}
    if isinstance(o, list):
        # [text, at] / [icon, words, at] / events [date, words, at, gold] / cap [label, line, at]
        out = []
        for x in o:
            if isinstance(x, (int, float)) and not isinstance(x, bool) and x > 2 and len(o) <= 4 and any(isinstance(y, str) for y in o):
                out.append(m(x))
            else:
                out.append(mapall(x))
        return out
    return o

scenes = [mapall(s) for s in scenes]
# tilt pairs are [[at, deg]] -> map the first element only
for s in scenes:
    if 'tilt' in s:
        s['tilt'] = [[m(a), d] for a, d in [(x[0], x[1]) for x in s['tilt']]]
scenes[0]['t'] = 0
spec = json.load(open(V + 'scenes.json'))
spec['voice'] = 'videos/2026-11-03-bjp-washing-machine/raw/narration_final.wav'
spec['duration'] = DUR
spec['music'] = [{'file': 'library/music/Interloper.mp3', 'from': 0, 'to': DUR, 'below_voice_db': 4}]
spec['duck'] = {'db': 6}
spec['scenes'] = scenes
json.dump(spec, open(V + 'scenes.json', 'w'), ensure_ascii=False, indent=1)

# ---- proof shots (durations from the edited timeline) ----
ts = [s['t'] for s in scenes] + [DUR]
def dur_of(name):
    for i, s in enumerate(scenes):
        if s.get('clip') == name + '.mp4': return round(ts[i + 1] - ts[i], 2), ts[i]
def rel(x, t0): return round(m(x) - t0, 2)
P = {}
d, t0 = dur_of('k_corrupt')
P['k_corrupt'] = {'kind': 'kinetic', 'dur': d, 'bg': 'lok_sabha.jpg', 'lines': [{'text': 'BJP:', 'at': 0.1, 'size': 80}, {'text': '"CORRUPT!"', 'at': 0.5, 'size': 190, 'c': 'red', 'hit': True}]}
d, t0 = dur_of('k_phir')
P['k_phir'] = {'kind': 'kinetic', 'dur': d, 'bg': 'cbi_bldg.jpg', 'lines': [
    {'text': 'PHIR KYA HOTA HAI?', 'at': 0.1, 'size': 96},
    {'text': 'INVESTIGATION SLOW', 'at': rel(19.6, t0), 'size': 110, 'c': 'gold', 'hit': True},
    {'text': 'CLOSURE REPORT', 'at': rel(21.6, t0), 'size': 110, 'c': 'gold', 'hit': True},
    {'text': 'HEADLINES SE GAYAB', 'at': rel(24.6, t0), 'size': 110, 'c': 'red', 'hit': True}]}
d, t0 = dur_of('d_25')
P['d_25'] = {'kind': 'donut', 'dur': d, 'title': 'BJP mein aaye 25 leaders · since 2014', 'total': '23/25', 'sub': 'ko kisi form mein relief',
    'slices': [{'label': 'Case closed: 3', 'v': 3, 'c': 'red', 'at': rel(76.8, t0)}, {'label': 'Stalled / cold storage: 20', 'v': 20, 'c': 'amber', 'at': rel(78.6, t0)},
               {'label': 'Jaanch jaari: 2', 'v': 2, 'c': 'green', 'at': rel(82.2, t0)}], 'credit': IEcr, 'unit': ''}
d, t0 = dur_of('d_95')
P['d_95'] = {'kind': 'donut', 'dur': d, 'title': 'ED ke radar par 121 bade politicians · 2014–Sep 2022', 'total': '95%', 'sub': 'opposition se',
    'slices': [{'label': 'Opposition: 115', 'v': 115, 'c': 'red', 'at': rel(357.5, t0)}, {'label': 'Baaki: 6', 'v': 6, 'c': 'green', 'at': rel(359.0, t0)}],
    'unit': '', 'credit': 'The Indian Express investigation, September 2022 (as reported by NewsClick, The Wire) · ED ne bias ke aarop reject kiye'}
d, t0 = dur_of('k_questions')
P['k_questions'] = {'kind': 'kinetic', 'dur': d, 'bg': 'bombay_hc.jpg', 'lines': [
    {'text': 'PARTY BADLI →', 'at': 0.1, 'size': 90}, {'text': 'JAANCH KI SPEED BADLI?', 'at': rel(384.6, t0), 'size': 100, 'c': 'gold', 'hit': True},
    {'text': 'COINCIDENCE?', 'at': rel(387.8, t0), 'size': 120, 'hit': True},
    {'text': 'NAYA EVIDENCE?', 'at': rel(390.0, t0), 'size': 110, 'hit': True},
    {'text': 'YA INFLUENCE?', 'at': rel(395.6, t0), 'size': 130, 'c': 'red', 'hit': True}]}
json.dump({'shots': P}, open(V + 'proofs.json', 'w'), ensure_ascii=False, indent=1)
for s in scenes:
    if s.get('clip', '').startswith(('wash', 'p_')):
        i = scenes.index(s); print(s['clip'], s['t'], round(ts[i + 1] - s['t'], 2))
print(len(scenes), 'scenes')
