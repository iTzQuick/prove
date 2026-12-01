# Rebuilds src/torino-data.js from real OpenStreetMap data (every building footprint, every street, squares,
# parks, the Po), on top of the street plan in streets.py (kept for the outer areas and as a fallback).
# Input: a JSON dump of the OSM API "map" calls over the centre, as written by the browser download
# (origin 7.66 E / 45.05 N, coordinates in 1e-6 degrees): tools/torino/data/torino_osm.json.
# Usage: python3 tools/torino/osm.py [path/to/torino_osm.json]
import json, math, os, random, sys
from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, Point, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, polygonize, linemerge
from shapely.prepared import prep
from shapely.strtree import STRtree
sys.path.insert(0, os.path.dirname(__file__))
from blocks import river_poly
from streets import PO_WEST, PO_EAST, AREA, EAST_BUILT
import export as EX  # zones, palettes, arcade areas

HERE = os.path.dirname(__file__)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'data', 'torino_osm.json.gz')
R = lambda x: round(x, 1)
LON0, LAT0 = 7.686713, 45.070225          # Piazza Castello, same origin as the street plan
KX, KN = 78750.46084268531, 111134.32629865488
TH = math.radians(26.5); CT, ST = math.cos(TH), math.sin(TH)


def uv_of(lon, lat):
    x, n = (lon - LON0) * KX, (lat - LAT0) * KN
    return (x * CT - n * ST, x * ST + n * CT)


import gzip
d = json.load(gzip.open(SRC) if SRC.endswith('.gz') else open(SRC))
ox, oy, sc = d['origin'][0], d['origin'][1], d['scale']
NODE = {int(k): uv_of(v[0] / sc + ox, v[1] / sc + oy) for k, v in d['nodes'].items()}
WAYS = {w[0]: (w[1], w[2] or {}) for w in d['ways']}
RELS = [(r[0], r[1], r[2] or {}) for r in d['rels']]


def coords(nds):
    return [NODE[n] for n in nds if n in NODE]


def way_poly(nds):
    c = coords(nds)
    if len(c) < 4 or nds[0] != nds[-1]: return None
    p = Polygon(c).buffer(0)
    return p if not p.is_empty else None


def rel_poly(members):
    outer, inner = [], []
    for ty, ref, role in members:
        if ty != 'w' or ref not in WAYS: continue
        c = coords(WAYS[ref][0])
        if len(c) < 2: continue
        (inner if role == 'inner' else outer).append(LineString(c))
    if not outer: return None
    o = unary_union(list(polygonize(linemerge(outer) if len(outer) > 1 else outer)))
    if o.is_empty: return None
    if inner:
        i = unary_union(list(polygonize(linemerge(inner) if len(inner) > 1 else inner)))
        o = o.difference(i)
    return o.buffer(0)


def parts(g):
    if g is None or g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon)]


# ------------------------------------------------------------------ the land the city stands on
area = Polygon(AREA)
west = Polygon([(-1330, -1150)] + PO_WEST[1:-1] + [(-1330, 810)]).buffer(0)
land_built = area.intersection(unary_union([west, Polygon(EAST_BUILT).buffer(0)]))

# River Po from OSM water areas, joined to the drawn river outside the mapped area.
water = []
for wid, (nds, t) in WAYS.items():
    if t.get('natural') == 'water' or t.get('waterway') == 'riverbank' or t.get('landuse') == 'basin':
        water += parts(way_poly(nds))
for rid, mem, t in RELS:
    if t.get('natural') == 'water' or t.get('waterway') == 'riverbank':
        water += parts(rel_poly(mem))
mine = river_poly()
osm_river = unary_union([w for w in water if w.area > 5000 and w.intersects(mine)]).intersection(area)
if osm_river.area > 0.6 * mine.intersection(area).area:
    river = unary_union([osm_river, mine.difference(area.buffer(-2))]).buffer(0.5).buffer(-0.5)
    print('Po da OSM:', round(osm_river.area / 1e4, 1), 'ha')
else:
    river = mine
    print('Po: tracciato disegnato (OSM incompleto)')
if isinstance(river, MultiPolygon): river = max(river.geoms, key=lambda g: g.area)
land = land_built.difference(river)
LAND = prep(land)

