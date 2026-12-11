"""Render the website's original abstract landscape from geometry and solid colors."""

from math import cos, sin, tau
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
COLORS = ("#aac4bf", "#8eb2ad", "#709f9c", "#578c89", "#437674", "#345f61", "#294e53")
OUTPUTS = {
    "a/wadi.webp": (1320, 1320),
    "a/wadi-1200.webp": (1200, 1200),
    "a/wadi-800.webp": (800, 800),
    "a/wadi-480.webp": (480, 480),
    "assets/v2/strata.webp": (1260, 840),
    "assets/v2/strata-small.webp": (680, 453),
}


def render(width, height):
    image = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(image)
    for y in range(height):
        t = y / height
        draw.line((0, y, width, y), fill=(round(226 - 48 * t), round(226 - 28 * t), round(209 - 18 * t)))
    for layer, color in enumerate(COLORS):
        points = []
        for x in range(-2, width + 3, 2):
            t = x / width
            valley = 0.091 * cos(tau * (t - 0.36) + 0.22 * layer)
            folds = 0.033 * sin(tau * (2.25 * t + 0.075 * layer)) + 0.014 * cos(tau * (5.1 * t - 0.04 * layer))
            slope = 0.16 * (0.5 - t) * cos(layer * 0.52)
            y = height * (0.29 + 0.092 * layer + valley + folds + slope)
            points.append((x, round(y)))
        draw.polygon([*points, (width + 2, height), (-2, height)], fill=color)
    return image


if __name__ == "__main__":
    for name, (width, height) in OUTPUTS.items():
        canvas = render(width * 2, height * 2)
        canvas.resize((width, height), Image.Resampling.LANCZOS).save(ROOT / name, quality=90, method=6)
