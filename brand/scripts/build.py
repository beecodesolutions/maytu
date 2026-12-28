#!/usr/bin/env python3
"""Regenerate Maytu's distribution assets from the application theme and brand paths.

Run from anywhere: python3 brand/scripts/build.py
Requires fonttools with Brotli support, Inkscape and Pillow (for favicon.ico).
No application sources are written. The editorial concept reference is not generated.
"""
import json
import math
import re
import subprocess
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
BRAND = ROOT / "brand"
THEME = (ROOT / "ui/src/app/theme.ts").read_text()
TYPE = (ROOT / "ui/src/app/theme/typography.ts").read_text()
STYLES = (ROOT / "ui/src/app/theme/styles.ts").read_text()
MARK = (ROOT / "ui/src/components/MaytuBrand.tsx").read_text()
PATHS = re.findall(r'\bd="([^"]+)"', MARK)
assert len(PATHS) == 3 and 'viewBox="0 0 64 64"' in MARK, "Review the symbol geometry before regenerating"
assert 'fill={theme.palette.secondary.main}' in MARK and MARK.count('fill="currentColor"') == 2
assert "letterSpacing: '-0.04em'" in TYPE and "fontWeight: 700" in TYPE, "Review the wordmark"
assert "width: 32" in STYLES and "height: 32" in STYLES, "Review symbol proportions"


def field(block, name):
    match = re.search(r"\b" + re.escape(name) + r"\s*:\s*'(#[0-9A-Fa-f]{6,8})'", block)
    if not match:
        raise ValueError(f"Missing literal color {name}")
    return match.group(1).upper()


def role(block, name):
    match = re.search(r"\b" + re.escape(name) + r"\s*:\s*\{([^{}]+)\}", block)
    if not match:
        raise ValueError(f"Missing literal role {name}")
    return match.group(1)


light_source, dark_source = THEME.split("export const lightTheme = createTheme", 1)[1].split("export const darkTheme = createTheme", 1)


def palette(source, dark=False):
    colors = {}
    for name in ("primary", "secondary", "success", "warning", "error", "info"):
        item = role(source, name)
        colors[name] = {k: field(item, k) for k in ("main", "light", "dark")}
        if name in ("primary", "secondary"):
            colors[name]["contrastText"] = field(item, "contrastText")
    nav = role(light_source, "navigation")
    colors["navigation"] = {k: field(nav, k) for k in ("main", "contrastText", "selected")}
    if dark:
        colors["selection"] = {
            "main": field(role(source, "selection"), "main"),
            "onNavigation": field(role(light_source, "selection"), "onNavigation"),
        }
    else:
        colors["selection"] = {k: field(role(source, "selection"), k) for k in ("main", "onNavigation")}
    colors["background"] = {k: field(role(source, "background"), k) for k in ("default", "paper")}
    colors["text"] = {k: field(role(source, "text"), k) for k in ("primary", "secondary", "disabled")}
    colors["accent"] = {"main": field(role(source, "accent"), "main")}
    colors["divider"] = field(source, "divider")
    return colors


L = palette(light_source)
D = palette(dark_source, True)
DESCRIPTOR = "Gestión de campings y pequeños alojamientos"
DESCRIPTOR_LINES = ("Gestión de campings", "y pequeños alojamientos")
WEBSITE = "maytu.app"

FOREST = L["primary"]["main"]
GOLD = L["secondary"]["main"]
NAV = L["navigation"]["main"]
CREAM = L["navigation"]["contrastText"]
SAND = L["background"]["default"]
PAPER = L["background"]["paper"]
INK = L["text"]["primary"]
SUBTLE = L["text"]["secondary"]
VARIANTS = {
    "light": (FOREST, GOLD),
    "dark": (CREAM, GOLD),
    "mono-forest": (FOREST, FOREST),
    "mono-cream": (CREAM, CREAM),
}
FONTS = {
    "serif": ("Source Serif 4", "Source Serif 4 Variable", "Georgia, serif", "source-serif-4-latin-variable.woff2"),
    "sans": ("Source Sans 3", "Source Sans 3 Variable", "system-ui, sans-serif", "source-sans-3-latin-variable.woff2"),
}
FONT_FILES = {face: TTFont(ROOT / "ui/public/fonts" / definition[3]) for face, definition in FONTS.items()}


