"""Optional end-to-end check. Requires Playwright and Chromium."""
import os
from pathlib import Path
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(page, width):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(4000)
    page.goto((ROOT / "index.html").as_uri())

    def layout():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url

    def goto(route):
        page.evaluate("(route) => location.hash=route", route)
        page.wait_for_function("(route) => location.hash === '#' + route", arg=route)
        page.wait_for_timeout(80)

    def links():
        for url in page.locator("a[href]:not([href^='#'])").evaluate_all("els => els.map(el=>el.href)"):
            path = Path(unquote(urlparse(url).path))
            assert path.is_file() and ROOT in path.parents, url

    layout()
    links()
    assert page.locator(".card").count() == 7
    if os.getenv("SHOTS"):
        page.screenshot(path=f"/tmp/home{width}.png")
    totals = [0,0]
    for code in ("ENSH201","ENSH204","ENCT201","ENCT202","ENCT203","ENEX201","ENEE154"):
        goto(code)
        page.wait_for_selector(".unit")
        layout()
        links()
        totals[0] += page.locator(".unit").count()
        totals[1] += page.locator(".term").count()
        page.locator(".unit button").first.press("Enter")
        page.locator("summary").first.press("Enter")
        assert page.locator("details p").first.is_visible()
        layout()
    assert totals == [47,29]
    if os.getenv("SHOTS"):
        page.screenshot(path=f"/tmp/ecm{width}.png")
    box = page.locator(".tick input").first
    box.check()
    page.reload()
    assert box.is_checked()
    box.uncheck()
    page.locator("a.primary").click()
    page.wait_for_selector("#results a")
    assert page.locator("#subject").input_value() == "ENEE154"
    page.locator("#clear").click()
    assert page.locator(".item").count() == page.evaluate("files.length")
    links()
    layout()
    q = page.locator("input")
    for value, expected in [("enct-202","ENCT202"),("ENEE 154","ENEE154"),("toc","ENCT203")]:
        q.fill(value)
        assert page.locator(".item").count() > 0
        assert page.locator(".item small").first.inner_text().replace(" ","").startswith(expected)
    q.fill("2083 Kartik")
    assert page.locator(".item").count() == 6
    q.fill("2083 Bhadra")
    assert page.locator(".item").count() == 1
    q.fill("nothingmatches1234")
    assert page.locator(".item").count() == 0
    page.locator("#clear").click()
    page.select_option("#subject","ENEX201")
    page.select_option("#format","HTML")
    assert page.locator(".item").count() == 1
    assert "dyna85" in page.locator(".item").first.get_attribute("href")
    page.locator("#jump a").click()
    page.wait_for_selector(".unit")
    assert not errors, errors
    print(width, "passed")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for width in (1280,390,320):
            tab = browser.new_page(viewport={"width":width, "height":900},
                                   color_scheme="dark" if width == 320 else "light")
            check(tab,width)
            tab.close()
        browser.close()
