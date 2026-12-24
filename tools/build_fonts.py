"""Build the film's static fonts from their open-licensed sources.

Most faces are plain instances of a variable font (or the static file itself), cut down to the characters the film
uses. "Deck Grotesk", the headline face, is Uncut Sans with thinner horizontal strokes, a lower x-height, level
terminals, a redrawn "f" and "r", and side bearings re-spaced for tight display setting.
Sources come from pinned commits, so the result does not depend on the day this is run.

    uv run --with fonttools tools/build_fonts.py
"""
from collections.abc import Iterator
from io import BytesIO
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parent.parent / "assets/fonts"
GOOGLE = "https://raw.githubusercontent.com/google/fonts/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/"
UNCUT = "https://raw.githubusercontent.com/kaspernordkvist/uncut_sans/b3b42467781e3bd98c68f2d70eba325196e7d9c5/"
CHARSET = "".join(map(chr, range(0x20, 0x7F))) + "©·×—–•…‘’“”²€→"

# Licence file kept next to the fonts, by family.
LICENCES = {
    "UncutSans": UNCUT + "LICENSE.txt",
    "Inter": GOOGLE + "inter/OFL.txt",
    "Fraunces": GOOGLE + "fraunces/OFL.txt",
    "SpaceMono": GOOGLE + "spacemono/OFL.txt",
    "SpaceGrotesk": GOOGLE + "spacegrotesk/OFL.txt",
    "ArchivoBlack": GOOGLE + "archivoblack/OFL.txt",
    "PlayfairDisplay": GOOGLE + "playfairdisplay/OFL.txt",
    "BricolageGrotesque": GOOGLE + "bricolagegrotesque/OFL.txt",
    "PlusJakartaSans": GOOGLE + "plusjakartasans/OFL.txt",
    "Arimo": GOOGLE + "arimo/OFL.txt",
}

ROMAN = "fraunces/Fraunces[SOFT,WONK,opsz,wght].ttf"
ITALIC = "fraunces/Fraunces-Italic[SOFT,WONK,opsz,wght].ttf"


def fraunces(opsz: int, wght: int) -> dict:
    return dict(opsz=opsz, wght=wght, SOFT=0, WONK=0)


# file to write -> (source, axis values); no axis values means the source is already static
INSTANCES = {
    **{f"Inter-{w}.ttf": ("inter/Inter[opsz,wght].ttf", dict(opsz=14, wght=w)) for w in (300, 400, 500, 600, 700, 800)},
    **{f"SpaceGrotesk-{w}.ttf": ("spacegrotesk/SpaceGrotesk[wght].ttf", dict(wght=w)) for w in (500, 700)},
    **{f"PlusJakartaSans-{w}.ttf": ("plusjakartasans/PlusJakartaSans[wght].ttf", dict(wght=w)) for w in (500, 600, 700)},
    "Arimo-400.ttf": ("arimo/Arimo[wght].ttf", dict(wght=400)),
    "SpaceMono-400.ttf": ("spacemono/SpaceMono-Regular.ttf", None),
    "SpaceMono-700.ttf": ("spacemono/SpaceMono-Bold.ttf", None),
    "ArchivoBlack.ttf": ("archivoblack/ArchivoBlack-Regular.ttf", None),
    "Fraunces144-400.ttf": (ROMAN, fraunces(144, 400)),
    "Fraunces144-500.ttf": (ROMAN, fraunces(144, 500)),
    "Fraunces24-500.ttf": (ROMAN, fraunces(24, 500)),
    "Fraunces24-600.ttf": (ROMAN, fraunces(24, 600)),
    "Fraunces144-Italic400.ttf": (ITALIC, fraunces(144, 400)),
    "Fraunces24-Italic400.ttf": (ITALIC, fraunces(24, 400)),
    "Fraunces24-Italic500.ttf": (ITALIC, fraunces(24, 500)),
    "Fraunces18-Italic400.ttf": (ITALIC, fraunces(18, 400)),
    "Bricolage96-700.ttf": ("bricolagegrotesque/BricolageGrotesque[opsz,wdth,wght].ttf", dict(opsz=96, wdth=100, wght=700)),
    **{f"InterDisplay-{w}.ttf": ("inter/Inter[opsz,wght].ttf", dict(opsz=32, wght=w)) for w in (400, 500)},
    "Bricolage72-700.ttf": ("bricolagegrotesque/BricolageGrotesque[opsz,wdth,wght].ttf", dict(opsz=72, wdth=100, wght=700)),
    "Bricolage24-700.ttf": ("bricolagegrotesque/BricolageGrotesque[opsz,wdth,wght].ttf", dict(opsz=24, wdth=100, wght=700)),
    # "Playfair Display" is a reserved name, so the cut-down copies carry another.
    "DeckSerif-400.ttf": ("playfairdisplay/PlayfairDisplay[wght].ttf", dict(wght=400)),
    "DeckSerif-Italic400.ttf": ("playfairdisplay/PlayfairDisplay-Italic[wght].ttf", dict(wght=400)),
}
RENAMED = ("DeckSerif", "DeckGrotesk")
# Up to this optical size the italic of Fraunces drops the curls on these letters.
FRAUNCES_PLAIN = dict(opsz=18, letters="bdhklvw")

