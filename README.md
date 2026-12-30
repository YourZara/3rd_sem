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
| `index.html` | Browsable public study index (search + type filter) |

Each subject folder may contain: syllabus PDF, TCC PYQ (Digitalnce), official
question papers (`*_Official-Question-Paper.pdf`), `BCTNotes/` (scraped notes),
and `PQY/` (clean-text PYQ versions).

## Sources

- **TCC Academic Hub** (`~/Desktop/Projects/TCC/`) — BCT new-course PYQs (Digitalnce/NCE) + syllabi for all 6 faculties.
- **Official IOE papers** — 2081 Chaitra, 2082 Chaitra, 2082 Kartik Back, plus ECM 2081/2083.
- **BCTNotes** (`bctnotes.com`) — student-uploaded notes.
- **Clean-text PYQs** — available copies are in individual subject folders.

## Browsing

Open `index.html` (double-click for `file://`, or `python3 -m http.server` in
this folder). Search by name, subject, course code or file type. The official
question-paper shortcut filters the list to official papers. The CG study site
and DYNA-85 trainer retain their own links.

Only files published in the seven subject folders and this README are included
in the index. Standalone PQY/scraper folders and untracked local resources are
not published by the index, and no content is copied from another repository.

## Regenerating the index

From the root of this Git checkout, stage only the intended public study-file
changes (including README updates), then run:

```sh
python3 rebuild-index.py
git add index.html
python3 rebuild-index.py --check
```

The dependency-free script reads staged Git metadata for regular files in the
seven public subject folders and this README. It uses the staged byte sizes,
never walks untracked directories, and refuses an unavailable quick link.
Commit the generated snapshot together with the intended study-file changes.

Run the small regression suite with `python3 test-rebuild-index.py`.
