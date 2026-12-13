#!/usr/bin/env python3
"""
Removes the light fringe around companion sprites (v0.874.1–v0.874.3).

The sprites were cut out of a white background, which left light pixels
outside their dark outline: white, or a grey blend of outline and white.
Invisible on a light page, they show as a white outline in dark mode.

A pixel goes when it touches transparency in some direction (sideways or
diagonally, for stair-step corners), it's greyish and light, and the pixel
on the opposite side, just inside it, is 50+ darker. The outline itself is
darker than what's inside it, and a fill that reaches the edge matches what's
inside it, so neither is touched. A second run removes nothing (checked).

  python3 scripts/clean-sprite-fringe.py public/companions/*/*.png

For a new sprite: run it once, check it on a dark background at the size it's
shown (image-rendering: pixelated), then bump SPRITE_REV in
src/lib/companions.ts so browsers and the app fetch the new image instead of
a cached one. Needs Pillow.
"""
import sys

from PIL import Image

N8 = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]


def lum(p):
    return (p[0] * 299 + p[1] * 587 + p[2] * 114) // 1000


def clean(path, passes=3):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()

    def clear(x, y):
        return not (0 <= x < w and 0 <= y < h) or px[x, y][3] == 0

    removed = 0
    for _ in range(passes):
        kill = []
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if p[3] == 0 or max(p[:3]) - min(p[:3]) > 70 or lum(p) < 100:
                    continue
                for dx, dy in N8:
                    if not clear(x + dx, y + dy):
                        continue
                    qx, qy = x - dx, y - dy
                    if 0 <= qx < w and 0 <= qy < h:
                        q = px[qx, qy]
                        if q[3] and lum(p) - lum(q) >= 50:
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