def number(value):
    return f"{value:.3f}".rstrip("0").rstrip(".") or "0"


class Word:
    """The distribution form uses paths from the actual self-hosted font, not a substitute."""

    def __init__(self, value, size, face="serif", weight=700, tracking=0):
        self.value, self.size, self.face, self.weight, self.tracking = value, size, face, weight, tracking
        font = FONT_FILES[face]
        units = font["head"].unitsPerEm
        self.scale = size / units
        glyphs = font.getGlyphSet(location={"wght": weight})
        cmap = font.getBestCmap()
        self.glyph_paths = []
        cursor = 0
        bounds = []
        for letter in value:
            glyph = glyphs[cmap[ord(letter)]]
            path_pen = SVGPathPen(glyphs, ntos=number)
            glyph.draw(path_pen)
            commands = path_pen.getCommands()
            if commands:
                bounds_pen = BoundsPen(glyphs)
                glyph.draw(bounds_pen)
                x1, y1, x2, y2 = bounds_pen.bounds
                bounds.append((cursor + x1, y1, cursor + x2, y2))
                self.glyph_paths.append((cursor, commands))
            cursor += glyph.width + tracking * units
        assert bounds
        self.left, self.bottom = min(x[0] for x in bounds) * self.scale, min(x[1] for x in bounds) * self.scale
        self.right, self.top = max(x[2] for x in bounds) * self.scale, max(x[3] for x in bounds) * self.scale
        self.width = self.right - self.left
        self.height = self.top - self.bottom

    def draw(self, x, y, color, outlined, align="left"):
        # x/y describe the visual bounding box, not the baseline.
        if align == "center":
            x -= self.width / 2
        origin = x - self.left
        baseline = y + self.top
        if outlined:
            return (
                f'<g fill="{color}" aria-label="{escape(self.value)}" transform="translate({number(origin)} {number(baseline)}) scale({number(self.scale)} {number(-self.scale)})">'
                + "".join(f'<path transform="translate({number(offset)} 0)" d="{path}"/>' for offset, path in self.glyph_paths)
                + "</g>"
            )
        family, variable, fallback, _ = FONTS[self.face]
        return (
            f'<text x="{number(origin)}" y="{number(baseline)}" fill="{color}" '
            f'font-family="{family}, {variable}, {fallback}" font-size="{self.size}" '
            f'font-weight="{self.weight}" font-kerning="none" style="font-optical-sizing:none" letter-spacing="{self.tracking}em">{escape(self.value)}</text>'
        )


def symbol(x, y, size, base, accent):
    return (
        f'<g transform="translate({number(x)} {number(y)}) scale({number(size / 64)})">'
        + "".join(f'<path fill="{color}" d="{path}"/>' for color, path in zip((base, accent, base), PATHS))
        + "</g>"
    )


def lockup(x, y, size, base, accent, outlined, align="left"):
    text = Word("maytu", size, tracking=0)
    # Same mark-to-wordmark size relationship and 1:4 gap as MaytuBrand.
    width = size * 1.25 + text.width
    if align == "center":
        x -= width / 2
    return width, symbol(x, y, size, base, accent) + text.draw(x + size * 1.25, y + (size - text.height) / 2, base, outlined)


def document(width, height, content, title):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img">'
        f'<title>{escape(title)}</title>{content}</svg>\n'
    )


def save(relative, svg):
    path = BRAND / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(svg)
    return path


def raster(path, target, width=None):
    target = Path(target)
    args = ["inkscape", str(path), "--export-area-page", f"--export-filename={target}"]
    if width:
        args += [f"--export-width={width}"]
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def make_logo(composition, variant, outlined):
    base, accent = VARIANTS[variant]
    if composition == "symbol":
        w = h = 96
        body = symbol(16, 16, 64, base, accent)
    elif composition == "horizontal":
        width, body = lockup(16, 16, 64, base, accent, outlined)
        w, h = math.ceil(width + 32), 96
    else:
        text = Word("maytu", 64, tracking=0)
        w = math.ceil(max(80, text.width) + 40)
        h = math.ceil(20 + 80 + 16 + text.height + 20)
        body = symbol((w - 80) / 2, 20, 80, base, accent) + text.draw(w / 2, 116, base, outlined, "center")
    return document(w, h, body, f"Maytu · {composition} · {variant}")


