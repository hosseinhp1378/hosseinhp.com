#!/usr/bin/env python3
"""Subsets the site's two variable fonts to what the site renders.

The site ships these files from src/app/fonts/. Rebuild them when the copy
needs a character outside UNICODES (scripts/check-copy.mjs flags one).

Sources: the latin Saira and Newsreader files Google Fonts serves (OFL 1.1),
for example the ones next/font/google downloads. Needs fontTools and brotli,
in a throwaway venv:

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools brotli
    /tmp/fonts/bin/python scripts/subset-fonts.py saira-latin.woff2 newsreader-latin.woff2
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
# Saira keeps its default weight (moving it grows the file) and drops the
# expanded widths, which the site never sets. Newsreader pins optical size.
FONTS = {
    "saira": {"wght": (100, 100, 850), "wdth": (56, 100, 100)},
    "newsreader": {"opsz": 18, "wght": (400, 400, 700)},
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
    saira_src, newsreader_src = sys.argv[1:3]
    build(saira_src, FONTS["saira"], "src/app/fonts/saira.woff2")
    build(newsreader_src, FONTS["newsreader"], "src/app/fonts/newsreader.woff2")
