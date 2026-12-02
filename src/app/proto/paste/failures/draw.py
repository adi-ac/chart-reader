# PROTOTYPE (2026-11-27): the failure set's stand-in charts and readings, for /proto/paste's
# "Failures" picker entry (README.md). Delete with src/app/proto.
#
# The two stored "can't read reliably" runs were made on edited test charts that may not be
# published (test-set/README.md), so each gets a stand-in drawn here instead (Adi's call): a chart
# of our own that shows what the stored reading describes, with the stored reading's text kept
# exactly and only its regions measured again on the stand-in. "Can't read it at all" has no
# stored run; its reading is hand-written. Crop and not supported use the real test charts
# (Statista, CC BY-ND: shown unmodified, with credit), so their readings are copied as stored.
#
#   python3 src/app/proto/paste/failures/draw.py
import copy, json, os, subprocess
import numpy as np
from PIL import Image, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".."))
FONTS = "/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf"
RUNS = {
    "legend": "eval/results/2026-11-15T20-22-15-324Z/runs/cropped-legend_0273.jpg__1.json",
    "blurry": "eval/results/2026-11-15T20-22-15-324Z/runs/blurry-photo_0330_simulated.jpg__1.json",
    "crop": "eval/results/2026-11-15T20-22-15-324Z/runs/multi-chart_0283.jpg__1.json",
    "rose": "eval/results/2026-11-15T17-09-29-608Z-holdout/runs/holdout__holdout-rose_34852.jpg__1.json",
}


def tw(text, size, bold=False):
    return ImageFont.truetype(FONTS % ("Bold" if bold else "Regular"), size).getlength(text)


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def stored(key):
    return json.load(open(os.path.join(ROOT, RUNS[key])))["outcome"]["reading"]


def frac(box, W, H):
    x, y, w, h = box
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    return {"x": round(x0 / W, 4), "y": round(y0 / H, 4), "width": round((x1 - x0) / W, 4), "height": round((y1 - y0) / H, 4)}


def union(*boxes, pad=0):
    x0 = min(b[0] for b in boxes) - pad
    y0 = min(b[1] for b in boxes) - pad
    x1 = max(b[0] + b[2] for b in boxes) + pad
    y1 = max(b[1] + b[3] for b in boxes) + pad
    return [x0, y0, x1 - x0, y1 - y0]


def text_box(x, y, s, size, anchor="start", bold=False):
    w = tw(s, size, bold)
    x0 = x - w if anchor == "end" else x - w / 2 if anchor == "middle" else x
    return [x0, y - size * 0.8, w, size * 1.05]


def write(name, reading, note):
    json.dump({"reading": reading, "note": note}, open(os.path.join(HERE, name + ".reading.json"), "w"), indent=1, ensure_ascii=False)