def rect(x, y, w, h, color, radius=0, stroke=None):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{color}"' + (f' stroke="{stroke}"' if stroke else "") + "/>"


def make_avatar(variant):
    bg, base, accent = (NAV, CREAM, GOLD) if variant == "forest" else (SAND, FOREST, GOLD)
    return document(256, 256, rect(0, 0, 256, 256, bg, 48) + symbol(56, 56, 144, base, accent), f"Maytu · Avatar {variant}")


def make_cover(outlined):
    body = rect(0, 0, 1600, 500, NAV)
    body += f'<g opacity="0.085">{symbol(1100, -80, 650, CREAM, CREAM)}</g>'
    _, logo = lockup(112, 112, 104, CREAM, GOLD, outlined)
    body += logo
    body += rect(118, 272, 72, 4, GOLD, 2)
    body += Word(DESCRIPTOR, 43, "sans", 400).draw(118, 303, CREAM, outlined)
    body += Word(WEBSITE, 28, "sans", 600).draw(118, 407, CREAM, outlined)
    return document(1600, 500, body, "Maytu · Portada comercial")


def make_video(kind, outlined, vertical=False):
    intro = kind == "intro"
    background, foreground = (SAND, FOREST) if intro else (NAV, CREAM)
    if vertical:
        width, height = 1080, 1920
        body = rect(0, 0, width, height, background)
        _, logo = lockup(540, 700 if intro else 625, 156, foreground, GOLD, outlined, "center")
        body += logo
        body += rect(504, 917 if intro else 842, 72, 4, GOLD, 2)
        y = 987 if intro else 912
        for line in DESCRIPTOR_LINES:
            body += Word(line, 56, "sans", 400).draw(540, y, foreground, outlined, "center")
            y += 76
        if not intro:
            body += Word(WEBSITE, 56, "sans", 600).draw(540, 1220, foreground, outlined, "center")
    else:
        width, height = 1920, 1080
        body = rect(0, 0, width, height, background)
        _, logo = lockup(960, 380 if intro else 310, 160, foreground, GOLD, outlined, "center")
        body += logo
        body += rect(924, 588 if intro else 518, 72, 4, GOLD, 2)
        body += Word(DESCRIPTOR, 56, "sans", 400).draw(960, 640 if intro else 570, foreground, outlined, "center")
        if not intro:
            body += Word(WEBSITE, 56, "sans", 600).draw(960, 715, foreground, outlined, "center")
    return document(width, height, body, f"Maytu · Video · {kind}" + (" · vertical" if vertical else ""))


