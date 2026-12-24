# Draws the Symbiont app icon (1024) and splash (2732) with PIL. Run: python3 scripts/make_icons.py
import math
from PIL import Image, ImageDraw, ImageFilter, ImageFont
S = 4  # supersampling

def cell(size, bg=(24, 15, 10)):
    W = size * S
    im = Image.new('RGB', (W, W), bg)
    glow = Image.new('L', (W, W), 0)
    ImageDraw.Draw(glow).ellipse([W * .14, W * .14, W * .86, W * .86], fill=150)
    glow = glow.filter(ImageFilter.GaussianBlur(W * .06))
    im.paste((90, 60, 140), (0, 0), glow)
    d = ImageDraw.Draw(im)
    c, R = W / 2, W * .34
    # wobbly membrane
    pts = [(c + math.cos(a) * R * (1 + .035 * math.sin(3 * a) + .02 * math.sin(5 * a + 1)), c + math.sin(a) * R * (1 + .035 * math.sin(3 * a) + .02 * math.sin(5 * a + 1))) for a in [i / 180 * math.pi * 2 for i in range(180)]]
    d.polygon(pts, fill=(243, 236, 224))
    inner = [(c + (x - c) * .93, c + (y - c) * .93) for x, y in pts]
    d.polygon(inner, fill=(196, 176, 232))
    # nucleus
    d.ellipse([c - R * .30, c - R * .26, c + R * .26, c + R * .30], fill=(118, 78, 176))
    d.ellipse([c - R * .10, c - R * .04, c + R * .04, c + R * .10], fill=(82, 50, 130))
    # mitochondrion (orange, with cristae)
    mx, my, a = c + R * .42, c - R * .40, -0.6
    mito = Image.new('RGBA', (W, W)); md = ImageDraw.Draw(mito)
    md.rounded_rectangle([c - R * .34, c - R * .15, c + R * .34, c + R * .15], radius=R * .15, fill=(255, 154, 77), outline=(120, 50, 10), width=int(W * .006))
    for k in range(-2, 3):
        x = c + k * R * .11
        md.line([(x, c - R * .1), (x + R * .04, c), (x, c + R * .1)], fill=(150, 60, 10), width=int(W * .006))
    mito = mito.rotate(math.degrees(-a), center=(c, c)).transform((W, W), Image.AFFINE, (1, 0, c - mx, 0, 1, c - my))
    im.paste(mito, (0, 0), mito)
    # chloroplast (green, stacked thylakoids)
    ch = Image.new('RGBA', (W, W)); cd = ImageDraw.Draw(ch)
    cd.ellipse([c - R * .32, c - R * .17, c + R * .32, c + R * .17], fill=(123, 224, 123), outline=(30, 90, 40), width=int(W * .006))
    for k in range(-2, 3):
        x = c + k * R * .11
        cd.rounded_rectangle([x - R * .035, c - R * .08, x + R * .035, c + R * .08], radius=R * .02, fill=(40, 130, 60))
    ch = ch.rotate(25, center=(c, c)).transform((W, W), Image.AFFINE, (1, 0, c - (c - R * .45), 0, 1, c - (c + R * .42)))
    im.paste(ch, (0, 0), ch)
    return im

icon = cell(1024).resize((1024, 1024), Image.LANCZOS)
icon.save('resources/icon.png')
for n in (512, 192, 180):
    icon.resize((n, n), Image.LANCZOS).save(f'icons/icon-{n}.png')
sp = Image.new('RGB', (2732, 2732), (24, 15, 10))
sp.paste(icon.resize((900, 900), Image.LANCZOS), (916, 800))
d = ImageDraw.Draw(sp)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 150)
except Exception: f = ImageFont.load_default()
t = 'Symbiont'; w = d.textlength(t, font=f); d.text(((2732 - w) / 2, 1780), t, font=f, fill=(242, 178, 92))
sp.save('resources/splash.png')
print('ok')
