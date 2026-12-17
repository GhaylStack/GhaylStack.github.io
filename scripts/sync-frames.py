"""Publish static files from a clean, reviewed standalone Frames checkout."""
from pathlib import Path
from hashlib import sha256
import subprocess
import json
import sys

root = Path(__file__).resolve().parents[1] / "frames"
manifest = root / "distribution.json"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def publish(source):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(source), *args], text=True).strip()
    if git("status", "--porcelain", "--untracked-files=no"):
        raise ValueError("Expected clean sources")
    version = json.loads((source / "package.json").read_text(encoding="utf8"))["version"]
    files = git("ls-files", "Ghayl-Frames.html", "index.html", "LICENSE", "NOTICE", "RELEASE.md",
                "docs/*.md", "docs/guide.css", "docs/search-*.json", "docs/ar", "docs/en",
                "examples", "branding", "agent/ghayl-frames/SKILL.md").splitlines()
    hashes = {}
    for name in files:
        target = root / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes((source / name).read_bytes())
        hashes[name] = digest(target)
    data = dict(version=version, source="GhaylStack/ghayl-frames", revision=git("rev-parse","HEAD"), files=hashes)
    manifest.write_text(json.dumps(data,indent=2) + "\n", encoding="utf8", newline="\n")


def check():
    data = json.loads(manifest.read_text(encoding="utf8"))
    for name,expected in data["files"].items():
        if not (root / name).resolve().is_relative_to(root) or digest(root / name) != expected:
            raise ValueError("Unexpected distribution file " + name)
    for lang in ("ar","en"):
        rows = json.loads((root / "docs" / ("search-"+lang+".json")).read_text(encoding="utf8"))
        for row in rows:
            if not (root / "docs" / lang / row["url"] / "index.html").is_file():
                raise ValueError("Missing guide " + row["url"])
    print("Frames",data["version"],len(data["files"]),"verified files")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Specify --check or a local Frames checkout")
    if sys.argv[1] != "--check":
        publish(Path(sys.argv[1]).resolve())
    check()
