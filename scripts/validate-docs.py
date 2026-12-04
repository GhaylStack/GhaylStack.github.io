#!/usr/bin/env python3
"""Validate source and generated documentation using only the Python standard library.

Run after ``python scripts/build-docs.py``. No network requests are made. A sibling
``ghayl-source`` checkout, when present, adds a check of pinned source-file paths.
HTML accessible names are checked statically; browser layout and CSS-dependent
visibility still need the browser review.
"""
from __future__ import annotations

import argparse
import ast
from collections import Counter
from dataclasses import dataclass, field
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit


LOCALES = ("en", "ar")
EXPECTED_TOPIC_COUNT = 51
VOID_TAGS = set("area base br col embed hr img input link meta param source track wbr".split())
SOURCE_LINK = re.compile(
    r"^https://github\.com/GhaylStack/ghaylstack/(blob|tree)/([0-9a-f]{40})(?:/(.*))?$"
)


@dataclass
class Element:
    tag: str
    attrs: dict[str, str | None] = field(default_factory=dict)
    children: list[Element | str] = field(default_factory=list)
    line: int = 1


class Document(HTMLParser):
    def __init__(self, text: str):
        super().__init__(convert_charrefs=True)
        self.root = Element("document")
        self.stack = [self.root]
        self.elements: list[Element] = []
        self.ids: dict[str, Element] = {}
        self.duplicate_ids: set[str] = set()
        self.references: list[tuple[str, int]] = []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        node = Element(tag, dict(attrs), line=self.getpos()[0])
        self.stack[-1].children.append(node)
        self.elements.append(node)
        if "id" in node.attrs:
            identifier = node.attrs["id"] or ""
            if identifier in self.ids:
                self.duplicate_ids.add(identifier)
            self.ids[identifier] = node
        for key in ("href", "src", "poster"):
            if node.attrs.get(key):
                self.references.append((node.attrs[key], node.line))
        # Generated documentation currently uses src. This also covers ordinary
        # responsive image candidates, while leaving embedded data URLs alone.
        srcset = node.attrs.get("srcset", "") or ""
        if srcset and "data:" not in srcset:
            for candidate in srcset.split(","):
                if candidate.strip():
                    self.references.append((candidate.split()[0], node.line))
        if tag not in VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                break

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def text_content(node: Element, include_hidden=False) -> str:
    if node.tag in {"script", "style"}:
        return ""
    style = node.attrs.get("style", "") or ""
    hidden = "hidden" in node.attrs or node.attrs.get("aria-hidden") == "true"
    hidden = hidden or bool(re.search(r"(?:display\s*:\s*none|visibility\s*:\s*hidden)", style, re.I))
    if hidden and not include_hidden:
        return ""
    values = [node.attrs.get("alt", "") or ""] if node.tag == "img" else []
    values.extend(child if isinstance(child, str) else text_content(child, include_hidden)
                  for child in node.children)
    return " ".join(" ".join(values).split())


def accessible_name(node: Element, document: Document) -> str:
    identifiers = (node.attrs.get("aria-labelledby", "") or "").split()
    if identifiers:
        return " ".join(text_content(document.ids[i], include_hidden=True)
                        for i in identifiers if i in document.ids).strip()
    return (node.attrs.get("aria-label") or text_content(node) or node.attrs.get("title") or "").strip()


def constant(tree: ast.Module, name: str):
    """Read the build manifest without importing its third-party dependencies."""
    for statement in tree.body:
        if isinstance(statement, ast.Assign) and any(
            isinstance(target, ast.Name) and target.id == name for target in statement.targets
        ):
            value = statement.value
            if (isinstance(value, ast.Call) and isinstance(value.func, ast.Attribute)
                    and value.func.attr == "split" and not value.args and not value.keywords
                    and isinstance(value.func.value, ast.Constant)
                    and isinstance(value.func.value.value, str)):
                return value.func.value.value.split()
            return ast.literal_eval(value)
    raise ValueError(f"Missing {name} in scripts/build-docs.py")


def markdown_targets(body: str):
    """Read inline and reference destinations, excluding fenced/inline examples."""
    lines = []
    fence = None
    for line in body.splitlines():
        match = re.match(r"^ {0,3}(`{3,}|~{3,})", line)
        if match:
            marker = match[1]
            if fence is None:
                fence = marker
            elif marker[0] == fence[0] and len(marker) >= len(fence):
                fence = None
            continue
        if fence is None:
            lines.append(line)
    prose = re.sub(r"(`+)(.*?)\1", "", "\n".join(lines))
    pattern = r"\]\(\s*(?:<([^>]+)>|([^\s)]+))|^ {0,3}\[[^\]\n]+\]:\s*(?:<([^>]+)>|(\S+))"
    for match in re.finditer(pattern, prose, re.M):
        yield next(value for value in match.groups() if value is not None)


