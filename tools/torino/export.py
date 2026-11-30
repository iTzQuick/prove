# Writes src/torino-data.js: every building of the Torino map (footprint, height, colour, roof, porticoes),
# squares, gardens, sidewalks, the river and the real street trees, in editor coordinates (X = u, Z = -v).
# Needs: pip install shapely. Trees: tools/torino/data/alberate_centro.json (Comune di Torino census, 'alberate',
# converted from EPSG:3003 to metres around Piazza Castello: x east, n north, species, height).
# Usage: python3 tools/torino/export.py
import json, math, os, random, sys
from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, Point, box
from shapely.ops import unary_union, split
sys.path.insert(0, os.path.dirname(__file__))
from blocks import blocks, river_poly, vittorio_poly
from streets import GRID, LINES, PO_WEST, PO_EAST, AREA, po_axis, EAST_BUILT

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
R = lambda x: round(x, 1)
rnd = random.Random(1706)  # Torino, 1706: deterministic city

# ---------------------------------------------------------------- landmark sites (no ordinary houses here)
def rect(u0, u1, v0, v1): return box(u0, v0, u1, v1)
SITES = {
    'reale': unary_union([rect(-215, -92, 200, 305), rect(-128, 40, 158, 192), rect(-215, -188, 160, 240), rect(-236, -196, 118, 162)]),
    'duomo': rect(-263, -212, 188, 305),
    'carignano': rect(-52, 40, -206, -106),
    'regio': rect(50, 150, 18, 138),
    'mole': rect(495, 556, 74, 136),
    'portanuova': rect(-275, -78, -1150, -1047),
    'sancarlo': rect(-212, -128, -548, -497),
    'littoria': rect(-206, -188, -64, -45),
    'consolata': rect(-680, -614, 312, 358),
    'palatina': rect(-376, -289, 398, 470),
    'granmadre': unary_union([rect(1225, 1325, -368, -298), rect(1172, 1228, -372, -294)]),
    'vittorio_bridgehead': rect(985, 1010, -300, -230),
}
SITE_ALL = unary_union(list(SITES.values()))

# ---------------------------------------------------------------- zones: height and colour by quarter
PAL = ['#e8c77e', '#dcbb8a', '#efd9a8', '#d8a879', '#e3c3a0', '#cf9670', '#e9e1cf', '#cfc6b4', '#d9a46c', '#bd8f6c', '#f0e3c2', '#e2b98f']
ROOF = ['#9a5a44', '#874c3b', '#6f6a66', '#a3644a', '#7d5c50']
def zone(u, v):
    if v > 545: return 'north'
    if u > 1080: return 'borgopo'
    if u > 360 and v > -170: return 'vanchiglia'
    if u > 360: return 'borgonuovo'
    if -720 < u < -281 and v > -40: return 'quadrilatero'
    if u < -720: return 'ovest'
    return 'centro'
ZH = {'north': (13.5, 19), 'borgopo': (14, 20), 'vanchiglia': (17, 23), 'borgonuovo': (21, 26), 'quadrilatero': (15, 20.5), 'ovest': (20, 25), 'centro': (20.5, 25.5)}
ZD = {'north': 12, 'borgopo': 12, 'vanchiglia': 13, 'borgonuovo': 14, 'quadrilatero': 11, 'ovest': 14, 'centro': 13.5}
ZCOL = {'north': [6, 7, 4, 1, 10, 5], 'borgopo': [2, 4, 6, 0, 10], 'vanchiglia': [1, 3, 4, 5, 7, 9, 11], 'borgonuovo': [0, 2, 4, 6, 10, 11, 8],
        'quadrilatero': [3, 5, 8, 1, 9, 11, 0], 'ovest': [6, 7, 2, 4, 10, 1], 'centro': [0, 2, 3, 4, 6, 10, 11, 1]}

# ---------------------------------------------------------------- porticoed fronts (Turin's 18 km of arcades)
def street_poly(name):
    out = []
    for n, ax, c, a, b, w in GRID:
        if n == name: out.append((LineString([(a, c), (b, c)] if ax == 'h' else [(c, a), (c, b)])).buffer(w / 2 + 1, cap_style=2))
    for n, pts, w in LINES:
        if n == name: out.append(LineString(pts).buffer(w / 2 + 1, cap_style=2))
    return unary_union(out)
PORTICO = unary_union([
    street_poly('Via Roma'), street_poly('Via Po'), street_poly('Via Cernaia'), street_poly('Via Pietro Micca'),
    LineString([(-300, -1020), (60, -1020)]).buffer(30), LineString([(-650, -1020), (-300, -1020)]).buffer(30),  # Corso Vittorio by Porta Nuova
    rect(-240, 55, -35, 165), rect(-212, -128, -502, -316), vittorio_poly().buffer(2), rect(-222, -132, -1004, -828),
    rect(-1335, -1236, -14, 129), Polygon([(-725, 555), (-375, 555), (-375, 645), (-425, 725), (-675, 725), (-725, 645)]),
    rect(-660, -560, -565, -318), LineString([(-281, -1020), (-281, -830)]).buffer(10),
])

