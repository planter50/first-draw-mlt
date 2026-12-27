# First Draw

A free, interactive study guide for the ASCP **Medical Laboratory Technician** exam, **MLT(ASCP)**.

**Open it: https://planter50.github.io/first-draw-mlt/**

- **54 lessons** in nine units, from the order of draw to parasites, in plain English for people who are new to the laboratory.
- **565 written questions**, and **123 question makers** that build new ones every time: gases, dilutions, indices, clotting patterns, blood types and more.
- **Glossary** with 1,016 words, abbreviations and word parts. Tap a dotted word in any lesson to see what it means, save words, or quiz yourself on them.
- **A hands-on bench:** draw the tubes in order, plot quality control, work up an antibody on a full panel, count a differential, read smears, urine sediment, TSI tubes and disk zones, and more.
- **23 bench cases** from the job, **flashcards** with spaced review, and a timed night shift where you decide what to report, phone, check or reject.
- **Practice exam:** 100 questions in 2 hours and 30 minutes, in the same mix of areas as the real exam, or a 50-question version. Flags, a calculator, a review at the end and an estimated score on the 100 to 999 scale.
- Reference pages for normal and critical values, formulas, tubes, Westgard rules, cells, anemias, clotting, blood bank, chemistry, serology, urine, microbiology, media, parasites and memory aids.
- Works offline after the first visit. No sign-up, ads or tracking. Progress stays in your browser.

First Draw is a study aid. It is not connected to or endorsed by ASCP, and it contains no real exam questions. MLT(ASCP) is a mark of the American Society for Clinical Pathology. Facts were checked in December 2026, and sources are listed in the site under Reference. All patients are made up. Do not use the site for the care of patients: at work, follow the procedures and ranges of your own laboratory.

## Android test app

A test build for Android 7 or newer is on the [releases page](https://github.com/planter50/first-draw-mlt/releases/tag/android-test).

## Run it on your computer

There is no build step.

    python3 -m http.server 8000

Then open http://localhost:8000.

## Edit the content

Everything you study is plain text in `data/`.

- `data/lessons/u1.txt` to `u9.txt`: lessons
- `data/questions/q1.txt` to `q12.txt`: questions
- `data/glossary.txt`: `Term [how to say it] :: meaning`
- `data/cards.txt`, `data/cases.txt`, `data/ref.txt`: flashcards, bench cases and reference pages

A question looks like this. The first word is the exam area (`bb` blood bank, `ch` chemistry, `he` hematology, `mi` microbiology, `ua` urine and body fluids, `im` immunology, `lo` laboratory operations) and the level (1 recall, 2 interpret, 3 problem-solving). `=` marks the right answer, `-` a wrong one and `:` the explanation.

    ch2 A patient has Na 140, Cl 100 and HCO3 10 mmol/L. What is the anion gap?
    = 30
    - 50
    - 10
    - 40
    : 140 - (100 + 10) = 30. Normal is 7 to 16.

After a change, run the checks:

    node tests/validate.mjs

Found a mistake? Please [open an issue](https://github.com/planter50/first-draw-mlt/issues/new).

Fonts: Bricolage Grotesque, Public Sans and Spline Sans Mono, under the SIL Open Font License (see `fonts/LICENSES.txt`).
