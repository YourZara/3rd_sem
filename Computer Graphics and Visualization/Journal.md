# Journal

## 2026-12-13 — Unit 1 study companion (index + unit1)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-13 | Unit 1 companion | `index.html` | Book/course homepage: unit roadmap, chapter mapping, exam weight, sources, dark mode | ~+480 | ~-0 |
| 2026-12-13 | Unit 1 companion | `unit1.html` | Full Unit 1 notes, 12 solved numericals, real PYQs (new + old syllabus) with model answers, formula sheet, revision checklist | ~+1782 | ~-0 |
| 2026-12-13 | Reorganise | `Study-site/index.html`, `Study-site/unit1.html` | Moved both pages into `Study-site/` (relative links verified after the move) | n/a | n/a |

Notes: no git repository in this folder, so counts are approximate (`wc -l`). No source PDFs/PPTX were modified.

## 2026-12-13 — Unit 2 study companion (raster graphics and algorithms)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-13 | Unit 2 companion | `Study-site/unit2.html` | Full Unit 2 notes (2.1–2.11), 10 verified traces + 5-problem practice set, new- and old-syllabus PYQs with model answers, cheatsheet, one-liners, mistakes, revision checklist | ~+1722 | ~-0 |
| 2026-12-13 | Link Unit 2 | `Study-site/index.html` | Roadmap row was "Queued": now a link, badge Ready; hero CTA now opens Unit 2; syllabus table row marked Written; nav gains a Unit 2 link | ~+9 | ~-8 |
| 2026-12-13 | Link Unit 2 | `Study-site/unit1.html` | Top nav gains a Unit 2 link; TOC collapses by default under 760 px so a phone reaches the content in one tap | ~+11 | ~-0 |
| 2026-12-13 | Layout fixes | `Study-site/unit2.html` | Grid tables no longer force a 520 px min-width and clip their last column; TOC collapses under 760 px | ~+10 | ~-1 |

Notes: every numeric trace in `unit2.html` (DDA, Bresenham, midpoint circle/ellipse, scan-line spans, Cohen–Sutherland, Liang–Barsky) was computed with Python before publication. Both files HTML-validated (0 unclosed tags, 0 missing anchors) and all inline JS passed `node --check`.

## 2026-12-13 — Past-paper archive (PYQ folder)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-13 | PYQ archive | `PYQ/ENCT-201_new-syllabus_2082-Kartik_2081-Chaitra.pdf` | Both publicly archived ENCT 201 papers (p1 2082 Kartik Back, p2 2081 Chaitra Regular); byte-identical copy, MD5-verified | n/a | n/a |
| 2026-12-13 | PYQ archive | `PYQ/Computer-Graphics_old-syllabus_2067-2083_26p.pdf` | Old-course collection, 13 papers 2083 Baishakh → 2067 Mangsir; MD5-verified copy | n/a | n/a |
| 2026-12-13 | PYQ archive | `PYQ/README.md` | Contents, source links, page map, and scan-quality caveats (incl. fragments that would not open, 2080 Bhadra Q3 radius) | ~+74 | ~-0 |

Notes: a second download of the old collection (`old_drive.pdf`, 8.6 MB) arrived truncated ("Couldn't find trailer dictionary") and was discarded, not archived. The 2083 Baishakh Q3(b) digit read as `-2` at low resolution was re-checked against the same question on p.15 of the collection and against OCR (`P1(-5,3)` in both); the value in `unit2.html` stands.

## 2026-12-20 — Ellipse presentation (mid-point ellipse algorithm)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-20 | Ellipse deck | `Presentation/Ellipse.pptx` | 15-slide deck in the existing deck's style (white slides, Times New Roman, bold centred title, bullets, green-bordered code/figure boxes): definition, symmetry, ellipse expression/derivation (f, p1, p2), two regions, full algorithm, worked 8 × 6 trace (region 1, region 2, 40 pixels), C graphics.h program, summary table, assignment | n/a | n/a |

Notes: deck rebuilt with OOXML over the existing template parts; rendered via LibreOffice to 15 PDF pages and inspected. All 7 figures generated from the verified trace; all 40 pixels, p1/p2 values and region boundary checked against `Study-site/unit2.html` (N7). Package XML parsed, all relationship targets present. No existing source files modified.

## 2026-12-20 — Presentation README (speech transcript + actions)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-20 | Class script | `Presentation/README.md` | Slide-by-slide spoken transcript for all 15 Ellipse slides, physical action cues, board-work plan, 13 viva Q&A, before/during/after action checklists, failure fallbacks and one-page cheat card | ~+529 | ~-0 |

Notes: no class audio/video was present in the folder, so the README documents the word-for-word presenter script (not a transcription of a recording). Every value quoted in the script was cross-checked against the deck and `unit2.html` trace N7.

## 2026-12-20 — Remove assignment slide from submission copy

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-20 | Remove last page | `Presentation/Ellipse.pptx` | Dropped the Assignment slide (15 → 14 slides) so the submitted deck ends at Summary: Key Formulas | n/a | n/a |
| 2026-12-20 | Re-export | `Presentation/Ellipse.pdf` | Regenerated from the 14-slide deck via LibreOffice; page 14 = Summary, no "assignment" text anywhere | n/a | n/a |
| 2026-12-20 | Sync script | `Presentation/README.md` | Updated to 14 slides: removed slide 15 transcript, moved closing to slide 14, adjusted timing/checklists (~+? / ~-?) | ~+3 | ~-17 |

Notes: verified PPTX slide IDs = 14, PDF pages = 14, pdftotext finds 0 occurrences of "assignment", and page 14 renders as the summary table.

## 2026-12-20 — Ellipse presentation, alternate version for sharing (rx = 10, ry = 6)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-20 | Alternate deck | `Presentation/Ellipse-v2.pptx` | New 14-slide deck, visually distinct from `Ellipse.pptx`: Arial + teal/amber theme, left-aligned accented titles, dark code panels, new diagrams, different wording, worked example rx = 10, ry = 6 (13 quadrant pixels, 48 total), restructured C program with three sample calls, no Assignment slide | n/a | n/a |
| 2026-12-20 | Export | `Presentation/Ellipse-v2.pdf` | 14-page PDF rendered from `Ellipse-v2.pptx` via LibreOffice | n/a | n/a |

Notes: trace for rx = 10, ry = 6 recomputed independently (p1: −539, −431, −251, 1, −675, −279, 189, −71, 541, 625; switch at (9, 3) since 648 ≥ 600; p2 = 49 → (9, 2) −251 → (10, 1) 369 → (10, 0) 469; 13 quadrant points, 48 pixels) and figures checked against it. Package: zip test clean, 62 XML/rels parts parse, no missing relationship targets, 14 slide IDs, 7 new `v2_*` media, no empty text bodies. PDF has 14 pages and 0 occurrences of "assignment". All 14 slides rendered and inspected. Original `Ellipse.pptx`, `Ellipse.pdf` and `README.md` untouched.