def edge_flags(poly, block):
    """Bitmask per edge: 1 = arcaded street front. Bit i is for edge i of the exterior ring."""
    cs = list(poly.exterior.coords)[:-1]; m = 0
    for i in range(len(cs)):
        (x0, y0), (x1, y1) = cs[i], cs[(i + 1) % len(cs)]
        L = math.hypot(x1 - x0, y1 - y0)
        if L < 3: continue
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        nx, ny = (y1 - y0) / L, -(x1 - x0) / L  # right-hand normal: outward for a CCW ring
        if PORTICO.contains(Point(mx + nx * 4, my + ny * 4)) and not block.contains(Point(mx + nx * 2, my + ny * 2)):
            m |= 1 << i
    return m

def ccw(p):
    p = p.buffer(0)
    if p.is_empty: return p
    if isinstance(p, MultiPolygon): return p
    from shapely.geometry.polygon import orient
    return orient(p, 1.0)

def pieces_of(block, z):
    """Perimeter block: a ring of buildings around a courtyard, cut into separate houses."""
    depth = ZD[z] + rnd.uniform(-1.5, 1.5)
    inner = block.buffer(-depth, join_style=2)
    ring = block.difference(inner) if inner.area > 140 else block
    cuts = []
    ext = list(block.exterior.coords)
    for i in range(len(ext) - 1):
        (x0, y0), (x1, y1) = ext[i], ext[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        if L < 2 * depth + 8: continue
        dx, dy = (x1 - x0) / L, (y1 - y0) / L
        nx, ny = -dy, dx  # inward for CCW
        s = depth + rnd.uniform(6, 16)
        while s < L - depth - 6:
            px, py = x0 + dx * s, y0 + dy * s
            cuts.append(LineString([(px - nx * 1, py - ny * 1), (px + nx * (depth + 4), py + ny * (depth + 4))]))
            s += rnd.uniform(14, 30)
    geoms = [ring]
    if cuts:
        try:
            geoms = list(split(ring, MultiLineString(cuts)).geoms)
        except Exception:
            geoms = [ring]
    flat = []
    for g in geoms:
        for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            if p.interiors:  # an uncut ring: break it so every house is a simple polygon
                c = p.centroid; x0, y0, x1, y1 = p.bounds
                try:
                    flat += [q for q in split(p, MultiLineString([[(c.x, y0 - 1), (c.x, y1 + 1)], [(x0 - 1, c.y), (x1 + 1, c.y)]])).geoms]
                except Exception:
                    flat.append(Polygon(p.exterior))
            else:
                flat.append(p)
    out = []
    for g in flat:
        for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            if p.area < 25: continue
            p = p.simplify(0.25)
            if p.is_empty or not isinstance(p, Polygon): continue
            out.append(ccw(p))
    return out, inner if inner.area > 140 else None


def main():
    bl, streets, sp, river = blocks()
    houses, courts, sidewalks = [], [], []
    stats = {}
    for b in bl:
        b = ccw(b)
        sidewalks.append(b.buffer(2.6, join_style=2))
        b2 = b.difference(SITE_ALL.buffer(3))
        for part in (b2.geoms if isinstance(b2, MultiPolygon) else [b2]):
            if part.is_empty or part.area < 60: continue
            part = ccw(part)
            c = part.centroid; z = zone(c.x, c.y)
            ps, inner = pieces_of(part, z)
            if inner is not None:
                for q in (inner.geoms if isinstance(inner, MultiPolygon) else [inner]):
                    if q.area > 60: courts.append(q)
            lo, hi = ZH[z]
            fl = 3.3
            for p in ps:
                if p.exterior is None or len(p.exterior.coords) < 4: continue
                h = 4.6 + fl * round((rnd.uniform(lo, hi) - 4.6) / fl)
                if rnd.random() < 0.06: h += fl
                if z in ('north', 'borgopo') and rnd.random() < 0.15: h -= fl
                col = rnd.choice(ZCOL[z])
                cs = list(p.exterior.coords)[:-1]
                gable = 1 if len(cs) == 4 and p.area < 900 else 0
                flags = edge_flags(p, part)
                roof = rnd.choice([0, 0, 0, 1, 3, 4] if z != 'centro' else [0, 0, 1, 2, 3])
                houses.append([R(h), col, roof, gable, flags] + [v for x, y in cs for v in (R(x), R(-y))])
                stats[z] = stats.get(z, 0) + 1
    print(len(houses), 'case', stats)

    # Ground: built area minus the river; squares, gardens, courtyards, sidewalks.
    area = Polygon(AREA)
    riv = river_poly()
    def rings(g):
        out = []
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            if p.is_empty or p.area < 20: continue
            p = ccw(p.simplify(0.3))
            out.append([[v for x, y in p.exterior.coords[:-1] for v in (R(x), R(-y))]] + [[v for x, y in h.coords[:-1] for v in (R(x), R(-y))] for h in p.interiors])
        return out
    side = unary_union(sidewalks).intersection(area).difference(riv.buffer(6))
    spaces = {}
    for n, k, p in sp:
        spaces.setdefault(k, []).append(p)
    def extend(line, d=4000):
        (a, b), (c, e) = line[0], line[1]; L = math.hypot(a - c, b - e)
        head = [(a + (a - c) / L * d, b + (b - e) / L * d)]
        (a, b), (c, e) = line[-1], line[-2]; L = math.hypot(a - c, b - e)
        return head + list(line) + [(a + (a - c) / L * d, b + (b - e) / L * d)]
    rw, re_ = extend(PO_WEST), extend(PO_EAST)
    river_ext = Polygon(rw + re_[::-1]).buffer(0)
    data = {
        'ground': rings(area.intersection(unary_union([Polygon([(-1330, -1150)] + PO_WEST[1:-1] + [(-1330, 810)]).buffer(0), Polygon(EAST_BUILT).buffer(0)])).difference(riv)),
        'river': [[R(x), R(-y)] for x, y in river_ext.exterior.coords[:-1]],
        'houses': houses,
        'courts': rings(unary_union(courts)),
        'sidewalks': rings(side),
        'piazze': rings(unary_union(spaces.get('piazza', []))),
        'gardens': rings(unary_union(spaces.get('garden', []) + spaces.get('park', []))),
        'area': [AREA[0][0], -AREA[2][1], AREA[1][0], -AREA[0][1]],
        'poWest': [[R(u), R(-v)] for u, v in PO_WEST],
        'poEast': [[R(u), R(-v)] for u, v in PO_EAST],
        'vittorio': [[R(x), R(-y)] for x, y in vittorio_poly().exterior.coords[:-1]],
    }
    # Street centre lines (for lamps and parked cars): [width, pedestrian, x0, z0, x1, z1, ...].
    PED = {'Via Roma', 'Via Garibaldi', 'Via Lagrange', 'Via Po', 'Via Accademia delle Scienze', 'Via Santa Teresa', 'Via San Tommaso', 'Via Porta Palatina', 'Ponte Umberto I'}
    lines = [(n, (LineString([(a, c), (b, c)] if ax == 'h' else [(c, a), (c, b)])), w) for n, ax, c, a, b, w in GRID] + [(n, LineString(pts), w) for n, pts, w in LINES]
    sp_all = unary_union([p for _, _, p in sp])
    land = area.difference(riv.buffer(4)).difference(sp_all)
    st = []
    for n, ln, w in lines:
        g = ln.intersection(land)
        for part in (g.geoms if hasattr(g, 'geoms') else [g]):
            if part.is_empty or part.length < 20 or part.geom_type != 'LineString': continue
            st.append([w, 1 if n in PED else 0] + [v for x, y in part.coords for v in (R(x), R(-y))])
    data['streets'] = st
    # Real street trees (Comune di Torino census): x, z, height, type (0 broadleaf, 1 conifer, 2 small).
    trees = []
    tf = os.path.join(os.path.dirname(__file__), 'data', 'alberate_centro.json')
    if os.path.exists(tf):
        TH = math.radians(26.5); cu = (math.cos(TH), -math.sin(TH)); cv = (math.sin(TH), math.cos(TH))
        hp = unary_union([Polygon([(h[5 + 2 * i], -h[6 + 2 * i]) for i in range((len(h) - 5) // 2)]) for h in houses]).buffer(0.5)
        from shapely.prepared import prep
        hpp = prep(hp); ar = prep(area); rv = prep(riv)
        for t in json.load(open(tf)):
            u = t[0] * cu[0] + t[1] * cu[1]; v = t[0] * cv[0] + t[1] * cv[1]
            pt = Point(u, v)
            if not ar.contains(pt) or hpp.contains(pt) or rv.contains(pt): continue
            sp_ = (t[2] or '').upper()
            ty = 1 if any(k in sp_ for k in ('PINUS', 'CEDRUS', 'PICEA', 'ABIES', 'TAXUS', 'CUPRESS', 'SEQUOIA', 'THUJA')) else (2 if any(k in sp_ for k in ('PRUNUS', 'MALUS', 'PYRUS', 'CERCIS', 'LAGERSTROEMIA', 'ACER CAMPESTRE', 'CRATAEGUS')) else 0)
            h = t[3] if isinstance(t[3], (int, float)) and 2 < t[3] < 40 else 12
            trees.append([R(u), R(-v), round(h), ty])
    data['trees'] = trees
    print(len(trees), 'alberi')
    out = os.path.join(ROOT, 'src', 'torino-data.js')
    with open(out, 'w') as f:
        f.write('// Generated by tools/torino/export.py from the Torino street plan (tools/torino/streets.py),\n')
        f.write('// the GTT network, Overture building footprints and the Comune di Torino tree census. Do not edit.\n')
        f.write('// houses: [height, colour, roof, gable, arcadeMask, x0, z0, x1, z1, ...]; rings: [outer, ...holes] as flat x,z.\n')
        f.write('export const TORINO_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print(out, round(os.path.getsize(out) / 1024), 'KB')


if __name__ == '__main__':
    main()