# ---- 1. Legend missing: ten lines, no title, no legend ---------------------------------------------
def legend():
    W, H = 1200, 555
    x0, x1 = 130, 1150
    yv = lambda v: 470 - v / 80 * 440
    X = {2020: 300, 2023: 640, 2026: 980}
    # Each line's values in 2020, 2023 and 2026, chosen to fit what the stored reading says (the
    # light blue line 78 to 48, about 70 in 2023 and still highest; pink 21 to 47, the biggest
    # rise; light purple 59 and dark purple 57 in 2026; red 33 to 25, lowest in 2026). The other
    # lines aren't named in the reading; their values are made up.
    S = [
        ("s1", "#5aa9e6", (78, 70, 48)),  # light blue
        ("s2", "#4caf50", (60, 52, 41)),  # green
        ("s3", "#b39ddb", (52, 55, 59)),  # light purple
        ("s4", "#f5a623", (38, 40, 44)),  # orange
        ("s5", "#6a3d9a", (45, 50, 57)),  # dark purple
        ("s6", "#1f4e9c", (66, 58, 51)),  # dark blue
        ("s7", "#d93025", (33, 29, 25)),  # red
        ("s8", "#e6c229", (27, 30, 36)),  # yellow
        ("s9", "#26a69a", (47, 41, 30)),  # teal
        ("s10", "#e86aa6", (21, 33, 47)),  # pink
    ]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, Helvetica, sans-serif">', f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    for v in range(0, 100, 20):
        out.append(f'<line x1="{x0}" y1="{yv(v):.1f}" x2="{x1}" y2="{yv(v):.1f}" stroke="#e3e3e3" stroke-width="2"/>')
        out.append(f'<text x="{x0 - 14}" y="{yv(v) + 8:.1f}" font-size="22" fill="#666666" text-anchor="end">{v}%</text>')
    for yr, x in X.items():
        out.append(f'<text x="{x}" y="{510}" font-size="22" fill="#666666" text-anchor="middle">{yr}</text>')
    for sid, col, vals in S:
        pts = " ".join(f"{X[yr]},{yv(v):.1f}" for yr, v in zip(X, vals))
        out.append(f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="4" stroke-linejoin="round"/>')
        for yr, v in zip(X, vals):
            out.append(f'<circle cx="{X[yr]}" cy="{yv(v):.1f}" r="6" fill="{col}"/>')

    # Printed values at 2020 (left of the point) and 2026 (right), nudged apart to 24px.
    def labels(year, idx, anchor, dx):
        rows = sorted(((yv(vals[idx]) + 8, sid, col, vals[idx]) for sid, col, vals in S), key=lambda r: r[0])
        placed, last = {}, -1e9
        for y, sid, col, v in rows:
            y = max(y, last + 24)
            last = y
            placed[sid] = (y, v)
            out.append(f'<text x="{X[year] + dx}" y="{y:.1f}" font-size="22" font-weight="700" fill="{dict((s, c) for s, c, _ in S)[sid]}" text-anchor="{anchor}">{v}%</text>')
        return {sid: text_box(X[year] + dx, y, f"{v}%", 22, anchor, True) for sid, (y, v) in placed.items()}

    l20 = labels(2020, 0, "end", -14)
    l26 = labels(2026, 2, "start", 14)
    out.append("</svg>")
    open(os.path.join(HERE, "legend-missing.svg"), "w").write("\n".join(out))

    plot = [x0, yv(80) - 10, x1 - x0, yv(0) - yv(80) + 20]
    point = lambda sid, yr: [X[yr] - 12, yv(dict((s, v) for s, _, v in S)[sid][list(X).index(yr)]) - 12, 24, 24]
    # The stored reading's regions, by claim and evidence, measured on the stand-in.
    regions = {
        "c1": [l20["s1"]],
        "c2": [l20["s1"], l26["s1"]],
        "c3": [point("s1", 2023)],
        "c4": [l20["s10"], l26["s10"]],
        "c5": [l26["s3"], l26["s5"]],
        "c6": [l20["s7"], l26["s7"]],
        "c7": [union(*l20.values()), union(*[l26[s] for s in ("s3", "s5", "s6", "s1", "s10", "s4", "s8", "s2", "s9", "s7")])],
        "c8": [plot],
    }
    r = copy.deepcopy(stored("legend"))
    for c in r["claims"]:
        boxes = regions[c["id"]]
        assert len(boxes) == len(c["evidence"]), c["id"]
        for e, b in zip(c["evidence"], boxes):
            e["region"] = frac(b, W, H)
    for t in r["chart"]["traps"]:
        t["evidence"] = [frac(plot, W, H)]
    write("legend-missing", r, f"Stored run {RUNS['legend']} (the cropped-legend test chart), text unchanged; regions measured on legend-missing.svg, a stand-in drawn here (the test chart may not be published). The lines' values are chosen to match the reading; the unnamed lines' values are made up.")


# ---- 2. A blurry photo of a screen ------------------------------------------------------------------
def blurry():
    W, H = 1200, 900
    # The screen inside the photo, and the chart on it.
    sx0, sy0, sx1, sy1 = 150, 60, 1050, 800
    px0, px1, py0, py1 = 290, 900, 300, 690
    xv = lambda yr: px0 + (yr - 2000) / 25 * (px1 - px0)
    yv = lambda v: py1 - v / 50 * (py1 - py0)
    years = list(range(2000, 2026))
    lin = lambda a, b, n: list(np.linspace(a, b, n))
    # Drawn values, matching the stored reading: renewables 18–19% to 2010, then climbing to
    # about 28%, crossing gas around 2019–2020; coal 38–39% through the 2000s, falling since 2014
    # to about 28%; gas from about 27% down to about 19%; nuclear from about 17% down to about 4%.
    ren = [18.6, 18.4, 18.5, 18.3, 18.6, 18.4, 18.7, 18.5, 18.8, 19.0, 19.2] + lin(19.6, 21.6, 9) + lin(22.6, 28.0, 6)
    coal = [38.6, 38.9, 38.4, 39.0, 38.7, 39.1, 38.8, 39.2, 38.9, 38.5, 39.0, 39.3, 39.6, 39.8, 39.5] + lin(38.4, 28.2, 11)
    gas = lin(27.0, 21.4, 20) + lin(21.0, 19.0, 6)
    nuc = lin(17.0, 4.2, 26)
    S = [("renewables", "Renewables", "#1aa39a", ren, "33.8%"), ("coal", "Coal", "#7a7a7a", coal, "33.0%"), ("gas", "Gas & other fossil", "#2f6fb5", gas, "24.4%"), ("nuclear", "Nuclear", "#e2b023", nuc, "8.9%")]
    title = ["Renewables Overtake Coal in", "Global Electricity Mix"]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, Helvetica, sans-serif">']
    out.append('<defs><linearGradient id="room" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2d31"/><stop offset="1" stop-color="#16171a"/></linearGradient></defs>')
    out.append(f'<rect width="{W}" height="{H}" fill="url(#room)"/>')
    out.append(f'<rect x="{sx0 - 18}" y="{sy0 - 18}" width="{sx1 - sx0 + 36}" height="{sy1 - sy0 + 36}" rx="14" fill="#0b0b0c"/>')
    out.append(f'<rect x="{sx0}" y="{sy0}" width="{sx1 - sx0}" height="{sy1 - sy0}" fill="#f3f2ee"/>')
    for i, line in enumerate(title):
        out.append(f'<text x="{px0 - 70}" y="{128 + 40 * i}" font-size="34" font-weight="700" fill="#222222">{esc(line)}</text>')
    title_box = union(*[text_box(px0 - 70, 128 + 40 * i, line, 34, bold=True) for i, line in enumerate(title)])
    lx = px0 - 70
    for sid, name, col, _, _ in S:
        out.append(f'<rect x="{lx}" y="{222}" width="22" height="6" fill="{col}"/>')
        out.append(f'<text x="{lx + 30}" y="{232}" font-size="20" fill="#333333">{esc(name)}</text>')
        lx += 30 + tw(name, 20) + 34
    for v in range(0, 60, 10):
        out.append(f'<line x1="{px0}" y1="{yv(v):.1f}" x2="{px1}" y2="{yv(v):.1f}" stroke="#d8d8d8" stroke-width="2"/>')
        out.append(f'<text x="{px0 - 12}" y="{yv(v) + 7:.1f}" font-size="20" fill="#555555" text-anchor="end">{v}%</text>')
    for yr in range(2000, 2030, 5):
        out.append(f'<text x="{xv(yr):.1f}" y="{py1 + 32}" font-size="20" fill="#555555" text-anchor="middle">{yr}</text>')
    out.append(f'<text transform="translate({px0 - 70},{(py0 + py1) / 2:.1f}) rotate(-90)" font-size="18" fill="#555555" text-anchor="middle">Share of global electricity generation by source</text>')
    boxes = {}
    ends = {}
    for sid, name, col, vals, printed in S:
        pts = [(xv(yr), yv(v)) for yr, v in zip(years, vals)]
        out.append(f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="none" stroke="{col}" stroke-width="5" stroke-linejoin="round"/>')
        ys = [p[1] for p in pts]
        boxes[sid] = [px0, min(ys) - 6, px1 - px0, max(ys) - min(ys) + 12]
        ends[sid] = pts[-1]
    # The printed 2025 values, above where each line ends (as in the photo the reading describes).
    printed_y = {"renewables": yv(33.8) - 6, "coal": yv(33.0) + 16, "gas": yv(24.4) + 6, "nuclear": yv(8.9) + 6}
    labels = {}
    for sid, name, col, vals, printed in S:
        y = printed_y[sid]
        out.append(f'<text x="{px1 + 14}" y="{y:.1f}" font-size="20" font-weight="700" fill="{col}">{printed}</text>')
        labels[sid] = text_box(px1 + 14, y, printed, 20, bold=True)
    # Where renewables crosses gas
    ren_pts = [(xv(yr), yv(v)) for yr, v in zip(years, ren)]
    gas_pts = [(xv(yr), yv(v)) for yr, v in zip(years, gas)]
    cross = next(i for i in range(1, 26) if ren[i] >= gas[i])
    cx, cy = (ren_pts[cross][0] + ren_pts[cross - 1][0]) / 2, (ren_pts[cross][1] + gas_pts[cross][1]) / 2
    out.append("</svg>")
    svg = os.path.join(HERE, "blurry-photo.svg")
    open(svg, "w").write("\n".join(out))
    png = os.path.join(HERE, "blurry-photo.clean.png")
    subprocess.run(["node", os.path.join(HERE, "render.js"), svg, png], check=True, cwd=ROOT)
    clean = Image.open(png).convert("RGB")
    rng = np.random.default_rng(7)

    def photo(img, blur, noise, small=None):
        if small:
            img = img.resize(small, Image.BILINEAR).resize((W, H), Image.BILINEAR)
        img = img.filter(ImageFilter.GaussianBlur(blur))
        a = np.asarray(img).astype(np.float32)
        # Uneven light across the screen, and sensor noise.
        yy, xx = np.mgrid[0:H, 0:W]
        light = 1 - 0.18 * (((xx - W * 0.42) / W) ** 2 + ((yy - H * 0.4) / H) ** 2) * 2.2
        a = a * light[..., None] + rng.normal(0, noise, a.shape)
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

    photo(clean, 2.6, 7).save(os.path.join(HERE, "blurry-photo.jpg"), quality=70)
    photo(clean, 7, 9, small=(80, 60)).save(os.path.join(HERE, "unreadable-photo.jpg"), quality=70)
    os.remove(png)
    os.remove(svg)

    pt = lambda xy, s=14: [xy[0] - s, xy[1] - s, 2 * s, 2 * s]
    regions = {
        "c1": [boxes["renewables"]],
        "c2": [boxes["coal"]],
        "c3": [boxes["gas"]],
        "c4": [boxes["nuclear"]],
        "c5": [pt((cx, cy), 22)],
        "c6": [labels["renewables"], pt(ends["renewables"])],
        "c7": [labels["coal"], pt(ends["coal"])],
        "c8": [labels["gas"], pt(ends["gas"])],
        "c9": [labels["nuclear"], pt(ends["nuclear"])],
        "c10": [title_box, union(pt(ends["renewables"]), pt(ends["coal"]))],
    }
    r = copy.deepcopy(stored("blurry"))
    for c in r["claims"]:
        bs = regions[c["id"]]
        assert len(bs) == len(c["evidence"]), c["id"]
        for e, b in zip(c["evidence"], bs):
            e["region"] = frac(b, W, H)
    write("blurry-photo", r, f"Stored run {RUNS['blurry']} (the simulated blurry-photo test chart), text unchanged; regions measured on blurry-photo.jpg, a stand-in drawn here and blurred (the test chart may not be published). The drawn values are chosen to match the reading.")

    # ---- 3. Can't read it at all: no stored run, so hand-written ---------------------------------
    write(
        "unreadable-photo",
        {
            "path": "cant_read_reliably",
            "reasons": ["too_blurry"],
            "message": "This photo is too blurry to read anything on it. The title, the axis labels, the legend and the lines are all smeared, so no value, series or date can be made out.",
            "chart": None,
            "claims": [],
            "limits": [],
        },
        "Hand-written (2026-11-27): no stored run reads a chart as not readable at all. Its image, unreadable-photo.jpg, is the blurry stand-in made far blurrier.",
    )


# ---- 4 and 5. Crop to a single chart, not supported: the stored readings, as they are ---------------
def stored_as_is():
    write("multi-chart", stored("crop"), f"Stored run {RUNS['crop']}, unchanged. Its image is test-set/multi-chart_0283.jpg (Statista, CC BY-ND), shown unmodified.")
    write("polar-area", stored("rose"), f"Stored run {RUNS['rose']}, unchanged. Its image is test-set/holdout/holdout-rose_34852.jpg (Statista 34852, YouGov; CC BY-ND), shown unmodified.")


# ---- 6. Not a chart: an abstract illustration, and a hand-written answer ---------------------------
# Adi uploaded a picture that isn't a chart and was told it was "an abstract illustration chart"
# (2026-12-02). This is a picture of our own like it, with the answer the read gave him: not
# supported, detectedType "abstract illustration". No stored run has it.
def not_a_chart():
    from PIL import ImageDraw
    W, H = 1200, 900
    img = Image.new("RGB", (W, H), (246, 241, 232))
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse((-160, 380, 560, 1100), fill=(233, 148, 104, 235))
    d.ellipse((420, -220, 1060, 420), fill=(92, 140, 178, 220))
    d.rectangle((700, 360, 1010, 980), fill=(244, 202, 88, 225))
    d.polygon([(180, 120), (520, 520), (60, 640)], fill=(66, 96, 82, 210))
    d.ellipse((820, 120, 960, 260), fill=(250, 250, 246, 255))
    for i in range(7):
        y = 560 + i * 34
        d.arc((380, y - 260, 900, y + 260), 200, 250, fill=(40, 40, 40, 200), width=6)
    img.filter(ImageFilter.GaussianBlur(1)).save(os.path.join(HERE, "not-a-chart.png"), optimize=True)
    write(
        "not-a-chart",
        {"path": "not_supported", "detectedType": "abstract illustration", "message": "Not supported yet.", "supported": ["line", "bar", "area", "donut", "histogram", "scatter"]},
        "Hand-written (2026-12-02): what the read answered for a picture that isn't a chart, an abstract illustration, as Adi saw it. Its image, not-a-chart.png, is a picture of our own like his.",
    )


if __name__ == "__main__":
    legend()
    blurry()
    stored_as_is()
    not_a_chart()
    print("drew the failure set")
