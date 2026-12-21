"""Type setting for the book proofs. Inputs are font outlines and original paths.
The illustrator's card is not part of this build. All coordinates are in the
lettering's own design space, with y increasing towards the bottom of the page.
"""
from dataclasses import dataclass
from functools import lru_cache
from hashlib import sha256
from html import escape
import json
import math
from pathlib import Path
import re

from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
import uharfbuzz as hb

HERE = Path(__file__).resolve().parent
DEST = HERE.parent
PROJECT = DEST.parents[3]
FACES = json.loads((HERE / 'fonts.json').read_text())['faces']
CACHE = None
CREAM = 'fff5df'
USED = set()


class Outline(BasePen):
    def __init__(self, glyphs=None):
        super().__init__(glyphs)
        self.path = []

    def _moveTo(self, p):
        self.path.append(('M', p))

    def _lineTo(self, p):
        self.path.append(('L', p))

    def _curveToOne(self, c1, c2, p):
        self.path.append(('C', c1, c2, p))

    def _qCurveToOne(self, c, p):
        self.path.append(('Q', c, p))

    def _closePath(self):
        self.path.append(('Z',))


def transform(path, fn):
    return [(op, *(fn(*p) for p in points)) for op, *points in path]


def bounds(path):
    # Include the handles too, so that a high swash can never be cut off.
    xs, ys = zip(*(p for op in path for p in op[1:]))
    return min(xs), min(ys), max(xs), max(ys)


def number(n):
    n = round(n, 1)
    return str(n).removesuffix('.0') if n else '0'


def commands(path):
    return ''.join(op + ' '.join(number(v) for p in points for v in p) for op, *points in path)


def new_glyph(path):
    pen = Outline()
    parse_path(path, pen)
    return pen.path


@lru_cache(maxsize=12)
def face(name):
    meta = FACES[name]
    path = CACHE / name.split(':')[0] / meta['filename']
    data = path.read_bytes()
    if sha256(data).hexdigest() != meta['sha256']:
        raise ValueError('Font hash mismatch: ' + name)
    return TTFont(path, lazy=True), hb.Face(data)


def shape(text, face_name, weight, axes, tracking):
    font, source = face(face_name)
    USED.add(face_name)
    var = {} if axes is None else dict(axes)
    if weight:
        var['wght'] = weight
    item = hb.Font(source)
    item.set_variations(var)
    table = font.getGlyphSet(location=var or None)
    string = hb.Buffer()
    string.add_str(text)
    string.guess_segment_properties()
    hb.shape(item, string, {'liga': False, 'clig': False, 'calt': False})
    x, result = 0, []
    for info, pos in zip(string.glyph_infos, string.glyph_positions):
        if not info.codepoint:
            raise ValueError((face_name, text, info.cluster))
        letter = font.getGlyphName(info.codepoint)
        if not text[info.cluster].isspace():
            pen = Outline(table)
            table[letter].draw(pen)
            result.append(transform(pen.path, lambda u,v: (x+u+pos.x_offset,-v-pos.y_offset)))
        x += pos.x_advance + tracking * source.upem / 100
    return result


@dataclass
class Letter:
    path: list
    color: str
    grow: float


@dataclass
class Word:
    text: str
    letters: list


