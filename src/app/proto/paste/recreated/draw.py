# PROTOTYPE (2026-11-26): draws the nine Real samples again as 560 x 400 SVGs in one frame, from
# the data beside each (<name>.json), and writes the regions each stored reading points at
# (<name>.regions.json, in SVG pixels). README.md says where each value came from.
#
#   python3 src/app/proto/paste/recreated/draw.py
#
# Needs Pillow (text widths, from Liberation Sans, metric-compatible with Arial). Delete with
# src/app/proto.
import json, math, os, re
from PIL import ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, "..", "art")
FONTS = "/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf"
_fonts = {}


def font(size, bold=False):
    k = (size, bold)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(FONTS % ("Bold" if bold else "Regular"), size)
    return _fonts[k]


def tw(text, size, bold=False):
    return font(size, bold).getlength(text)


def wrap(text, size, widths, bold=False):
    words, lines, cur = text.split(" "), [], ""
    for w in words:
        lim = widths[min(len(lines), len(widths) - 1)]
        t = (cur + " " + w).strip()
        if tw(t, size, bold) <= lim or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def f(n):
    return ("%.2f" % n).rstrip("0").rstrip(".")


# ---- The frame -------------------------------------------------------------------------------
W, H = 560, 400
L, R = 20, 540  # side margins
INK, MUTED, GRID, AXIS = "#1f2328", "#57606a", "#e1e3e6", "#8c959f"
# Text on a fill, as roles of their own so the dark version can map them apart from the page's
# text and background. In light they render as white and as INK (one unit apart, unseen).
ON_DARK_FILL, ON_LIGHT_FILL = "#fffffe", "#1f2329"
TITLE = 15  # bold; two lines at most, 19px apart
SUB = 12  # up to two lines, 15px apart
# The subtitle's first baseline is SUB_GAP under the title's last: 66 under a two-line title (every
# chart but Pew tax), 47 under a one-line one (Adi, 2026-11-27: Pew tax's sat at 66, a title line
# lower than its own title needed).
SUB_GAP = 20
AX = 11  # axis and category labels
SMALL = 10  # footer, legends, data labels
LOGO_H = 24
PLOT_TOP = 92  # every plot starts here, below the title block's two lines and the subtitle's two
FOOT_LAST = 390  # the footer's last baseline, and the bottom of every chart
# A plot's x-axis labels sit this far above foot_top (their baseline is py1 + 15, py1 is foot_top
# - 26), so on a chart with no footer foot_top is FOOT_LAST + this, and the labels' baseline is
# FOOT_LAST: every chart's last line of text sits on the same baseline (2026-11-26).
AXIS_LABEL_GAP = 11
# Five charts place their plot in the space their header leaves (Adi, 2026-11-26): BLS's three,
# EIA and Pew tax, whose header ends well above PLOT_TOP. Their legend, if any, sits under the last
# title or subtitle line, LEGEND_GAP from it (the frame's title-to-subtitle gap); then the plot
# grows to fill the rest with PLOT_GAP above it, from the header's last ink, and PLOT_GAP below
# it, to the footer's first line or, with no footer, to FOOT_LAST. PLOT_GAP is the gap the other
# four already have above and below their plot. Ink here: a text line from its cap height
# (CAP * size above the baseline) to its baseline; shapes by their own edges.
CAP = 0.72
LEGEND_GAP = 11
PLOT_GAP = 13
# The changes line on OWID's charts (CC BY asks that changes be indicated).
OWID_CHANGES = "Chart redrawn for ChartReader."
FOOT_LH = 12
LOGOS = {  # file, aspect (width / height), and the source's name
    "bls": ("bls-logo.svg", 225.69628 / 197.61962, "the U.S. Bureau of Labor Statistics"),
    "eia": ("eia-logo.svg", 55 / 40, "the U.S. Energy Information Administration"),
    "pew": ("pew-logo.svg", 286 / 113, "Pew Research Center"),
    "owid": ("owid-logo.svg", 1260 / 720, "Our World in Data"),
}


def logo_svg(key, x, y, h):
    path, aspect, _ = LOGOS[key]
    s = open(os.path.join(ART, path)).read()
    inner = re.sub(r"^.*?<svg[^>]*>", "", s, flags=re.S)
    inner = re.sub(r"</svg>\s*$", "", inner.strip())
    inner = re.sub(r"<\?xml[^>]*>|<!--.*?-->|<metadata.*?</metadata>", "", inner, flags=re.S)
    vb = re.search(r'viewBox="([^"]*)"', s).group(1)
    return f'<svg x="{f(x)}" y="{f(y)}" width="{f(h * aspect)}" height="{f(h)}" viewBox="{vb}" overflow="visible">{inner}</svg>'


