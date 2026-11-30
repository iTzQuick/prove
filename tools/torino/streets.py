# Torino centro: street network, squares and open spaces in GRID coordinates (metres).
# Grid frame: u runs along Via Garibaldi towards the Po (real bearing 116.5 deg), v runs along
# Via Roma towards Porta Palazzo (real bearing 26.5 deg). Origin: Piazza Castello (OSM node).
# Positions were read from real data: GTT line geometry and stop names (crossing streets),
# the city's street-tree census, Overture building footprints and OSM-geocoded landmarks.
# In the editor: X = u, Z = -v (the grid's "north", Porta Palazzo, is -Z).

# Grid streets: (name, axis, const, from, to, width). axis 'h' = constant v (runs along u),
# axis 'v' = constant u (runs along v). Width is facade-to-facade.
GRID = [
    # ---- long axes
    ('Corso Vittorio Emanuele II', 'h', -1020, -1330, 905, 56),
    ('Corso Regina Margherita', 'h', 537, -1330, 1480, 46),
    ('Via XX Settembre', 'v', -281, -1150, 545, 16),
    ('Via Roma', 'v', -177, -1000, -30, 18),
    # ---- south-west: Crocetta edge, Cittadella, Arsenale (south of Via Cernaia)
    ('Corso Vinzaglio', 'v', -1296, -1150, -311, 34),
    ('', 'v', -1214, -1150, -311, 11),
    ('', 'v', -1151, -1150, -311, 11),
    ('', 'v', -1088, -1150, -311, 11),
    ('', 'v', -1027, -1150, -311, 12),
    ('', 'v', -964, -1150, -475, 10),
    ('Corso Galileo Ferraris', 'v', -885, -1150, -311, 42),
    ('', 'v', -730, -1150, -311, 12),
    ('Corso Re Umberto', 'v', -611, -1150, -560, 46),
    ('', 'v', -515, -1150, -311, 10),
    ('', 'v', -453, -1150, -311, 10),
    ('Via dell\'Arsenale', 'v', -393, -1150, -120, 11),
    ('', 'v', -328, -1000, -540, 9),
    ('', 'h', -1105, -1330, 905, 12),
    ('', 'h', -893, -1330, -281, 11),
    ('Corso Matteotti', 'h', -813, -1330, -281, 36),
    ('', 'h', -694, -1330, -885, 11),
    ('', 'h', -614, -1330, -885, 11),
    ('', 'h', -500, -1330, -885, 11),
    ('', 'h', -403, -1330, -885, 11),
    ('', 'h', -750, -885, -281, 11),
    ('', 'h', -619, -885, -281, 11),
    ('', 'h', -539, -885, -611, 11),
    ('', 'h', -465, -611, -281, 11),
    ('', 'h', -406, -885, -611, 11),
    ('Via Cernaia', 'h', -311, -1330, -650, 24),
    # ---- north-west: Quadrilatero, Consolata, Porta Susa side (north of Via Cernaia)
    ('Corso Principe Eugenio', 'v', -1180, -311, 537, 28),
    ('', 'v', -1290, -311, -15, 24),
    ('', 'v', -1116, -311, 537, 10),
    ('Via Piave', 'v', -1046, -311, 537, 10),
    ('', 'v', -975, -311, 537, 11),
    ('Corso Siccardi', 'v', -891, -311, 42, 40),
    ('Corso Valdocco', 'v', -891, 42, 537, 30),
    ('Via delle Orfane', 'v', -784, -311, 537, 10),
    ('', 'v', -697, -311, 537, 10),
    ('Via della Consolata', 'v', -604, -311, 537, 10),
    ('Via Milano', 'v', -538, 42, 545, 12),
    ('Via Stampatori', 'v', -538, -311, 42, 9),
    ('', 'v', -459, -120, 300, 9),
    ('Via San Tommaso', 'v', -381, -120, 545, 9),
    ('Via Bertola', 'h', -215, -1330, -235, 12),
    ('', 'h', -136, -1330, -420, 10),
    ('', 'h', -38, -1330, -560, 10),
    ('Via Garibaldi', 'h', 42, -1290, -235, 15),
    ('', 'h', 144, -1180, -281, 10),
    ('Via San Domenico', 'h', 219, -1180, -281, 9),
    ('Via Santa Chiara', 'h', 305, -1180, -281, 9),
    ('', 'h', 404, -1180, -281, 10),
    ('', 'h', 470, -1180, -560, 9),
    # ---- centre and Borgo Nuovo (south of Via Po)
    ('Via Accademia delle Scienze', 'v', -63, -330, -30, 12),
    ('Via Lagrange', 'v', -63, -1000, -330, 12),
    ('Via Carlo Alberto', 'v', 53, -1000, -30, 13),
    ('Via San Francesco da Paola', 'v', 151, -1000, -45, 12),
    ('Via Bogino', 'v', 251, -1000, -70, 12),
    ('Via Accademia Albertina', 'v', 352, -1000, -100, 14),
    ('Via San Massimo', 'v', 475, -1000, -130, 12),
    ('Corso Massimo d\'Azeglio', 'v', 612, -1150, -165, 14),
    ('Via Della Rocca', 'v', 742, -1150, -195, 12),
    ('', 'v', 53, -1150, -1020, 12),
    ('', 'v', 352, -1150, -1020, 14),
    ('Via Santa Teresa', 'h', -314, -393, -208, 13),
    ('Via Maria Vittoria', 'h', -314, -132, 905, 13),
    ('Via Principe Amedeo', 'h', -215, -63, 905, 12),
    ('Via Giolitti', 'h', -425, -393, -208, 12),
    ('Via Giolitti', 'h', -425, -132, 905, 12),
    ('Via Arcivescovado', 'h', -530, -393, 352, 12),
    ('', 'h', -482, 352, 905, 12),
    ('Via Cavour', 'h', -628, -281, 905, 12),
    ('Via Andrea Doria', 'h', -739, -281, 905, 12),
    ('Via Mazzini', 'h', -824, -281, 905, 12),
    ('', 'h', -925, -281, 905, 11),
    # ---- north of Via Po: Teatro Regio, Mole, Vanchiglia
    ('Via Verdi', 'h', 12, 50, 905, 13),
    ('Via Sant\'Ottavio', 'h', 148, 352, 1300, 12),
    ('', 'h', 270, 352, 1400, 11),
    ('', 'h', 400, 352, 1500, 11),
    ('Via Rossini', 'v', 352, -100, 545, 14),
    ('Via Montebello', 'v', 488, -40, 330, 12),
    ('Via Gaudenzio Ferrari', 'v', 640, -60, 230, 12),
    # ---- north of Corso Regina: Borgo Dora, Aurora, Valdocco
    ('Corso Giulio Cesare', 'v', -540, 545, 810, 30),
    ('Corso XI Febbraio', 'v', -300, 545, 810, 26),
    ('', 'v', -1046, 545, 810, 12),
    ('', 'v', -891, 545, 810, 14),
    ('', 'v', -785, 545, 810, 10),
    ('', 'v', -170, 545, 810, 12),
    ('', 'v', 200, 760, 810, 12),
    ('', 'v', 600, 545, 810, 12),
    ('', 'v', 800, 545, 810, 12),
    ('', 'v', 1000, 545, 810, 12),
    ('', 'h', 650, -1330, -720, 12),
    ('', 'h', 650, -380, 30, 12),
    ('', 'h', 650, 120, 1250, 12),
    ('', 'h', 745, -1330, 1300, 12),
]

