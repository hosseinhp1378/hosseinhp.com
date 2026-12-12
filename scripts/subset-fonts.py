#!/usr/bin/env python3
"""Subsets the site's two variable fonts to what the site renders.

The site ships these files from src/app/fonts/. Rebuild them when the copy
needs a character outside UNICODES (scripts/check-copy.mjs flags one).

Sources: the latin Tilt Warp and Atkinson Hyperlegible Next files Google Fonts
serves (OFL 1.1). Needs fontTools and brotli, in a throwaway venv:

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools brotli
    /tmp/fonts/bin/python scripts/subset-fonts.py tilt-warp-latin.woff2 atkinson-next-latin.woff2
"""
import io
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

# Printable ASCII, the punctuation the copy uses, and the Italian accented
# vowels. Keep in sync with FONT_CHARS in scripts/check-copy.mjs.
UNICODES = list(range(0x20, 0x7F)) + [
    0xA0, 0xB7, 0xD7, 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2212,
    0xC0, 0xC8, 0xC9, 0xCC, 0xD2, 0xD9, 0xE0, 0xE8, 0xE9, 0xEC, 0xF2, 0xF9,
]
# Only tabular figures are used beyond the basics (font-variant-numeric).
FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "rvrn", "tnum"]
# Tilt Warp keeps its turn (YROT) and pins XROT at 0, which the site never
# moves (DESIGN.md, section 3). Atkinson keeps the weights the site uses, 400
# to 800.
FONTS = {
    "tilt-warp": {"XROT": 0, "YROT": (-45, 0, 45)},
    "atkinson-next": {"wght": (400, 400, 800)},
}


def build(src, limits, out):
    font = instancer.instantiateVariableFont(TTFont(src), limits)
    # Round-trip first: an instanced gvar can lack entries the subsetter expects.
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    font = TTFont(buf)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = FEATURES
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    font.flavor = "woff2"
    font.save(out)


if __name__ == "__main__":
    tilt_src, atkinson_src = sys.argv[1:3]
    build(tilt_src, FONTS["tilt-warp"], "src/app/fonts/tilt-warp.woff2")
    build(atkinson_src, FONTS["atkinson-next"], "src/app/fonts/atkinson-next.woff2")
