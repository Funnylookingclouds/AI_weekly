"""Textures for TICK TOCK / Sheriff stethoscope v2: sunset Paris sky with rooftops + two cathedral towers, anatomy heart poster,
checkered floor, AI heart dashboard.  usage: python3 textures_stetho.py"""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
OUT = os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"); os.makedirs(OUT, exist_ok=True)
random.seed(4)
def font(sz):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()

# sunset sky + Paris skyline (1816: no Eiffel tower) ------------------------------------------
W, H = 2048, 1024; im = Image.new("RGB", (W, H)); d = ImageDraw.Draw(im)
stops = [(0, (40, 30, 90)), (0.35, (150, 60, 140)), (0.6, (250, 110, 90)), (0.8, (255, 180, 90)), (1, (255, 225, 150))]
for y in range(H):
    k = y / H
    for i in range(len(stops) - 1):
        if stops[i][0] <= k <= stops[i + 1][0]:
            a, b = stops[i], stops[i + 1]; u = (k - a[0]) / (b[0] - a[0]); c = tuple(int(a[1][j] + (b[1][j] - a[1][j]) * u) for j in range(3)); break
    d.line((0, y, W, y), fill=c)
d.ellipse((1300, 640, 1500, 840), fill=(255, 240, 200))
im = im.filter(ImageFilter.GaussianBlur(2)); d = ImageDraw.Draw(im)
sil = (60, 30, 70)
x = 0
while x < W:
    w = random.randint(60, 160); h = random.randint(140, 300); d.rectangle((x, H - h, x + w, H), fill=sil)
    d.polygon([(x - 5, H - h), (x + w + 5, H - h), (x + w // 2, H - h - random.randint(30, 70))], fill=sil)
    for c_ in range(random.randint(0, 3)): cx = x + random.randint(5, w - 15); d.rectangle((cx, H - h - 50, cx + 12, H - h), fill=sil)
    for wy in range(H - h + 30, H - 20, 45):
        for wx in range(x + 12, x + w - 12, 30):
            if random.random() < 0.35: d.rectangle((wx, wy, wx + 10, wy + 16), fill=(255, 200, 110))
    x += w + random.randint(0, 10)
for tx in (700, 800):  # cathedral towers
    d.rectangle((tx, H - 560, tx + 80, H), fill=(45, 22, 58))
d.rectangle((690, H - 380, 890, H), fill=(45, 22, 58)); d.polygon([(800 - 40, H - 380), (800 + 40, H - 380), (790, H - 520)], fill=(45, 22, 58))
im.save(f"{OUT}/paris_sunset.png")

# anatomy heart poster ------------------------------------------------------------------------
P = Image.new("RGB", (800, 1100), (238, 222, 186)); d = ImageDraw.Draw(P)
d.rectangle((20, 20, 780, 1080), outline=(90, 50, 30), width=10)
d.text((400, 90), "DE CORDE", fill=(120, 30, 30), font=font(80), anchor="mm")
cx, cy = 400, 560
for k in range(0, 360, 2):
    t = math.radians(k); x = 16 * math.sin(t) ** 3; y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
    d.ellipse((cx + x * 17 - 6, cy - y * 17 - 6, cx + x * 17 + 6, cy - y * 17 + 6), fill=(170, 30, 40))
d.polygon([(cx + 16 * math.sin(math.radians(k)) ** 3 * 16, cy - (13 * math.cos(math.radians(k)) - 5 * math.cos(2 * math.radians(k)) - 2 * math.cos(3 * math.radians(k)) - math.cos(4 * math.radians(k))) * 16) for k in range(0, 360, 3)], fill=(200, 50, 55))
for a, b in (((330, 280), (300, 170)), ((420, 270), (470, 150)), ((480, 300), (600, 220))): d.line((a, b), fill=(60, 80, 160), width=26)
for i in range(6): d.line((120, 880 + i * 30, 680 - (i % 3) * 60, 880 + i * 30), fill=(110, 80, 60), width=6)
P.save(f"{OUT}/heart_poster.png")

# checkered floor ---------------------------------------------------------------------------
C = Image.new("RGB", (1024, 1024)); d = ImageDraw.Draw(C)
for i in range(8):
    for j in range(8): d.rectangle((i * 128, j * 128, i * 128 + 127, j * 128 + 127), fill=(236, 222, 196) if (i + j) % 2 else (46, 70, 80))
C.save(f"{OUT}/checker.png")

# AI heart dashboard ------------------------------------------------------------------------
D = Image.new("RGB", (1200, 700), (6, 10, 30)); d = ImageDraw.Draw(D)
for x in range(0, 1200, 40): d.line((x, 0, x, 700), fill=(14, 24, 60))
for y in range(0, 700, 40): d.line((0, y, 1200, y), fill=(14, 24, 60))
pts = []
for x in range(40, 760, 3):
    ph = (x % 240) / 240; y = 300
    if 0.3 < ph < 0.34: y -= 200 * math.sin((ph - 0.3) / 0.04 * math.pi)
    elif 0.34 < ph < 0.37: y += 80 * math.sin((ph - 0.34) / 0.03 * math.pi)
    elif 0.5 < ph < 0.6: y -= 40 * math.sin((ph - 0.5) / 0.1 * math.pi)
    pts.append((x, y))
d.line(pts, fill=(255, 60, 160), width=8)
for i, (lab, col, v) in enumerate((("HEART FAILURE", (255, 70, 120), 0.82), ("RHYTHM", (60, 230, 255), 0.35), ("VALVES", (140, 255, 120), 0.2))):
    y = 120 + i * 170; d.text((800, y), lab, fill=col, font=font(34))
    d.rectangle((800, y + 50, 1160, y + 90), outline=col, width=4); d.rectangle((800, y + 50, 800 + int(360 * v), y + 90), fill=col)
d.text((60, 600), "AI SCAN  15 s", fill=(60, 230, 255), font=font(48))
D.save(f"{OUT}/ai_dash.png")
print("ok")
