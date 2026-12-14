"""Check deployed products in Chromium with Python Playwright and no account."""
from os import environ
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright


ORIGIN = environ.get("GHAYL_SITE_ORIGIN", "https://ghaylstack.github.io").rstrip("/")


def verify(browser, lang, width):
    page = browser.new_page(viewport={"width": width, "height": 850}, locale=lang)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{ORIGIN}/?lang={lang}#products", wait_until="domcontentloaded")
    paths = [
        f"/demo/?lang={lang}",
        f"/ghayl-ai/{lang}/demo/",
        f"/fleet-demo/?lang={lang}",
    ]
    buttons = page.locator(".product-picker button")
    for mode in range(2):
        if mode:
            page.locator("#theme").click()
        for index, topic in enumerate(("organizations", "workflows", "tickets")):
            control = page.locator(".model-select button").nth(index)
            control.press("Enter")
            assert control.get_attribute("aria-pressed") == "true"
            assert page.locator(".model-select [aria-pressed=true]").count() == 1
            assert page.locator(".m-diagram.selected").count() == 1
            assert page.locator(".model-note a").get_attribute("href") == f"/docs/{lang}/{topic}/"
            scenario = page.locator(".model-experiment")
            assert scenario.get_attribute("aria-pressed") == "false"
            label = page.locator("#model-result").inner_text()
            scenario.press("Space")
            assert page.locator(".workspace-model.model-active").count() == 1
            assert scenario.get_attribute("aria-pressed") == "true"
            assert page.locator("#model-result").inner_text() != label
            scenario.press("Enter")
            assert page.locator("#model-result").inner_text() == label
            assert page.evaluate("document.documentElement.scrollWidth") <= width
        for index, path in enumerate(paths):
            buttons.nth(index).press("Enter")
            assert buttons.nth(index).get_attribute("aria-pressed") == "true"
            assert page.locator('.product-picker button[aria-pressed=true]').count() == 1
            page.locator("#products img").scroll_into_view_if_needed()
            page.locator("#products img").evaluate("image => image.decode()")
            assert page.locator("#products a.secondary").evaluate("a => a.href") == urljoin(ORIGIN, path)
            app = ("stack", "ai", "fleet")[index]
            assert page.locator(".easy-link").get_attribute("href") == f"/easy/?app={app}&lang={lang}#install"
            repo, version, guide = [
                ("ghaylstack", "v1.1.0", "docs/WINDOWS-LOCAL.md"),
                ("ghayl-ai", "v1.0.0", "docs/features/cloud-import.md"),
                ("ghayl-fleet", "v1.1.0", f"site/handbook/{lang}/trips.md"),
            ][index]
            docs = "" if index == 0 else "/" + repo
            links = page.locator(".product-guides a")
            assert links.count() == 5
            for link in links.all():
                assert link.get_attribute("href").startswith(f"{docs}/docs/{lang}/")
            base = f"https://github.com/GhaylStack/{repo}"
            published = page.locator("#products .published")
            assert published.inner_text() == version
            assert published.get_attribute("href") == f"{base}/releases/tag/{version}"
            assert page.locator("#products .development").get_attribute("href") == f"{base}/blob/main/{guide}"
            assert page.evaluate("document.documentElement.scrollWidth") <= width
    page.locator(".model-select button").first.press("ArrowLeft" if lang == "ar" else "ArrowRight")
    assert page.locator(".model-select button").nth(1).get_attribute("aria-pressed") == "true"
    page.emulate_media(reduced_motion="reduce")
    assert page.locator(".m-edge").first.evaluate("e => getComputedStyle(e).animationName") == "none"
    page.emulate_media(reduced_motion="no-preference")
    page.locator(".motionToggle").click()
    assert page.locator("body.still").count() == 1
    page.locator(".model-experiment").scroll_into_view_if_needed()
    assert page.locator(".m-edge").first.evaluate("e => getComputedStyle(e).animationName") == "none"
    for path in paths:
        response = page.goto(urljoin(ORIGIN, path), wait_until="domcontentloaded")
        assert response.ok, (path, response.status)
        assert page.locator("html").get_attribute("lang").startswith(lang)
        if "#" in path:
            page.locator("#" + path.split("#")[1]).wait_for(state="visible")
    assert not errors, errors
    page.close()
    print(lang, width, "passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as driver:
        chromium = driver.chromium.launch(channel=environ.get('GHAYL_BROWSER_CHANNEL'))
        for language in ("ar", "en"):
            for size in (360, 1366):
                verify(chromium, language, size)
        chromium.close()
