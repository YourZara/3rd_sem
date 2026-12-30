"""Check tracked study materials, paper indexes and guide links. Requires PyMuPDF."""
import hashlib
import re
import subprocess
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

import fitz

from build import ROOT, COURSES, build_course, inventory


class CheckLinks(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.page = page

    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr not in {"src", "href"} or not value or value.startswith(("data:", "#")):
                continue
            link = urlsplit(value)
            if not link.scheme and not link.netloc:
                target = (self.page.parent / unquote(link.path)).resolve()
                assert ROOT in target.parents and target.is_file(), (self.page, value)


def validate():
    files = inventory()
    for page in [ROOT / "index.html", *(ROOT / name for name in files if name.endswith(".html"))]:
        checker = CheckLinks(page)
        checker.feed(page.read_text(encoding="utf-8"))
        checker.close()
    total = 0
    for path in files:
        p = ROOT / path
        if p.suffix == ".pdf":
            with fitz.open(p) as pdf:
                assert len(pdf) and not pdf.needs_pass, path
                total += len(pdf)
                for page in pdf:
                    assert not page.rect.is_empty, (path, page.number)
        if p.suffix == ".pptx":
            with zipfile.ZipFile(p) as deck:
                assert "ppt/presentation.xml" in deck.namelist() and not deck.testzip(), path
    for course in COURSES:
        c, _ = build_course(course, files)
        with fitz.open(ROOT / c["scans"]) as pdf:
            assert max(c["sessions"].values()) <= len(pdf), c["code"]
            seen = set()
            for page in pdf:
                pix = page.get_pixmap(matrix=fitz.Matrix(.3,.3), colorspace=fitz.csGRAY)
                signature = hashlib.sha256(pix.samples).digest()
                assert signature not in seen, (c["code"], page.number)
                seen.add(signature)
                assert sum(x < 160 for x in pix.samples) > 30, (c["code"], page.number)
        for u in c["units"]:
            assert u["question"] and u["answer"]
            path, _, fragment = u["path"].partition("#")
            if fragment:
                with fitz.open(ROOT / path) as pdf:
                    assert 1 <= int(fragment.split("=")[1]) <= len(pdf)
    for path in [ROOT / "README.md", ROOT / "SOURCES.md", *ROOT.glob("*/README.md")]:
        for url in re.findall(r'\]\(([^)]+)\)', path.read_text(encoding="utf-8")):
            if not url.startswith(("https://", "http://")):
                assert (path.parent / unquote(url.split("#")[0])).exists(), (path, url)
    print(f"Validated {total} PDF pages, slide archives, exam indexes, guide and HTML links")


if __name__ == "__main__":
    subprocess.run(["python3", str(ROOT / "tools/build.py"), "--check"], check=True)
    validate()
