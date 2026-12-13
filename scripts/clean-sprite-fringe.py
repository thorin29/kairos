#!/usr/bin/env python3
"""
Removes the light fringe around companion sprites (v0.874.1, v0.874.2).

The sprites were cut out of a white background, which left a line of light
pixels along the outside edge: white, or a greyish blend of the dark outline
and white. Invisible on a light page, it shows as a white outline in dark
mode. This peels up to two layers of edge pixels (touching transparency)
that are greyish (channels within 60 of each other) and clearly lighter
(by 50+) than the pixel just inside them. A real outline is darker than
what's inside it, so it stays; white that reaches the edge on its own
(a glove) matches what's inside it, so it stays too.

  python3 scripts/clean-sprite-fringe.py public/companions/*/*.png

Run it once on any new sprite before committing (the existing ones are
done). Needs Pillow.
"""
import sys

from PIL import Image

NEIGHBORS = ((1, 0), (-1, 0), (0, 1), (0, -1))


def lum(p):
    return (p[0] * 299 + p[1] * 587 + p[2] * 114) // 1000


def clean(path, layers=2):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()
    removed = 0
    for _ in range(layers):
        kill = []
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if p[3] == 0 or max(p[:3]) - min(p[:3]) > 60:
                    continue
                for dx, dy in NEIGHBORS:
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] != 0:
                        continue
                    qx, qy = x - dx, y - dy
                    if 0 <= qx < w and 0 <= qy < h:
                        q = px[qx, qy]
                        if q[3] > 0 and lum(p) - lum(q) >= 50:
                            kill.append((x, y))
                            break
        for k in kill:
            px[k] = (0, 0, 0, 0)
        removed += len(kill)
        if not kill:
            break
    if removed:
        im.save(path)
    return removed


if __name__ == "__main__":
    for f in sys.argv[1:]:
        print(f"{f}: {clean(f)} fringe pixels removed")
