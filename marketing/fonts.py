"""Optional asset refresh with fonttools and brotli. Run from marketing/."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

for family in ('serif', 'sans'):
    path, = Path('../ui/public/fonts').glob(f'source-{family}-*.woff2')
    font = TTFont(path)
    axes = {axis.axisTag: axis.defaultValue for axis in font['fvar'].axes}
    axes['wght'] = 600 if family == 'serif' else (400, 700)
    font = instantiateVariableFont(font, axes)
    cutter = subset.Subsetter()
    cutter.populate(unicodes=[*range(256), *range(0x2000, 0x2070),
                              *range(0x2190, 0x21a0), 0x20ac])
    cutter.subset(font)
    # OFL reserves the original family name. Keep copyright and license records.
    name = 'Bitacora ' + family.title()
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16, 21, 25):
            record.string = name.replace(' ', '') if record.nameID in (6, 25) else name
    font.save(f'assets/{family}.woff2')
