"""
Regenerates src/fonts/InterVariable-latin.woff2 from the unmodified Inter v4.1 file (WP-08A).

Usage (needs fonttools 4.60.1 and brotli 1.1.0, development-only, not repository dependencies):
    python3 scripts/fonts/subset-inter.py            # from apps/web, after a production build

Keeps the variable weight axis and all OpenType layout features (cv11, ss01, kerning). Inter is
licensed under the SIL OFL 1.1 with no Reserved Font Name, so a subset may keep the name; the
licence file is kept beside it. The coverage check fails if any character used in the exported
site (out/) or in the site's source text is missing from the subset.
"""
import glob, html, re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

WEB = Path(__file__).resolve().parents[2]
SRC = WEB / "src/fonts/InterVariable.woff2"
DST = WEB / "src/fonts/InterVariable-latin.woff2"

RANGES = [
    (0x0020, 0x007E),  # Basic Latin
    (0x00A0, 0x017F),  # Latin-1 Supplement, Latin Extended-A (includes the wordmark's dotless i)
    (0x0192, 0x0192), (0x0218, 0x021B), (0x02C6, 0x02DD),
    (0x2000, 0x206F),  # General Punctuation (dashes, quotes, ellipsis)
    (0x20A8, 0x20AC),  # currency incl. rupee and euro
    (0x2100, 0x2122), (0x2190, 0x2199), (0x2212, 0x2215), (0x2260, 0x2265), (0x2713, 0x2714), (0xFFFD, 0xFFFD),
]

def unicodes():
    return [c for a, b in RANGES for c in range(a, b + 1)]

def used_characters():
    chars = set()
    for f in glob.glob(str(WEB / "out/**/*.html"), recursive=True):
        text = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>|<[^>]+>", " ", Path(f).read_text("utf8"))
        chars |= set(html.unescape(text))
    for f in [p for p in glob.glob(str(WEB / "src/**/*.ts*"), recursive=True) if ".test." not in p]:
        for s in re.findall(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"|`([^`]*)`", Path(f).read_text("utf8")):
            chars |= set("".join(s))
    return {c for c in chars if c.isprintable() and not c.isspace()}

def main():
    if not (WEB / "out").exists():
        sys.exit("Build the production site first (out/ is needed for the coverage check).")
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.glyph_names = False
    font = subset.load_font(str(SRC), opts)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes())
    sub.subset(font)
    subset.save_font(font, str(DST), opts)

    cmap = TTFont(str(DST)).getBestCmap()
    axes = [a.axisTag for a in TTFont(str(DST))["fvar"].axes]
    missing = sorted(c for c in used_characters() if ord(c) not in cmap)
    print(f"{SRC.name}: {SRC.stat().st_size} bytes -> {DST.name}: {DST.stat().st_size} bytes; axes {axes}; glyphs {len(cmap)}")
    if missing:
        sys.exit("Missing characters: " + " ".join(f"U+{ord(c):04X}({c})" for c in missing))
    print("coverage: every character used by the site is in the subset")

main()
