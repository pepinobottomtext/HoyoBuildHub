#!/usr/bin/env python3
"""
Local Offline OCR Stat Extractor for HoYo Build Hub
Uses Pillow + NumPy preprocessing + Tesseract OCR to read character stats
from Genshin Impact, Honkai: Star Rail, and Zenless Zone Zero screenshots.
"""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


STAT_PATTERNS = {
    "hsr": [
        ("critRate", [r"crit\s*rate", r"tasso\s*(?:di\s*)?crit", r"prob\.?\s*crit"], (5, 220), True),
        ("critDmg", [r"crit\s*d[mn]g", r"crit\s*damage", r"danno\s*(?:da\s*)?crit"], (45, 450), True),
        ("breakEffect", [r"break\s*effect", r"effetto\s*rottura"], (0, 500), True),
        ("effectHitRate", [r"effect\s*hit\s*rate", r"probabilit[aà]\s*effetto"], (0, 250), True),
        ("energyRegen", [r"energy\s*regen(?:eration)?\s*rate", r"rigenerazione\s*energia", r"tasso\s*rig\.?\s*energia"], (90, 220), True),
        ("spd", [r"\bspd\b", r"\bspeed\b", r"\bvel(?:ocit[aà])?\b"], (80, 260), False),
        ("hp", [r"\bmax\s*hp\b", r"\bhp\b", r"\bps\b"], (800, 30000), False),
        ("atk", [r"\batk\b", r"\battack\b", r"\batt(?:acco)?\b"], (400, 12000), False),
        ("def", [r"\bdef\b", r"\bdefense\b", r"\bdif(?:esa)?\b"], (250, 10000), False),
    ],
    "zzz": [
        ("anomalyProficiency", [r"anomaly\s*proficien\w*", r"competenza\s*anomalia", r"abilit[aà]\s*anomalia"], (50, 900), False),
        ("anomalyMastery", [r"anomaly\s*mastery", r"maestria\s*anomalia", r"padronanza\s*anomalia"], (50, 400), False),
        ("critRate", [r"crit\s*rate", r"tasso\s*(?:di\s*)?crit", r"prob\.?\s*crit"], (5, 220), True),
        ("critDmg", [r"crit\s*d[mn]g", r"crit\s*damage", r"danno\s*(?:da\s*)?crit"], (45, 450), True),
        ("impact", [r"\bimpact\b", r"\bimpatto\b"], (50, 350), False),
        ("energyRegen", [r"energy\s*regen\w*", r"rigenerazione\s*energia"], (0.5, 12.0), False),
        ("hp", [r"\bmax\s*hp\b", r"\bhp\b", r"\bps\b"], (2500, 60000), False),
        ("atk", [r"\batk\b", r"\battack\b", r"\batt(?:acco)?\b"], (500, 12000), False),
        ("def", [r"\bdef\b", r"\bdefense\b", r"\bdif(?:esa)?\b"], (300, 10000), False),
    ],
    "genshin": [
        ("critRate", [r"crit\s*rate", r"tasso\s*(?:di\s*)?crit"], (5, 160), True),
        ("critDmg", [r"crit\s*d[mn]g", r"crit\s*damage", r"danno\s*(?:da\s*)?crit", r"dan\s*da\s*crit"], (45, 450), True),
        ("er", [r"energy\s*recharge", r"ricarica\s*(?:di\s*)?energia"], (100, 400), True),
        ("em", [r"elemental\s*mastery", r"maestria\s*elementale"], (0, 2000), False),
        ("hp", [r"\bmax\s*hp\b", r"\bhp\b", r"\bps\s*max\b", r"\bps\b"], (4000, 100000), False),
        ("atk", [r"\batk\b", r"\battack\b", r"\batt(?:acco)?\b"], (300, 10000), False),
        ("def", [r"\bdef\b", r"\bdefense\b", r"\bdif(?:esa)?\b"], (250, 8000), False),
    ],
}


def preprocess_variants(img: Image.Image) -> list[Image.Image]:
    """Generate 2 high-contrast preprocessed variants tailored for dark game UIs."""
    gray = img.convert("L")
    w, h = gray.size
    # Upscale small/medium crops so Tesseract reads thin game digits accurately
    scale = 2 if max(w, h) < 1800 else 1
    if w < 700 and h < 700:
        scale = 3
    if scale > 1:
        gray = gray.resize((w * scale, h * scale), Image.Resampling.LANCZOS)

    arr = np.array(gray, dtype=np.float32)

    # Invert dark-mode UIs so text becomes dark on white background
    if float(np.mean(arr)) < 145.0:
        arr = 255.0 - arr

    # Variant 1: percentile contrast stretch + mild sharpen
    p2, p98 = np.percentile(arr, (2, 98))
    span = max(1.0, p98 - p2)
    stretched = np.clip((arr - p2) * (255.0 / span), 0, 255).astype(np.uint8)
    v1 = Image.fromarray(stretched).filter(ImageFilter.SHARPEN)

    # Variant 2: cleaner thresholded dark text for translucent backgrounds
    thresh = np.percentile(stretched, 38)
    bw = np.where(stretched < max(110, min(185, thresh + 35)), 0, 255).astype(np.uint8)
    v2 = Image.fromarray(bw)

    return [v1, v2]


