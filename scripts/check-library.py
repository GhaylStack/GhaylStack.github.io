"""Exercise a combined deployment. Run with GHAYL_SITE_ORIGIN or the public site."""
from os import environ
from playwright.sync_api import sync_playwright, expect

ORIGIN = environ.get('GHAYL_SITE_ORIGIN', 'https://ghaylstack.github.io').rstrip('/')


def verify(browser, lang, width):
    page = browser.new_page(viewport={'width':width,'height':870}, reduced_motion='reduce')
    page.set_default_timeout(25000)
    errors, requests = [], []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append(r.url))
    page.goto(f'{ORIGIN}/?lang={lang}#products',wait_until='domcontentloaded')
    picker = page.locator('.product-picker button')
    picker.first.press('ArrowLeft' if lang=='ar' else 'ArrowRight')
    expect(picker.nth(1)).to_have_attribute('aria-pressed','true')
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('#products')).to_have_attribute('data-product','ai')
    expect(page.locator('.product-home')).to_have_attribute('href',f'/ghayl-ai/{lang}/')
    page.keyboard.press('Control+k')
    page.wait_for_url(f'{ORIGIN}/library/{lang}/#query')
    box = page.locator('#query')
    expect(box).to_be_enabled(timeout=20000)
    expect(box).to_be_focused()
    assert page.locator('#notice').is_hidden()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.locator('#theme').click()
    page.locator('#more').click()
    expect(page.locator('#list a').nth(9)).to_be_focused()
    page.keyboard.press('Escape')
    expect(box).to_be_focused()
    active_scope = page.locator('button[data-id][aria-pressed="true"]')
    for product,root,topic in [('stack','','workflows'),('ai','/ghayl-ai','knowledge'),('fleet','/ghayl-fleet','maintenance'),('frames','/frames','recovery')]:
        page.locator(f'button[data-sample="{product}"]').click()
        first = page.locator('#list a').first
        expect(first).to_have_attribute('href',f'{root}/docs/{lang}/{topic}/')
        box.press('ArrowDown')
        expect(first).to_be_focused()
        page.keyboard.press('Escape')
        expect(box).to_be_focused()
        expect(active_scope).to_have_attribute('data-id',product)
    page.locator('button[data-id="all"]').click()
    expect(active_scope).to_have_attribute('data-id','all')
    box.fill('الصِّـيَانَة')
    expect(page.locator('#list a').first).to_have_attribute('href',f'/ghayl-fleet/docs/{lang}/maintenance/')
    box.fill('unique-local-search-9876543')
    expect(page.locator('#reset')).to_be_visible()
    assert not any('unique-local-search' in url for url in requests)
    assert 'unique-local-search' not in page.url
    page.locator('#reset').click()
    expect(box).to_have_value('')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.locator('[data-id="ai"]').click()
    page.locator('#locale').click()
    expect(page.locator('[data-id="ai"]')).to_have_attribute('aria-pressed','true',timeout=18000)
    assert not errors, errors
    page.close()
    print(lang,width,'navigation and local search passed',flush=True)


def retry(browser):
    page=browser.new_page()
    page.set_default_timeout(20000)
    endpoint='**/ghayl-ai/docs/search-en.json'
    page.route(endpoint,lambda r:r.fulfill(status=503,body='unavailable'))
    page.goto(ORIGIN+'/library/en/')
    expect(page.locator('#notice')).to_be_visible(timeout=16000)
    assert 'Ghayl AI' in page.locator('#notice').inner_text()
    assert page.locator('#list a').count()>0
    page.unroute(endpoint)
    page.locator('#retry').click()
    expect(page.locator('#notice')).to_be_hidden(timeout=16000)
    page.locator('[data-sample="ai"]').click()
    expect(page.locator('#list a').first).to_have_attribute('href','/ghayl-ai/docs/en/knowledge/')
    page.close()
    print('partial outage and retry passed',flush=True)


if __name__=='__main__':
    with sync_playwright() as driver:
        browser=driver.chromium.launch(channel=environ.get('GHAYL_BROWSER_CHANNEL'))
        for locale in ['ar','en']:
            for size in [320,390,820,1440]:
                verify(browser,locale,size)
        retry(browser)
        browser.close()