def contrast(a, b):
    def luminance(value):
        rgb = [int(value[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        channels = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in rgb]
        return sum(a * b for a, b in zip(channels, (0.2126, 0.7152, 0.0722)))
    first, second = sorted((luminance(a), luminance(b)))
    return (second + 0.05) / (first + 0.05)


def create_validation():
    # These are rendered from the same SVG generators as the distribution assets.
    width, height = 1600, 1050
    body = rect(0, 0, width, height, PAPER)
    body += Word("Maytu · Variantes del logo", 52, "serif", 600).draw(64, 54, INK, True)
    body += Word("Trazado vigente de la aplicación · Revisión visual", 24, "sans", 400).draw(64, 125, SUBTLE, True)
    for index, (variant, (base, gold)) in enumerate(VARIANTS.items()):
        x = 64 + (index % 2) * 752
        y = 190 + (index // 2) * 342
        bg = SAND if index % 2 == 0 else NAV
        txt = INK if index % 2 == 0 else CREAM
        body += rect(x, y, 720, 310, bg, 16)
        body += Word(variant, 24, "sans", 600).draw(x + 36, y + 26, txt, True)
        _, group = lockup(x + 36, y + 104, 66, base, gold, True)
        body += group
        body += symbol(x + 535, y + 79, 90, base, gold)
        body += Word("maytu", 52, tracking=0).draw(x + 580, y + 185, base, True, "center")
        for px, offset in ((16, 0), (32, 70), (48, 160), (64, 270)):
            body += symbol(x + 36 + offset, y + 219 + (64 - px), px, base, gold)
            body += Word(f"{px} px", 15, "sans", 400).draw(x + 36 + offset, y + 285, txt, True)
    body += Word("Para tamaños muy pequeños, usa la variante monocromática.", 22, "sans", 400).draw(64, 914, SUBTLE, True)
    body += Word("El dorado es un acento visual, no un color para textos pequeños sobre arena.", 22, "sans", 400).draw(64, 952, SUBTLE, True)
    with TemporaryDirectory() as tmp:
        temp = Path(tmp) / "logos.svg"
        temp.write_text(document(width, height, body, "Maytu · Validación de logos"))
        raster(temp, BRAND / "validation/logos.png")

    height = 1640
    body = rect(0, 0, width, height, SAND)
    body += Word("Maytu · Paleta y aplicaciones", 52, "serif", 600).draw(64, 54, INK, True)
    colors = (("Bosque", FOREST), ("Navegación", NAV), ("Dorado", GOLD), ("Arena", SAND), ("Crema", CREAM), ("Salvia", D["primary"]["main"]), ("Vino", L["accent"]["main"]), ("Carbón", D["background"]["default"]))
    for i, (label, color) in enumerate(colors):
        x = 64 + (i % 4) * 376
        y = 150 + (i // 4) * 145
        body += rect(x, y, 340, 112, color, 12, L["divider"])
        text_color = INK if contrast(INK, color) > contrast(PAPER, color) else PAPER
        body += Word(label, 24, "sans", 600).draw(x + 20, y + 23, text_color, True)
        body += Word(color, 20, "sans", 400).draw(x + 20, y + 62, text_color, True)
    # Avatar treatments shown on neutral surfaces.
    body += Word("Avatar", 27, "sans", 600).draw(64, 469, INK, True)
    for i, variant in enumerate(("forest", "sand")):
        x = 64 + i * 165
        bg, base, accent = (NAV, CREAM, GOLD) if variant == "forest" else (SAND, FOREST, GOLD)
        body += rect(x, 520, 135, 135, bg, 25, L["divider"])
        body += symbol(x + 30, 550, 75, base, accent)
    body += Word("Tipografía", 27, "sans", 600).draw(468, 469, INK, True)
    body += Word("Tu alojamiento, en orden", 49, "serif", 600).draw(468, 523, INK, True)
    body += Word("Source Serif 4 · Source Sans 3", 25, "sans", 400).draw(468, 593, SUBTLE, True)
    # Miniature cover, intro and outro, same exact artwork.
    body += Word("Portada y tarjetas de video", 27, "sans", 600).draw(64, 693, INK, True)
    cover_inner = re.sub(r'^.*?</title>', "", make_cover(True), count=1).replace("</svg>\n", "")
    intro_inner = re.sub(r'^.*?</title>', "", make_video("intro", True), count=1).replace("</svg>\n", "")
    outro_inner = re.sub(r'^.*?</title>', "", make_video("outro", True), count=1).replace("</svg>\n", "")
    body += f'<svg x="64" y="750" width="672" height="210" viewBox="0 0 1600 500" overflow="hidden">{cover_inner}</svg>'
    body += rect(771, 749, 348, 197, SAND, 0, L["divider"])
    body += f'<svg x="772" y="750" width="346" height="195" viewBox="0 0 1920 1080" overflow="hidden">{intro_inner}</svg>'
    body += f'<svg x="1148" y="750" width="346" height="195" viewBox="0 0 1920 1080" overflow="hidden">{outro_inner}</svg>'
    body += Word("Tarjetas de video vertical · 1080 × 1920", 27, "sans", 600).draw(64, 1045, INK, True)
    for x, kind in ((64, "intro"), (408, "outro")):
        inner = re.sub(r'^.*?</title>', "", make_video(kind, True, True), count=1).replace("</svg>\n", "")
        body += rect(x - 1, 1100 - 1, 272, 482, SAND, 0, L["divider"])
        body += f'<svg x="{x}" y="1100" width="270" height="480" viewBox="0 0 1080 1920" overflow="hidden">{inner}</svg>'
    body += Word("Formato 9:16", 42, "serif", 600).draw(770, 1250, INK, True)
    body += Word("Para compartir desde el celular", 25, "sans", 400).draw(770, 1315, SUBTLE, True)
    with TemporaryDirectory() as tmp:
        temp = Path(tmp) / "applications.svg"
        temp.write_text(document(width, height, body, "Maytu · Validación de aplicaciones"))
        raster(temp, BRAND / "validation/applications.png")


def main():
    # Build machine-readable snapshot; the application's TS files remain canonical.
    tokens = {
        "$description": "Snapshot from the Maytu theme and brand positioning. Regenerate rather than hand-edit.",
        "positioning": {"descriptor": DESCRIPTOR, "website": WEBSITE},
        "source": ["ui/src/app/theme.ts", "ui/src/app/theme/typography.ts", "ui/src/app/theme/styles.ts", "ui/src/components/MaytuBrand.tsx"],
        "palette": {"light": L, "dark": D},
        "typography": {
            "editorial": {"family": FONTS["serif"][0], "file": "ui/public/fonts/" + FONTS["serif"][3], "weights": [200, 900]},
            "operational": {"family": FONTS["sans"][0], "file": "ui/public/fonts/" + FONTS["sans"][3], "weights": [200, 900]},
            "wordmark": {"family": FONTS["serif"][0], "weight": 700, "letterSpacingEm": -0.04, "case": "lowercase", "distributionLetterSpacingEm": 0},
        },
        "logo": {name: {"base": base, "accent": gold} for name, (base, gold) in VARIANTS.items()},
    }
    (BRAND / "tokens.json").write_text(json.dumps(tokens, indent=2, ensure_ascii=False) + "\n")
    for composition in ("symbol", "horizontal", "vertical"):
        for variant in VARIANTS:
            stem = f"assets/logo/{composition}-{variant}"
            path = save(stem + ".svg", make_logo(composition, variant, False))
            if composition != "symbol":
                path = save(stem + "-outlined.svg", make_logo(composition, variant, True))
            raster(path, BRAND / (stem + ".png"), 1024 if composition == "symbol" else 1200)
    for variant in ("forest", "sand"):
        path = save(f"assets/avatar/avatar-{variant}.svg", make_avatar(variant))
        for size in (256, 512, 1024):
            raster(path, BRAND / f"assets/avatar/avatar-{variant}-{size}.png", size)
    favicon_svg = ROOT / "ui/public/maytu-mark.svg"
    favicon_copy = BRAND / "assets/avatar/favicon.svg"
    favicon_copy.write_bytes(favicon_svg.read_bytes())
    (BRAND / "assets/avatar/app-icon.svg").write_bytes((ROOT / "ui/public/maytu-app-icon.svg").read_bytes())
    with TemporaryDirectory() as tmp:
        full = Path(tmp) / "favicon.png"
        raster(favicon_svg, full, 256)
        with Image.open(full) as img:
            img.save(BRAND / "assets/avatar/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    for name, maker in (
        ("assets/cover/commercial-cover", make_cover),
        ("assets/video/tour-intro", lambda outlined: make_video("intro", outlined)),
        ("assets/video/tour-outro", lambda outlined: make_video("outro", outlined)),
        ("assets/video/tour-intro-vertical", lambda outlined: make_video("intro", outlined, True)),
        ("assets/video/tour-outro-vertical", lambda outlined: make_video("outro", outlined, True)),
    ):
        save(name + ".svg", maker(False))
        path = save(name + "-outlined.svg", maker(True))
        raster(path, BRAND / (name + ".png"))
    create_validation()

    for fg, bg, name in [(FOREST, SAND, "forest / sand"), (CREAM, NAV, "cream / navigation"), (GOLD, NAV, "gold / navigation"), (GOLD, SAND, "gold / sand")]:
        print(f"{name}: {contrast(fg, bg):.2f}:1")
    print("Maytu brand kit regenerated.")


if __name__ == "__main__":
    main()
