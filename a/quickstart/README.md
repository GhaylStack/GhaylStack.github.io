# GhaylStack setup guide media

These are **illustrated, silent explanations of the local setup commands**, not
recordings of a completed installation. Each video lasts exactly 60 seconds.
The actual time to install packages, download container images and build the
application depends on the computer, available caches and network connection.

## Files

| File | Purpose |
| --- | --- |
| `setup-ar.mp4` | Arabic guide, 1280 × 720, H.264, 60 seconds, no audio |
| `setup-en.mp4` | English guide, 1280 × 720, H.264, 60 seconds, no audio |
| `poster-ar.webp`, `poster-en.webp` | Localized opening frame |
| `captions-ar.vtt`, `captions-en.vtt` | Localized WebVTT captions covering the full minute |
| `transcript-ar.md`, `transcript-en.md` | Complete copyable commands, captions and running notes |
| `storyboard.json` | Scene timing, localized text, canonical commands and version metadata |

The assets are intended for a native video player with controls, `playsinline`,
`preload="none"`, a localized poster and captions. Do not autoplay. Include a
text transcript and a link to the full quickstart beside the player.

The two MP4 files together are less than 1 MB. No additional video format is
needed for the current clips; adding an uncompressed GIF would increase the
download size and remove native player controls.

## Source and content

Commands follow the current [quickstart](../../docs/content/en/quickstart.md)
and [prerequisites](../../docs/content/en/prerequisites.md), reviewed against
[GhaylStack source revision `0c3f240`](https://github.com/GhaylStack/ghaylstack/tree/0c3f240225453a945dd9dab3c43df26d3a7fab2f).
The guide uses CLI `1.0.0` and the default generated application layout for
platform/template `1.0.1`. It does not cover `--no-aspire` projects.

The terminal cards contain explanatory commands. They intentionally show no
fabricated command output, progress percentages, health results or success
messages. Long commands may visually wrap, but the transcript and JSON retain
each full command on one line. No application screenshots or user data appear
in these videos. The Admin/root and Dashboard/Acme-or-Globex distinction follows
the [development accounts guide](../../docs/content/en/demo-accounts.md).

The illustrations use the existing GhaylStack mark and Tajawal fonts already
included in the website. The monospace command font is DejaVu Sans Mono. The
generator renders Arabic with RAQM, then encodes the cards with FFmpeg. It uses
no browser automation, cloud generation service, API credentials or audio.

## Rebuild

Run from the repository root:

```sh
python scripts/render-quickstart-video.py
```

Requirements: Python 3.10 or newer; Pillow built with RAQM and WOFF2 support;
FFmpeg with `libx264` and `librsvg`; FFprobe; and DejaVu Sans Mono. The existing
website's `.woff2` fonts are read directly. On Linux, the default monospace font
path is `/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf`; on another system,
pass `--mono-font /path/to/DejaVuSansMono.ttf`.

To retain intermediate PNG cards for visual review outside the repository:

```sh
python scripts/render-quickstart-video.py --keep-frames /tmp/ghayl-setup-review
```

`--language ar` or `--language en` can rebuild one video. Text assets are always
refreshed in both languages. The generator asserts a single video stream, no
audio, 1280 × 720 resolution and exactly 60 seconds using FFprobe. Intermediate
frames and the rasterized logo are temporary and are not published.

When setup commands, SDK requirements or supported release versions change,
update the generator's storyboard and regenerate both languages together.
Check the full quickstart first; the video is a short route into that guide.