class Validator:
    def __init__(self, root: Path, source: Path | None):
        self.root = root.resolve()
        self.docs = self.root / "docs"
        self.source = source
        self.errors: list[str] = []
        self.error_keys: set[object] = set()
        self.documents: dict[Path, Document] = {}
        self.checked_targets: set[tuple[Path, str]] = set()
        self.checked_css: set[Path] = set()
        self.source_urls: set[str] = set()
        self.local_references = 0
        self.source_references = 0
        self.generated_count = 0
        self.indexed_count = 0

    def label(self, path: Path, line: int | None = None) -> str:
        try:
            name = str(path.relative_to(self.root))
        except ValueError:
            name = str(path)
        return name + (f":{line}" if line is not None else "")

    def error(self, message: str, key=None):
        key = message if key is None else key
        if key not in self.error_keys:
            self.error_keys.add(key)
            self.errors.append(message)

    def read_document(self, path: Path) -> Document:
        if path not in self.documents:
            self.documents[path] = Document(path.read_text(encoding="utf-8"))
        return self.documents[path]

    def check_source_reference(self, url: str, location: str):
        match = SOURCE_LINK.fullmatch(urlsplit(url)._replace(fragment="", query="").geturl())
        if not match:
            return
        self.source_references += 1
        if url in self.source_urls:
            return
        self.source_urls.add(url)
        kind, revision, relative = match.groups()
        if not relative:
            if kind == "blob":
                self.error(f"{location}: GitHub blob reference needs a file path: {url}")
            return
        if self.pinned_revision and revision != self.pinned_revision:
            self.error(f"{location}: source reference uses {revision}, expected {self.pinned_revision}")
        if self.source is not None:
            target = (self.source / unquote(relative)).resolve()
            if not target.is_relative_to(self.source) or not target.exists():
                self.error(f"{location}: pinned source path is absent: {relative}", ("source", relative))
            elif kind == "blob" and not target.is_file():
                self.error(f"{location}: blob reference points to a directory: {relative}; use tree/", ("source-dir", relative))

    def check_url(self, url: str, origin: Path, line: int | None = None):
        location = self.label(origin, line)
        try:
            parsed = urlsplit(url)
        except ValueError as exc:
            self.error(f"{location}: invalid URL {url!r}: {exc}")
            return
        if parsed.scheme in {"http", "https"} or parsed.netloc:
            if parsed.netloc.casefold() != self.site_host:
                self.check_source_reference(url, location)
                return
        elif parsed.scheme:
            return
        self.local_references += 1
        relative = unquote(parsed.path)
        if "\x00" in relative:
            self.error(f"{location}: URL contains a null byte")
            return
        target = (self.root / relative.lstrip("/") if relative.startswith("/")
                  else origin.parent / relative if relative else origin).resolve()
        if not target.is_relative_to(self.root):
            self.error(f"{location}: local URL escapes site root: {url}")
            return
        if target.is_dir() or relative.endswith("/"):
            target /= "index.html"
        fragment = unquote(parsed.fragment).split(":~:text=", 1)[0]
        key = (target, fragment)
        if key in self.checked_targets:
            return
        self.checked_targets.add(key)
        if not target.is_file():
            self.error(f"{location}: local target missing: {url} -> {self.label(target)}", ("missing", target))
            return
        # The marketing homepage creates sections dynamically. Its routes can
        # be linked from docs, but its fragment IDs cannot be checked statically.
        if fragment and target.suffix == ".html" and target != self.root / "index.html":
            if fragment not in self.read_document(target).ids:
                self.error(f"{location}: missing fragment #{fragment} in {self.label(target)}", ("fragment", target, fragment))
        if target.suffix == ".css":
            self.check_css(target)

    def check_css(self, path: Path):
        if path in self.checked_css:
            return
        self.checked_css.add(path)
        css = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
        for match in re.finditer(r"url\(\s*(['\"]?)(.*?)\1\s*\)|@import\s+(['\"])(.*?)\3", css, re.I):
            url = (match[2] if match[2] is not None else match[4]).strip()
            if url and not url.startswith("#"):
                self.check_url(url, path)

    def read_content(self, path: Path, sections: set[str]):
        raw = path.read_text(encoding="utf-8")
        front = re.match(r"\A---\n(.*?)\n---(?:\n|\Z)(.*)\Z", raw, re.S)
        if not front:
            self.error(f"{self.label(path)}: missing or unclosed frontmatter")
            return None
        metadata = {}
        for line in front[1].splitlines():
            if not line.strip():
                continue
            if ":" not in line:
                self.error(f"{self.label(path)}: invalid metadata line: {line!r}")
                continue
            key, value = line.split(":", 1)
            key, value = key.strip(), value.strip()
            if key in metadata:
                self.error(f"{self.label(path)}: duplicate metadata key {key}")
            try:
                metadata[key] = json.loads(value)
            except json.JSONDecodeError:
                # Plain YAML scalars and single-quoted strings suffice here;
                # nested YAML is not part of the documentation metadata format.
                if value.startswith('"'):
                    self.error(f"{self.label(path)}: malformed quoted metadata value for {key}")
                metadata[key] = value[1:-1].replace("''", "'") if value.startswith("'") and value.endswith("'") else value
        for key in ("title", "description", "section"):
            if not isinstance(metadata.get(key), str) or not metadata[key].strip():
                self.error(f"{self.label(path)}: {key} must be a nonempty string")
        if metadata.get("section") not in sections:
            self.error(f"{self.label(path)}: unknown section {metadata.get('section')!r}")
        if type(metadata.get("order")) is not int:
            self.error(f"{self.label(path)}: order must be an integer")
        if not front[2].strip():
            self.error(f"{self.label(path)}: article body is empty")
        for url in markdown_targets(front[2]):
            parsed = urlsplit(url)
            if not parsed.scheme and not parsed.netloc and parsed.path.endswith(".md"):
                target = (path.parent / unquote(parsed.path)).resolve()
                if not target.is_file():
                    self.error(f"{self.label(path)}: Markdown link target missing: {url}")
            else:
                self.check_source_reference(url, self.label(path))
        return metadata

    def check_document(self, path: Path, locale: str, metadata=None):
        document = self.read_document(path)
        self.generated_count += 1
        for identifier in sorted(document.duplicate_ids):
            self.error(f"{self.label(path)}: duplicate HTML id {identifier!r}")
        if "" in document.ids:
            self.error(f"{self.label(path)}: empty HTML id")
        roots = [node for node in document.elements if node.tag == "html"]
        if len(roots) != 1 or roots[0].attrs.get("lang") != locale:
            self.error(f"{self.label(path)}: expected one HTML root with lang={locale}")
        elif roots[0].attrs.get("dir") != ("rtl" if locale == "ar" else "ltr"):
            self.error(f"{self.label(path)}: incorrect text direction for {locale}")
        headings = [node for node in document.elements if node.tag == "h1"]
        if len(headings) != 1:
            self.error(f"{self.label(path)}: expected one page H1, found {len(headings)}")
        elif metadata and text_content(headings[0]) != metadata.get("title"):
            self.error(f"{self.label(path)}: page title differs from source; rebuild documentation")
        for node in document.elements:
            if (node.tag == "button" or node.attrs.get("role") == "button") and not accessible_name(node, document):
                self.error(f"{self.label(path, node.line)}: button has no static accessible name")
            for identifier in (node.attrs.get("aria-labelledby", "") or "").split():
                if identifier not in document.ids:
                    self.error(f"{self.label(path, node.line)}: aria-labelledby target {identifier!r} is missing")
        for url, line in document.references:
            self.check_url(url, path, line)

    def check_search(self, locale: str, expected: set[str], metadata: dict):
        path = self.docs / f"search-{locale}.json"
        try:
            entries = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            self.error(f"{self.label(path)}: cannot read search index: {exc}")
            return
        if not isinstance(entries, list):
            self.error(f"{self.label(path)}: search index must be an array")
            return
        self.indexed_count += len(entries)
        urls = []
        for index, entry in enumerate(entries):
            where = f"{self.label(path)} entry {index + 1}"
            if not isinstance(entry, dict):
                self.error(f"{where}: entry must be an object")
                continue
            for key in ("title", "description", "section", "url", "text", "aliases"):
                if not isinstance(entry.get(key), str) or not entry[key].strip():
                    self.error(f"{where}: {key} must be a nonempty string")
            url = entry.get("url")
            if not isinstance(url, str):
                continue
            urls.append(url)
            self.check_url(url, path)
            slug = url.rstrip("/").rsplit("/", 1)[-1]
            source = metadata.get(slug)
            if source:
                for key in ("title", "description"):
                    if entry.get(key) != source.get(key):
                        self.error(f"{where}: {key} differs from {slug}.md; rebuild documentation")
        expected_urls = {f"/docs/{locale}/{slug}/" for slug in expected}
        for url, count in Counter(urls).items():
            if count > 1:
                self.error(f"{self.label(path)}: duplicate search URL {url}")
        if set(urls) != expected_urls:
            missing = sorted(expected_urls - set(urls))
            extra = sorted(set(urls) - expected_urls)
            self.error(f"{self.label(path)}: topic mismatch; missing={missing}, unexpected={extra}")

    def run(self):
        manifest = ast.parse((self.root / "scripts/build-docs.py").read_text(encoding="utf-8"))
        topics = constant(manifest, "EXPECTED")
        if not isinstance(topics, (list, tuple)) or not all(isinstance(item, str) for item in topics):
            raise ValueError("EXPECTED in build-docs.py must be a list of topic slugs")
        expected = set(topics)
        if len(expected) != EXPECTED_TOPIC_COUNT or len(topics) != len(expected):
            self.error(f"Build manifest must contain {EXPECTED_TOPIC_COUNT} unique topics; found {len(topics)} entries/{len(expected)} unique")
        sections = {row[0] for row in constant(manifest, "SECTIONS")}
        self.site_host = urlsplit(constant(manifest, "ORIGIN")).netloc.casefold()
        revision = re.search(r"/(?:blob|tree|commit)/([0-9a-f]{40})", constant(manifest, "SOURCE"))
        self.pinned_revision = revision[1] if revision else None
        metadata = {}
        for locale in LOCALES:
            files = {path.stem: path for path in (self.docs / "content" / locale).glob("*.md")}
            if set(files) != expected:
                self.error(f"docs/content/{locale}: topic mismatch; missing={sorted(expected - set(files))}, unexpected={sorted(set(files) - expected)}")
            metadata[locale] = {slug: self.read_content(path, sections) for slug, path in sorted(files.items())}
        for slug in sorted(set(metadata["en"]) & set(metadata["ar"])):
            peers = [metadata[locale][slug] for locale in LOCALES]
            if all(peers) and any(peers[0].get(key) != peers[1].get(key) for key in ("section", "order")):
                self.error(f"{slug}.md: section/order differ between locales")
        for locale in LOCALES:
            paths = {self.docs / locale / "index.html"}
            paths.update(self.docs / locale / slug / "index.html" for slug in expected)
            actual = set((self.docs / locale).rglob("*.html"))
            missing, extra = paths - actual, actual - paths
            if missing:
                examples = ", ".join(self.label(path) for path in sorted(missing)[:4])
                self.error(f"{locale}: {len(missing)} generated pages missing ({examples}); run scripts/build-docs.py first")
            if extra:
                self.error(f"{locale}: unexpected/stale generated pages: {', '.join(self.label(path) for path in sorted(extra))}")
            for path in sorted(paths & actual):
                self.check_document(path, locale, metadata[locale].get(path.parent.name))
            self.check_search(locale, expected, metadata[locale])
        index = self.docs / "index.html"
        if index.is_file():
            self.check_document(index, "en")
        else:
            self.error("docs/index.html is missing; run scripts/build-docs.py first")
        return metadata


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-root", type=Path, default=Path(__file__).resolve().parent.parent)
    source_options = parser.add_mutually_exclusive_group()
    source_options.add_argument("--source-root", type=Path, help="Optional checkout for pinned source-path checks")
    source_options.add_argument("--skip-source-check", action="store_true", help="Do not inspect a sibling source checkout")
    args = parser.parse_args()
    root = args.site_root.resolve()
    source = None if args.skip_source_check else (args.source_root or root.parent / "ghayl-source").resolve()
    if source is not None and not source.is_dir():
        if args.source_root:
            parser.error(f"--source-root is not a directory: {source}")
        source = None
    validator = Validator(root, source)
    try:
        metadata = validator.run()
    except (OSError, ValueError, SyntaxError, TypeError, KeyError) as exc:
        print(f"FAIL: documentation validation could not complete: {exc}", file=sys.stderr)
        return 1
    print("Source topics: " + ", ".join(f"{locale}={len(metadata[locale])}" for locale in LOCALES))
    print(f"Generated HTML: {validator.generated_count}; search entries: {validator.indexed_count}; local references: {validator.local_references}")
    print(f"Pinned source references: {validator.source_references} checked" + (
        f" (including local paths in {source})" if source else " (local path check skipped; no source checkout required)"))
    if validator.errors:
        print(f"FAIL: {len(validator.errors)} documentation issue(s):", file=sys.stderr)
        for error in validator.errors[:40]:
            print(f"  - {error}", file=sys.stderr)
        if len(validator.errors) > 40:
            print(f"  ... {len(validator.errors) - 40} further issue(s) omitted", file=sys.stderr)
        return 1
    print("PASS: documentation content, generated pages, search indexes and local references are consistent.")
    print("Static HTML names checked; responsive layout, CSS visibility and interaction need browser verification.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