# Space added to the right and left of a glyph of Uncut Sans, in thousandths of an em: solved by least squares from
# measured gaps in fifteen headlines.
RIGHT = {
    "-": -36, "A": 5, "E": 37, "G": -20, "I": 13, "M": 45, "P": 19, "R": 23, "S": 12, "T": -42, "W": 50,
    "a": 6, "b": 3, "c": 5, "d": 3, "e": 5, "f": -25, "h": 11, "i": 9, "k": -24, "l": 4, "m": -8, "n": 7, "o": 5, "p": 5,
    "r": -16, "s": -1, "t": -26, "u": 11, "v": -20, "w": 19, "x": -26, "y": -29,
}
LEFT = {
    "-": -41, "A": 30, "E": 8, "I": 22, "O": 16, "P": 24, "R": 7, "S": 28,
    "a": -4, "b": 19, "c": -2, "d": 3, "e": 2, "f": -18, "g": 3, "h": 1, "i": 6, "k": -15, "l": 2, "m": -4, "n": 5, "o": 2,
    "p": 9, "r": 5, "s": -14, "t": -2, "u": 8, "v": -10, "w": 19, "x": -17, "y": -14,
}
# Letters of the film's face that are broader or narrower than in Uncut Sans, measured in twenty headlines. They are
# stretched about their middle, so the spacing stays.
STRETCH = {
    "A": 1.10, "B": 1.12, "E": 1.04, "F": 1.13, "M": 1.09, "P": 1.12, "R": 1.09, "S": 1.09, "W": 1.235,
    "a": 0.965, "f": 0.90, "h": 0.985, "i": 0.985, "k": 0.915, "m": 0.97, "p": 0.985, "r": 0.965, "s": 0.965, "t": 0.93,
    "w": 1.07, "x": 0.985, "y": 0.92,
}
# The film's face has more contrast: its horizontal strokes are this many units of weight lighter than its stems.
CONTRAST = 60
# Its lower-case letters are also a little smaller beside the capitals; what rises above them keeps its height.
X_HEIGHT = dict(top=516, scale=0.972, cap=700)

# The weight that spells the product name in the lockup, and the letters that logotype draws its own way: a rounder "S"
# and an "i" under a square dot. SVG path data, y down, in units of the font.
LOGO_WEIGHT = 620
LOGO_LETTERS = {
    "S": (
        "M591,-492L458,-492C452,-572 394,-615 309,-615C220,-615 165,-578 165,-517C165,-457 234,-446 348,-425"
        "C515,-395 602,-344 602,-209C602,-73 496,19 316,19C128,19 17,-78 12,-241L145,-241C153,-145 220,-91 316,-91"
        "C413,-91 466,-131 466,-199C466,-266 399,-279 272,-302C104,-333 33,-397 33,-512C33,-644 138,-725 312,-725"
        "C486,-725 587,-635 591,-492Z"
    ),
    "i": "M72,0L189,0L189,-500L72,-500ZM70,-567L192,-567L192,-699L70,-699Z",
}


