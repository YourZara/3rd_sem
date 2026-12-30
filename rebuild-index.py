#!/usr/bin/env python3
"""Rebuild the public study index from staged, tracked Git blobs only."""
import argparse
import json
import re
import subprocess
from pathlib import Path, PurePosixPath
from urllib.parse import quote

SUBJECTS = {
    "Engineering Mathematics III", "Communication English",
    "Computer Graphics and Visualization", "Foundation of Data Science",
    "Theory of Computation", "Microprocessors", "ECM",
}

def catalog(blobs):
    result = []
    for path, size in sorted(blobs.items()):
        parts = path.split("/")
        if path != "README.md" and not (
            len(parts) > 1 and parts[0] in SUBJECTS and
            all(not p.startswith(".") for p in parts)
        ):
            continue
        name = parts[-1]
        result.append(dict(path=path, href="/".join(quote(p, safe="-._~") for p in parts),
                           name=name, top=parts[0] if len(parts)>1 else "__ROOT__",
                           sub="/".join(parts[1:-1]), ext=PurePosixPath(name).suffix.lower().lstrip(".") or "file",
                           size=size))
    return result

def staged_blobs(root):
    raw = subprocess.check_output(["git", "ls-files", "--stage", "-z"], cwd=root)
    records = {}
    for item in raw.split(b"\0"):
        if not item:
            continue
        meta, path = item.split(b"\t", 1)
        mode, sha, stage = meta.decode("ascii").split()
        if stage != "0":
            raise ValueError("Resolve index conflicts before building")
        if mode in ("100644", "100755"):
            records[path.decode("utf-8")] = sha
    if not records:
        raise ValueError("No tracked blobs found")
    lines = subprocess.check_output(
        ["git", "cat-file", "--batch-check=%(objecttype) %(objectsize)"], cwd=root,
        input=("\n".join(records.values())+"\n").encode("ascii")).decode("ascii").splitlines()
    if len(lines) != len(records):
        raise ValueError("Incomplete Git metadata")
    sizes = {}
    for path, line in zip(records, lines):
        objtype, size = line.split()
        if objtype != "blob":
            raise ValueError("Expected blob: " + path)
        sizes[path] = int(size)
    return sizes

def rebuild(html, blobs):
    files = catalog(blobs)
    if not files:
        raise ValueError("No public study files found")
    groups_match = re.search(r"^const GROUPS = (\[.*\]);$", html, re.M)
    if not groups_match:
        raise ValueError("Missing GROUPS")
    groups = json.loads(groups_match.group(1))
    if {g["key"] for g in groups} != SUBJECTS | {"__ROOT__"}:
        raise ValueError("Unexpected subject groups")
    for href in re.findall(r'<a href="([^"]+)"[^>]*>[^<]+</a>', html.split("<script>")[0]):
        from urllib.parse import unquote
        if unquote(href) not in {f["path"] for f in files}:
            raise ValueError("Unavailable quick link: " + href)
    payload = json.dumps(files, ensure_ascii=False).replace("<", "\\u003c")
    out, count = re.subn(r"^const FILES = \[.*\];$", lambda _: "const FILES = "+payload+";", html, flags=re.M)
    if count != 1:
        raise ValueError("Expected exactly one FILES manifest")
    return out

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the committed manifest is stale")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    path = root / "index.html"
    original = path.read_text(encoding="utf-8")
    try:
        updated = rebuild(original, staged_blobs(root))
    except (ValueError, subprocess.CalledProcessError) as exc:
        parser.exit(1, str(exc)+"\n")
    if args.check:
        if updated != original:
            parser.exit(1, "Stale manifest; run python3 rebuild-index.py after staging study files.\n")
        print("Public manifest matches staged Git files.")
    else:
        path.write_text(updated, encoding="utf-8")
        print("Rebuilt public manifest from staged Git files.")

if __name__ == "__main__":
    main()
