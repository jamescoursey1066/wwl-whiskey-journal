#!/usr/bin/env python3
"""
Build the Whiskey Affinity Fingerprint page from the xRBEU Catalog.

Reads RBEU Catalog.xlsx (name C, rating D, price E, BBB H, proof P, age Q),
sorts every rated expression into the five rings of the wheel, works out each
band's affinity, and writes affinity_fingerprint.html from
affinity_fingerprint.template.html.

Proof, age and price bands come straight from the spreadsheet. Category and
build style are judgment calls that the spreadsheet does not hold, so they
live in affinity_tags.json (whiskey name -> {"category", "build": [...]}).
A whiskey missing from that file gets a best guess from its name, the guess
is written back to the file, and the script says so: check those entries.

The suggestion list (RECS) is hand-curated and lives in the template.
"""

import os
import re
import json
import math
from openpyxl import load_workbook

HERE = os.path.dirname(os.path.abspath(__file__))
SPREADSHEET = os.path.join(HERE, "RBEU Catalog.xlsx")
TEMPLATE_HTML = os.path.join(HERE, "affinity_fingerprint.template.html")
OUTPUT_HTML = os.path.join(HERE, "affinity_fingerprint.html")
TAGS_JSON = os.path.join(HERE, "affinity_tags.json")

# Rings, inner to outer: (group, inner radius, band span, [(label, short), ...]).
# Band order is the order the wedges are drawn clockwise from 12 o'clock, and
# it fixes each band's id, so add new bands at the end of a ring.
RINGS = [
    ("Proof / Strength", 86, 64, [
        ("<90 proof", "<90p"), ("91-100 proof", "91-100p"), ("101-110 proof", "101-110p"),
        ("111-120 proof", "111-120p"), ("121-130 proof", "121-130p"),
        ("131-140 proof", "131-140p"), ("Hazmat (>140 proof)", "Hazmat")]),
    ("Category", 156, 64, [
        ("Japanese", "Japanese"), ("Rye", "Rye"), ("Irish", "Irish"), ("Bourbon", "Bourbon"),
        ("US Blend/Other", "Whiskey/Blend"), ("Scotch", "Scotch"),
        ("US Single Malt", "ASM"), ("New World / Emerging", "New World")]),
    ("Build Style", 226, 64, [
        ("Malted / multi-grain", "Malted"), ("Pot still (Irish)", "Pot still"),
        ("Single barrel / cask", "Single barrel"), ("Cask / barrel strength", "Cask Strength"),
        ("Bottled-in-Bond", "BiB"), ("Peated / smoky", "Peated"),
        ("Small batch", "Small Batch"), ("Wine / dessert finish", "Wine Finish")]),
    ("Age", 296, 56, [
        ("No age statement", "NAS"), ("Aged <4 yr", "<4yr"), ("Aged 5-7 yr", "5-7yr"),
        ("Aged 8-10 yr", "8-10yr"), ("Aged 11-14 yr", "11-14yr"),
        ("Aged 15-18 yr", "15-18yr"), ("Aged 19+ yr", "19+yr")]),
    ("Price / Value", 358, 56, [
        ("<$30", "<$30"), ("$31-$50", "$31-50"), ("$51-70", "$51-70"), ("$71-$100", "$71-100"),
        ("$101-$150", "$101-150"), ("$151-$200", "$151-200"), ("$201-$250", "$201-250"),
        ("$251+", "$251+")]),
]

# Affinity qualifier: (label, minimum affinity, wedge colour, text colour).
QUAL = [("Very High", 82, "#6b3410", "#ffffff"), ("High", 74, "#9c5518", "#ffffff"),
        ("Moderate", 66, "#c8842f", "#ffffff"), ("Low", 58, "#dcaf68", "#3a2600"),
        ("Very Low", 0, "#ead9b6", "#3a2600")]

GAP_DEG = 1.2      # angular gap on each side of a wedge
CORNER = 9.0       # rounded-corner size
CX = CY = 400


# ---------- banding (upper bounds are inclusive) ----------

def proof_band(p):
    if p < 90:
        return "<90 proof"
    for top, label in ((100, "91-100 proof"), (110, "101-110 proof"), (120, "111-120 proof"),
                       (130, "121-130 proof"), (140, "131-140 proof")):
        if p <= top:
            return label
    return "Hazmat (>140 proof)"


def age_band(a):
    if a is None:
        return "No age statement"
    for top, label in ((4, "Aged <4 yr"), (7, "Aged 5-7 yr"), (10, "Aged 8-10 yr"),
                       (14, "Aged 11-14 yr"), (18, "Aged 15-18 yr")):
        if a <= top:
            return label
    return "Aged 19+ yr"


def price_band(p):
    for top, label in ((30, "<$30"), (50, "$31-$50"), (70, "$51-70"), (100, "$71-$100"),
                       (150, "$101-$150"), (200, "$151-$200"), (250, "$201-$250")):
        if p <= top:
            return label
    return "$251+"