def fetch(url: str) -> bytes:
    with urlopen(quote(url, safe=":/")) as response:
        return response.read()


def uncurl(font: TTFont) -> None:
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap.update({ord(c): f"{c}.alt" for c in FRAUNCES_PLAIN["letters"]})


def instance(data: bytes, axes: dict | None) -> TTFont:
    font = TTFont(BytesIO(data), recalcTimestamp=False)
    if axes:
        font = instancer.instantiateVariableFont(font, axes)
    if axes and "WONK" in axes and axes["opsz"] <= FRAUNCES_PLAIN["opsz"]:
        uncurl(font)
    subsetter = Subsetter(Options(layout_features=["kern"], notdef_outline=True, hinting=False))
    subsetter.populate(text=CHARSET)
    subsetter.subset(font)
    return font


def terminals(glyph) -> Iterator[tuple[int, int]]:
    """The two ends of every stroke that is cut off a little aslant, as in "e" and "s"."""
    start = 0
    for end in glyph.endPtsOfContours:
        ring = list(range(start, end + 1))
        for a, b in zip(ring, ring[1:] + ring[:1]):
            (ax, ay), (bx, by) = glyph.coordinates[a], glyph.coordinates[b]
            if glyph.flags[a] & glyph.flags[b] & 1 and 40 < abs(bx - ax) < 160 and 0 < abs(by - ay) < 0.3 * abs(bx - ax):
                yield a, b
        start = end + 1


def lowered(y: float) -> float:
    top, scale, cap = X_HEIGHT["top"], X_HEIGHT["scale"], X_HEIGHT["cap"]
    if y <= 0:
        return y
    return y * scale if y <= top else cap - (cap - y) * (cap - top * scale) / (cap - top)


def refine(font: TTFont, lighter: TTFont) -> None:
    """Takes the heights of every outline from a lighter weight, which thins the horizontals, and cuts strokes off level."""
    lower_case = {name for code, name in font.getBestCmap().items() if chr(code).islower()}
    for name in font.getGlyphOrder():
        glyph, thin = font["glyf"][name], lighter["glyf"][name]
        if glyph.numberOfContours <= 0:
            continue
        points = glyph.coordinates
        for i, (x, _) in enumerate(points):
            y = thin.coordinates[i][1]
            points[i] = (x, lowered(y) if name in lower_case else y)
        for a, b in terminals(glyph):
            level = (points[a][1] + points[b][1]) / 2
            points[a], points[b] = (points[a][0], level), (points[b][0], level)


def respace(font: TTFont) -> None:
    glyphs, table, metrics = font.getGlyphSet(), font["glyf"], font["hmtx"]
    moved = {}
    for code, name in font.getBestCmap().items():
        left, right, stretch = LEFT.get(chr(code), 0), RIGHT.get(chr(code), 0), STRETCH.get(chr(code), 1)
        if left == right == 0 and stretch == 1:
            continue
        outline, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
        glyphs[name].draw(outline)
        middle = (table[name].xMin + table[name].xMax) / 2
        outline.replay(TransformPen(pen, (stretch, 0, 0, 1, left - (stretch - 1) * middle, 0)))
        moved[name] = (pen.glyph(), metrics[name][0] + left + right)
    for name, (outline, advance) in moved.items():
        table[name] = outline
        outline.recalcBounds(table)
        metrics[name] = (advance, outline.xMin)


def replace(font: TTFont, name: str, pen: TTGlyphPen) -> None:
    """Puts another outline in the place of a letter, which keeps its advance."""
    outline = pen.glyph()
    font["glyf"][name] = outline
    outline.recalcBounds(font["glyf"])
    font["hmtx"][name] = (font["hmtx"][name][0], outline.xMin)


