# Turns the pictures of pieces.py into sprites for the app: removes the haze of the shadow sheet, crops, saves WebP and stage.json.
#   python pack.py <folder with pictures> <app folder>
import json, sys, os
import numpy as np
from PIL import Image
SRC, DST = sys.argv[1], sys.argv[2]; PX = 3
index = json.load(open(f'{SRC}/index.json')); os.makedirs(DST, exist_ok=True); out = {}; total = 0
OPAQUE_Q, Q = 86, 84
for name, d in index.items():
    if name.startswith('icon'): continue                                              # these go into the Android project, see icon.py
    im = Image.open(f'{SRC}/{name}.png'); x, y, w, h = d['box']; rx, ry = d['ref']
    if name == 'valance':                                                             # repeats sideways: keep its full width
        im = im.convert('RGBA'); a = np.asarray(im).astype(np.float32); al = a[..., 3]/255; n = np.where(al > .97, 1, np.clip((al-.06)/.94, 0, 1)*np.clip((al.shape[0]-np.arange(al.shape[0]))[:, None]/30, 0, 1)); a[..., 3] = n*255
        im = Image.fromarray(np.round(a).astype(np.uint8)); box = (0, 0, im.width, im.height)
    elif d['opaque']: im = im.convert('RGB'); box = (0, 0, im.width, im.height)
    else:
        a = np.asarray(im.convert('RGBA')).astype(np.float32); al = a[..., 3]/255
        edge = np.concatenate([al[:3].ravel(), al[-3:].ravel(), al[:, :3].ravel(), al[:, -3:].ravel()]); edge = edge[edge < .5]
        haze = min(.16, float(np.percentile(edge, 60)) + .008) if edge.size else 0        # the sheet is never perfectly clean
        n = np.clip((al-haze)/(1-haze), 0, 1); solid = al > .97
        # shadows must not end in a straight line at the edge of the picture; paper may
        f = 24; H, W = al.shape; ramp = lambda L: np.minimum(1, np.minimum(np.arange(L)+.5, L-np.arange(L)-.5)/f)
        fade = np.minimum.outer(ramp(H), ramp(W)); n = np.where(solid, 1, n*fade); n[n < .012] = 0
        a[..., 3] = n*255; ys, xs = np.where(n > 0); box = (int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1)
        im = Image.fromarray(np.round(a).astype(np.uint8)).crop(box)
    im.save(f'{DST}/{name}.webp', quality=OPAQUE_Q if d['opaque'] else Q, method=6, alpha_quality=90); total += os.path.getsize(f'{DST}/{name}.webp')
    r = lambda v: round(v, 2); out[name] = [r(x+box[0]/PX-rx), r(y+box[1]/PX-ry), r((box[2]-box[0])/PX), r((box[3]-box[1])/PX)]
json.dump(out, open(f'{DST}/stage.json', 'w'), separators=(',', ':')); print(len(out), 'sprites,', total//1024, 'kB')
