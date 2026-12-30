# IOE WRC · BCT study desk

[Open the study desk](https://yourzara.github.io/3rd_sem/) · [Search the library](https://yourzara.github.io/3rd_sem/#library) · [Download for offline use](https://github.com/YourZara/3rd_sem/archive/refs/heads/main.zip)

Six Semester 3 subjects and Semester 2 Electrical Circuits and Machines for Computer Engineering at Pashchimanchal Campus, Pokhara. Based on the [IOE Computer Engineering curriculum](https://ioe.tu.edu.np/pages/computer-engineering-curriculum-structure-2635). This is a personal study collection.

## Find your course

Open a subject for the official syllabus, indicative unit marks, paper page numbers and suggested practice. The scan links open the full exam packets.

| Semester | Course | Study guide | Exam scans |
|---|---|---|---|
| 3 | ENSH 201 | [Engineering Mathematics III](Engineering%20Mathematics%20III/README.md) | [4 sittings](Engineering%20Mathematics%20III/Papers/ENSH%20201%20-%20Exam%20scans.pdf) |
| 3 | ENSH 204 | [Communication English](Communication%20English/README.md) | [4 sittings](Communication%20English/Papers/ENSH%20204%20-%20Exam%20scans.pdf) |
| 3 | ENCT 201 | [Computer Graphics and Visualization](Computer%20Graphics%20and%20Visualization/README.md) | [4 sittings](Computer%20Graphics%20and%20Visualization/Papers/ENCT%20201%20-%20Exam%20scans.pdf) |
| 3 | ENCT 202 | [Foundation of Data Science](Foundation%20of%20Data%20Science/README.md) | [4 sittings](Foundation%20of%20Data%20Science/Papers/ENCT%20202%20-%20Exam%20scans.pdf) |
| 3 | ENCT 203 | [Theory of Computation](Theory%20of%20Computation/README.md) | [4 sittings](Theory%20of%20Computation/Papers/ENCT%20203%20-%20Exam%20scans.pdf) |
| 3 | ENEX 201 | [Microprocessors](Microprocessors/README.md) | [4 sittings](Microprocessors/Papers/ENEX%20201%20-%20Exam%20scans.pdf) |
| 2 | ENEE 154 | [Electrical Circuits and Machines](ECM/README.md) | [5 sittings](ECM/Papers/ENEE%20154%20-%20Exam%20scans.pdf) |

## A practical revision routine

1. Open the course and its syllabus. Pick a unit, follow the starting link and write a solution or explanation from memory.
2. Use **Check answer** in the study desk. Each of the 47 units has one original practice question and a worked answer. Tick a unit only when you can explain the steps.
3. Attempt the oldest paper first and reserve the newest for a timed mock. After marking, record the question number, the step you missed and a date to try it again.

For ECM, the [29-page tutorial](ECM/Tutorial%20Sheet-ECM.pdf) covers all nine units. Try the same switching circuit on pages 9 and 14 using different methods. For practical work, try the [8085 trainer](https://yourzara.github.io/3rd_sem/Microprocessors/dyna85.html), [Graphics companion](https://yourzara.github.io/3rd_sem/Computer%20Graphics%20and%20Visualization/Study-site/) and [Data Science lab manual](Foundation%20of%20Data%20Science/Data%20Science%20lab%20manual.pdf).

## Scope and sources

- The syllabus PDFs come from TU. Each subject guide links to the source. Marks are indicative and the actual paper may vary.
- Semester 3 scans cover 2081 Chaitra, 2082 Kartik, 2082 Chaitra and 2083 Kartik. ECM has five sittings from 2081 Ashwin through 2083 Bhadra. These are the sessions available here. Use the printed exam header for details.
- Each course has one primary scan packet. The existing TCC Academic Hub / Digitalnce / NCE scans are retained. Repeated scans and a blank page were removed from the Data Science packet. Selected Semester 3 PQY transcripts remain as searchable alternatives. Check diagrams, notation and question text against the scans.
- BCTNotes attributions remain in the subject folders. Some notes and worked examples follow older chapter numbering. The graphics companion covers units 1–2 and includes historic questions. Data Science lecture decks cover units 1–6. Use the syllabus for Unit 7. Practice prompts supplement these resources.
- [Original collection](https://github.com/YourZara/3rd_sem/tree/15572ba78522cb1857deda2c8470dd7fee8526f6) includes previous filenames, separate scans, overlapping slide versions, BEI papers, [old graphics papers](https://github.com/YourZara/3rd_sem/tree/15572ba78522cb1857deda2c8470dd7fee8526f6/Computer%20Graphics%20and%20Visualization/PYQ) and [older assembly programs and x86 lectures](https://github.com/YourZara/3rd_sem/tree/15572ba78522cb1857deda2c8470dd7fee8526f6/Microprocessors/BCTNotes).

## Offline use

The full collection needs about 1.1 GiB after extraction. On mobile or limited data, use the study desk and open individual resources. For offline study, extract the full ZIP and open `index.html` with the folders intact. Alternatively, run `python3 -m http.server --bind 127.0.0.1` in the extracted folder and open `http://127.0.0.1:8000/`. Office files may need a separate viewer.

Progress stays in browser storage on the current device and origin. Local file storage support varies by browser. Moving the folder, switching to the hosted site or clearing site data may reset your ticks.

## Updating the collection

Stage new materials inside a course folder with Git. Update `tools/courses.py` for changes to units, session page numbers or recommended files. Regenerate the index and course guides from the repository root with Python 3.9 or later.

```sh
python3 tools/build.py
git add catalog.js */README.md
python3 tools/build.py --check
```

The generator checks for duplicate tracked files, missing references, unmatched course folders and invalid marks totals. For additional document and browser checks, use a virtual environment and run the following commands.

```sh
python3 -m pip install pymupdf playwright
python3 -m playwright install chromium
python3 tools/validate.py
python3 tools/test_browser.py
```
