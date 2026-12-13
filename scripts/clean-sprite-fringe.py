#!/usr/bin/env python3
"""
Removes the white fringe around companion sprites (v0.874.1).

The sprites were cut out of a white background, which left a line of
near-white pixels along the outside edge. Invisible on a light page, it shows
as a white outline in dark mode. This peels up to two layers of near-white
pixels that touch transparency (or the image edge). White inside a sprite
(eyes, gloves) sits behind its black outline and is never reached.

  python3 scripts/clean-sprite-fringe.py public/companions/*/*.png

Run it once on any new sprite before committing (the existing ones are
done): a second run would start on white parts that reach the edge.
Needs Pillow.
"""
import sys

from PIL import Image

NEIGHBORS = ((1, 0), (-1, 0), (0, 1), (0, -1))


def near_white(p):
    r, g, b, a = p
    return a > 0 and min(r, g, b) >= 215 and max(r, g, b) - min(r, g, b) <= 30


def clean(path, layers=2):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()
    removed = 0
    for _ in range(layers):
        edge = []
        for y in range(h):
            for x in range(w):
                if not near_white(px[x, y]):
                    continue
                if x in (0, w - 1) or y in (0, h - 1) or any(
                    0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] == 0 for dx, dy in NEIGHBORS
                ):
                    edge.append((x, y))
        for p in edge:
            px[p] = (0, 0, 0, 0)
        removed += len(edge)
    if removed:
        im.save(path)
    return removed


if __name__ == "__main__":
    for f in sys.argv[1:]:
        n = clean(f)
        print(f"{f}: {n} fringe pixels removed")
