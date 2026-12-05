#!/usr/bin/env python3
"""Render GhaylStack's captioned, illustrated 60-second setup guides.

Requirements: Python 3.10+, Pillow with RAQM + WOFF2 support, FFmpeg with
libx264 and librsvg, FFprobe, and DejaVu Sans Mono (or --mono-font).
Uses the repository's existing Tajawal fonts and GhaylStack mark. No browser,
screen recording, API, installed application, or paid service is required.
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, features

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "a" / "quickstart"
WIDTH, HEIGHT, FPS = 1280, 720, 12
BG, PANEL = "#071827", "#0C2538"
INK, MUTED, ACCENT, GOLD = "#EAF5F7", "#ADC5D1", "#5EE1DC", "#F0C687"
COMMANDS = [
    "dotnet tool install --global GhaylStack.CLI --version 1.0.0",
    "g new MyCompany",
    "cd MyCompany",
    "dotnet build src/MyCompany.slnx -c Release",
    "pwsh src/Host/MyCompany.Api/bin/Release/net11.0/playwright.ps1 install chromium",
    "dotnet run --project src/Host/MyCompany.AppHost --launch-profile https",
]
SCENES = [
    {"start": 0, "end": 5, "kind": "intro", "commands": [],
     "ar": {"title": "شرح التشغيل في دقيقة", "subtitle": "من إنشاء المشروع إلى فتح واجهته المحلية", "caption": "غيل على جهازك\nشرح خطوات التشغيل في دقيقة"},
     "en": {"title": "Setup explained in a minute", "subtitle": "From a new project to your local workspace", "caption": "GhaylStack on your computer\nLocal setup explained in one minute"}},
    {"start": 5, "end": 12, "kind": "prerequisites", "commands": [],
     "ar": {"title": "جهّز بيئة التطوير", "subtitle": "ثبّت الأدوات مرة واحدة، وشغّل محرك الحاويات قبل البدء", "caption": "جهّز .NET 11 وNode.js وGit، وشغّل Docker.\nتثبيت متصفح PDF يحتاج PowerShell 7."},
     "en": {"title": "Prepare your development tools", "subtitle": "Install the tools once and start Docker before you begin", "caption": "Prepare .NET 11, Node.js and Git. Start Docker.\nThe PDF browser installer uses PowerShell 7."}},
    {"start": 12, "end": 19, "kind": "terminal", "step": 1, "commands": [COMMANDS[0]],
     "ar": {"title": "ثبّت أداة إنشاء المشاريع", "subtitle": "تستخدم هذه الخطوات الإصدار الموثّق من أداة غيل", "caption": "١. ثبّت أداة غيل لإنشاء المشاريع\nGhaylStack.CLI 1.0.0"},
     "en": {"title": "Install the project generator", "subtitle": "Use the documented GhaylStack CLI release", "caption": "1. Install the GhaylStack CLI\nVersion 1.0.0"}},
    {"start": 19, "end": 26, "kind": "terminal", "step": 2, "commands": COMMANDS[1:3],
     "ar": {"title": "أنشئ مشروعك", "subtitle": "اختر اسمًا لتطبيقك، ثم ادخل مجلد المشروع", "caption": "٢. أنشئ مشروعك باسم MyCompany\nثم ادخل مجلده."},
     "en": {"title": "Create your own project", "subtitle": "Choose an application name, then open its project folder", "caption": "2. Create your project as MyCompany\nThen open its folder."}},
    {"start": 26, "end": 38, "kind": "terminal", "step": 3, "commands": COMMANDS[3:5],
     "ar": {"title": "ابنِ المشروع وجهّز الطباعة", "subtitle": "ثبّت متصفح طباعة المستندات بعد اكتمال البناء", "caption": "٣. ابنِ المشروع\nوثبّت متصفح طباعة PDF."},
     "en": {"title": "Build the project and prepare PDF", "subtitle": "Install the document-printing browser after the build completes", "caption": "3. Build the project\nThen install the PDF browser."}},
    {"start": 38, "end": 47, "kind": "terminal", "step": 4, "commands": [COMMANDS[5]],
     "ar": {"title": "شغّل البيئة المحلية", "subtitle": "المضيف يبدأ الخدمات والترحيل ثم الخادم وواجهتي الويب", "caption": "٤. شغّل AppHost\nلبدء البيئة المحلية."},
     "en": {"title": "Start your local environment", "subtitle": "AppHost coordinates services, migration, the API and both web apps", "caption": "4. Start AppHost\nTo launch the local environment."}},
    {"start": 47, "end": 54, "kind": "open", "commands": [],
     "ar": {"title": "افتح الواجهات المحلية", "subtitle": "افتح رابط لوحة الخدمات الظاهر في الطرفية، وانتظر اكتمال التهيئة", "caption": "افتح رابط Aspire الظاهر في الطرفية.\nانتظر التهيئة، ثم افتح Admin أو Dashboard."},
     "en": {"title": "Open your local workspaces", "subtitle": "Open the Aspire URL in your terminal and wait for initialization", "caption": "Open the Aspire URL shown in your terminal.\nWait for initialization, then open Admin or Dashboard."}},
    {"start": 54, "end": 60, "kind": "explore", "commands": [],
     "ar": {"title": "ابدأ بتجربة عملية", "subtitle": "ادخل بحساب تطوير، واستكشف التذاكر والكتالوج وتبديل اللغة", "caption": "جرّب حسابات التطوير واستكشف التذاكر والكتالوج.\nالأوامر الكاملة في دليل التشغيل."},
     "en": {"title": "Try a practical first session", "subtitle": "Use a development account to explore tickets, catalog and language settings", "caption": "Use a development account to explore tickets and the catalog.\nFind every command in the quickstart."}},
]


def run(args: list[str]) -> None:
    subprocess.run(args, check=True)


def font(lang: str, size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    subset = "arabic" if lang == "ar" else "latin"
    weight = "700" if bold else "500"
    return ImageFont.truetype(str(ROOT / "a" / f"tajawal-{subset}-{weight}.woff2"), size,
                              layout_engine=ImageFont.Layout.RAQM)


def text(draw: ImageDraw.ImageDraw, value: str, x: float, y: float,
         lang: str = "en", size: int = 30, color: str = INK,
         bold: bool = False, anchor: str | None = None, max_width: int | None = None) -> None:
    face = font(lang, size, bold)
    direction = "rtl" if lang == "ar" else "ltr"
    while max_width and draw.textlength(value, font=face, direction=direction) > max_width and size > 18:
        size -= 1
        face = font(lang, size, bold)
    draw.text((x, y), value, font=face, fill=color, direction=direction,
              language=lang, anchor=anchor or ("ra" if lang == "ar" else "la"))


def center(draw: ImageDraw.ImageDraw, value: str, x: float, y: float,
           lang: str, size: int = 30, color: str = INK, bold: bool = False,
           max_width: int | None = None) -> None:
    text(draw, value, x, y, lang, size, color, bold, "ma", max_width)


def base(logo: Image.Image, lang: str, index: int) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    im = Image.new("RGB", (WIDTH, HEIGHT), BG)
    d = ImageDraw.Draw(im)
    # A subtle branded corner glow, with no fabricated application UI.
    for y in range(HEIGHT):
        ratio = max(0.0, 1.0 - y / 620)
        d.line((0, y, WIDTH, y), fill=(7, 24 + round(5 * ratio), 39 + round(6 * ratio)))
    im.paste(logo, (64, 35), logo)
    text(d, "GhaylStack", 126, 48, size=34, bold=True)
    d.rounded_rectangle((1044, 44, 1216, 87), radius=21, fill=PANEL, outline="#285164")
    center(d, "٦٠ ثانية" if lang == "ar" else "60 seconds", 1130, 50, lang, 25, ACCENT)
    d.line((64, 118, 1216, 118), fill="#214256", width=1)
    x = 1216 if lang == "ar" else 64
    label = "دليل توضيحي للبيئة المحلية" if lang == "ar" else "ILLUSTRATED GUIDE  /  LOCAL DEVELOPMENT"
    text(d, label, x, 147, lang, 22, ACCENT, True)
    foot = ("مدة الشرح دقيقة؛ وقت التثبيت يعتمد على جهازك والاتصال"
            if lang == "ar" else "A one-minute explanation. Installation time depends on your computer and connection.")
    center(d, foot, WIDTH / 2, 638, lang, 24, MUTED, max_width=1130)
    for i in range(len(SCENES)):
        sx = 64 + i * 146
        d.rounded_rectangle((sx, 684, sx + 130, 688), radius=2,
                            fill=ACCENT if i <= index else "#254353")
    return im, d


def draw_terminal(d: ImageDraw.ImageDraw, commands: list[str], mono_path: Path, lang: str) -> None:
    d.rounded_rectangle((64, 304, 1216, 601), radius=19, fill="#04131F", outline="#285066", width=2)
    for i, color in enumerate(["#DD8279", GOLD, "#61C6AC"]):
        d.ellipse((89 + i * 24, 324, 99 + i * 24, 334), fill=color)
    text(d, "Terminal", 1164, 318, size=23, color=MUTED, anchor="ra")
    d.line((84, 352, 1196, 352), fill="#203B4C", width=1)
    face = ImageFont.truetype(str(mono_path), 27)
    lines: list[tuple[str, bool]] = []
    for command in commands:
        current = ""
        first = True
        for word in command.split(" "):
            candidate = (current + " " + word).strip()
            if current and d.textlength(candidate, font=face) > 1052:
                lines.append((current, first))
                first, current = False, word
            else:
                current = candidate
        lines.append((current, first))
        if len(commands) > 1 and command != commands[-1]:
            lines.append(("", False))
    line_height = 40
    first_y = 379 if len(lines) >= 4 else 404
    for idx, (line, first) in enumerate(lines):
        y = first_y + idx * line_height
        if first:
            d.text((88, y), "$", font=face, fill=ACCENT)
        d.text((123, y), line, font=face, fill=INK, direction="ltr")
    note = "أوامر توضيحية؛ النص الكامل متاح للنسخ في الدليل" if lang == "ar" else "Illustrated commands. Copy the complete commands from the guide."
    text(d, note, 1182 if lang == "ar" else 88, 568, lang, 20, MUTED)


def card(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int]) -> None:
    d.rounded_rectangle(box, radius=18, fill=PANEL, outline="#285066", width=2)


def render_scene(logo: Image.Image, lang: str, index: int, mono_path: Path) -> Image.Image:
    scene, content = SCENES[index], SCENES[index][lang]
    im, d = base(logo, lang, index)
    x = 1216 if lang == "ar" else 64
    text(d, content["title"], x, 190, lang, 56, INK, True, max_width=1152)
    text(d, content["subtitle"], x, 263, lang, 29, MUTED, max_width=1152)
    kind = scene["kind"]
    if kind == "terminal":
        draw_terminal(d, scene["commands"], mono_path, lang)
    elif kind == "intro":
        labels = ["أنشئ المشروع", "شغّل البيئة", "استكشف الواجهات"] if lang == "ar" else ["Create a project", "Start the environment", "Explore the workspaces"]
        for i, label in enumerate(labels):
            position = 2 - i if lang == "ar" else i
            cx = 64 + position * 393
            card(d, (cx, 351, cx + 366, 523))
            center(d, f"0{i + 1}", cx + 183, 375, "en", 40, ACCENT, True)
            center(d, label, cx + 183, 446, lang, 30, INK, True, max_width=326)
        center(d, "GhaylStack CLI 1.0.0  •  Project template 1.0.1", WIDTH / 2, 561, "en", 24, MUTED)
    elif kind == "prerequisites":
        tools = [(".NET SDK", "11.0.100"), ("Node.js", "Compatible LTS"), ("Git", "Installed"), ("Docker", "Running"), ("PowerShell", "7")]
        if lang == "ar":
            tools = [(".NET SDK", "11.0.100"), ("Node.js", "LTS"), ("Git", "Git"), ("Docker", "Docker"), ("PowerShell", "7")]
        for i, (name, value) in enumerate(tools):
            position = 4 - i if lang == "ar" else i
            cx = 64 + position * 234
            card(d, (cx, 346, cx + 216, 498))
            center(d, name, cx + 108, 367, "en", 28, INK, True, max_width=194)
            if lang == "ar" and name in {"Git", "Docker", "Node.js"}:
                arabic_values = {"Git": "مثبّت", "Docker": "قيد التشغيل", "Node.js": "إصدار متوافق"}
                center(d, arabic_values[name], cx + 108, 432, lang, 25, ACCENT, max_width=194)
            else:
                center(d, value, cx + 108, 430, "en", 26, ACCENT, max_width=194)
        center(d, "Node.js  ^20.19.0  ||  >=22.13.0", WIDTH / 2, 531, "en", 26, MUTED)
        center(d, "راجع دليل المتطلبات قبل البدء" if lang == "ar" else "Follow the prerequisites guide before you begin", WIDTH / 2, 573, lang, 26, INK)
    elif kind == "open":
        left, right = ("Dashboard", "Admin") if lang == "ar" else ("Admin", "Dashboard")
        for i, name in enumerate((left, right)):
            cx = 64 + i * 590
            card(d, (cx, 344, cx + 562, 540))
            center(d, name, cx + 281, 369, "en", 45, ACCENT, True)
            label = ("إدارة المنصة" if name == "Admin" else "مساحة المؤسسة") if lang == "ar" else ("Platform administration" if name == "Admin" else "Tenant workspace")
            center(d, label, cx + 281, 431, lang, 30, INK)
            center(d, "root" if name == "Admin" else "Acme / Globex", cx + 281, 483, "en", 24, MUTED)
        center(d, "استخدم روابط الواجهات التي تعرضها لوحة الخدمات" if lang == "ar" else "Use the workspace endpoints displayed by Aspire", WIDTH / 2, 566, lang, 27, INK)
    elif kind == "explore":
        labels = ["التذاكر", "الكتالوج", "تبديل اللغة"] if lang == "ar" else ["Tickets", "Catalog", "Language settings"]
        for i, label in enumerate(labels):
            position = 2 - i if lang == "ar" else i
            cx = 64 + position * 393
            card(d, (cx, 340, cx + 366, 447))
            center(d, label, cx + 183, 373, lang, 32, INK, True, max_width=326)
        center(d, "الأوامر والحسابات وخطوات التحقق في دليل التشغيل" if lang == "ar" else "Commands, accounts and verification steps in the quickstart", WIDTH / 2, 496, lang, 29, ACCENT)
        center(d, f"ghaylstack.github.io/docs/{lang}/quickstart/", WIDTH / 2, 553, "en", 29, INK)
    return im


def vtt_time(seconds: int) -> str:
    return f"{seconds // 60:02d}:{seconds % 60:02d}.000"


def export_text_assets() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    storyboard = {
        "title": {"ar": "شرح التشغيل في دقيقة", "en": "Setup explained in a minute"},
        "duration_seconds": 60,
        "format": "Illustrated silent guide, not a recording of an installation",
        "platform_release": "1.0.1", "cli_release": "1.0.0",
        "source_revision": "0c3f240225453a945dd9dab3c43df26d3a7fab2f",
        "commands": COMMANDS,
        "fallback_npm_commands": ["npm ci --prefix clients/admin", "npm ci --prefix clients/dashboard"],
        "scenes": SCENES,
    }
    (OUT / "storyboard.json").write_text(json.dumps(storyboard, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for lang in ("ar", "en"):
        cues = ["WEBVTT\n"]
        for scene in SCENES:
            cues.append(f"{vtt_time(scene['start'])} --> {vtt_time(scene['end'])}\n{scene[lang]['caption']}\n")
        (OUT / f"captions-{lang}.vtt").write_text("\n".join(cues), encoding="utf-8")
        heading = "# شرح التشغيل في دقيقة" if lang == "ar" else "# Setup explained in a minute"
        intro = ("هذا شرح توضيحي صامت مدته 60 ثانية، وليس تسجيلًا لتثبيت نُفّذ خلال دقيقة. تعتمد مدة التثبيت الفعلية على الجهاز والاتصال."
                 if lang == "ar" else "This is a silent, illustrated 60-second guide, not a recording of an installation completed in one minute. Actual installation time depends on the computer and connection.")
        paragraphs = [heading, intro]
        for i, scene in enumerate(SCENES):
            paragraphs.append(f"## {vtt_time(scene['start'])[:5]} — {scene[lang]['title']}")
            paragraphs.append(scene[lang]["caption"].replace("\n", " "))
            if scene["commands"]:
                paragraphs.append("```sh\n" + "\n".join(scene["commands"]) + "\n```")
        if lang == "ar":
            paragraphs += ["## ملاحظات التشغيل", "المتطلبات: ‎.NET SDK 11.0.100، وإصدار Node.js متوافق مع `^20.19.0 || >=22.13.0`، وGit، ومحرك Docker لحاويات Linux يعمل، وPowerShell 7 لتثبيت متصفح PDF. راجع [دليل المتطلبات](../../docs/ar/prerequisites/) لإعداد الشهادة ومكتبات Linux.", "يحاول CLI تثبيت حزم الواجهتين. إذا ظهر تحذير npm أو استُخدم `--skip-install`، نفّذ الأمرين التاليين قبل تشغيل AppHost:"]
        else:
            paragraphs += ["## Running notes", "Prerequisites: .NET SDK 11.0.100, Node.js compatible with `^20.19.0 || >=22.13.0`, Git, a running Docker Linux-container engine, and PowerShell 7 for the PDF browser installer. Follow the [prerequisites guide](../../docs/en/prerequisites/) for development certificates and Linux libraries.", "The CLI attempts to install both web clients. If it reports an npm warning, or you used `--skip-install`, run these commands before AppHost:"]
        paragraphs.append("```sh\nnpm ci --prefix clients/admin\nnpm ci --prefix clients/dashboard\n```")
        if lang == "ar":
            paragraphs += ["تنطبق هذه الخطوات على الخيارات الافتراضية للمشروع. المشروع المنشأ بخيار `--no-aspire` يحتاج مسار إعداد مستقل.", "حسابات الجذر تستخدم Admin. حسابات Acme وGlobex تستخدم Dashboard. افتح [حسابات التطوير](../../docs/ar/demo-accounts/) و[دليل التشغيل الكامل](../../docs/ar/quickstart/) للتحقق من الاتصال بالخادم."]
        else:
            paragraphs += ["These steps use the default project options. Projects generated with `--no-aspire` need a separate setup path.", "Root accounts use Admin. Acme and Globex accounts use Dashboard. Open [development accounts](../../docs/en/demo-accounts/) and the [full quickstart](../../docs/en/quickstart/) to verify API connectivity."]
        (OUT / f"transcript-{lang}.md").write_text("\n\n".join(paragraphs) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mono-font", type=Path, default=Path("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"))
    parser.add_argument("--keep-frames", type=Path, help="Optional directory for review PNGs; do not commit intermediate frames.")
    parser.add_argument("--language", choices=("ar", "en", "both"), default="both")
    args = parser.parse_args()
    if not features.check("raqm"):
        parser.error("Pillow must include RAQM for correct Arabic shaping and bidirectional text.")
    if not args.mono_font.is_file():
        parser.error("Supply a TrueType monospace font using --mono-font.")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        parser.error("FFmpeg and FFprobe must be installed.")
    export_text_assets()
    with tempfile.TemporaryDirectory(prefix="ghayl-setup-video-") as tmp:
        temp = Path(tmp)
        logo_path = temp / "mark.png"
        run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "a" / "mark.svg"),
             "-vf", "scale=48:53", "-frames:v", "1", str(logo_path)])
        logo = Image.open(logo_path).convert("RGBA")
        for lang in (("ar", "en") if args.language == "both" else (args.language,)):
            frames = []
            for index, scene in enumerate(SCENES):
                frame = render_scene(logo, lang, index, args.mono_font)
                frame_path = temp / f"{lang}-{index:02d}.png"
                frame.save(frame_path)
                if index == 0:
                    frame.save(OUT / f"poster-{lang}.webp", quality=88, method=6)
                if args.keep_frames:
                    args.keep_frames.mkdir(parents=True, exist_ok=True)
                    frame.save(args.keep_frames / frame_path.name)
                frames.append((frame_path, scene["end"] - scene["start"]))
            concat = temp / f"{lang}.concat"
            concat.write_text("".join(f"file '{path}'\nduration {duration}\n" for path, duration in frames)
                              + f"file '{frames[-1][0]}'\n", encoding="utf-8")
            output = OUT / f"setup-{lang}.mp4"
            run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(concat),
                 "-t", "60", "-r", str(FPS), "-an", "-c:v", "libx264", "-preset", "slow",
                 "-tune", "stillimage", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(output)])
            info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(output)]))
            assert len(info["streams"]) == 1 and info["streams"][0]["codec_type"] == "video"
            assert math.isclose(float(info["format"]["duration"]), 60.0, abs_tol=0.01)
            assert info["streams"][0]["width"] == WIDTH and info["streams"][0]["height"] == HEIGHT
            print(json.dumps({"path": str(output.relative_to(ROOT)), "seconds": info["format"]["duration"], "bytes": output.stat().st_size, "resolution": "1280x720", "audio_streams": 0}))


if __name__ == "__main__":
    main()