# ------------------------------------------------------------------ landmarks: OSM footprints matched by name
LANDMARK_NAMES = {
    'Palazzo Reale': 'reale', 'Manica Nuova di Palazzo Reale': 'reale', 'Chiesa di San Lorenzo': 'reale',
    'Cattedrale di San Giovanni Battista': 'duomo', 'Cappella della Sindone': 'duomo',
    'Palazzo Carignano': 'carignano', 'Teatro Regio': 'regio', 'Torino Porta Nuova': 'portanuova',
    'Santuario della Consolata': 'consolata',
    # Rebuilt by hand in torino.js: the OSM footprint is dropped.
    'Mole Antonelliana': 'x_mole', 'Palazzo Madama': 'x_madama', 'Chiesa della Gran Madre di Dio': 'x_granmadre',
    'Chiesa di San Carlo Borromeo': 'x_sancarlo', 'Chiesa di Santa Cristina': 'x_sancarlo', 'Porta Palatina': 'x_palatina',
    'Convento Monte dei Cappuccini': 'x_cappuccini', 'Mastio della Cittadella': 'x_cittadella',
}
LM_COLOR = {'reale': '#d4bf9f', 'duomo': '#ebe6dc', 'carignano': '#a6593c', 'regio': '#9b6f58', 'portanuova': '#d2c0a4', 'consolata': '#dcc9a8'}
LM_ROOF = {'reale': '#5e6168', 'duomo': '#7b6e66', 'carignano': '#6c6c6c', 'regio': '#5f5550', 'portanuova': '#6d6966', 'consolata': '#7c6a5f'}
LM_H = {'reale': 25, 'duomo': 21, 'carignano': 24, 'regio': 22, 'portanuova': 21, 'consolata': 18}
landmarks = {}
centroids = {}

# ------------------------------------------------------------------ buildings
SKIP = {'roof', 'construction', 'ruins', 'collapsed', 'proposed', 'demolished', 'no'}
LOW = {'garage', 'garages', 'shed', 'kiosk', 'service', 'hut', 'carport', 'toilets', 'cabin', 'container', 'transformer_tower'}
CHURCH = {'church', 'cathedral', 'chapel', 'basilica'}
blds = []
rel_members = set()
for rid, mem, t in RELS:
    if t.get('building') and t.get('building') not in SKIP:
        g = rel_poly(mem)
        for p in parts(g): blds.append((p, t, rid))
        for ty, ref, role in mem:
            if ty == 'w': rel_members.add(ref)
for wid, (nds, t) in WAYS.items():
    b = t.get('building')
    if not b or b in SKIP: continue
    if wid in rel_members and not t.get('name'): continue
    for p in parts(way_poly(nds)): blds.append((p, t, wid))
print(len(blds), 'edifici OSM')


def num(s):
    try: return float(str(s).replace(',', '.').split()[0].rstrip('m'))
    except Exception: return None


def height(t, z, rnd):
    h = num(t.get('height'))
    if h and 2 < h < 200: return h
    lv = num(t.get('building:levels'))
    if lv and 0 < lv < 40: return 1.4 + lv * 3.3 + (1.0 if lv >= 3 else 0)
    b = t.get('building')
    if b in LOW: return 3.6
    if b in CHURCH: return 17 + rnd.uniform(0, 5)
    lo, hi = EX.ZH[z]
    return 4.6 + 3.3 * round((rnd.uniform(lo, hi) - 4.6) / 3.3)


def inset_ring(cs, dd):
    """Miter offset of a ring towards the building's inside (shapely orient: exterior CCW, holes CW)."""
    n = len(cs); out = []
    for i in range(n):
        p, v, q = cs[i - 1], cs[i], cs[(i + 1) % n]
        e1 = (v[0] - p[0], v[1] - p[1]); l1 = math.hypot(*e1)
        e2 = (q[0] - v[0], q[1] - v[1]); l2 = math.hypot(*e2)
        if l1 < 1e-6 or l2 < 1e-6: return None
        n1 = (-e1[1] / l1, e1[0] / l1); n2 = (-e2[1] / l2, e2[0] / l2)
        b = (n1[0] + n2[0], n1[1] + n2[1]); lb = math.hypot(*b)
        if lb < 1e-6: return None
        b = (b[0] / lb, b[1] / lb)
        cosa = b[0] * n1[0] + b[1] * n1[1]
        if cosa < 0.3: return None
        k = dd / cosa
        out.append((v[0] + b[0] * k, v[1] + b[1] * k))
    return out