def word(text, family, color, x, y, w, h, *, weight=0, axes=None, track=0, gap=None, grow=0,
         rise=0, arch=0, wave=0, shear=0, slant=0, custom=None, adjust=None):
    """Size a word to its ink box. For Hangul, gap replaces typographic side bearings.
    Each adjust entry is (horizontal offset, vertical offset, angle, x scale, y scale).
    A custom drawing uses a square of 100 units per letter, and may extend outside it.
    """
    chars = ''.join(text.split())
    if custom and len(custom)==len(chars):
        paths = [new_glyph('M0 0H100V100H0Z') for _ in chars]
        if gap is None:
            gap = 7
    else:
        paths = shape(text, family, weight, axes, track)
    if len(chars) != len(paths):
        raise ValueError((family, text, 'unexpected number of glyphs'))
    boxes = [bounds(path) for path in paths]
    x0, y0, x1, y1 = bounds([op for path in paths for op in path])
    if gap is not None:
        assert ' ' not in text
        widths = [r-l for l,t,r,b in boxes]
        gl = [gap]*(len(chars)-1) if isinstance(gap,(int,float)) else gap
        assert len(gl)==len(chars)-1
        unit = (w-sum(gl))/sum(widths)
    cursor, letters = 0, []
    for i,(path,(l,t,r,b)) in enumerate(zip(paths,boxes)):
        top, bottom = h*(t-y0)/(y1-y0), h*(b-y0)/(y1-y0)
        if gap is None:
            left, right = w*(l-x0)/(x1-x0), w*(r-x0)/(x1-x0)
        else:
            left, right = cursor, cursor + (r-l)*unit
            cursor = right + (gl[i] if i<len(gl) else 0)
        if custom and i in custom:
            normalized = new_glyph(custom[i])
            top, bottom = 0, h
        else:
            normalized = transform(path,lambda u,v: ((u-l)*100/(r-l), (v-t)*100/(b-t)))
        args = (adjust or {}).get(i, ())
        dx,dy,turn,sx,sy = (*args, *(0,0,0,1,1)[len(args):])
        cx,cy = (left+right)/2, (top+bottom)/2
        radians = math.radians(turn)
        cos, sin = math.cos(radians), math.sin(radians)

        def place(u,v):
            # Local rotation holds the letter together. The curve belongs to the whole word.
            a = (u-50)*sx*(right-left)/100
            b = (v-50)*sy*(bottom-top)/100
            q = cx + a*cos - b*sin + dx
            p = cy + a*sin + b*cos + dy
            ratio = q/w
            return (x + q + (0.5-p/h)*shear + (cy-p)*slant/100,
                    y + p - rise*ratio - arch*4*ratio*(1-ratio) + wave*math.sin(math.tau*ratio))

        ink = color if isinstance(color,str) else color[i]
        letters.append(Letter(transform(normalized, place), ink, grow))
    return Word(text,letters)


@dataclass
class Mark:
    box: list
    words: list
    rim: float = 0
    edge: str = CREAM


def title(box, *words, rim=0, edge=CREAM):
    return Mark(list(box), list(words), rim, edge)


def svg(label, mark, single_ink=False):
    chars = [letter for word in mark.words for letter in word.letters]
    l,t,r,b = bounds([op for char in chars for op in char.path])
    margin = max(c.grow for c in chars) + mark.rim + 2
    x,y = math.floor(l-margin), math.floor(t-margin)
    w,h = math.ceil(r+margin)-x, math.ceil(b+margin)-y
    view = f'{x} {y} {w} {h}'
    caption = escape(label)
    rows = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" width="{w*3}" height="{h*3}" role="img" aria-label="{caption}" stroke-linejoin="round">',
            f'  <title>{caption}</title>']
    rim = 0 if single_ink else mark.rim
    if rim:
        rows.append('  <defs>')
        for i,c in enumerate(chars):
            rows.append(f'    <path id="c{i}" d="{commands(c.path)}"/>')
        rows.append('  </defs>')
        rows.append(f'  <g fill="#{mark.edge}" stroke="#{mark.edge}">')
        for i,c in enumerate(chars):
            rows.append(f'    <use href="#c{i}" stroke-width="{number(2*(c.grow+rim))}"/>')
        rows.append('  </g>')
    for i,c in enumerate(chars):
        ink = '20262a' if single_ink else c.color
        assert re.fullmatch('[0-9a-f]{6}',ink), ink
        attr = f'fill="#{ink}"'
        if c.grow:
            attr += f' stroke="#{ink}" stroke-width="{number(2*c.grow)}"'
        if rim:
            rows.append(f'  <use href="#c{i}" {attr}/>')
        else:
            rows.append(f'  <path {attr} d="{commands(c.path)}"/>')
    return '\n'.join(rows+['</svg>',''])