def redraw_hooks(font: TTFont) -> None:
    """Uncut Sans ends "f" and "r" in a level arm; here the arm bows over, dips a little and is cut off upright."""
    old_f, old_r, stem = font["glyf"]["f"], font["glyf"]["r"], font["glyf"]["l"]
    x_height = old_r.yMax
    bar = x_height - min(y for _, y in old_f.coordinates if y > 0)

    foot = [x for x, y in old_f.coordinates if y == 0]
    left = round((sum(foot) - (stem.xMax - stem.xMin)) / 2)
    right, end = left + stem.xMax - stem.xMin, old_f.xMax - 23
    top = 722
    under = round(top - 1.1 * bar)
    f = TTGlyphPen(None)
    f.moveTo((left, 0))
    f.lineTo((left, 560))
    f.qCurveTo((left, 648), (left + 72, top), (end - 58, top))
    f.qCurveTo((end - 25, top), (end, top - 10))
    f.lineTo((end, under - 7))
    f.qCurveTo((end - 20, under), (end - 44, under))
    f.qCurveTo((right + 27, under), (right, under - 32), (right, under - 74))
    f.lineTo((right, 0))
    f.closePath()
    f.moveTo((old_f.xMin, x_height))
    f.lineTo((end, x_height))
    f.lineTo((end, x_height - bar))
    f.lineTo((old_f.xMin, x_height - bar))
    f.closePath()

    left, right = old_r.xMin, max(x for x, y in old_r.coordinates if y == 0)
    end, top = old_r.xMax - 25, x_height + 17
    under = round(top - 1.2 * bar)
    r = TTGlyphPen(None)
    r.moveTo((left, 0))
    r.lineTo((left, x_height))
    r.lineTo((right, x_height))
    r.lineTo((right, x_height - bar))
    r.qCurveTo((right + 20, top - 46), (right + 70, top), (end - 44, top))
    r.qCurveTo((end - 19, top), (end, top - 5))
    r.lineTo((end, under - 6))
    r.qCurveTo((end - 24, under), (end - 49, under))
    r.qCurveTo((right + 66, under), (right, under - 80), (right, under - 175))
    r.lineTo((right, 0))
    r.closePath()

    replace(font, "f", f)
    replace(font, "r", r)


def redraw_logo(font: TTFont) -> None:
    upright = (1, 0, 0, -1, 0, 0)
    for name, outline in LOGO_LETTERS.items():
        glyph = TTGlyphPen(None)
        parse_path(outline, TransformPen(Cu2QuPen(glyph, max_err=0.5), upright))
        replace(font, name, glyph)


def rename(font: TTFont, name: str) -> None:
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = name.replace(" ", "-") if record.nameID == 6 else name


def write(font: TTFont, file: str) -> None:
    if file.startswith(RENAMED):
        rename(font, file.removesuffix(".ttf").replace("Deck", "Deck ", 1).replace("-", " "))
    font.save(OUT / file)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    sources: dict[str, bytes] = {}
    for file, (source, axes) in INSTANCES.items():
        if source not in sources:
            sources[source] = fetch(GOOGLE + source)
        write(instance(sources[source], axes), file)
    uncut = fetch(UNCUT + "Variable/UncutSans-Variable.ttf")
    for weight in (400, 460, 540, 620):
        font = instance(uncut, dict(wght=weight, ital=0))
        refine(font, instance(uncut, dict(wght=weight - CONTRAST, ital=0)))
        respace(font)
        redraw_hooks(font)
        if weight == LOGO_WEIGHT:
            redraw_logo(font)
        write(font, f"DeckGrotesk-{weight}.ttf")
    for family, url in LICENCES.items():
        (OUT / f"OFL-{family}.txt").write_bytes(fetch(url))
    print("fonts written to", OUT)


if __name__ == "__main__":
    main()