def hip_roof(p):
    """Inset rings for a hip roof, or None (flat roof)."""
    minw = 2 * p.area / max(p.length, 1)  # ~ half the typical width
    for dd in (min(5.5, minw * 0.9), min(3.5, minw * 0.6), min(2.0, minw * 0.4)):
        if dd < 1.2: continue
        rings = [list(p.exterior.coords)[:-1]] + [list(h.coords)[:-1] for h in p.interiors]
        ins = [inset_ring(r, dd) for r in rings]
        if any(r is None for r in ins): continue
        try:
            q = Polygon(ins[0], ins[1:])
        except Exception:
            continue
        if not q.is_valid or q.area < 0.08 * p.area or not p.buffer(0.01).contains(q): continue
        if abs(q.area - p.buffer(-dd, join_style=2).area) > 0.12 * p.area: continue
        return dd, ins
    return None


def flat(cs, flip=False):
    return [v for x, y in cs for v in (R(x), R(-y))]


houses = []
rnd = random.Random(1706)
centre_zone = EX.zone
seen = []
for p, t, oid in blds:
    c = p.representative_point()
    if not LAND.contains(c): continue
    name = t.get('name', '')
    key = LANDMARK_NAMES.get(name)
    if name == 'Palazzo Chiablese' and c.x > 0: key = None
    if name == 'Torre Littoria' and c.y < -90: key = None
    if name == 'Torre Littoria': key = 'x_littoria'
    if key:
        centroids.setdefault(key, []).append((p.centroid.x, p.centroid.y, p.area))
        if key.startswith('x_'): continue
    p = orient(p.simplify(0.3).buffer(0), 1.0)
    if p.is_empty or not isinstance(p, Polygon) or p.area < 12: continue
    z = centre_zone(c.x, c.y)
    rr = random.Random(oid)
    h = LM_H[key] if key else height(t, z, rr)
    col = LM_COLOR[key] if key else EX.PAL[rr.choice(EX.ZCOL[z])]
    if not key and t.get('building') in CHURCH: col = '#e6dccb'
    roofc = LM_ROOF[key] if key else EX.ROOF[rr.choice([0, 0, 0, 1, 3, 4] if z != 'centro' else [0, 0, 1, 2, 3])]
    hip = hip_roof(p) if p.area > 40 and t.get('roof:shape') != 'flat' and t.get('building') not in LOW else None
    rings = [flat(list(p.exterior.coords)[:-1])] + [flat(list(h_.coords)[:-1]) for h_ in p.interiors]
    rec = {'h': R(h), 'c': col, 'r': roofc, 'a': EX.edge_flags(p, p.buffer(0.01)), 'g': rings}
    if hip: rec['rise'] = R(min(4.5, hip[0] * 0.6)); rec['in'] = [flat(r) for r in hip[1]]
    if t.get('building') in LOW: rec['s'] = 1  # no shop fronts on garages and sheds
    if key: landmarks.setdefault(key, []).append(rec)
    else: houses.append(rec)
print(len(houses), 'case,', {k: len(v) for k, v in landmarks.items()}, 'pezzi di monumenti')
print('centri monumenti:', {k: (round(sum(a[0] * a[2] for a in v) / sum(a[2] for a in v)), round(sum(a[1] * a[2] for a in v) / sum(a[2] for a in v))) for k, v in centroids.items()})

