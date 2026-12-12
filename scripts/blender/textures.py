"""Procedural textures for the Blender scenes (system python + PIL). Output: temp/blender_tex/"""
import math, random, os
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), "../../temp/blender_tex"); os.makedirs(OUT, exist_ok=True)
random.seed(4)

# star chart (paper, old)
W = 1024; im = Image.new("RGB", (W, W), (226, 210, 170)); d = ImageDraw.Draw(im)
d.ellipse((60, 60, W - 60, W - 60), fill=(28, 36, 72), outline=(120, 90, 40), width=10)
for r in range(120, 480, 90): d.ellipse((W/2 - r, W/2 - r, W/2 + r, W/2 + r), outline=(80, 100, 150), width=2)
for a in range(0, 360, 30): d.line((W/2, W/2, W/2 + 460*math.cos(math.radians(a)), W/2 + 460*math.sin(math.radians(a))), fill=(70, 90, 140), width=2)
pts = []
for i in range(260):
    a = random.random()*6.283; r = random.random()**0.6*440; x, y = W/2 + r*math.cos(a), W/2 + r*math.sin(a); s = random.choice([2, 2, 3, 4, 6])
    d.ellipse((x-s, y-s, x+s, y+s), fill=(250, 240, 200)); pts.append((x, y))
for k in range(9):
    c = random.sample(pts, 4); d.line(c, fill=(240, 200, 110), width=3)
d.ellipse((W/2+160, W/2-240, W/2+200, W/2-200), outline=(230, 80, 60), width=6)  # the circled "candidate"
im.save(f"{OUT}/starchart.png")

# MRI lightbox sheet: 3x3 brain slices on film
W, H = 900, 1100; im = Image.new("RGB", (W, H), (12, 16, 20)); d = ImageDraw.Draw(im)
for i in range(9):
    cx, cy = 150 + (i % 3) * 300, 190 + (i // 3) * 360; rx, ry = 115 - (i % 3) * 8, 140 - (i // 3) * 6
    d.ellipse((cx-rx, cy-ry, cx+rx, cy+ry), fill=(170, 175, 180))
    d.ellipse((cx-rx+14, cy-ry+14, cx+rx-14, cy+ry-14), fill=(120, 126, 132))
    for k in range(14):  # gyri
        a = k/14*6.283; d.arc((cx-rx+20, cy-ry+20, cx+rx-20, cy+ry-20), math.degrees(a), math.degrees(a)+18, fill=(200, 205, 210), width=5)
    d.ellipse((cx-22, cy-30, cx+22, cy+30), fill=(60, 64, 70)); d.line((cx, cy-ry+10, cx, cy+ry-10), fill=(90, 95, 100), width=4)
    if i in (4, 5): d.ellipse((cx+25, cy-50, cx+60, cy-15), fill=(235, 235, 210))  # the "lesion"
im = im.filter(ImageFilter.GaussianBlur(1.2)); im.save(f"{OUT}/mri_sheet.png")

# monitor screen: cyan UI with scan + AI box
W, H = 960, 600; im = Image.new("RGB", (W, H), (6, 24, 34)); d = ImageDraw.Draw(im)
for y in range(0, H, 24): d.line((0, y, W, y), fill=(10, 40, 54))
d.ellipse((120, 90, 480, 520), fill=(130, 150, 160)); d.ellipse((150, 120, 450, 490), fill=(90, 110, 120))
d.rectangle((300, 180, 390, 270), outline=(80, 240, 220), width=6); d.text((300, 150), "AI 0.93", fill=(80, 240, 220))
for k in range(6): d.rectangle((560, 110 + k*70, 560 + random.randint(120, 330), 140 + k*70), fill=(40, 200, 190))
im.save(f"{OUT}/monitor.png")
print("ok")