# Polylines (u, v) with a width: diagonals and curved streets.
LINES = [
    ('Via Po', [(20, 0), (630, -162)], 26),
    ('Via Pietro Micca', [(-650, -310), (-205, -25)], 20),
    ('Corso San Maurizio', [(0, 540), (1090, -45)], 40),
    ('Corso Regio Parco', [(70, 545), (230, 760), (270, 810)], 30),
    ('Via Cigna', [(-1180, 537), (-1170, 810)], 24),
    ('', [(1330, -200), (1500, -260)], 11),
    ('', [(1390, -40), (1560, -100)], 11),
    ('', [(1480, 120), (1650, 60)], 11),
    ('', [(1560, 280), (1730, 220)], 11),
    ('', [(1640, 450), (1790, 400)], 11),
    ('Corso Moncalieri', [(1095, -1150), (1100, -900), (1130, -600), (1175, -420), (1215, -320)], 18),
    ('Corso Casale', [(1250, -300), (1315, -75), (1454, 84), (1551, 225), (1686, 413), (1760, 600), (1800, 810)], 18),
    ('Ponte Umberto I', [(870, -1020), (1100, -1020)], 22),
    ('Corso Cairoli', [(868, -1150), (878, -700), (898, -300)], 34),
    ('Via Vanchiglia', [(903, -262), (955, 40), (1000, 330), (1020, 545)], 14),
    ('Via Bava', [(990, -280), (1040, 0)], 12),
    ('', [(1060, 60), (1100, 330), (1120, 545)], 12),
    ('', [(1180, 160), (1230, 545)], 12),
    ('', [(1300, 300), (1330, 545)], 12),
    ('Via Giulia di Barolo', [(808, -205), (850, 60), (885, 545)], 12),
    ('Via Plana', [(730, -180), (760, 60), (790, 545)], 12),
    ('', [(660, -165), (680, 60), (700, 545)], 12),
]