# Arcades: only street fronts (not fronts against a neighbour).
allb = unary_union([Polygon([(r['g'][0][i], -r['g'][0][i + 1]) for i in range(0, len(r['g'][0]), 2)]).buffer(0) for r in houses])
ALLB = prep(allb.buffer(0.8))
for r in houses:
    if not r['a']: continue
    g = r['g'][0]; n = len(g) // 2; m = 0
    for i in range(n):
        if not (r['a'] >> i) & 1: continue
        x0, y0, x1, y1 = g[2 * i], -g[2 * i + 1], g[(2 * i + 2) % (2 * n)], -g[(2 * i + 3) % (2 * n)]
        L = math.hypot(x1 - x0, y1 - y0)
        if L < 5: continue
        nx, ny = (y1 - y0) / L, -(x1 - x0) / L
        if not ALLB.contains(Point((x0 + x1) / 2 + nx * 3, (y0 + y1) / 2 + ny * 3)): m |= 1 << i
    r['a'] = m

# ------------------------------------------------------------------ streets, squares, parks
CAR = {'motorway': 7.5, 'trunk': 7.5, 'primary': 7, 'secondary': 6, 'tertiary': 5, 'unclassified': 4, 'residential': 4,
       'living_street': 3.5, 'service': 2.8, 'primary_link': 4, 'secondary_link': 4, 'tertiary_link': 3.5}
roads, road_lines, trams = [], [], []
squares, greens = [], []
for wid, (nds, t) in WAYS.items():
    hw = t.get('highway')
    c = coords(nds)
    if len(c) < 2: continue
    if hw in CAR and t.get('area') != 'yes' and t.get('tunnel') not in ('yes', 'building_passage'):
        half = CAR[hw]
        w = num(t.get('width')); lanes = num(t.get('lanes'))
        if w and 3 < w < 40: half = w / 2
        elif lanes and 0 < lanes < 8: half = max(half, lanes * 1.65 + (0.6 if t.get('oneway') != 'yes' else 0.3))
        ln = LineString(c)
        roads.append(ln.buffer(half, cap_style=1, join_style=2))
        if hw not in ('service',): road_lines.append((ln, half, hw, wid))
    if t.get('railway') == 'tram' and t.get('tunnel') != 'yes':
        trams.append([v for x, y in c for v in (R(x), R(-y))])
    if (hw in ('pedestrian', 'footway') and t.get('area') == 'yes') or t.get('area:highway') in ('pedestrian', 'footway') or t.get('place') == 'square':
        squares += parts(way_poly(nds))
    if t.get('leisure') in ('park', 'garden', 'playground', 'pitch') or t.get('landuse') in ('grass', 'village_green', 'recreation_ground', 'meadow', 'cemetery') or t.get('natural') in ('wood', 'scrub', 'grassland'):
        greens += parts(way_poly(nds))
for rid, mem, t in RELS:
    if t.get('place') == 'square' or t.get('area:highway') == 'pedestrian' or (t.get('highway') == 'pedestrian'):
        squares += parts(rel_poly(mem))
    if t.get('leisure') in ('park', 'garden') or t.get('landuse') in ('grass', 'village_green', 'recreation_ground'):
        greens += parts(rel_poly(mem))
road = unary_union(roads).intersection(land)
footprint = allb
sidewalk = land.difference(road)
sq = unary_union(squares).intersection(land).difference(road)
gr = unary_union(greens).intersection(land).difference(road)
print('strade', round(road.area / 1e4), 'ha; piazze', round(sq.area / 1e4), 'ha; verde', round(gr.area / 1e4), 'ha')


def rings(g, simp=0.3, minarea=8):
    out = []
    for p in parts(g):
        p = orient(p.simplify(simp).buffer(0), 1.0) if simp else orient(p, 1.0)
        for q in parts(p):
            if q.area < minarea: continue
            out.append([flat(list(q.exterior.coords)[:-1])] + [flat(list(h.coords)[:-1]) for h in q.interiors if Polygon(h).area > 2])
    return out


