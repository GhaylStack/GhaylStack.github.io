"""Exercise the bilingual product directory against a combined local Pages export."""
from os import environ
from urllib.parse import urljoin
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

ORIGIN = environ["GHAYL_SITE_ORIGIN"].rstrip("/")
config = runpy.run_path(str(Path(__file__).with_name("build-products.py")))
items = [item for item in config["PRODUCTS"] if item[0] not in config["HOLD"]]


def check(browser, lang, width, scripts):
    errors = []
    page = browser.new_page(viewport={"width": width, "height": 870}, java_script_enabled=scripts,
                            color_scheme="light" if width == 320 else "dark", reduced_motion="reduce")
    page.set_default_timeout(10000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.goto(f"{ORIGIN}/?lang={lang}", wait_until="domcontentloaded")
    if scripts:
        source = page.locator(".try-actions .source-link")
        expect(source).to_be_visible()
        expect(source).to_have_attribute("href", config["destinations"]("stack", lang)[2])
        expect(page.locator(".try-actions a")).to_have_count(3)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        toggle = page.locator('[aria-controls="project-tools"]')
        toggle.press("Enter")
        expect(page.locator("#project-tools a[href='/downloads/']")).to_be_visible()
        toggle.press("Escape")
        expect(toggle).to_be_focused()
        expect(page.locator("#project-tools")).to_be_hidden()
        home = page.locator(".directory-link")
        expect(home).to_be_visible()
        expect(page.locator("nav .links a").first).to_have_attribute("href", f"{ORIGIN}/products/{lang}/")
    else:
        home = page.locator(f'.directory-static a[href="/products/{lang}/"]')
    home.click()
    expect(page).to_have_url(f"{ORIGIN}/products/{lang}/")
    expect(page.locator("html")).to_have_attribute("dir", "rtl" if lang == "ar" else "ltr")
    expect(page.locator("article:visible")).to_have_count(len(items))
    source_label = "الشيفرة المصدرية" if lang == "ar" else "Source code"
    expect(page.locator(".summary")).to_contain_text("الاستعادة" if lang == "ar" else "recovery")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for key, _, *_ in items:
        article = page.locator("#catalog #" + key)
        expect(article.locator(".actions a")).to_have_count(4)
        if key in config["RELEASES"]:
            version, filename = config["RELEASES"][key]
            expect(article.locator(".stage.release")).to_have_text(version)
            tag = f"frames-{version}" if key == "frames" else version
            assert article.locator(".download").get_attribute("href").endswith(
                f"/releases/download/{tag}/{filename}")
        else:
            repo = f"https://github.com/GhaylStack/ghayl-{key}"
            expect(article.locator(".stage.source")).to_have_text(source_label + " · 2026.12")
            expect(article.locator(".download .sr")).to_contain_text(source_label)
            # Pin the public release contract independently of the generator.
            home = f"/ghayl-{key}/" + ("index.en.html" if lang == "en" else "")
            archive = f"{repo}/releases/download/source-2026.12/ghayl-{key}-2026.12-source.zip"
            expect(article.locator(".download")).to_have_attribute("href", archive)
            expect(article.locator(".repo")).to_have_attribute("href", repo)
            expect(article.locator(".try")).to_have_attribute("href", home + "#case")
            expect(article.locator(".setup")).to_have_attribute("href", home + "#start")
        for selector, path in zip(("h2 a", ".try", ".download", ".setup", ".repo"), config["destinations"](key, lang)):
            expect(article.locator(selector)).to_have_attribute("href", path)
            if width != 320 or not scripts or path.startswith("https://"):
                continue
            response = page.request.get(urljoin(ORIGIN, path))
            assert response.ok, (path, response.status)
            if key not in config["RELEASES"] and selector == ".try":
                body = response.text()
                for target in ("case", "start", "example", "tour"):
                    assert f'id="{target}"' in body, (path, target)
                assert archive in body, (path, archive)
    if scripts:
        expect(page.locator(".filters")).to_be_visible()
        for goal in config["GOALS"]:
            count = sum(goal in ("all", item[1]) for item in items)
            if not count:
                continue
            button = page.locator(f'[data-goal="{goal}"]')
            button.press("Enter")
            expect(button).to_have_attribute("aria-pressed", "true")
            expect(page.locator("article:visible")).to_have_count(count)
        box = page.locator("#term")
        box.fill("local-only-query-723")
        expect(page.locator("#empty")).to_be_visible()
        assert "local-only" not in page.url
        page.locator("#empty button").click()
        expect(box).to_be_focused()
        key = items[0][0]
        box.fill(page.locator("#" + key + " h2").inner_text())
        box.press("ArrowDown")
        expect(page.locator("#" + key + " .try")).to_be_focused()
        box.press("Escape")
        expect(page.locator("article:visible")).to_have_count(len(items))
        box.fill(source_label)
        expect(page.locator("article:visible")).to_have_count(sum(key not in config["RELEASES"] for key, *_ in items))
        box.press("Escape")
        if "fleet" not in config["HOLD"]:
            box.fill("مَرْكَـبة" if lang == "ar" else "vehicle")
            expect(page.locator("#fleet")).to_be_visible()
            box.press("Escape")
        page.locator("#theme").click()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        selected = page.locator("[data-goal]").last
        selected.click()
        goal = selected.get_attribute("data-goal")
        page.locator(".language").click()
        expect(page.locator('[aria-pressed=true][data-goal]')).to_have_attribute("data-goal", goal)
    else:
        expect(page.locator(".filters")).to_be_hidden()
        expect(page.locator("#term")).to_be_hidden()
        if "stack" not in config["HOLD"]:
            page.locator("#stack .setup").click()
            links = page.locator("#install a")
            expect(links).to_have_count(6)
            for anchor in links.all():
                assert page.request.get(urljoin(ORIGIN, anchor.get_attribute("href"))).ok
    assert not errors, errors
    page.close()
    print(f"Passed {lang} {width}px scripts={scripts}, {len(items)} products", flush=True)


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(channel=environ.get("GHAYL_BROWSER_CHANNEL"))
        for language in ("ar", "en"):
            for size in (320, 390, 820, 1100, 1440):
                check(browser, language, size, True)
            check(browser, language, 360, False)
        browser.close()
