"""Exercise the local study desk. Requires Playwright with Chromium."""
import os
from pathlib import Path
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SUBJECTS = ("ENSH201", "ENSH204", "ENCT201", "ENCT202", "ENCT203", "ENEX201")


def check(page, width):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(5000)
    page.goto((ROOT / "index.html").as_uri())
    page.evaluate("document.fonts.ready")
    select = page.locator

    def layout():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url

    def links():
        urls = select('main a[href]').evaluate_all("els => els.map(el => el.href)")
        for url in urls:
            parsed = urlparse(url)
            if parsed.scheme == 'file':
                path = Path(unquote(parsed.path))
                assert path.is_file() and ROOT in path.parents, url

    def nav(route):
        select(f'header a[href="#{route}"]').last.click()
        expect(select('header a[aria-current]')).to_have_attribute('href', '#' + route)

    layout()
    links()
    expect(select(".card")).to_have_count(6)
    expect(select(".lab-link")).to_have_count(4)
    expect(select(".overall progress")).to_have_attribute("max", "38")
    select('[data-view="list"]').click()
    page.reload()
    expect(select('#subjects')).to_have_class("list")
    layout()
    select('[data-view="grid"]').click()
    page.keyboard.press("/")
    quick = select('#quick input')
    expect(quick).to_be_focused()
    quick.fill("Fourier")
    select("#suggestions .hit").first.click()
    expect(select(".unit button").first).to_have_attribute("aria-expanded", "true")
    expect(select(".unit .body").first).to_be_visible()
    nav("home")
    quick.fill("8085")
    quick.press("Enter")
    expect(select("#query")).to_have_value("8085")
    expect(select(".item").first).to_be_visible()
    nav("home")

    total_units = total_papers = 0
    for code in SUBJECTS:
        select(f'.card[href="#{code}"]').click()
        expect(select(".unit").first).to_be_visible()
        layout()
        links()
        atlas = select('aside .box a[href="https://temp.myzara.us.ci/files/CGV-Study-Atlas.html#study-plan"]')
        expect(atlas).to_have_count(1 if code == "ENCT201" else 0)
        if code == "ENCT201":
            expect(atlas).to_be_visible()
            expect(atlas).to_have_text("CGV Study Atlas · all 8 units")
            expect(atlas).to_have_attribute("target", "_blank")
            expect(atlas).to_have_attribute("rel", "noopener")
        total_units += select(".unit").count()
        total_papers += select(".term").count()
        select(".unit button").first.press("Enter")
        select("summary").first.press("Enter")
        expect(select("details p").first).to_be_visible()
        layout()
        nav("home")
    assert (total_units, total_papers) == (38, 24)

    select('.card[href="#ENEX201"]').click()
    box = select(".tick input").first
    box.check()
    page.reload()
    expect(box).to_be_checked()
    select('a[href="#practice/ENEX201"]').click()
    expect(select("#subject")).to_have_value("ENEX201")
    expect(box).to_be_checked()
    select("summary").click()
    expect(select("details p")).to_be_visible()
    select("#next").click()
    expect(select("#position")).to_have_text("2 / 6")
    expect(select("details p")).to_be_hidden()
    select("#prev").click()
    box.uncheck()
    select("#subject").select_option("")
    select("#shuffle").click()
    expect(select("#position")).to_have_text("1 / 38")
    layout()
    nav("home")
    expect(select(".overall progress")).to_have_attribute("value", "0")

    nav("papers")
    expect(select(".term")).to_have_count(24)
    downloads = select(".paper-grid a[download]")
    expect(downloads).to_have_count(18)
    expect(select("#status")).to_contain_text("18 PDF downloads")
    expected = page.evaluate("courses.flatMap(c => [c.syllabus,c.scans,c.transcript])")
    assert [unquote(x) for x in downloads.evaluate_all("els => els.map(el => el.getAttribute('href'))")] == expected
    links()
    layout()
    select("#session").select_option("2082 Chaitra")
    expect(select(".term")).to_have_count(6)
    expect(downloads).to_have_count(18)
    for code in SUBJECTS:
        select("#subject").select_option(code)
        expect(select(".term")).to_have_count(1)
        expect(downloads).to_have_count(3)
        expected, mock_page, total = page.evaluate("""code => {
            const c = courses.find(c => c.code.replace(' ', '') === code);
            const paths = [c.syllabus, c.scans, c.transcript];
            return [paths, c.sessions['2082 Chaitra'],
                    (paths.reduce((n,p) => n+c.files[p], 0)/1048576).toFixed(2)];
        }""", code)
        assert [unquote(x) for x in downloads.evaluate_all("els => els.map(el => el.getAttribute('href'))")] == expected
        assert select(".term").get_attribute("href").endswith(f"#page={mock_page}")
        expect(select("#status")).to_contain_text(f"3 PDF downloads · {total} MiB")
        expect(select('a.btn[target="_blank"]')).to_have_count(1)
        expect(select('a.text-link[target="_blank"]')).to_have_count(1)
        links()
        layout()
    page.goto((ROOT / "index.html").as_uri() + "#papers/ENCT201")
    expect(select("#subject")).to_have_value("ENCT201")
    expect(downloads).to_have_count(3)
    expect(select(".term")).to_have_count(4)
    layout()
    nav("library")
    assert select(".item").count() == page.evaluate("files.length")
    assert page.evaluate("files.every(f => categories.includes(f.kind))")
    links()
    layout()
    q = select("#query")
    for value, code in [("enct-202", "ENCT202"), ("ENSH 204", "ENSH204"), ("toc", "ENCT203")]:
        q.fill(value)
        expect(select(".item").first).to_be_visible()
        assert select(".item small").first.inner_text().replace(" ", "").startswith(code)
    q.fill("2083 Kartik")
    expect(select(".item")).to_have_count(6)
    q.fill("ENEE 154")
    expect(select(".item")).to_have_count(0)
    q.fill('<img src=x onerror=alert(1)>')
    expect(select(".item")).to_have_count(0)
    expect(select("main img")).to_have_count(0)
    select("#clear").click()
    select("#subject").select_option("ENEX201")
    select("#kind").select_option("Labs")
    select("#format").select_option("HTML")
    page.reload()
    expect(select(".item")).to_have_count(1)
    assert "dyna85" in select(".item a").first.get_attribute("href")
    select(".save").click()
    nav("saved")
    page.reload()
    expect(select(".item")).to_have_count(1)
    select(".save").click()
    expect(select(".item")).to_have_count(0)
    nav("home")
    select("#theme").click()
    theme = select("html").get_attribute("data-theme")
    page.reload()
    expect(select("html")).to_have_attribute("data-theme", theme)
    assert not errors, errors
    print(width, "passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for width in (1440, 1024, 768, 390, 320):
            tab = browser.new_page(viewport={"width": width, "height": 900},
                                   color_scheme="dark" if width == 320 else "light")
            check(tab, width)
            tab.close()
        browser.close()
