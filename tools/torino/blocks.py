# Builds the city blocks (isolati) from streets.py: built area minus streets, squares and the river.
# Usage: python3 tools/torino/blocks.py [overlay.png]
import math, sys, os
from shapely.geometry import LineString, Polygon, MultiPolygon, box
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(__file__))
from streets import GRID, LINES, SPACES, VITTORIO, po_axis, PO_WEST, PO_EAST, AREA, EAST_BUILT


def street_polys():
    out = []
    for name, ax, c, a, b, w in GRID:
        ln = LineString([(a, c), (b, c)] if ax == 'h' else [(c, a), (c, b)])
        out.append((name, ln.buffer(w / 2, cap_style=2, join_style=2)))
    for name, pts, w in LINES:
        out.append((name, LineString(pts).buffer(w / 2, cap_style=2, join_style=2)))
    return out


def vittorio_poly():
    # Rectangle along the Via Po axis with a half-round exedra on the Via Po side.
    u0, u1, w = VITTORIO['u0'], VITTORIO['u1'], VITTORIO['w']
    ang = math.atan(-0.269)
    d = (math.cos(ang), math.sin(ang)); n = (-d[1], d[0])
    o = (u0, po_axis(u0)); L = (u1 - u0) / math.cos(ang)
    P = lambda s, t: (o[0] + d[0] * s + n[0] * t, o[1] + d[1] * s + n[1] * t)
    pts = [P(0, -w / 2), P(L, -w / 2), P(L, w / 2), P(0, w / 2)]
    arc = [P(-math.sin(k / 16 * math.pi) * w / 2, w / 2 * math.cos(k / 16 * math.pi)) for k in range(1, 16)]
    return Polygon(pts + arc)


def river_poly():
    return Polygon(PO_WEST + PO_EAST[::-1])


def spaces():
    out = [(n, k, Polygon(p)) for n, k, p in SPACES]
    out.append(('Piazza Vittorio Veneto', 'piazza', vittorio_poly()))
    return out


def blocks():
    streets = street_polys()
    sp = spaces()
    river = river_poly()
    holes = unary_union([p for _, p in streets] + [p for _, _, p in sp] + [river.buffer(14)])
    area = Polygon(AREA)
    # East of the river only the strip along Corso Moncalieri / Corso Casale is built (Borgo Po).
    east_strip = Polygon(EAST_BUILT).buffer(0)
    west = Polygon([(-1330, -1110)] + PO_WEST + [(-1330, 1005)])
    built = area.intersection(unary_union([west, east_strip]))
    res = built.difference(holes)
    geoms = list(res.geoms) if isinstance(res, MultiPolygon) else [res]
    return [g for g in geoms if g.area > 120], streets, sp, river


if __name__ == '__main__':
    bl, streets, sp, river = blocks()
    print(len(bl), 'blocks, total', round(sum(b.area for b in bl) / 1e4, 1), 'ha')
    if len(sys.argv) > 1:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt, json
        TH = math.radians(26.5); cu = (math.cos(TH), -math.sin(TH)); cv = (math.sin(TH), math.cos(TH))
        uv = lambda x, n: (x * cu[0] + n * cu[1], x * cv[0] + n * cv[1])
        lim = [float(x) for x in sys.argv[2:6]] if len(sys.argv) > 5 else [-1350, 1680, -1130, 1020]
        fig, ax = plt.subplots(figsize=(18, 18 * (lim[3] - lim[2]) / (lim[1] - lim[0])), dpi=90)
        W = os.environ.get('TORINO_PLOT_DATA', '/tmp/torino/')  # optional overlay data (footprints, trees, GTT lines)
        load = lambda f: json.load(open(W + f)) if os.path.exists(W + f) else []
        for p in load('footprints.json'):
            q = [uv(*c) for c in p]; xs, ys = zip(*q); ax.fill(xs, ys, color='#888', lw=0, alpha=.8)
        for b in bl:
            xs, ys = b.exterior.xy; ax.fill(xs, ys, color='#f4c27a', alpha=.45, lw=.5, ec='#a06')
        for n, k, p in sp:
            xs, ys = p.exterior.xy; ax.fill(xs, ys, color={'piazza': '#ccc', 'garden': '#9c6', 'park': '#7b5'}[k], alpha=.6)
        xs, ys = river.exterior.xy; ax.fill(xs, ys, color='#59f', alpha=.5)
        for t in load('trees_centro.json'):
            u, v = uv(t[0], t[1]); ax.plot(u, v, '.', color='#060', ms=1.5)
        for l in load('gtt_lines.json'):
            q = [uv(*c) for c in l['p']]; xs, ys = zip(*q); ax.plot(xs, ys, lw=.7, color='#d00', alpha=.7)
        for m in load('landmarks.json'):
            u, v = uv(m[0], m[1])
            if lim[0] < u < lim[1] and lim[2] < v < lim[3]: ax.plot(u, v, 'o', color='#60c', ms=3); ax.text(u + 3, v + 3, m[2][:20], fontsize=6, color='#60c')
        ax.set_xlim(lim[0], lim[1]); ax.set_ylim(lim[2], lim[3]); ax.set_aspect('equal'); ax.grid(alpha=.3)
        plt.savefig(sys.argv[1], bbox_inches='tight')
