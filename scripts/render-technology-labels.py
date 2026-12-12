"""Render short text labels for the technology list using the bundled OFL typeface."""

from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image, ImageDraw, ImageFont


ASSETS = Path(__file__).resolve().parents[1] / "a"
LABELS = {
    "android.svg": "And", "apple.svg": "iOS", "aspire.svg": "Asp", "chromium.png": "Chr",
    "closed.png": "XML", "docker.png": "Dkr", "ef.png": "EF", "expo.svg": "Exp",
    "fin.png": "Fin", "github.png": "Git", "hang.png": "HF", "net.svg": ".NET",
    "nodejs.svg": "JS", "opentelemetry.svg": "OTel", "pg-small.png": "PG",
    "playwright.svg": "PW", "postgresql.png": "PG", "pw.png": "PW", "react.svg": "Rct",
    "reactnative.svg": "RN", "rustfs.png": "S3", "signalr.png": "SR", "tailwindcss.svg": "TW",
    "typescript.svg": "TS", "valkey.png": "VK", "valkey.svg": "VK", "vitejs.svg": "Vite",
}


def render(name, label):
    if name.endswith(".svg"):
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'
            '<rect x="2" y="2" width="92" height="92" rx="19" fill="#e0f0ee" stroke="#87aaa7" stroke-width="2"/>'
            f'<text x="48" y="50" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" '
            f'font-weight="700" font-size="{31 if len(label) >= 4 else 37}" fill="#194646">{escape(label)}</text></svg>\n'
        )
        (ASSETS / name).write_text(svg, encoding="utf-8", newline="\n")
        return
    canvas = Image.new("RGBA", (192, 192))
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((4, 4, 188, 188), radius=38, fill="#e0f0ee", outline="#87aaa7", width=4)
    font = ImageFont.truetype(str(ASSETS / "tajawal-latin-700.woff2"), 71)
    draw.text((96, 100), label, font=font, fill="#194646", anchor="mm")
    canvas.resize((96, 96), Image.Resampling.LANCZOS).save(ASSETS / name)


if __name__ == "__main__":
    for filename, text in LABELS.items():
        render(filename, text)
