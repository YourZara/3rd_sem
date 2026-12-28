# Study Collection — BCT (IOE WRC), New Course

Personal study collection for **BCT 3rd Semester** (and selected 2nd-sem ECM),
IOE Pashchimanchal Campus (WRC), Pokhara. Organized by subject so each folder is
self-contained.

## Folder layout

| Folder | Contents |
|---|---|
| `Engineering Mathematics III/` | Syllabus, TCC PYQ, official 2081/2082 papers, BCTNotes notes, PQY clean-text papers |
| `Communication English/` | Same mix |
| `Computer Graphics and Visualization/` | Same mix + `Study-site/` (HTML study site) |
| `Foundation of Data Science/` | Same mix |
| `Theory of Computation/` | Same mix |
| `Microprocessors/` | Same mix + `dyna85.html` (8085 trainer) |
| `ECM/` | Electrical Circuits and Machines lecture PPTX/PDF + question papers |
| `PQY/` | Git-backed PYQ archive (site, model answers, clean-text papers) — **do not modify** |
| `Scraper/` | `scrape_bctnotes.py` + docs |
| `index.html` | Browsable index of every file (search + type filter) |

Each subject folder may contain: syllabus PDF, TCC PYQ (Digitalnce), official
question papers (`*_Official-Question-Paper.pdf`), `BCTNotes/` (scraped notes),
and `PQY/` (clean-text PYQ versions).

## Sources

- **TCC Academic Hub** (`~/Desktop/Projects/TCC/`) — BCT new-course PYQs (Digitalnce/NCE) + syllabi for all 6 faculties.
- **Official IOE papers** — 2081 Chaitra, 2082 Chaitra, 2082 Kartik Back, plus ECM 2081/2083.
- **BCTNotes** (`bctnotes.com`) — student-uploaded notes, scraped via `Scraper/scrape_bctnotes.py` using the logged-in Brave session.
- **PQY** (`github.com/YourZara/PQY`) — clean-text PYQs, model answers, study tools.

## Browsing

Open `index.html` (double-click for `file://`, or `python3 -m http.server` in
this folder). It lists every file with search and a file-type filter. Quick links
point to the PQY site, the CG study site, and the DYNA-85 trainer.

## Regenerating the index

The index is a snapshot. After adding files, regenerate it:

```bash
cd /mnt/WindowExternal/Study
python3 - <<'PY'
import os, re, json, datetime
from urllib.parse import quote
ROOT='/mnt/WindowExternal/Study'
def enc(rel): return '/'.join(quote(p, safe='-._~') for p in rel.split('/'))
files=[]
for dp,dns,fns in os.walk(ROOT):
    dns[:]=sorted(d for d in dns if d!='.git')
    for fn in sorted(fns):
        if fn=='index.html' and dp==ROOT: continue
        full=os.path.join(dp,fn); rel=os.path.relpath(full,ROOT); parts=rel.split(os.sep)
        top=parts[0] if len(parts)>1 else '__ROOT__'
        ext=os.path.splitext(fn)[1].lower().lstrip('.') or 'file'
        files.append({'path':'/'.join(parts),'href':enc('/'.join(parts)),'name':fn,'top':top,'sub':'/'.join(parts[1:-1]),'ext':ext,'size':os.path.getsize(full)})
total=sum(f['size'] for f in files); sizestr=f"{total/1048576:.1f} MB"
h=open('index.html',encoding='utf-8').read()
payload=json.dumps(files,ensure_ascii=False).replace('</','<\\\\/')
h2=re.sub(r'const FILES = \\[.*?\\];\\nconst GROUPS', lambda m: 'const FILES = '+payload+';\\nconst GROUPS', h, count=1, flags=re.S)
h2=re.sub(r'Generated [0-9-]+ [0-9:]+ &middot; \\d+ files &middot; [^<]+<', f'Generated {datetime.datetime.now().strftime("%Y-%m-%d %H:%M")} &middot; {len(files)} files &middot; {sizestr}<', h2, count=1)
open('index.html','w',encoding='utf-8').write(h2)
print('updated:', len(files), 'files,', sizestr)
PY
```

## Scraping more BCTNotes subjects

```bash
cd /mnt/WindowExternal/Study/Scraper
python6 scrape_bctnotes.py --list            # all 46 BCT subjects
python6 scrape_bctnotes.py CT201 SH204       # scrape selected (skips existing files)
```

Uses your logged-in Brave session (copied to a temp profile; Brave itself is
untouched). EE 154 (ECM) had no notes on BCTNotes as of 2026-12-28; the
scraper reports "No materials found" and writes nothing.

## Notes

- `PQY/` is a git repository — do not rename/move/delete files inside it;
  use copy (`cp`) when bringing content into subject folders.
- `index.html` is a generated snapshot, not source.