def guess_tags(name):
    """Best guess at category and build style for a whiskey not yet tagged."""
    n = name.lower()
    if re.search(r"japan|suntory|nikka|yamazaki|hibiki|kujira|ohishi|akashi|mars ", n):
        cat = "Japanese"
    elif re.search(r"irish|redbreast|jameson|bushmills|powers|teeling|midleton|silkie", n):
        cat = "Irish"
    elif re.search(r"scotch|islay|speyside|lagavulin|laphroaig|ardbeg|glen|macallan|talisker", n):
        cat = "Scotch"
    elif re.search(r"american single malt|single malt", n):
        cat = "US Single Malt"
    elif re.search(r"\brye\b", n):
        cat = "Rye"
    elif re.search(r"bourbon", n):
        cat = "Bourbon"
    else:
        cat = "US Blend/Other"
    build = []
    if re.search(r"malted|four grain|4 grain|multi-grain", n):
        build.append("Malted / multi-grain")
    if re.search(r"pot still", n):
        build.append("Pot still (Irish)")
    if re.search(r"single barrel|single cask", n):
        build.append("Single barrel / cask")
    if re.search(r"cask strength|barrel proof|barrel strength|full proof", n):
        build.append("Cask / barrel strength")
    if re.search(r"bottled.in.bond|\bbib\b", n):
        build.append("Bottled-in-Bond")
    if re.search(r"peat|smok", n):
        build.append("Peated / smoky")
    if re.search(r"small batch", n):
        build.append("Small batch")
    if re.search(r"wine|port|sherry|madeira|pinot|cabernet|sauternes|cognac|rum cask", n):
        build.append("Wine / dessert finish")
    return {"category": cat, "build": build}


# ---------- helpers ----------

def slug(s):
    """Same slug as the catalog viewer, so links land on the right entry."""
    return re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")


def qual_of(aff):
    for q in QUAL:
        if aff >= q[1]:
            return q
    return QUAL[-1]


def pt(r, deg):
    a = math.radians(deg)
    return CX + r * math.sin(a), CY - r * math.cos(a)


def f2(p):
    return "%.2f,%.2f" % p


def wedge_path(r0, r1, a0, a1):
    """Rounded annular wedge from radius r0 to r1, angles a0..a1 (deg clockwise from top)."""
    c = min(CORNER, (r1 - r0 - 1) / 2)
    d1 = math.degrees(c / r1)
    d0 = math.degrees(c / r0)
    return ("M{} A{},{} 0 0 1 {} Q{} {} L{} Q{} {} A{},{} 0 0 0 {} Q{} {} L{} Q{} {} Z").format(
        f2(pt(r1, a0 + d1)), int(r1), int(r1), f2(pt(r1, a1 - d1)),
        f2(pt(r1, a1)), f2(pt(r1 - c, a1)), f2(pt(r0 + c, a1)),
        f2(pt(r0, a1)), f2(pt(r0, a1 - d0)),
        int(r0), int(r0), f2(pt(r0, a0 + d0)),
        f2(pt(r0, a0)), f2(pt(r0 + c, a0)), f2(pt(r1 - c, a0)),
        f2(pt(r1, a0)), f2(pt(r1, a0 + d1)))


def build_wheel(bands, total):
    out = []
    for _, r0, span, _ in RINGS:
        out.append('<circle cx="400" cy="400" r="{}" fill="none" stroke="#ece9e2" stroke-width="1"/>'.format(r0 + span))
    labels = []
    for gi, (group, r0, span, defs) in enumerate(RINGS):
        ring = [b for b in bands if b["group"] == group]
        step = 360.0 / len(ring)
        for i, b in enumerate(ring):
            a0, a1 = i * step + GAP_DEG, (i + 1) * step - GAP_DEG
            r1 = r0 + span * (b["aff"] - 50) / 50.0
            r1 = max(r1, r0 + 3)  # keep a sliver visible for very low affinity
            out.append('<path d="{}" fill="{}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" '
                       'class="seg" data-id="{}" tabindex="0"/>'.format(
                           wedge_path(r0, r1, a0, a1), b["qcolor"], b["id"]))
            mid = (i + 0.5) * step
            x, y = pt(r0 + span / 2.0, mid)
            rot = mid - 180 if 90 < mid < 270 else mid
            attrs = 'x="%.1f" y="%.1f" transform="rotate(%.1f %.1f %.1f)" class="wlabel" data-g="%s"' % (
                x, y, rot, x, y, group)
            labels.append('<text {} fill="none" stroke="#ffffff" stroke-width="4.6" stroke-linejoin="round" '
                          'aria-hidden="true">{}</text>'.format(attrs, b["short"]))
            labels.append('<text {} fill="#1a1a1a">{}</text>'.format(attrs, b["short"]))
    out += labels
    out.append('<circle cx="400" cy="400" r="78" fill="#fff" stroke="#e5e3dd"/>')
    out.append('<text x="400" y="396" class="ctitle" style="font-size:26px">{}</text>'.format(total))
    out.append('<text x="400" y="418" class="csub" style="font-size:12px">expressions</text></svg>')
    return "".join(out)


