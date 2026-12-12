"""Textures for TICK TOCK ep 1 (system python + PIL) → temp/blender_tex/: calc paper, isobar wall map, radar screen, earth."""
import math, random, os
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"); os.makedirs(OUT, exist_ok=True)
random.seed(8)
# hand-written calculation sheet
W, H = 600, 800; im = Image.new("RGB", (W, H), (236, 226, 198)); d = ImageDraw.Draw(im)
for y in range(40, H, 28): d.line((20, y, W - 20, y), fill=(200, 190, 170))
for y in range(50, H - 30, 28):
    x = 30
    while x < W - 60:
        w = random.randint(14, 60); d.line((x, y, x + w, y + random.randint(-3, 3)), fill=(50, 50, 70), width=2); x += w + random.randint(8, 20)
d.rectangle((W - 220, H - 120, W - 40, H - 60), outline=(150, 30, 30), width=4)
im.filter(ImageFilter.GaussianBlur(0.6)).save(f"{OUT}/calc_sheet.png")
# isobar weather map (old)
W = 1024; im = Image.new("RGB", (W, 768), (222, 208, 170)); d = ImageDraw.Draw(im)
for k in range(9):
    cx, cy = 420 + random.randint(-80, 80), 360 + random.randint(-60, 60); r = 40 + k * 45
    d.ellipse((cx - r * 1.3, cy - r, cx + r * 1.3, cy + r), outline=(70, 60, 50), width=3)
d.text((400, 340), "L", fill=(150, 30, 30)); d.line((0, 600, 1024, 520), fill=(90, 120, 160), width=8)
im.filter(ImageFilter.GaussianBlur(0.8)).save(f"{OUT}/isobar_map.png")
# modern radar / forecast screen
W, H = 960, 600; im = Image.new("RGB", (W, H), (4, 14, 26)); d = ImageDraw.Draw(im)
for x in range(0, W, 40): d.line((x, 0, x, H), fill=(10, 34, 52))
for y in range(0, H, 40): d.line((0, y, W, y), fill=(10, 34, 52))
for k in range(26):
    cx, cy, r = random.randint(80, W - 80), random.randint(60, H - 60), random.randint(20, 90)
    col = random.choice([(40, 200, 120), (230, 210, 60), (240, 120, 40), (60, 150, 255)])
    d.ellipse((cx - r, cy - r * 0.7, cx + r, cy + r * 0.7), fill=col)
im = im.filter(ImageFilter.GaussianBlur(9)); d = ImageDraw.Draw(im)
for k in range(10): d.rectangle((20, 20 + k * 18, 20 + random.randint(60, 200), 30 + k * 18), fill=(60, 220, 255))
d.ellipse((620, 220, 760, 360), outline=(255, 255, 255), width=4)
im.save(f"{OUT}/radar.png")
# equirect earth (stylised land blobs) + clouds
W, H = 2048, 1024; im = Image.new("RGB", (W, H), (18, 60, 120)); d = ImageDraw.Draw(im)
for k in range(46):
    cx, cy, r = random.randint(0, W), random.randint(160, H - 160), random.randint(40, 170)
    d.ellipse((cx - r * 1.4, cy - r, cx + r * 1.4, cy + r), fill=random.choice([(60, 120, 60), (90, 140, 70), (150, 130, 80)]))
im = im.filter(ImageFilter.GaussianBlur(6)); im.save(f"{OUT}/earth.png")
cl = Image.new("L", (W, H), 0); d = ImageDraw.Draw(cl)
for k in range(22):  # swirl storms
    cx, cy = random.randint(0, W), random.randint(200, H - 200)
    for t in range(140):
        a = t * 0.18; r = 4 + t * 1.3; d.ellipse((cx + r * math.cos(a) - 18, cy + r * math.sin(a) * 0.7 - 12, cx + r * math.cos(a) + 18, cy + r * math.sin(a) * 0.7 + 12), fill=200)
for k in range(60):
    cx, cy = random.randint(0, W), random.randint(100, H - 100); d.ellipse((cx - 120, cy - 20, cx + 120, cy + 20), fill=150)
cl.filter(ImageFilter.GaussianBlur(10)).save(f"{OUT}/clouds.png")
print("ok")