class Chart:
    def __init__(self, name, source, title, subtitle, footer):
        self.name, self.source = name, source
        self.out = []
        self.regions = {}
        logo_w = LOGO_H * LOGOS[source][1]
        self.title_lines = wrap(title, TITLE, (R - L - logo_w - 14, R - L), bold=True)
        assert len(self.title_lines) <= 2, (name, self.title_lines)
        self.sub_lines = wrap(subtitle, SUB, (R - L,)) if subtitle else []
        assert len(self.sub_lines) <= 2, (name, self.sub_lines)
        lines = []
        for note in footer:
            lines += wrap(note, SMALL, (R - L,))
        # No "Redrawn from [source] for ChartReader." line (Adi, 2026-11-26): the chart's own notes
        # and source lines, if any, end at FOOT_LAST. With none, the plot runs down to it.
        # OWID's three keep one line saying the chart was changed, last, since OWID's CC BY licence
        # asks for changes to be indicated (Adi, the same day).
        if source == "owid":
            lines.append(OWID_CHANGES)
        self.foot_lines = lines
        if lines:
            self.foot_top = FOOT_LAST - FOOT_LH * (len(lines) - 1) - 9  # cap height of the first line
        else:
            self.foot_top = FOOT_LAST + AXIS_LABEL_GAP
        self.logo = logo_svg(source, R - logo_w, 10, LOGO_H)
        # The header's boxes, which a reading's marks never cover (screen.ts, placeMarks): the
        # logo here, the title and subtitle lines and any legend (legend_box) at save, where they
        # become one band across the chart.
        self.header_boxes = [[R - logo_w, 10, logo_w, LOGO_H]]

    def add(self, s):
        self.out.append(s)

    def legend_box(self, x, y, w, h):
        """A legend's extent, swatches and names: part of the header for mark placement."""
        self.header_boxes.append([x, y, w, h])

    def text_boxes(self, svg):
        """Every <text> in the chart, as a box: its cap height (0.8 of the size above the baseline,
        as text_box) to a little under the baseline, and its measured width; a rotated one by the
        box around its turned run. Split into the header's (title, subtitle, legend names) and the
        rest (axis and data labels, annotations, notes, the footer)."""
        header, other = [], []
        heads = {(27 + 19 * i, line) for i, line in enumerate(self.title_lines)} | {(self.sub_y(i), line) for i, line in enumerate(self.sub_lines)}
        for m in re.finditer(r"<text ([^>]*)>(.*?)</text>", svg, re.S):
            attrs, inner = m.groups()
            a = dict(re.findall(r'([\w-]+)="([^"]*)"', attrs))
            size = float(a["font-size"])
            bold = a.get("font-weight") == "700" or 'font-weight="700"' in inner
            text = re.sub(r"<[^>]+>", "", inner).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
            w = tw(text, size, bold)
            anchor = a.get("text-anchor", "start")
            if "transform" in a:
                tx, ty, ang = map(float, re.match(r"translate\(([-\d.]+),([-\d.]+)\) rotate\(([-\d.]+)\)", a["transform"]).groups())
                x0 = -w if anchor == "end" else -w / 2 if anchor == "middle" else 0
                t = math.radians(ang)
                pts = [(x * math.cos(t) - y * math.sin(t) + tx, x * math.sin(t) + y * math.cos(t) + ty) for x in (x0, x0 + w) for y in (-size * 0.8, size * 0.25)]
                xs, ys = [p[0] for p in pts], [p[1] for p in pts]
                box = [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]
            else:
                x, y = float(a["x"]), float(a["y"])
                box = list(self.text_box(x, y, text, size, anchor, bold))
            box = [round(v, 1) for v in box]
            inside_legend = any(b[0] - 1 <= box[0] and box[0] + box[2] <= b[0] + b[2] + 1 and b[1] - 1 <= box[1] and box[1] + box[3] <= b[1] + b[3] + 1 for b in self.header_boxes[1:])
            if "transform" not in a and (round(float(a["y"])), text) in heads or inside_legend:
                if not inside_legend:
                    header.append(box)
            else:
                other.append(box)
        # The header is one band: the chart's full width, from the top to its lowest ink (title,
        # subtitle, legend or logo), so a mark never sits in the header row either, between its
        # text and the logo.
        boxes = self.header_boxes + header
        bottom = max(b[1] + b[3] for b in boxes)
        return [[0, 0, W, round(bottom, 1)]], other

    def header_bottom(self):
        """The last title or subtitle line's baseline: where the header's ink ends."""
        if self.sub_lines:
            return self.sub_y(len(self.sub_lines) - 1)
        return 27 + 19 * (len(self.title_lines) - 1)

    def sub_y(self, i):
        """The subtitle's line i's baseline: SUB_GAP under the title's last line, 15 apart."""
        return 27 + 19 * (len(self.title_lines) - 1) + SUB_GAP + 15 * i

    def legend_top(self):
        """Where a legend's ink starts: LEGEND_GAP under the header."""
        return self.header_bottom() + LEGEND_GAP

    def band_bottom(self):
        """Where the plot's space ends: the footer's first line's cap height, or FOOT_LAST."""
        if not self.foot_lines:
            return FOOT_LAST
        return FOOT_LAST - FOOT_LH * (len(self.foot_lines) - 1) - CAP * SMALL

    def fit(self, header_ink, top, bottom):
        """py0, py1 so the plot's ink runs from header_ink + PLOT_GAP to band_bottom - PLOT_GAP.
        top(py0, py1) and bottom(py0, py1) give the plot's ink edges for a plot box."""
        want_top, want_bottom = header_ink + PLOT_GAP, self.band_bottom() - PLOT_GAP
        py0, py1 = want_top, want_bottom
        for _ in range(200):
            py0 += want_top - top(py0, py1)
            py1 += want_bottom - bottom(py0, py1)
        assert abs(top(py0, py1) - want_top) < 0.01 and abs(bottom(py0, py1) - want_bottom) < 0.01, self.name
        self.frame = {"header": round(header_ink, 2), "plot_top": round(top(py0, py1), 2), "plot_bottom": round(bottom(py0, py1), 2), "band_bottom": round(self.band_bottom(), 2)}
        return py0, py1

    def region(self, key, x, y, w, h):
        x0, y0 = max(0, x), max(0, y)
        self.regions[key] = [round(x0, 1), round(y0, 1), round(min(W, x + w) - x0, 1), round(min(H, y + h) - y0, 1)]

    def union(self, key, *keys, pad=0):
        boxes = [self.regions[k] for k in keys]
        x0 = min(b[0] for b in boxes) - pad
        y0 = min(b[1] for b in boxes) - pad
        x1 = max(b[0] + b[2] for b in boxes) + pad
        y1 = max(b[1] + b[3] for b in boxes) + pad
        self.region(key, x0, y0, x1 - x0, y1 - y0)

    def text(self, x, y, s, size=AX, fill=MUTED, anchor="start", bold=False, extra=""):
        b = ' font-weight="700"' if bold else ""
        a = f' text-anchor="{anchor}"' if anchor != "start" else ""
        self.add(f'<text x="{f(x)}" y="{f(y)}" font-size="{size}" fill="{fill}"{a}{b}{extra}>{esc(s)}</text>')

    def text_box(self, x, y, s, size, anchor="start", bold=False):
        """The box a text line covers (baseline y), for regions."""
        w = tw(s, size, bold)
        x0 = x - w if anchor == "end" else x - w / 2 if anchor == "middle" else x
        return x0, y - size * 0.8, w, size * 1.05

    def save(self, comment, claims, traps):
        head = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, Helvetica, sans-serif">',
            f"<!-- {esc(comment)} -->",
            f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
        ]
        for i, line in enumerate(self.title_lines):
            head.append(f'<text x="{L}" y="{27 + 19 * i}" font-size="{TITLE}" font-weight="700" fill="{INK}">{esc(line)}</text>')
        for i, line in enumerate(self.sub_lines):
            head.append(f'<text x="{L}" y="{self.sub_y(i)}" font-size="{SUB}" fill="{MUTED}">{esc(line)}</text>')
        foot = []
        for i, line in enumerate(self.foot_lines):
            y = FOOT_LAST - FOOT_LH * (len(self.foot_lines) - 1 - i)
            foot.append(f'<text x="{L}" y="{y}" font-size="{SMALL}" fill="{MUTED}">{esc(line)}</text>')
        svg = head + self.out + foot + [self.logo, "</svg>", ""]
        open(os.path.join(HERE, self.name + ".svg"), "w").write("\n".join(svg))
        open(os.path.join(HERE, self.name + ".dark.svg"), "w").write(dark_svg(self.name, self.source, "\n".join(svg)))
        out = {"claims": {}, "traps": []}
        if getattr(self, "frame", None):
            out["frame"] = self.frame
        # The chart's own text, for mark placement (screen.ts): the header's boxes, which marks
        # never cover, and the rest, which they cover only where nothing else is free.
        header, other = self.text_boxes("\n".join(head + self.out + foot))
        out["text"] = {"header": header, "other": other}
        for cid, keys in claims.items():
            out["claims"][cid] = [self.regions[k] for k in keys]
        for keys in traps:
            out["traps"].append([self.regions[k] for k in keys])
        json.dump(out, open(os.path.join(HERE, self.name + ".regions.json"), "w"), indent=1)

    def footer_line_box(self, i):
        """The box of footer line i (0 = first)."""
        y = FOOT_LAST - FOOT_LH * (len(self.foot_lines) - 1 - i)
        return self.text_box(L, y, self.foot_lines[i], SMALL)


# ---- Dark versions --------------------------------------------------------------------------------
# Each chart also gets <name>.dark.svg (2026-11-26): the same markup, only the colors mapped, so
# the geometry is identical. The background is the surface token's dark value; text takes the
# dark ink tokens; each series keeps its hue (OKLCH hue and chroma) at a lightness that reads on
# the dark background. A ("L", x) entry means the light color's hue and chroma at OKLCH L = x
# (chroma trimmed only if it leaves sRGB). check_dark() holds every color to its floor against the
# background: 4.5:1 for text, 3:1 for marks (WCAG); "fill" roles (areas a label or mark sits on)
# are checked against what's on them instead.
DARK_BG = "#060606"  # surface, dark: oklch(0.12 0 0)


def _lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _gam(c):
    c = 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return c * 255


def rgb_of(c):
    m = re.match(r"rgb\((\d+),\s*(\d+),\s*(\d+)\)", c)
    if m:
        return tuple(int(v) for v in m.groups())
    c = c.lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def hex_of(rgb):
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v))) for v in rgb)


def oklch(c):
    r, g, b = (_lin(v) for v in rgb_of(c))
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s_ = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s_
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s_
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s_
    return L, math.hypot(A, B), math.atan2(B, A)


def from_oklch(L, C, h):
    A, B = C * math.cos(h), C * math.sin(h)
    l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
    s_ = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3
    rgb = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s_,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s_,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s_)
    return rgb


def at_L(c, L):
    """The color's OKLCH hue and chroma at lightness L, chroma trimmed into sRGB."""
    _, C, h = oklch(c)
    while C > 0:
        rgb = from_oklch(L, C, h)
        if all(-1e-4 <= v <= 1.0001 for v in rgb):
            return hex_of([_gam(max(0, min(1, v))) for v in rgb])
        C -= 0.002
    return hex_of([_gam(max(0, min(1, v))) for v in from_oklch(L, 0, 0)])


def lum(c):
    r, g, b = (_lin(v) for v in rgb_of(c))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def oklab_dist(a, b):
    La, Ca, ha = oklch(a)
    Lb, Cb, hb = oklch(b)
    return math.dist((La, Ca * math.cos(ha), Ca * math.sin(ha)), (Lb, Cb * math.cos(hb), Cb * math.sin(hb)))