# ---------- main ----------

def main():
    tags = {}
    if os.path.exists(TAGS_JSON):
        with open(TAGS_JSON, encoding="utf-8") as f:
            tags = json.load(f)

    ws = load_workbook(SPREADSHEET, data_only=True).active
    rows = []
    for r in range(5, ws.max_row + 1):
        name, rating, price = ws.cell(r, 3).value, ws.cell(r, 4).value, ws.cell(r, 5).value
        if name is None or rating is None or price is None:
            continue
        rows.append({
            "name": str(name).strip(), "rating": rating, "price": float(price),
            "bbb": str(ws.cell(r, 8).value or "").strip(),
            "proof": ws.cell(r, 16).value, "age": ws.cell(r, 17).value,
        })

    # Band definitions with stable ids.
    bands, by_label = [], {}
    for group, _, _, defs in RINGS:
        for label, short in defs:
            b = {"group": group, "label": label, "short": short, "id": len(bands)}
            bands.append(b)
            by_label[(group, label)] = b["id"]

    guessed, bad_tags, no_proof = [], [], []
    bottles = []
    for x in rows:
        t = tags.get(x["name"])
        if t is None:
            t = guess_tags(x["name"])
            tags[x["name"]] = t
            guessed.append(x["name"])
        seg = []
        if x["proof"] is None:
            no_proof.append(x["name"])
        else:
            seg.append(by_label[("Proof / Strength", proof_band(x["proof"]))])
        for g, labels in (("Category", [t["category"]]), ("Build Style", t.get("build", []))):
            for lab in labels:
                if (g, lab) in by_label:
                    seg.append(by_label[(g, lab)])
                else:
                    bad_tags.append("{}: {} '{}'".format(x["name"], g, lab))
        seg.append(by_label[("Age", age_band(x["age"]))])
        seg.append(by_label[("Price / Value", price_band(x["price"]))])
        bottles.append({"name": x["name"], "slug": slug(x["name"]), "rating": x["rating"],
                        "proof": x["proof"], "price": x["price"], "bbb": x["bbb"],
                        "age": x["age"], "segIds": sorted(seg)})

    data = {}
    for b in bands:
        ms = [x for x in bottles if b["id"] in x["segIds"]]
        n = len(ms)
        if n:
            mean = sum(x["rating"] for x in ms) / n
            keep = sum(x["bbb"] == "Bottle" for x in ms) / n
            bust = sum(x["bbb"] == "Bust" for x in ms) / n
        else:
            mean = keep = bust = 0
        aff = round(max(0, min(100, mean + 12 * keep - 12 * bust)))
        q = qual_of(aff)
        top = sorted(ms, key=lambda x: -x["rating"])[:3]
        b.update({"n": n, "aff": aff, "mean": round(mean, 1), "bottle": round(keep * 100),
                  "bust": round(bust * 100), "qual": q[0], "qcolor": q[2], "qtext": q[3]})
        data[str(b["id"])] = {
            "group": b["group"], "label": b["label"], "n": n, "aff": aff,
            "mean": b["mean"], "bottle": b["bottle"], "bust": b["bust"],
            "ex": [{"n": x["name"], "r": float(x["rating"]), "s": x["slug"]} for x in top],
            "id": b["id"], "qual": q[0], "qcolor": q[2], "qtext": q[3], "short": b["short"],
        }

    with open(TEMPLATE_HTML, encoding="utf-8", newline="") as f:
        html = f.read()
    html = (html.replace("__WHEEL__", build_wheel(bands, len(bottles)))
                .replace("__DATA__", json.dumps(data))
                .replace("__BOTTLES__", json.dumps(bottles))
                .replace("__COUNT__", str(len(bottles))))
    with open(OUTPUT_HTML, "w", encoding="utf-8", newline="") as f:
        f.write(html)

    if guessed:
        with open(TAGS_JSON, "w", encoding="utf-8") as f:
            json.dump(tags, f, indent=2, ensure_ascii=False)
            f.write("\n")
    print("Wrote {} ({} expressions)".format(OUTPUT_HTML, len(bottles)))
    for n in guessed:
        print("  guessed tags, please check affinity_tags.json: {} -> {}".format(n, tags[n]))
    for n in no_proof:
        print("  no proof in column P, left off the proof ring: {}".format(n))
    for m in bad_tags:
        print("  unknown band in affinity_tags.json, ignored: {}".format(m))


if __name__ == "__main__":
    main()
