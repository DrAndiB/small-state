# Puts the two icon layers into the Android project and shows how launchers cut them.  python icon.py <folder with pictures> <android res folder> [preview.png]
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
SRC, RES = sys.argv[1], sys.argv[2]
vivid = lambda im, c, k: ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(c)).enhance(k)      # a launcher shows it very small
back = vivid(Image.open(f'{SRC}/icon-back.png').convert('RGB'), 1.4, 1.07); a = np.asarray(Image.open(f'{SRC}/icon-front.png').convert('RGBA')).astype(np.float32)
al = a[..., 3]/255; haze = .42      # only the deep shadows right behind the paper stay, the moon must not be dimmed
a[..., 3] = np.where(al > .97, 1, np.clip((al-haze)/(1-haze), 0, 1)*.7)*255; front = Image.fromarray(np.round(a).astype(np.uint8)); alpha = front.getchannel('A'); front = vivid(front.convert('RGB'), 1.15, 1.06).convert('RGBA'); front.putalpha(alpha)
for d, n in (('mdpi', 108), ('hdpi', 162), ('xhdpi', 216), ('xxhdpi', 324), ('xxxhdpi', 432)):
    os.makedirs(f'{RES}/mipmap-{d}', exist_ok=True)
    back.resize((n, n), Image.LANCZOS).save(f'{RES}/mipmap-{d}/ic_launcher_background.webp', quality=92, method=6); front.resize((n, n), Image.LANCZOS).save(f'{RES}/mipmap-{d}/ic_launcher_foreground.webp', quality=92, method=6)
if len(sys.argv) > 3:
    full = back.convert('RGBA'); full.alpha_composite(front); N = full.width; m = N*18//108; view = full.crop((m, m, N-m, N-m)).convert('RGB'); W = Image.new('RGB', (1500, 460), '#e9e6ef'); ImageDraw.Draw(W).rectangle((750, 0, 1500, 460), fill='#1b1d24')
    for x0 in (0, 750):
        x = x0+20
        for n, shape in ((300, 'round'), (150, 'squircle'), (96, 'round'), (48, 'round')):
            mask = Image.new('L', (n*4, n*4), 0); g = ImageDraw.Draw(mask); g.ellipse((0, 0, n*4-1, n*4-1), fill=255) if shape == 'round' else g.rounded_rectangle((0, 0, n*4-1, n*4-1), n*1.1, fill=255)
            W.paste(view.resize((n, n), Image.LANCZOS), (x, 60), mask.resize((n, n), Image.LANCZOS)); x += n+30
    W.save(sys.argv[3])