# Squares and open spaces: (name, kind, polygon in (u, v)). Kinds: piazza (paved), garden, park.
def rect(u0, u1, v0, v1): return [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]

SPACES = [
    ('Piazza Castello', 'piazza', rect(-235, 50, -30, 160)),
    ('Piazzetta Reale', 'piazza', rect(-225, -128, 160, 200)),
    ('Piazza San Giovanni', 'piazza', rect(-275, -232, 160, 215)),
    ('Piazza San Carlo', 'piazza', rect(-208, -132, -498, -320)),
    ('Piazza Carlo Felice', 'garden', rect(-218, -136, -1000, -832)),
    ('Piazza Carignano', 'piazza', rect(-100, -52, -200, -112)),
    ('Piazza Carlo Alberto', 'piazza', rect(40, 105, -205, -100)),
    ('Piazza Carlo Emanuele II', 'piazza', rect(258, 346, -380, -268)),
    ('Piazza Cavour', 'garden', rect(481, 606, -735, -540)),
    ('Piazza Maria Teresa', 'garden', rect(624, 736, -560, -488)),
    ('Piazza Solferino', 'garden', rect(-655, -565, -560, -323)),
    ('Piazza Arbarello', 'garden', rect(-990, -897, -110, -44)),
    ('Giardino della Cittadella', 'garden', rect(-1021, -906, -469, -323)),
    ('Piazza Statuto', 'garden', rect(-1330, -1240, -10, 125)),
    ('Piazza Palazzo di Città', 'piazza', rect(-510, -440, 50, 112)),
    ('Piazza della Repubblica', 'piazza', [(-720, 560), (-380, 560), (-380, 640), (-430, 720), (-670, 720), (-720, 640)]),
    ('Giardini Reali', 'park', [(-60, 305), (40, 305), (40, 175), (340, 175), (340, 518), (-60, 518)]),
    ('Rondò della Forca', 'piazza', rect(-1225, -1140, 490, 575)),
    ('Largo Vittorio Emanuele', 'piazza', rect(-915, -855, -1052, -988)),
]

# Piazza Vittorio Veneto: along the Via Po axis, 360 x 111 m, exedra on the Via Po side.
VITTORIO = {'u0': 650, 'u1': 1000, 'w': 104}
# Via Po axis (the line Piazza Castello -> Piazza Vittorio -> Ponte Vittorio Emanuele I -> Gran Madre).
def po_axis(u): return -3 - 0.269 * (u - 40)

# River Po: west and east bank polylines (u, v), from south to north.
PO_WEST = [(925, -1160), (925, -1020), (930, -800), (937, -600), (960, -450), (1005, -300), (1065, -200), (1095, -120), (1105, -40), (1160, 40), (1200, 120), (1270, 200), (1305, 280), (1385, 360), (1445, 440), (1462, 520), (1500, 640), (1560, 810)]
PO_EAST = [(1062, -1160), (1060, -1020), (1050, -800), (1065, -600), (1095, -450), (1150, -300), (1205, -200), (1235, -120), (1250, -40), (1300, 40), (1345, 120), (1410, 200), (1450, 280), (1525, 360), (1585, 440), (1605, 520), (1645, 640), (1705, 810)]
# East of the river: Borgo Po, a flat strip between the river and the hill (Monte dei Cappuccini to the south).
EAST_BUILT = [(1080, -1150), (1185, -1150), (1185, -960), (1110, -930), (1105, -870), (1165, -560), (1205, -440), (1330, -430), (1420, -250), (1520, -60), (1620, 120), (1700, 300), (1760, 480), (1800, 650), (1820, 810), (1705, 810), (1645, 640), (1605, 520), (1585, 440), (1525, 360), (1450, 280), (1410, 200), (1345, 120), (1300, 40), (1250, -40), (1235, -120), (1205, -200), (1150, -300), (1095, -450), (1065, -600), (1050, -800), (1060, -1020)]

# Built area (blocks are cut from this) and the area east of the river that stays flat.
AREA = rect(-1330, 1830, -1150, 810)