# Light color -> (dark color, role). Roles: "text" (4.5:1 on the background), "mark" (3:1),
# "line" (gridlines and bands: quiet on purpose, no floor), "bg", "fill" (checked below).
COMMON = {
    "#ffffff": (DARK_BG, "bg"),  # the background, and anything drawn in it (separators, open dots)
    INK: ("#ededed", "text"),  # ink, dark
    MUTED: ("#b8b8b8", "text"),  # ink-muted, dark
    GRID: ("#2e2e2e", "line"),  # line, dark
    AXIS: ("#737373", "mark"),
    ON_DARK_FILL: ("#ffffff", "on-fill"),
    ON_LIGHT_FILL: ("#1f2328", "on-fill"),
}
DARK = {
    "bls-productivity": {"#221F5B": (("L", 0.6), "mark"), "#59A9AC": (("L", 0.7), "mark"), "#ED3434": (("L", 0.66), "mark"),
                         "#d9d9d9": ("#4d4d4d", "line"), "#333333": ("#9a9a9a", "mark")},
    "bls-earnings-cpi": {"rgb(15,5,165)": (("L", 0.52), "mark"), "rgb(120,139,255)": (("L", 0.74), "mark"), "rgb(210,35,42)": (("L", 0.6), "mark"),
                         "#c0c0c0": ("#444444", "line"), "#000000": ("#d0d0d0", "mark")},
    "bls-cpi-categories": {"#07596b": (("L", 0.56), "mark"), "#59A9AC": (("L", 0.78), "mark"), "#d9d9d9": ("#333333", "line"), "#666666": ("#9a9a9a", "mark")},
    "eia-electricity-losses": {"#003953": (("L", 0.5), "fill"), "#C4EDFF": (("L", 0.82), "fill"), "#B0437F": (("L", 0.64), "mark"), "#D9D9D9": ("#333333", "line")},
    "pew-tax-frustrations": {"#8c6d22": ("#8c6d22", "fill"), "#c69825": ("#c69825", "fill"), "#e7d49c": ("#e7d49c", "fill"), "#d5d1bb": ("#d5d1bb", "fill")},
    "pew-news-watchdog": {"#f1efe8": ("#1a1916", "line"), "#cfcdc8": ("#3a3936", "line"), "#818181": ("#a3a3a3", "mark"),
                          "#bf3b27": (("L", 0.62), "text"), "#456a83": (("L", 0.64), "text")},
    "owid-china-income": {"#974e94": (("L", 0.6), "mark"), "#df9fdb": ("#df9fdb", "mark"), "#a1cb81": ("#a1cb81", "fill"), "#0d8553": (("L", 0.64), "text"),
                          "#6b6b6b": ("#b8b8b8", "text"), "#dddddd": ("#333333", "line"), "#999999": ("#737373", "mark"), "#5b5b5b": ("#d0d0d0", "mark")},
    "owid-poverty-lines": {"#970046": (("L", 0.64), "text"), "#286bbb": (("L", 0.66), "text"), "#6b6b6b": ("#b8b8b8", "text"),
                           "#dddddd": ("#333333", "line"), "#999999": ("#737373", "mark"), "#777777": ("#8f8f8f", "mark")},
    "owid-tobacco-use": {"#996d39": (("L", 0.66), "text"), "#883039": (("L", 0.62), "text"), "#bd9061": ("#bd9061", "line"), "#c9a57b": ("#c9a57b", "mark"),
                         "#f5f5f5": ("#161616", "line"), "#6b6b6b": ("#b8b8b8", "text"), "#dddddd": ("#2e2e2e", "line"), "#999999": ("#8a8a8a", "mark")},
}
# The series a reader has to tell apart, per chart (light colors).
SERIES = {
    "bls-productivity": ["#221F5B", "#59A9AC", "#ED3434"],
    "bls-earnings-cpi": ["rgb(15,5,165)", "rgb(120,139,255)", "rgb(210,35,42)"],
    "bls-cpi-categories": ["#07596b", "#59A9AC"],
    "eia-electricity-losses": ["#003953", "#C4EDFF", "#B0437F"],
    "pew-tax-frustrations": ["#8c6d22", "#c69825", "#e7d49c", "#d5d1bb"],
    "pew-news-watchdog": ["#818181", "#bf3b27", "#456a83"],
    "owid-china-income": ["#974e94", "#df9fdb", "#a1cb81", "#0d8553"],
    "owid-poverty-lines": ["#970046", "#286bbb"],
    "owid-tobacco-use": ["#996d39", "#883039", "#c9a57b"],
}
# Which text sits on which fill (light colors), for the 4.5:1 check.
ON_FILL = {
    "eia-electricity-losses": [(ON_DARK_FILL, "#003953"), (ON_LIGHT_FILL, "#C4EDFF")],
    "pew-tax-frustrations": [(ON_DARK_FILL, "#8c6d22"), (ON_LIGHT_FILL, "#c69825"), (ON_LIGHT_FILL, "#e7d49c"), (ON_LIGHT_FILL, "#d5d1bb")],
}
# Logos on the dark background: lift only what would vanish (none of the four publishes a
# reversed file we could check). Light color (as written in the logo file) -> dark.
LOGO_DARK = {
    "owid": {"#00234B": ("L", 0.48), "color(display-p3 0.0000 0.1373 0.2941)": ("L", 0.48)},  # navy box, lifted to 3:1; white lettering and red bar kept
    "pew": {'fill="black"': 'fill="#ffffff"', "fill:black": "fill:#ffffff"},  # one-color mark, reversed to white
    "eia": {"#333": "#ededed"},  # gray letters to light; the blue swoosh kept
    "bls": {"#11287a": ("L", 0.6), "#900": ("L", 0.6)},  # the seal's navy and red, lifted
}
# A logo element with no fill of its own or from a parent renders black, the SVG default: BLS's
# ring lettering ("U.S. BUREAU OF LABOR STATISTICS") does, and vanished on the dark background
# (2026-11-26). In the dark version each such element gets an explicit fill, the dark ink (as
# EIA's letters); the light version is left as the source drew it.
LOGO_DEFAULT_FILL_DARK = "#ededed"
DRAWN = ("path", "rect", "circle", "ellipse", "polygon", "polyline", "line", "text", "tspan", "use")


def has_fill(attrs):
    return re.search(r'(?:^|\s)fill="', attrs) is not None or re.search(r'style="[^"]*(?:^|;|")\s*fill\s*:', attrs) is not None


def default_filled(svg):
    """The start tags of drawn elements with no fill on themselves or any parent."""
    found, stack = [], []
    for m in re.finditer(r"<(/?)([A-Za-z][\w:-]*)([^>]*?)(/?)>", svg):
        close, tag, attrs, selfclose = m.groups()
        if close:
            if stack:  # the slice can end with the chart's own </svg>
                stack.pop()
            continue
        inherited = any(f for _, f in stack)
        hidden = any(t in ("defs", "clipPath", "mask") for t, _ in stack)
        if tag in DRAWN and not hidden and not inherited and not has_fill(attrs):
            found.append(m)
        if not selfclose:
            stack.append((tag, has_fill(attrs)))
    return found


def fill_defaults(svg, color):
    for m in reversed(default_filled(svg)):
        at = m.start(3)
        svg = svg[:at] + f' fill="{color}"' + svg[at:]
    return svg


DARK_LOG = []


def resolve(light, d):
    return at_L(light if not light.startswith("color(") else "#00234B", d[1]) if isinstance(d, tuple) else d


def dark_svg(name, source, svg):
    table = {**COMMON, **DARK.get(name, {})}
    out = svg
    # Every color in the body (not the logo, mapped below) must have a mapping.
    body, logo_at = svg, svg.rfind("<svg x=")
    used = set(re.findall(r'(?:fill|stroke)="(#[0-9A-Fa-f]{6}|rgb\([^)]*\))"', body[:logo_at]))
    missing = used - set(table)
    assert not missing, (name, missing)
    mapped = {}
    for light, (d, role) in table.items():
        if light not in used:
            continue
        mapped[light] = (resolve(light, d), role)
    head, logo = out[:logo_at], out[logo_at:]
    for light, (dark, _) in mapped.items():
        head = re.sub(r'((?:fill|stroke)=")' + re.escape(light) + '"', lambda m: m.group(1) + dark + '"', head)
    for light, d in LOGO_DARK[source].items():
        if light.startswith("fill"):
            logo = logo.replace(light, d)
        else:
            logo = logo.replace(light, resolve(light, d))
    logo = fill_defaults(logo, LOGO_DEFAULT_FILL_DARK)
    assert not default_filled(logo), (name, "a logo element still has no fill")
    check_dark(name, mapped)
    DARK_LOG.append((name, mapped))
    return head + logo


def check_dark(name, mapped):
    for light, (dark, role) in mapped.items():
        r = ratio(dark, DARK_BG)
        if role == "text":
            assert r >= 4.5, (name, light, dark, round(r, 2))
        if role == "mark":
            assert r >= 3, (name, light, dark, round(r, 2))
    # Labels on fills: white on the darker fills, ink on the lighter ones, 4.5:1 each.
    for text, fill in ON_FILL.get(name, []):
        r = ratio(mapped[text][0], mapped[fill][0])
        assert r >= 4.5, (name, text, fill, round(r, 2))
    # Series stay apart from each other: at least 0.07 in OKLab, or as far apart as in light where
    # the source drew them closer (Pew's two lightest browns, kept as they are, and split by the
    # white separators and their printed values).
    series = [s for s in SERIES.get(name, []) if s in mapped]
    for i, a in enumerate(series):
        for b in series[i + 1:]:
            floor = min(0.07, oklab_dist(a if a.startswith("#") else hex_of(rgb_of(a)), b if b.startswith("#") else hex_of(rgb_of(b))) - 1e-3)
            d = oklab_dist(mapped[a][0], mapped[b][0])
            assert d >= floor, (name, a, b, round(d, 3))


def load(name):
    return json.load(open(os.path.join(HERE, name + ".json")))


def ylabels(c, x, ticks, ypos, fill=MUTED, anchor="end"):
    for t, y in zip(ticks, ypos):
        c.text(x, y + 3.5, t, fill=fill, anchor=anchor)