# ------------------------------------------------------------------ parked cars and street lamps along real kerbs
SQ = prep(unary_union([sq, gr]).buffer(9))  # no parking on or right next to squares and gardens
BLD = prep(allb.buffer(0.4))
ROADP = prep(road)
lines_tree = STRtree([l for l, _, _, _ in road_lines])
cars, lamps = [], []
rc = random.Random(5)
for ln, half, hw, wid in road_lines:
    L = ln.length
    if L < 14: continue
    park = hw in ('residential', 'unclassified', 'tertiary', 'secondary', 'living_street') and half >= 3.5
    s = 7.0
    while s < L - 7:
        p0 = ln.interpolate(s); p1 = ln.interpolate(min(L, s + 1))
        dx, dy = p1.x - p0.x, p1.y - p0.y; l = math.hypot(dx, dy) or 1; dx, dy = dx / l, dy / l
        nx, ny = -dy, dx
        near = [j for j in lines_tree.query(p0.buffer(half + 6)) if lines_tree.geometries[j].distance(p0) < half + 5 and lines_tree.geometries[j] is not ln]
        if not near:
            for side in (1, -1):
                if park and rc.random() < 0.78:
                    cx, cy = p0.x + nx * side * (half - 1.1), p0.y + ny * side * (half - 1.1)
                    q = Point(cx, cy)
                    if LAND.contains(q) and not BLD.contains(q) and not SQ.contains(q):
                        cars.append([R(cx), R(-cy), round(-math.atan2(-dy, dx), 2), rc.randrange(12), round(3.8 + rc.random() * 0.9, 1)])
        s += 5.6 + rc.random() * 0.7
    s = 12.0; side = 1
    while s < L - 6:
        p0 = ln.interpolate(s); p1 = ln.interpolate(min(L, s + 1))
        dx, dy = p1.x - p0.x, p1.y - p0.y; l = math.hypot(dx, dy) or 1; dx, dy = dx / l, dy / l
        for sd in ((1, -1) if half >= 6 else (side,)):
            cx, cy = p0.x - dy * sd * (half + 0.7), p0.y + dx * sd * (half + 0.7)
            q = Point(cx, cy)
            if LAND.contains(q) and not BLD.contains(q) and not ROADP.contains(q):
                lamps.append([R(cx), R(-cy), round(dy * sd, 2), round(dx * sd, 2)])  # x, z, arm direction towards the road (x, z)
        side = -side; s += 28 if half >= 6 else 32
print(len(cars), 'auto,', len(lamps), 'lampioni,', len(trams), 'binari tram')

# ------------------------------------------------------------------ keep the rest of the old data, replace the city
EX.main()  # the street-plan version first: trees, extended river and the drawn banks come from it
src = open(os.path.join(ROOT, 'src', 'torino-data.js')).read()
old = json.loads(src[src.index('TORINO_DATA = ') + 14:src.rindex('}') + 1])
TREES = prep(allb.buffer(0.6))
trees = [t for t in old['trees'] if not TREES.contains(Point(t[0], -t[1]))]
river_full = unary_union([Polygon([(x, -z) for x, z in old['river']]).difference(area), river]).buffer(0.3).buffer(-0.3)
if isinstance(river_full, MultiPolygon): river_full = max(river_full.geoms, key=lambda g: g.area)
river_full = orient(river_full.simplify(0.8), 1.0)
riv_o = orient(river.simplify(0.8), 1.0)
data = {
    'osm': True,
    'houses': houses,
    'landmarks': landmarks,
    'ground': rings(land, 0.3, 50),
    'sidewalks': rings(sidewalk, 0.3, 4),
    'piazze': rings(sq, 0.3, 30),
    'gardens': rings(gr, 0.3, 30),
    'courts': [],
    'area': old['area'], 'poWest': old['poWest'], 'poEast': old['poEast'], 'vittorio': old['vittorio'],
    'river': [[R(x), R(-y)] for x, y in list(river_full.exterior.coords)[:-1]],
    'bank': [flat(list(riv_o.exterior.coords)[:-1])],
    'trees': trees, 'cars': cars, 'lamps': lamps, 'trams': trams,
    'streets': [],
}
out = os.path.join(ROOT, 'src', 'torino-data.js')
with open(out, 'w') as f:
    f.write('// Generated by tools/torino/osm.py from OpenStreetMap (© OpenStreetMap contributors, ODbL), the Comune di Torino\n')
    f.write('// tree census and the street plan in tools/torino/streets.py. Do not edit.\n')
    f.write('// houses: {h height, c colour, r roof colour, a arcade edge mask, g rings [outer, ...holes] as flat x,z, rise + in: hip roof}\n')
    f.write('export const TORINO_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print(out, round(os.path.getsize(out) / 1024), 'KB')
