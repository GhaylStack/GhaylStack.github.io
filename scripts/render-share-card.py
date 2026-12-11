"""Build the social card from project typography and the official supplied mark."""

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path, help="GhaylStack source checkout")
    source = parser.parse_args().source
    root = Path(__file__).resolve().parents[1]
    canvas = Image.new("RGB", (1280, 640), "#0d2430")
    draw = ImageDraw.Draw(canvas)
    for n in range(7):
        x, y = 690 + 54 * n, 535 - 22 * n
        draw.line([(x, 640), (x + 206, y), (1280, y-72)], width=2, fill="#244a54")
    def face(size, weight):
        return ImageFont.truetype(str(root / "a" / f"tajawal-latin-{weight}.woff2"), size)
    draw.rectangle((86, 143, 157, 150), fill="#6bd0c8")
    draw.text((84, 193), "GhaylStack", font=face(101, 700), fill="#f0f8f5")
    draw.text((88, 326), "Enterprise applications on .NET 11", font=face(43, 500), fill="#8cd8d1")
    mark = Image.open(source / "branding/logos/ghaylstack-mark.png").convert("RGBA")
    mark = mark.crop(mark.getbbox())
    mark.thumbnail((328, 374), Image.Resampling.LANCZOS)
    canvas.paste(mark, (963 - mark.width // 2, 316 - mark.height // 2), mark)
    canvas.save(root / "a/social.png", optimize=True)


if __name__ == "__main__":
    main()