def hgrid(c, x0, x1, ys, stroke=GRID, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    c.add(f'<g stroke="{stroke}" stroke-width="1"{d}>' + "".join(f'<line x1="{f(x0)}" y1="{f(y)}" x2="{f(x1)}" y2="{f(y)}"/>' for y in ys) + "</g>")


def vgrid(c, xs, y0, y1, stroke=GRID, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    c.add(f'<g stroke="{stroke}" stroke-width="1"{d}>' + "".join(f'<line x1="{f(x)}" y1="{f(y0)}" x2="{f(x)}" y2="{f(y1)}"/>' for x in xs) + "</g>")


def polyline(pts):
    return " ".join(f"{f(x)},{f(y)}" for x, y in pts)


# ---- 1. BLS productivity -----------------------------------------------------------------------
def bls_productivity():
    d = load("bls-productivity")
    c = Chart("bls-productivity", "bls", d["title"], None, [])
    S = {s["name"]: [v["value"] for v in s["values"]] for s in d["series"]}
    Q = [v["quarter"] for v in d["series"][0]["values"]]
    BAR, OUT, HRS = "#221F5B", "#59A9AC", "#ED3434"
    # Legend, under the title; then the plot, fitted to the rest (Chart.fit)
    ly = c.legend_top() + 9  # its swatch's top is the legend's top
    x = L + 52
    c.add(f'<rect x="{x}" y="{ly - 9}" width="10" height="10" fill="{BAR}"/>'); c.text(x + 15, ly, "Labor productivity", SMALL, INK, bold=True)
    x += 15 + tw("Labor productivity", SMALL, True) + 22
    c.add(f'<line x1="{x}" y1="{ly - 4}" x2="{x + 16}" y2="{ly - 4}" stroke="{OUT}" stroke-width="2"/>'); c.text(x + 21, ly, "Output", SMALL, INK, bold=True)
    x += 21 + tw("Output", SMALL, True) + 22
    c.add(f'<line x1="{x}" y1="{ly - 4}" x2="{x + 16}" y2="{ly - 4}" stroke="{HRS}" stroke-width="2"/>'); c.text(x + 21, ly, "Hours worked", SMALL, INK, bold=True)
    c.legend_box(L + 52, ly - 11, x + 21 + tw("Hours worked", SMALL, True) - (L + 52), 14)
    px0, px1 = L + 34, R - 6
    # Top: the "20%" label's cap height (baseline py0 + 3.5); bottom: the quarters' baseline.
    py0, py1 = c.fit(ly + 1, lambda a, b: a + 3.5 - CAP * AX, lambda a, b: b + 15)
    yv = lambda v: py1 - (v + 20) / 40 * (py1 - py0)
    n = len(Q)
    step = (px1 - px0) / n
    xc = lambda i: px0 + step * (i + 0.5)
    # Recession band, Q1-Q2 2020 (categories 14 and 15), as the source draws it
    i0, i1 = Q.index("Q1 2020"), Q.index("Q2 2020")
    c.add(f'<rect x="{f(px0 + step * i0)}" y="{f(py0)}" width="{f(step * (i1 - i0 + 1))}" height="{f(py1 - py0)}" fill="#d9d9d9" fill-opacity="0.6"/>')
    hgrid(c, px0, px1, [yv(v) for v in range(-15, 25, 5) if v != 0], GRID, "4 3")
    ylabels(c, px0 - 6, [f"{v}%" for v in range(-20, 25, 5)], [yv(v) for v in range(-20, 25, 5)])
    bw = step * 0.62
    bars = []
    for i, v in enumerate(S["Labor productivity"]):
        y0, y1 = sorted((yv(0), yv(v)))
        bars.append((xc(i) - bw / 2, y0, bw, max(y1 - y0, 0.5)))
        c.region(f"bar{i}", xc(i) - bw / 2, y0, bw, max(y1 - y0, 0.5))
    c.add(f'<g fill="{BAR}">' + "".join(f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}"/>' for x, y, w, h in bars) + "</g>")
    c.add(f'<line x1="{px0}" y1="{f(yv(0))}" x2="{px1}" y2="{f(yv(0))}" stroke="#333333" stroke-width="1"/>')
    for name, col in (("Output", OUT), ("Hours worked", HRS)):
        pts = [(xc(i), yv(v)) for i, v in enumerate(S[name])]
        c.add(f'<polyline points="{polyline(pts)}" fill="none" stroke="{col}" stroke-width="1.6" stroke-linejoin="round"/>')
        for i, (x, y) in enumerate(pts):
            c.region(f"{name}{i}", x - 4, y - 4, 8, 8)
    c.add(f'<line x1="{px0}" y1="{py0}" x2="{px0}" y2="{py1}" stroke="{AXIS}"/><line x1="{px0}" y1="{py1}" x2="{px1}" y2="{py1}" stroke="{AXIS}"/>')
    for i in range(0, n, 8):
        c.add(f'<line x1="{f(xc(i))}" y1="{py1}" x2="{f(xc(i))}" y2="{py1 + 4}" stroke="{AXIS}"/>')
        c.text(xc(i), py1 + 15, Q[i], fill=INK, anchor="middle")
        c.region(f"tick{i}", *c.text_box(xc(i), py1 + 15, Q[i], AX, "middle"))
    # Regions
    def span(key, idxs, series):
        boxes = []
        for i in idxs:
            for s in series:
                boxes.append(f"bar{i}" if s == "bar" else f"{s}{i}")
        c.union(key, *boxes, pad=2)
    i23, i26 = Q.index("Q1 2023"), Q.index("Q3 2026")
    span("c1", range(i23, i26 + 1), ["bar"])
    span("c2", [i26], ["bar", "Output", "Hours worked"])
    lo_h = min(range(n), key=lambda i: S["Hours worked"][i]); lo_o = min(range(n), key=lambda i: S["Output"][i])
    hi = Q.index("Q2 2021")
    span("c6", [hi], ["Output", "Hours worked"])
    neg = [i for i in range(n) if Q[i][-4:] in ("2021", "2022") and S["Labor productivity"][i] < 0]
    span("c7", neg, ["bar"])
    span("c8", [i for i in range(n) if Q[i].endswith("2020")], ["bar", "Output", "Hours worked"])
    c.save("Redrawn from the BLS chart's own data (bls-productivity.json): labor productivity (bars), output and hours worked (lines), percent change from the same quarter a year earlier, Q3 2016 to Q3 2026, with the recession band over Q1 and Q2 2020.",
           {"c1": ["c1"], "c2": ["c2", f"tick{i26}"], "c3": [f"Hours worked{lo_h}"], "c4": [f"Output{lo_o}"], "c5": [f"bar{Q.index('Q3 2020')}"], "c6": ["c6"], "c7": ["c7"], "c8": ["c8"]}, [])


# ---- 2. BLS earnings and CPI ------------------------------------------------------------------
def bls_earnings():
    d = load("bls-earnings-cpi")
    c = Chart("bls-earnings-cpi", "bls", d["title"], None, [])
    cols = {"Average hourly earnings": "rgb(15,5,165)", "Consumer Price Index for All Urban Consumers": "rgb(120,139,255)", "Real average hourly earnings[1]": "rgb(210,35,42)"}
    keys = list(cols)
    ly = c.legend_top() + 9  # the first swatch's top is the legend's top
    for i, k in enumerate(keys):
        y = ly + 13 * i
        c.add(f'<rect x="{L + 160}" y="{y - 9}" width="10" height="10" fill="{cols[k]}"/>')
        c.text(L + 175, y, k, SMALL, INK, bold=True)
    c.region("legend", L + 158, ly - 11, 260, 40)
    c.legend_box(L + 158, ly - 11, 17 + max(tw(k, SMALL, True) for k in keys) + 2, 13 * (len(keys) - 1) + 14)
    px0, px1 = L + 40, R - 6
    # Top: the y axis, which runs 6 above py0; bottom: the months' baseline.
    py0, py1 = c.fit(ly + 26 + 1, lambda a, b: a - 6, lambda a, b: b + 15)
    yv = lambda v: py1 - (v + 0.5) / 1.25 * (py1 - py0)
    ticks = [-0.5, -0.25, 0, 0.25, 0.5, 0.75]
    labels = ["-0.5%", "-0.3%", "0.0%", "0.3%", "0.5%", "0.8%"]
    hgrid(c, px0, px1, [yv(v) for v in ticks if v not in (0, -0.5)], "#c0c0c0", "1 3")
    ylabels(c, px0 - 6, labels, [yv(v) for v in ticks])
    c.region("ylabels", px0 - 44, yv(0.75) - 9, 40, yv(-0.5) - yv(0.75) + 14)
    months = [v["month"] for v in d["series"][0]["values"]]
    gw = (px1 - px0) / 3
    bw = gw * 0.17
    for m, month in enumerate(months):
        gx = px0 + gw * (m + 0.5)
        c.text(gx, py1 + 15, month, fill=INK, anchor="middle")
        for s, k in enumerate(keys):
            v = next(x["value"] for x in d["series"][s]["values"] if x["month"] == month)
            x = gx + (s - 1) * (bw + 6) - bw / 2
            y0, y1 = sorted((yv(0), yv(v)))
            h = y1 - y0 if v != 0 else 1.2  # a zero bar is the source's thin sliver
            c.add(f'<rect x="{f(x)}" y="{f(y0)}" width="{f(bw)}" height="{f(h)}" fill="{cols[k]}"/>')
            c.region(f"{s}{m}", x - 1, y0 - (3 if v == 0 else 1), bw + 2, max(h, 6) + 2)
    c.add(f'<line x1="{px0}" y1="{f(yv(0))}" x2="{px1}" y2="{f(yv(0))}" stroke="#000000" stroke-dasharray="3 2"/>')
    c.add(f'<line x1="{px0}" y1="{py0 - 6}" x2="{px0}" y2="{py1}" stroke="{AXIS}"/><line x1="{px0}" y1="{py1}" x2="{px1}" y2="{py1}" stroke="{AXIS}"/>')
    c.save("Redrawn from the BLS chart's own data (bls-earnings-cpi.json): 1-month percent change, Aug to Oct 2026. Gridlines every 0.25 from -0.5 to 0.75, labeled as the source prints them (-0.5%, -0.3%, 0.0%, 0.3%, 0.5%, 0.8%).",
           {"c1": ["20", "21", "22"], "c2": ["21", "ylabels"], "c3": ["11", "ylabels"], "c4": ["00", "01", "02"], "c5": ["10", "12"], "c6": ["01", "11"], "c7": ["02", "12", "22"]}, [])


# ---- 3. BLS CPI categories ----------------------------------------------------------------------
def bls_cpi():
    d = load("bls-cpi-categories")
    c = Chart("bls-cpi-categories", "bls", d["title"], None, [])
    cats = d["categories"]
    bold = {"All items", "All items less food and energy"}
    lab_w = max(tw(x["category"], AX, x["category"] in bold) for x in cats)
    px0, px1 = L + lab_w + 14, R - 8
    # Top: the gridlines, from py0; bottom: the percentages' baseline.
    py0, py1 = c.fit(c.header_bottom(), lambda a, b: a, lambda a, b: b + 14)
    xv = lambda v: px0 + (v + 60) / 120 * (px1 - px0)
    vgrid(c, [xv(v) for v in range(-60, 80, 20) if v != 0], py0, py1, "#d9d9d9", "4 3")
    rh = (py1 - py0) / len(cats)
    for i, x in enumerate(cats):
        yc = py0 + rh * (i + 0.5)
        c.text(L, yc + 4, x["category"], fill=INK, bold=x["category"] in bold)
        v = x["value"]
        x0, x1 = sorted((xv(0), xv(v)))
        bh = rh * 0.62
        c.add(f'<rect x="{f(x0)}" y="{f(yc - bh / 2)}" width="{f(x1 - x0)}" height="{f(bh)}" fill="{"#07596b" if v >= 0 else "#59A9AC"}"/>')
        c.region(x["category"], x0 - 1, yc - bh / 2 - 1, x1 - x0 + 2, bh + 2)
    c.add(f'<line x1="{f(xv(0))}" y1="{py0}" x2="{f(xv(0))}" y2="{py1}" stroke="#666666"/>')
    c.add(f'<line x1="{px0}" y1="{py1}" x2="{px1}" y2="{py1}" stroke="{AXIS}"/>')
    for v in range(-60, 80, 20):
        c.text(xv(v), py1 + 14, f"{v}%", fill=MUTED, anchor="middle")
    c.union("all", *[x["category"] for x in cats], pad=2)
    c.save("Redrawn from the BLS chart's own data (bls-cpi-categories.json): 5-year percentage change in the CPI by category to October 2026, bars that fell in the lighter teal.",
           {"c1": ["All items"], "c2": ["All items less food and energy"], "c3": ["Public transportation"], "c4": ["Smartphones"], "c5": ["Communication"], "c6": ["Energy"], "c7": ["Energy", "All items"], "c8": ["Apparel", "Medical care"], "c9": ["all"]}, [])


# ---- 4. EIA electricity losses ------------------------------------------------------------------
def eia():
    d = load("eia-electricity-losses")
    c = Chart("eia-electricity-losses", "eia", d["title"], "quadrillion British thermal units (quads)", [])
    Y = d["years"]
    px0, px1 = L + 22, R - 34
    # Top: the "45" and "80%" labels' cap height (baseline py0 + 3.5); bottom: the years' baseline.
    py0, py1 = c.fit(c.header_bottom(), lambda a, b: a + 3.5 - CAP * AX, lambda a, b: b + 15)
    xv = lambda y: px0 + (y - 1950) / 75 * (px1 - px0)
    yq = lambda q: py1 - q / 45 * (py1 - py0)
    yp = lambda p: py1 - p / 80 * (py1 - py0)
    hgrid(c, px0, px1, [yq(q) for q in range(5, 50, 5)], "#D9D9D9")
    ylabels(c, px0 - 5, [str(q) for q in range(0, 50, 5)], [yq(q) for q in range(0, 50, 5)], fill=INK)
    ylabels(c, px1 + 5, [f"{p}%" for p in range(0, 90, 10)], [yp(p) for p in range(0, 90, 10)], fill=INK, anchor="start")
    c.region("left", px0 - 22, yq(45) - 9, 20, yq(0) - yq(45) + 14)
    c.region("right", px1 + 3, yp(80) - 9, 30, yp(0) - yp(80) + 14)
    top = [(xv(r["year"]), yq(r["total_quads"])) for r in Y]
    sales = [(xv(r["year"]), yq(r["sales_quads"])) for r in Y]
    c.add(f'<polygon points="{polyline(top + sales[::-1])}" fill="#C4EDFF"/>')
    c.add(f'<polygon points="{polyline(sales + [(px1, yq(0)), (px0, yq(0))])}" fill="#003953"/>')
    share = [(xv(r["year"]), yp(r["share_of_losses_pct"])) for r in Y]
    c.add(f'<polyline points="{polyline(share)}" fill="none" stroke="#B0437F" stroke-width="2.6" stroke-linejoin="round"/>')
    c.add(f'<line x1="{px0}" y1="{f(yq(0))}" x2="{px1}" y2="{f(yq(0))}" stroke="#D9D9D9"/>')
    for yr in range(1950, 2030, 10):
        c.add(f'<line x1="{f(xv(yr))}" y1="{f(yq(0))}" x2="{f(xv(yr))}" y2="{f(yq(0) + 4)}" stroke="#D9D9D9"/>')
        c.text(xv(yr), py1 + 15, str(yr), fill=INK, anchor="middle")
    # Inline labels, where the source puts them
    lx, ly = xv(1960), yp(60)
    c.text(lx, ly, "share of losses", AX, "#B0437F", bold=True); c.text(lx, ly + 13, "(right axis)", AX, "#B0437F", bold=True)
    c.region("sharelabel", lx - 2, ly - 11, tw("share of losses", AX, True) + 4, 28)
    c.text(xv(1990), yq(22), "electrical system energy losses", AX, ON_LIGHT_FILL, bold=True); c.text(xv(1990), yq(22) + 13, "(left axis)", AX, ON_LIGHT_FILL, bold=True)
    c.text(xv(1989), yq(7.2), "electricity sales to end-use sectors", AX, ON_DARK_FILL, bold=True); c.text(xv(1989), yq(7.2) + 13, "(left axis)", AX, ON_DARK_FILL, bold=True)
    pt = lambda key, x, y: c.region(key, x - 4, y - 4, 8, 8)
    pt("share1950", *share[0]); pt("share2025", *share[-1]); pt("sales1950", *sales[0]); pt("sales2025", *sales[-1])
    pk = max(range(len(Y)), key=lambda i: Y[i]["total_quads"]); pt("peak", *top[pk])
    i60, i08 = 10, 58
    ys = [p[1] for p in share[i60:i08 + 1]]
    c.region("flat", xv(1960), min(ys) - 4, xv(2008) - xv(1960), max(ys) - min(ys) + 8)
    c.region("band2025", top[-1][0] - 5, top[-1][1], 9, sales[-1][1] - top[-1][1])
    ys = [p[1] for p in share]
    c.region("shareline", px0, min(ys) - 4, px1 - px0, max(ys) - min(ys) + 8)
    c.region("stack", px0, min(p[1] for p in top), px1 - px0, yq(0) - min(p[1] for p in top))
    c.save("Redrawn from values derived from the EIA chart's own SVG paths (eia-electricity-losses.json): sales and losses stacked on the left axis in quads, the share of losses on the right axis in percent, 1950 to 2025.",
           {"c1": ["share1950"], "c2": ["share2025"], "c3": ["flat"], "c4": ["sales2025", "sales1950"], "c5": ["peak"], "c6": ["band2025"], "c7": ["share1950", "share2025"], "c8": ["shareline"]},
           [["stack"], ["left", "right", "sharelabel"]])


# ---- 5. Pew tax frustrations --------------------------------------------------------------------
def pew_tax():
    d = load("pew-tax-frustrations")
    # Pew's subtitle has a blank ("bothers them __ about"), which its legend's answer scale fills.
    # Adi asked for it gone (2026-11-27): a change from the source (README, Changes).
    subtitle = d["subtitle"].replace(" __ ", " ")
    c = Chart("pew-tax-frustrations", "pew", d["title"], subtitle, d["notes"])
    # The subtitle's box (for the missing-axis trap)
    c.region("subtitle", *c.text_box(L, c.sub_y(0), c.sub_lines[0], SUB))
    cols = [("a_lot", "A lot", "#8c6d22", ON_DARK_FILL), ("some", "Some", "#c69825", ON_LIGHT_FILL), ("not_much", "Not much", "#e7d49c", ON_LIGHT_FILL), ("not_at_all", "Not at all", "#d5d1bb", ON_LIGHT_FILL)]
    lab_w = 150
    px0, px1 = L + lab_w + 10, R
    x = px0
    # The legend and the plot as one block, PLOT_GAP under the subtitle and PLOT_GAP over the
    # footer (Adi, 2026-11-27: the space between them shared evenly); the plot grows to fill.
    ly = c.header_bottom() + PLOT_GAP + 9  # its swatch's top is the block's top
    for k, name, col, _ in cols:
        c.add(f'<rect x="{f(x)}" y="{ly - 9}" width="10" height="10" fill="{col}"/>'); c.text(x + 14, ly, name, AX, INK)
        x += 14 + tw(name, AX) + 16
    c.region("legend", px0 - 2, ly - 11, x - px0, 14)
    c.legend_box(px0 - 2, ly - 11, x - px0, 14)
    # The rows' ink: each row's bar (0.66 of the row, centered) and its label, up to three lines
    # 13 apart centered on the row. Top: the first row's; bottom: the last row's.
    n_items = len(d["items"])
    first = wrap(d["items"][0]["item"], AX, (lab_w,)); last = wrap(d["items"][-1]["item"], AX, (lab_w,))
    def rows_top(a, b):
        rh = (b - a) / n_items; yc = a + rh / 2
        return min(yc - rh * 0.33, yc + 4 - (len(first) - 1) / 2 * 13 - CAP * AX)
    def rows_bottom(a, b):
        rh = (b - a) / n_items; yc = b - rh / 2
        return max(yc + rh * 0.33, yc + 4 + (len(last) - 1) / 2 * 13)
    py0, py1 = c.fit(ly + 1, rows_top, rows_bottom)
    rh = (py1 - py0) / len(d["items"])
    for i, it in enumerate(d["items"]):
        yc = py0 + rh * (i + 0.5)
        bh = rh * 0.66
        lines = wrap(it["item"], AX, (lab_w,))
        for j, line in enumerate(lines):
            c.text(px0 - 8, yc + 4 + (j - (len(lines) - 1) / 2) * 13, line, AX, INK, anchor="end")
        x = px0
        for k, name, col, tcol in cols:
            w = it[k] / 100 * (px1 - px0)
            c.add(f'<rect x="{f(x)}" y="{f(yc - bh / 2)}" width="{f(w)}" height="{f(bh)}" fill="{col}" stroke="#ffffff" stroke-width="1"/>')
            c.text(x + w / 2, yc + 4, str(it[k]), AX, tcol, anchor="middle")
            c.region(f"{i}{k}", x, yc - bh / 2, w, bh)
            x += w
    c.union("bars", *[f"{i}{k}" for i in range(len(d["items"])) for k, *_ in cols])
    c.union("0ab", "0a_lot", "0some"); c.union("1ab", "1a_lot", "1some"); c.union("2ab", "2a_lot", "2some"); c.union("3ab", "3a_lot", "3some")
    c.union("4cd", "4not_much", "4not_at_all"); c.union("4ab", "4a_lot", "4some")
    c.save("Redrawn from Pew's own CSV (pew-tax-frustrations.json): % who say each bothers them a lot, some, not much or not at all, stacked, values printed in each segment, no value axis.",
           {"c1": ["0a_lot"], "c2": ["1a_lot"], "c3": ["2a_lot"], "c4": ["3a_lot"], "c5": ["4a_lot", "4not_at_all"], "c6": ["0ab", "1ab"], "c7": ["2ab", "3ab"], "c8": ["4cd", "4ab"]},
           [["bars", "legend"], ["bars", "subtitle"]])


# ---- 6. Pew news as watchdog ---------------------------------------------------------------------
def pew_watchdog():
    d = load("pew-news-watchdog")
    c = Chart("pew-news-watchdog", "pew", d["title"], d["subtitle"], d["notes"])
    P = d["points"]
    REP, DEM, ALL, BAND = "#bf3b27", "#456a83", "#818181", "#f1efe8"
    px0, px1 = L + 24, R - 22
    py0, py1 = PLOT_TOP + 6, c.foot_top - 26
    X0, X1 = 1985.4, 2032.5
    xv = lambda y: px0 + (y - X0) / (X1 - X0) * (px1 - px0)
    yv = lambda v: py1 - v / 100 * (py1 - py0)
    # Each president's name is centered in its band, then nudged right where it would run into the
    # name before it: with the x scale running to 2032.5 (room right of the 2026 line ends for the
    # reading's marks), H.W. Bush's four years are narrower than its name.
    # Bands first, then names, so a name that runs past its band isn't painted over by the next.
    for i, (name, a, b) in enumerate(d["presidents"]):
        x0, x1 = xv(max(a, X0)), xv(min(b, X1))
        if i % 2 == 0:
            c.add(f'<rect x="{f(x0)}" y="{f(py0)}" width="{f(x1 - x0)}" height="{f(py1 - py0)}" fill="{BAND}"/>')
    prev_right = -1e9
    for i, (name, a, b) in enumerate(d["presidents"]):
        x0, x1 = xv(max(a, X0)), xv(min(b, X1))
        half = tw(name, SMALL) / 2
        cx = max((x0 + x1) / 2, prev_right + 4 + half)
        prev_right = cx + half
        c.text(cx, py1 - 8, name, SMALL, INK, anchor="middle")
        c.region(name + str(a), x0, py0, x1 - x0, py1 - py0)
    hgrid(c, px0, px1, [yv(v) for v in (25, 50, 75, 100)], "#cfcdc8", "3 3")
    ylabels(c, px0 - 5, ["25", "50", "75", "100"], [yv(v) for v in (25, 50, 75, 100)])
    c.add(f'<line x1="{px0}" y1="{f(py1)}" x2="{px1}" y2="{f(py1)}" stroke="{AXIS}"/>')
    for yr in range(1986, 2027, 2):
        c.add(f'<line x1="{f(xv(yr))}" y1="{f(py1)}" x2="{f(xv(yr))}" y2="{f(py1 + 4)}" stroke="{AXIS}"/>')
        c.text(xv(yr), py1 + 15, "'" + str(yr)[2:], SMALL, MUTED, anchor="middle")
    mode0, mode1 = 2013 + 6.5 / 12, 2016 + 1.5 / 12  # 7/2013 to 2/2016: the survey mode changed
    for key, col, w in (("all", ALL, 2.6), ("rep", REP, 2.6), ("dem", DEM, 2.6)):
        pts = [(xv(p["year"]), yv(p[key])) for p in P if p[key] is not None]
        yrs = [p["year"] for p in P if p[key] is not None]
        a = [pt for pt, y in zip(pts, yrs) if y <= mode0 + 0.01]
        b = [pt for pt, y in zip(pts, yrs) if y >= mode1 - 0.01]
        c.add(f'<polyline points="{polyline(a)}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round"/>')
        c.add(f'<polyline points="{polyline([a[-1], b[0]])}" fill="none" stroke="{col}" stroke-width="{w}" stroke-dasharray="4 3"/>')
        c.add(f'<polyline points="{polyline(b)}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round"/>')
        for p, (x, y) in zip([p for p in P if p[key] is not None], pts):
            c.region(f"{key}{p['date']}", x - 4, y - 4, 8, 8)
    def endpoint(key, date, col, dx, dy, anchor):
        p = next(p for p in P if p["date"] == date)
        x, y = xv(p["year"]), yv(p[key])
        c.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="3.5" fill="#ffffff" stroke="{col}" stroke-width="1.5"/>')
        c.text(x + dx, y + dy, str(p[key]), AX, col, anchor=anchor)
    endpoint("all", "7/1985", ALL, 0, -8, "middle")
    endpoint("rep", "1/1994", REP, 0, -8, "middle"); endpoint("dem", "1/1994", DEM, 0, 15, "middle")
    endpoint("dem", "8/2026", DEM, 6, 4, "start"); endpoint("all", "8/2026", ALL, 6, 4, "start"); endpoint("rep", "8/2026", REP, 6, 4, "start")
    c.text(xv(1986.3), yv(60), "All U.S. adults", SMALL, ALL, bold=True)
    c.text(xv(2021.2), yv(90), "Dem/Lean Dem", SMALL, DEM, bold=True, anchor="middle")
    c.text(xv(2021.5), yv(44), "Rep/Lean Rep", SMALL, REP, bold=True, anchor="start")
    # The survey-mode note, its leader pointing at the dashed segment
    nx, ny = xv(2011.2), yv(87)
    for j, line in enumerate(["Indicates change", "in survey mode"]):
        c.text(nx, ny + 12 * j, line, SMALL, INK, anchor="end")
    c.add(f'<line x1="{f(nx + 3)}" y1="{f(ny + 9)}" x2="{f(xv(2014.4) - 3)}" y2="{f(yv(73))}" stroke="{INK}" stroke-width="0.8" stroke-dasharray="2 2"/>')
    c.union("c2", "all7/1985", "all8/2026")
    # c8: the president ranges, over the lines
    lines_y = lambda a, b: [yv(p[k]) for p in P for k in ("rep", "dem") if p[k] is not None and a <= p["year"] <= b]
    for key, a, b in (("bush", 2001, 2009), ("trump", 2017, 2021), ("obama", 2009, 2017)):
        ys = lines_y(a, b)
        c.region(key, xv(a), min(ys) - 4, xv(b) - xv(a), max(ys) - min(ys) + 8)
    low = min((p for p in P if p["rep"] is not None), key=lambda p: p["rep"])
    c.save("Redrawn from Pew's own CSV (pew-news-watchdog.json): all U.S. adults, Rep/Lean Rep and Dem/Lean Dem, 1985 to 2026, with president bands and the survey-mode change (7/2013 to 2/2016) dashed. 1985, 1989 and 1998 have no party values.",
           {"c1": ["all8/2026"], "c2": ["all7/1985", "all8/2026"], "c3": ["dem8/2026"], "c4": ["rep8/2026"], "c5": ["dem8/2026", "rep8/2026"], "c6": ["rep1/1994", "dem1/1994"], "c7": [f"rep{low['date']}"], "c8": ["bush", "trump", "obama"]}, [])


# ---- 7. OWID China income -------------------------------------------------------------------------
OWID_GRAY, OWID_AXIS, OWID_GRID = "#6b6b6b", "#999999", "#dddddd"


def owid_china():
    d = load("owid-china-income")
    c = Chart("owid-china-income", "owid", d["title"], d["subtitle"], d["notes"] + ["Data source: World Bank (2026). CC BY."])
    G = {"low": ("Low income", "#974e94"), "lower_middle": ("Lower-middle income", "#df9fdb"), "upper_middle": ("Upper-middle income", "#a1cb81"), "high": ("High income", "#0d8553")}
    x = L
    ly = PLOT_TOP + 6
    for k, (name, col) in G.items():
        c.add(f'<rect x="{f(x)}" y="{ly - 9}" width="10" height="10" fill="{col}"/>'); c.text(x + 14, ly, name, AX, OWID_GRAY)
        x += 14 + tw(name, AX) + 16
    c.legend_box(L, ly - 11, x - 16 - L, 14)
    px0, px1 = L + 50, R
    py0, py1 = PLOT_TOP + 22, c.foot_top - 50
    B = d["bars"]
    top = max(b["value"] for b in B)
    yv = lambda v: py1 - v / top * (py1 - py0)
    hgrid(c, px0, px1, [yv(v) for v in (20000, 40000, 60000, 80000)], OWID_GRID, "4 3")
    ylabels(c, px0 - 6, ["$0", "$20,000", "$40,000", "$60,000", "$80,000"], [yv(v) for v in (0, 20000, 40000, 60000, 80000)], fill=OWID_GRAY)
    c.region("tick80", *c.text_box(px0 - 6, yv(80000) + 3.5, "$80,000", AX, "end"))
    step = (px1 - px0) / len(B)
    bw = step * 0.82
    for i, b in enumerate(B):
        x = px0 + step * i + (step - bw) / 2
        y = yv(b["value"])
        extra = ' stroke="#5b5b5b" stroke-width="1.2"' if b.get("outlined") else ""
        c.add(f'<rect x="{f(x)}" y="{f(y)}" width="{f(bw)}" height="{f(py1 - y)}" fill="{G[b["group"]][1]}"{extra}/>')
        c.region(f"bar{i}", x - 1, y - 1, bw + 2, py1 - y + 1)
        if b["country"] and b["country"] != "China":
            cx = x + bw / 2
            c.add(f'<line x1="{f(cx)}" y1="{f(py1)}" x2="{f(cx)}" y2="{f(py1 + 4)}" stroke="{OWID_AXIS}"/>')
            c.add(f'<text transform="translate({f(cx + 3)},{f(py1 + 10)}) rotate(-45)" font-size="{AX}" fill="{OWID_GRAY}" text-anchor="end">{esc(b["country"])}</text>')
    c.add(f'<line x1="{px0}" y1="{f(py1)}" x2="{px1}" y2="{f(py1)}" stroke="{OWID_AXIS}"/>')
    # The threshold: a dotted line with its label
    ty = yv(d["threshold"])
    lab = "High-income threshold: $14,375"
    lw = tw(lab, AX)
    lx = px0 + 120
    c.add(f'<line x1="{L}" y1="{f(ty)}" x2="{f(lx - 4)}" y2="{f(ty)}" stroke="#0d8553" stroke-width="1" stroke-dasharray="2 2"/>')
    c.add(f'<line x1="{f(lx + lw + 4)}" y1="{f(ty)}" x2="{px1}" y2="{f(ty)}" stroke="#0d8553" stroke-width="1" stroke-dasharray="2 2"/>')
    c.text(lx, ty + 4, lab, AX, "#0d8553", extra=' font-style="italic"')
    c.region("thrlabel", *c.text_box(lx, ty + 4, lab, AX))
    c.region("thrline", L, ty - 3, px1 - L, 6)
    # The annotation, and its arrow to China's bar
    ci = next(i for i, b in enumerate(B) if b["country"] == "China")
    ax, ay = px0 + 150, yv(50000)
    ann = ["In 2025, China’s GNI per capita was", "$14,230, against the World Bank’s"]
    for j, line in enumerate(ann):
        c.text(ax, ay + 14 * j, line, AX, OWID_GRAY)
    c.add(f'<text x="{f(ax)}" y="{f(ay + 28)}" font-size="{AX}" fill="#0d8553">high-income threshold<tspan fill="{OWID_GRAY}"> of $14,375</tspan></text>')
    c.region("annotation", ax - 2, ay - 10, max(tw(l, AX) for l in ann) + 4, 42)
    c.region("annline2", *c.text_box(ax, ay + 14, ann[1], AX))
    bx = px0 + step * ci + step / 2
    sx, sy = ax + tw(ann[1], AX) + 6, ay + 8
    c.add(f'<path d="M{f(sx)},{f(sy)} C{f(bx + 20)},{f(sy + 4)} {f(bx + 6)},{f(yv(28000))} {f(bx + 1)},{f(yv(16500))}" fill="none" stroke="{OWID_GRAY}" stroke-width="1.1"/>')
    c.add(f'<path d="M{f(bx - 2.5)},{f(yv(16500) - 6)} L{f(bx + 1)},{f(yv(16500))} L{f(bx + 4.5)},{f(yv(16500) - 6)}" fill="none" stroke="{OWID_GRAY}" stroke-width="1.1"/>')
    c.region("note", *c.footer_line_box(1))
    note_lines = [i for i, l in enumerate(c.foot_lines) if "Argentina" in l or "inflation" in l or "classified" in l]
    c.union("notebox", "note")
    idx = {b["country"]: i for i, b in enumerate(B) if b["country"]}
    if note_lines:
        boxes = []
        for k, i in enumerate(note_lines):
            c.region(f"nl{k}", *c.footer_line_box(i)); boxes.append(f"nl{k}")
        c.union("notebox", *boxes)
    c.save("Redrawn from World Bank GNI per person values traced from the OWID chart (owid-china-income.json; China's $14,230 and the $14,375 threshold are printed, so exact). 52 countries of at least 25 million people, in the chart's order, colored by income group.",
           {"c1": ["annotation", f"bar{ci}"], "c2": ["thrlabel", "thrline"], "c3": ["annline2"], "c4": [f"bar{ci}", f"bar{idx['Russia']}"], "c5": [f"bar{idx['US']}", "tick80"], "c6": [f"bar{idx['Japan']}"], "c7": ["notebox"]}, [])


# ---- 8. OWID poverty lines ------------------------------------------------------------------------
def owid_poverty():
    d = load("owid-poverty-lines")
    c = Chart("owid-poverty-lines", "owid", d["title"], d["subtitle"], ["Data source: World Bank PIP (Sept 2026 release), in international-$ at 2021 prices. CC BY."])
    RED, BLUE = "#970046", "#286bbb"
    px0, px1 = L + 36, R
    py0, py1 = PLOT_TOP + 6, c.foot_top - 36
    lo, hi = math.log10(0.75), math.log10(78)
    xv = lambda inc: px0 + (math.log10(inc) - lo) / (hi - lo) * (px1 - px0)
    yv = lambda s: py1 - s / 100 * (py1 - py0)
    levels = [1, 2, 3, 5, 10, 20, 30, 50]
    vgrid(c, [xv(v) for v in levels], py0, py1, OWID_GRID, "4 3")
    hgrid(c, px0, px1, [yv(v) for v in (25, 50, 75)], OWID_GRID, "4 3")
    hgrid(c, px0, px1, [yv(100)], OWID_AXIS)
    c.add(f'<line x1="{px0}" y1="{f(py1)}" x2="{px1}" y2="{f(py1)}" stroke="{OWID_AXIS}"/>')
    ylabels(c, px0 - 6, ["0%", "25%", "50%", "75%", "100%"], [yv(v) for v in (0, 25, 50, 75, 100)], fill=OWID_GRAY)
    for v in levels:
        c.text(xv(v), py1 + 14, f"${v}", AX, OWID_GRAY, anchor="middle")
    c.region("ticks", xv(1) - 12, py1 + 3, xv(50) - xv(1) + 24, 15)
    xt = "Daily income per person on a logarithmic axis"
    c.text((px0 + px1) / 2, py1 + 30, xt, AX, OWID_GRAY, anchor="middle", bold=True)
    c.region("xtitle", *c.text_box((px0 + px1) / 2, py1 + 30, xt, AX, "middle", True))
    pts = {}
    for yr, col in (("2000", RED), ("2024", BLUE)):
        S = d["series"][yr]
        cur = [(xv(p["income"]), yv(p["share"])) for p in S["curve"]]
        c.add(f'<polyline points="{polyline(cur)}" fill="none" stroke="{col}" stroke-width="2" stroke-linejoin="round"/>')
        for p in S["labeled"]:
            pts[(yr, p["income"])] = (xv(p["income"]), yv(p["traced"]), p["printed"])
    # Arrows from each 2000 dot down to its 2024 dot
    for v in levels:
        x, ya, _ = pts[("2000", v)]; _, yb, _ = pts[("2024", v)]
        if yb - ya > 14:
            c.add(f'<line x1="{f(x)}" y1="{f(ya + 5)}" x2="{f(x)}" y2="{f(yb - 6)}" stroke="#777777" stroke-width="1"/><path d="M{f(x - 3)},{f(yb - 10)} L{f(x)},{f(yb - 6)} L{f(x + 3)},{f(yb - 10)}" fill="none" stroke="#777777"/>')
    for (yr, v), (x, y, pv) in pts.items():
        col = RED if yr == "2000" else BLUE
        c.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="3.6" fill="{col}"/>')
        if v == 3:
            continue  # its value is in the annotation
        if yr == "2000":
            c.text(x, y - 7, f"{pv}%", SMALL, col, anchor="middle", bold=True)
        else:
            c.text(x + (9 if v in (1, 2, 50) else 0), y + 15 if v not in (1, 2) else y + 4, f"{pv}%", SMALL, col, anchor="start" if v in (1, 2) else "middle", bold=True)
        c.region(f"{yr}-{v}", x - 5, y - 5, 10, 10)
    for yr in ("2000", "2024"):
        x, y, _ = pts[(yr, 3)]; c.region(f"{yr}-3", x - 5, y - 5, 10, 10)
    # The two $3 annotations and the series labels
    x, y, _ = pts[("2000", 3)]
    for j, line in enumerate(["36% lived on less", "than $3 a day"]):
        c.text(x - 8, y - 18 + 12 * j, line, SMALL, RED, anchor="end", bold=True)
    c.region("ann2000", x - 8 - tw("36% lived on less", SMALL, True) - 2, y - 28, tw("36% lived on less", SMALL, True) + 4, 26)
    x, y, _ = pts[("2024", 3)]
    for j, line in enumerate(["10% lived on less", "than $3 a day"]):
        c.text(x + 8, y + 4 + 12 * j, line, SMALL, BLUE, bold=True)
    c.region("ann2024", x + 6, y - 6, tw("10% lived on less", SMALL, True) + 4, 26)
    c.text(xv(2.3), yv(76), "The global income", AX, RED, bold=True); c.text(xv(2.3), yv(76) + 13, "distribution in 2000", AX, RED, bold=True)
    c.text(xv(9.5), yv(36), "The global income", AX, BLUE, bold=True); c.text(xv(9.5), yv(36) + 13, "distribution in 2024", AX, BLUE, bold=True)
    c.union("all", *[f"{yr}-{v}" for yr in ("2000", "2024") for v in levels], pad=8)
    c.save("Redrawn from the OWID chart (owid-poverty-lines.json): the share of people below each daily income, 2000 and 2024, on a log income axis. The 16 printed values are exact; the curves are traced.",
           {"c1": ["2000-3", "ann2000"], "c2": ["2024-3", "ann2024"], "c3": ["2000-3", "2024-3"], "c4": ["2000-10", "2024-10"], "c5": ["2000-5", "2024-5"], "c6": ["2000-1", "2024-1", "2000-50", "2024-50"], "c7": ["all"]},
           [["xtitle", "ticks"]])


# ---- 9. OWID tobacco use ---------------------------------------------------------------------------
def owid_tobacco():
    d = load("owid-tobacco-use")
    c = Chart("owid-tobacco-use", "owid", d["title"], d["subtitle"], ["Data source: World Health Organization - Global Health Observatory (2026). CC BY."])
    BROWN, RED = "#996d39", "#883039"
    px0, px1 = L + 34, R
    py0, py1 = PLOT_TOP + 22, c.foot_top - 34
    XM, YM = 41.0, 76.5
    xv = lambda v: px0 + v / XM * (px1 - px0)
    yv = lambda v: py1 - v / YM * (py1 - py0)
    c.text(L, PLOT_TOP + 8, "Share of men", AX, OWID_GRAY, bold=True)
    c.add(f'<polygon points="{polyline([(xv(0), yv(0)), (xv(XM), yv(XM)), (xv(XM), yv(0))])}" fill="#f5f5f5"/>')
    vgrid(c, [xv(v) for v in range(5, 45, 5)], py0, py1, OWID_GRID)
    hgrid(c, px0, px1, [yv(v) for v in range(10, 80, 10)], OWID_GRID)
    c.add(f'<line x1="{f(xv(0))}" y1="{f(yv(0))}" x2="{f(xv(XM))}" y2="{f(yv(XM))}" stroke="{OWID_AXIS}" stroke-width="1.2"/>')
    c.region("diagonal", xv(0), yv(XM), xv(XM) - xv(0), yv(0) - yv(XM))
    c.add(f'<line x1="{px0}" y1="{py0}" x2="{px0}" y2="{py1}" stroke="{OWID_AXIS}"/><line x1="{px0}" y1="{py1}" x2="{px1}" y2="{py1}" stroke="{OWID_AXIS}"/>')
    ylabels(c, px0 - 5, ["10%", "30%", "50%", "70%"], [yv(v) for v in (10, 30, 50, 70)], fill=OWID_GRAY)
    for v in range(0, 50, 10):
        c.text(xv(v), py1 + 14, f"{v}%", AX, OWID_GRAY, anchor="middle")
    c.text(px1, py1 + 29, "Share of women", AX, OWID_GRAY, anchor="end", bold=True)
    named = []
    dots = []
    for p in d["points"]:
        x, y = xv(p["women"]), yv(p["men"])
        if "country" in p:
            named.append((p, x, y))
        else:
            dots.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="3.3"/>')
    c.add('<g fill="#bd9061" fill-opacity="0.38" stroke="#c9a57b" stroke-width="0.7">' + "".join(dots) + "</g>")
    place = {"Indonesia": (0, -9, "middle"), "China": (8, 4, "start"), "India": (0, 16, "middle"), "US": (-7, -6, "end"), "Rwanda": (7, -5, "start"),
             "Denmark": (7, -6, "start"), "Chile": (-7, -6, "end"), "France": (-7, -7, "end"), "Serbia": (-6, -8, "end"), "Andorra": (-8, 4, "end"), "Nauru": (-6, 15, "end")}
    for p, x, y in named:
        col = RED if p["women"] > p["men"] else BROWN
        c.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="3.3" fill="{col}"/><circle cx="{f(x)}" cy="{f(y)}" r="5.6" fill="none" stroke="{col}" stroke-width="1.3"/>')
        dx, dy, a = place[p["country"]]
        c.text(x + dx, y + dy, p["country"], AX, col, anchor=a)
        c.region(p["country"], x - 6, y - 6, 12, 12)
    # The two annotations
    ax, ay = px1 - 4, yv(72)
    c.add(f'<text x="{f(ax)}" y="{f(ay)}" font-size="{AX}" fill="{OWID_GRAY}" text-anchor="end">In <tspan fill="{BROWN}" font-weight="700">164 of 167 countries</tspan>,</text>')
    c.text(ax, ay + 13, "more men use tobacco.", AX, OWID_GRAY, anchor="end")
    w1 = tw("In 164 of 167 countries,", AX, True)
    c.region("ann_top", ax - w1 - 2, ay - 10, w1 + 4, 26)
    c.region("ann_count", ax - tw("164 of 167 countries,", AX, True), ay - 10, tw("164 of 167 countries", AX, True), 13)
    by = yv(13)
    c.add(f'<text x="{f(ax)}" y="{f(by)}" font-size="{AX}" fill="{OWID_GRAY}" text-anchor="end">In <tspan fill="{RED}" font-weight="700">only three countries</tspan>,</text>')
    c.text(ax, by + 13, "women are more likely to", AX, OWID_GRAY, anchor="end")
    c.text(ax, by + 26, "use tobacco than men.", AX, OWID_GRAY, anchor="end")
    w2 = tw("women are more likely to", AX)
    c.region("ann_bottom", ax - w2 - 2, by - 10, w2 + 4, 39)
    c.save("Redrawn from the OWID chart (owid-tobacco-use.json): 167 countries traced from the chart's dots, the share of women (x) and men (y) aged 15 and older who use tobacco, 2024, with the equal-share diagonal and the chart's 11 labeled countries.",
           {"c1": ["ann_top"], "c2": ["ann_count"], "c3": ["ann_bottom", "Serbia", "Andorra", "Nauru"], "c4": ["Indonesia"], "c5": ["Nauru"], "c6": ["US"], "c7": ["Denmark"], "c8": ["diagonal"]}, [])


if __name__ == "__main__":
    for fn in (bls_productivity, bls_earnings, bls_cpi, eia, pew_tax, pew_watchdog, owid_china, owid_poverty, owid_tobacco):
        fn()
    print("drew nine, light and dark")
    for name, mapped in DARK_LOG:
        print(name)
        for light, (dark, role) in mapped.items():
            print(f"  {light:>18} -> {dark}  {role:7} {ratio(dark, DARK_BG):5.2f}:1")
