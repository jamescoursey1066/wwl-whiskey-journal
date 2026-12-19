#!/usr/bin/env python3
"""
Build an interactive HTML viewer for the xRBEU Catalog.
Reads RBEU Catalog.xlsx, computes xRBEU using the same exponential formula
as add_whiskey.py, and emits catalog_viewer.html with filter/sort/search.
"""

import os
import json
import math
from decimal import Decimal, ROUND_CEILING
from openpyxl import load_workbook

HERE = os.path.dirname(os.path.abspath(__file__))
SPREADSHEET = os.path.join(HERE, "RBEU Catalog.xlsx")
OUTPUT_HTML = os.path.join(HERE, "catalog_viewer.html")
IMAGES_JSON = os.path.join(HERE, "bottle_images.json")
# The viewer page itself; __DATA__ is replaced with the catalog JSON.
TEMPLATE_HTML = os.path.join(HERE, "catalog_viewer.template.html")

WT_ROW = 30
TOP_RATING = 100.0
TOP_PRICE = 250.00


def tier(v):
    if v >= 1.75: return "S"
    if v >= 1.00: return "A"
    if v >= 0.85: return "B"
    if v >= 0.65: return "C"
    if v >= 0.50: return "D"
    if v >= 0.30: return "E"
    return "F"


def price_per_proof(price, proof):
    """Dollars per proof point, rounded up to the cent."""
    if not proof:
        return None
    v = (Decimal(str(price)) / Decimal(str(proof))).quantize(Decimal("0.01"), rounding=ROUND_CEILING)
    return float(v)


def main():
    images = {}
    if os.path.exists(IMAGES_JSON):
        with open(IMAGES_JSON, encoding="utf-8") as f:
            images = json.load(f)

    wb = load_workbook(SPREADSHEET, data_only=False)
    ws = wb.active

    wt_rating = float(ws.cell(row=WT_ROW, column=4).value)
    wt_price = float(ws.cell(row=WT_ROW, column=5).value)
    k = math.log(TOP_PRICE / wt_price) / (TOP_RATING - wt_rating)

    rows = []
    for row_num in range(5, ws.max_row + 1):
        name = ws.cell(row=row_num, column=3).value
        rating = ws.cell(row=row_num, column=4).value
        price = ws.cell(row=row_num, column=5).value
        bbb = ws.cell(row=row_num, column=8).value or ""
        notes = ws.cell(row=row_num, column=9).value or ""
        proof = ws.cell(row=row_num, column=16).value  # column P
        if name is None or rating is None or price is None:
            continue
        rating = float(rating)
        price = float(price)
        fair = wt_price * math.exp(k * (rating - wt_rating))
        rbeu = fair / price
        clean_name = str(name).strip()
        rows.append({
            "name": clean_name,
            "rating": rating,
            "price": price,
            "fair": round(fair, 2),
            "rbeu": round(rbeu, 4),
            "tier": tier(rbeu),
            "proof": float(proof) if proof is not None else None,
            "ppp": price_per_proof(price, proof),
            "bbb": str(bbb).strip(),
            "notes": str(notes).strip(),
            "row": row_num,
            "img": images.get(clean_name) or None,
        })

    rows.sort(key=lambda x: -x["rbeu"])
    for i, r in enumerate(rows, 1):
        r["rank"] = i

    payload = {
        "anchors": {
            "wt_rating": wt_rating,
            "wt_price": wt_price,
            "top_rating": TOP_RATING,
            "top_price": TOP_PRICE,
            "k": round(k, 6),
        },
        "rows": rows,
    }

    with open(TEMPLATE_HTML, encoding="utf-8", newline="") as f:
        template = f.read()
    html = template.replace("__DATA__", json.dumps(payload))
    with open(OUTPUT_HTML, "w", encoding="utf-8", newline="") as f:
        f.write(html)
    print("Wrote {} ({} whiskeys)".format(OUTPUT_HTML, len(rows)))


if __name__ == "__main__":
    main()