def run_tesseract(img: Image.Image, psm: int = 6) -> str:
    with tempfile.NamedTemporaryFile(suffix=".png", delete=True) as tmp:
        img.save(tmp.name, format="PNG")
        res = subprocess.run(
            ["tesseract", tmp.name, "stdout", "-l", "eng", "--oem", "1", "--psm", str(psm)],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
        return res.stdout or ""


def parse_number_token(token: str, is_percent: bool, low: float, high: float) -> float | None:
    s = token.strip()
    # Fix common OCR letter-digit confusions inside numeric tokens
    s = s.replace("O", "0").replace("o", "0").replace("l", "1").replace("I", "1")
    has_pct = "%" in s
    s = s.replace("%", "").replace(" ", "")
    if not s:
        return None

    # Handle thousands separators vs decimals:
    # e.g. "38,420" -> 38420; "38.420" (if 3 digits after dot and not percent and range > 500) -> 38420
    # e.g. "78,4" -> 78.4; "2.88" -> 2.88
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        parts = s.split(",")
        if len(parts) == 2 and len(parts[1]) == 3 and not has_pct and not is_percent and high >= 1000:
            s = "".join(parts)
        else:
            s = ".".join(parts)
    elif "." in s:
        parts = s.split(".")
        if len(parts) == 2 and len(parts[1]) == 3 and not has_pct and not is_percent and high >= 1000:
            s = "".join(parts)

    try:
        val = float(s)
    except ValueError:
        return None

    if low <= val <= high:
        # Round nicely
        return round(val, 2) if (val % 1 != 0) else int(val)
    return None


def extract_stats(text: str, game: str) -> dict:
    rules = STAT_PATTERNS.get(game, STAT_PATTERNS["hsr"])
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    found: dict[str, float | int] = {}
    level = None

    num_re = re.compile(r"[0-9][0-9.,]{0,7}%?")

    for i, line in enumerate(lines):
        # Detect character level (e.g., "Lv. 60/60", "Lv.80", "Liv. 90")
        if level is None:
            m_lv = re.search(r"\b(?:lv|liv)\.?\s*(\d{1,2})\b", line, re.IGNORECASE)
            if m_lv:
                lv_val = int(m_lv.group(1))
                if 1 <= lv_val <= 90:
                    level = lv_val

        # Match stat labels on this line (and peek at next line if value wrapped)
        for key, patterns, (low, high), is_pct in rules:
            if key in found:
                continue
            for pat in patterns:
                m = re.search(pat, line, re.IGNORECASE)
                if not m:
                    continue
                tail = line[m.end():]
                candidates = num_re.findall(tail)
                if not candidates and i + 1 < len(lines):
                    # Check if next line is purely a numeric value (two-column layout)
                    nxt = lines[i + 1]
                    if re.fullmatch(r"[+\s0-9.,%]+", nxt):
                        candidates = num_re.findall(nxt)

                # Prefer percentage token if stat is percent, otherwise first valid total number
                valid_vals = []
                for tok in candidates:
                    v = parse_number_token(tok, is_pct, low, high)
                    if v is not None:
                        valid_vals.append((tok, v))

                if valid_vals:
                    if is_pct:
                        pct_first = [v for tok, v in valid_vals if "%" in tok]
                        found[key] = pct_first[0] if pct_first else valid_vals[0][1]
                    else:
                        # If a game shows "Base + Bonus" (two numbers separated by +), keep the total if present or sum them
                        if "+" in tail and len(valid_vals) == 2 and valid_vals[0][1] > valid_vals[1][1] * 0.15:
                            total = round(valid_vals[0][1] + valid_vals[1][1], 2)
                            found[key] = int(total) if total % 1 == 0 else total if low <= total <= high else valid_vals[0][1]
                        else:
                            found[key] = valid_vals[0][1]
                    break

    return {"stats": found, "level": level, "lines": lines}


def main() -> int:
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: ocr_stats.py <game> <image_path>"}))
        return 1

    game = sys.argv[1].strip().lower()
    image_path = Path(sys.argv[2])
    if not image_path.exists():
        print(json.dumps({"error": f"Image not found: {image_path}"}))
        return 1

    img = Image.open(image_path)
    variants = preprocess_variants(img)

    merged_stats: dict[str, float | int] = {}
    detected_level = None
    best_lines: list[str] = []

    passes = [
        (variants[0], 6),
        (variants[0], 4),
        (variants[1], 6),
    ]

    for v_img, psm in passes:
        raw = run_tesseract(v_img, psm=psm)
        res = extract_stats(raw, game)
        if len(res["lines"]) > len(best_lines):
            best_lines = res["lines"]
        if detected_level is None and res["level"] is not None:
            detected_level = res["level"]
        for k, v in res["stats"].items():
            if k not in merged_stats:
                merged_stats[k] = v

    print(
        json.dumps(
            {
                "game": game,
                "stats": merged_stats,
                "level": detected_level,
                "matchedCount": len(merged_stats),
                "rawLines": best_lines[:40],
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
