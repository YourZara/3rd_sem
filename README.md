# WRC Study Desk · BCT Semester 3

[Open the study desk](https://yourzara.github.io/3rd_sem/) · [Library](https://yourzara.github.io/3rd_sem/#library) · [Past papers](https://yourzara.github.io/3rd_sem/#papers) · [Practice](https://yourzara.github.io/3rd_sem/#practice)

A student collection for Computer Engineering at IOE Pashchimanchal Campus, Pokhara. The six subjects follow the [IOE Year II, Part I curriculum](https://ioe.tu.edu.np/pages/computer-engineering-curriculum-structure-2635).

| Course | Subject guide | Units | Exam scans |
|---|---|---:|---|
| ENSH 201 | [Engineering Mathematics III](Engineering%20Mathematics%20III/README.md) | 5 | [4 papers](Engineering%20Mathematics%20III/Papers/ENSH%20201%20-%20Exam%20scans.pdf) |
| ENSH 204 | [Communication English](Communication%20English/README.md) | 6 | [4 papers](Communication%20English/Papers/ENSH%20204%20-%20Exam%20scans.pdf) |
| ENCT 201 | [Computer Graphics and Visualization](Computer%20Graphics%20and%20Visualization/README.md) | 8 | [4 papers](Computer%20Graphics%20and%20Visualization/Papers/ENCT%20201%20-%20Exam%20scans.pdf) |
| ENCT 202 | [Foundation of Data Science](Foundation%20of%20Data%20Science/README.md) | 7 | [4 papers](Foundation%20of%20Data%20Science/Papers/ENCT%20202%20-%20Exam%20scans.pdf) |
| ENCT 203 | [Theory of Computation](Theory%20of%20Computation/README.md) | 6 | [4 papers](Theory%20of%20Computation/Papers/ENCT%20203%20-%20Exam%20scans.pdf) |
| ENEX 201 | [Microprocessors](Microprocessors/README.md) | 6 | [4 papers](Microprocessors/Papers/ENEX%20201%20-%20Exam%20scans.pdf) |

## Study and revise

- Press `/` to search for a topic, subject code or sitting. Try [Fourier](https://yourzara.github.io/3rd_sem/#library?q=Fourier) or [8085](https://yourzara.github.io/3rd_sem/#library?q=8085).
- Open a unit for a starting resource and a worked question. Mark it reviewed when you can explain the answer. Use Practice to shuffle all 38 questions or work through one course.
- Each exam packet covers 2081 Chaitra, 2082 Kartik, 2082 Chaitra and 2083 Kartik. Use the displayed page number if your PDF viewer ignores page links. Check selected transcripts against the scans. Marks by unit are indicative.
- Try the [DYNA-85 trainer](https://yourzara.github.io/3rd_sem/Microprocessors/dyna85.html), [Graphics lessons for Units 1 and 2](https://yourzara.github.io/3rd_sem/Computer%20Graphics%20and%20Visualization/Study-site/), [ellipse presentations](https://yourzara.github.io/3rd_sem/Computer%20Graphics%20and%20Visualization/Presentation/) and [Data Science lab manual](Foundation%20of%20Data%20Science/Data%20Science%20lab%20manual.pdf).

## Offline use

For exam revision without the full collection, open [Past papers](https://yourzara.github.io/3rd_sem/#papers) and choose a subject. Download its syllabus, original four-sitting scan packet and selected transcripts individually (18 PDFs across all six subjects, 27.33 MiB as of January 1, 2027). The page shows current catalogue sizes; transcripts are partial, so keep the original scans for timed practice. This is a PDF shortlist, not an offline copy of the Study Desk.

[Download the ZIP](https://github.com/YourZara/3rd_sem/archive/refs/heads/main.zip), extract it and open `index.html` with the folders intact. Allow about 885 MiB after extraction. You can also run `python3 -m http.server --bind 127.0.0.1` here and open [localhost](http://127.0.0.1:8000/). On limited data, use the hosted library and check file sizes before opening large books.

Bookmarks save links. They do not download files. Bookmarks, theme and progress stay in this browser and may differ across devices, the hosted site and local copies. Clearing site data removes them.

[Sources and earlier material](SOURCES.md) includes the previous Semester 2 folder and additional reference notes.

## Maintain the collection

Put materials in the subject folder under Books, Notes, Slides, Examples or Papers as appropriate. Stage new files with Git. Edit `tools/courses.py` for topic links, questions or paper pages. Rebuild the catalogue and subject guides with Python 3.9 or later.

```sh
python3 tools/build.py
git add catalog.js */README.md
python3 tools/build.py --check
```

For document and browser checks, use a virtual environment and run the following commands.

```sh
python3 -m pip install pymupdf playwright
python3 -m playwright install chromium
python3 tools/validate.py
python3 tools/test_browser.py
```
