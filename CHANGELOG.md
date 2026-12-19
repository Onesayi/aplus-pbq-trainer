# Changelog

## Unreleased

New: **Full practice exam and multiple choice.**

- *Full practice exam*: 5 PBQs first, then 80 multiple-choice questions in 90 minutes, on the test-centre screen. Multiple choice is drawn by the 220-1201 domain weights and favours new and missed questions. There are also half-length (3 + 40, 45 min) and sprint (2 + 20, 25 min) versions.
- The score report shows an estimated scaled score (each PBQ counts as three multiple-choice questions), PBQ and multiple-choice section scores, time used, and per-domain bars. Review shows every answer with its reason.
- 139 original multiple-choice questions across every objective (`data/mcq-core1.js`), including *Choose two* questions, which score only if every choice is right.
- *Multiple-choice drill*: 25 questions at a time with instant feedback.
- Optional local question packs can add to the pool and are picked by source on the exam setup screen.

New: **RAM and CPU questions.** Six original PBQs, bringing the bank to 35.

- *RAM characteristics* (3.3, drag & drop): DIMM, SO-DIMM, ECC, dual- and quad-channel, virtual memory.
- *DDR4 vs DDR5* (3.3, categorize): pins, voltage, subchannels, the on-module PMIC and starting speeds.
- *Plan three memory upgrades* (3.3, config sim): a dual-channel workstation build that follows the motherboard manual, a matching laptop SO-DIMM, and registered ECC for a server.
- *CPU architecture & security chips* (3.5, drag & drop): x64, x86, ARM, multicore, multithreading, virtualization support, TPM and HSM.
- *Upgrade a CPU* (3.5, ordering): firmware first, ESD, socket alignment, thermal paste and cooler mounting.
- *Diagnose CPU, RAM and motherboard problems* (5.1, drag & drop): POST beeps, memory errors, overheating, CPU fan errors, CMOS battery, swollen capacitors and the 32-bit 4 GB limit.

New: **A detailed project page.**

- README rebuilt with a banner, demo GIF, screenshot gallery, question-bank tables, a scoring flowchart and an architecture diagram.
- `tools/screenshots.py` rebuilds every image in `docs/` from the live app with Playwright and Pillow. It seeds example progress, fixes the shuffle seed so the images are reproducible, and blocks any optional question pack so only original questions are captured.
- Added a source-available `LICENSE`, this changelog, and issue templates for bugs and question requests.

## 2026-12 · Landing page

- A new home hero: an animated circuit-board illustration (CPU, server, cloud, router, laptop with a command prompt, phone and RAID stack) drawn as inline SVG, with data flowing along the traces.
- Headline, two calls to action (test-centre exam, smart practice) and progress stats sit on a circuit-pattern background.
- One column under 900 px wide; the illustration hides on small phones. Animation stops for *reduce motion*.

## 2026-12 · Test-centre mode

- An exam-day mode: plain light screen, system font, no titles, tags, hints, feedback or animation.
- Mark for review, Question X of Y, Time remaining, Item review (Unseen / Incomplete / Complete), Review marked / Review incomplete, and an end-exam confirmation that warns about anything left.
- Score report with an estimated 100–900 scaled score against the 675 pass mark.
- Choose 3–6 PBQs at 3–5 minutes each; the choice is remembered.
- Every exam (both modes) now ends with a score per domain and a **Practise** button for each objective that lost points. Domain bars average per question, so they agree with the overall score.

## 2026-12 · Micro-interactions

- Tokens lift when picked up; valid drop zones light up and invalid ones dim.
- Wrong-pool drops shake and give a short vibration on phones. Tokens glide into place (FLIP via the Web Animations API), and glide back when dropped on nothing.
- On Check, slots and fields pop in with a ✓ or ✕ badge, staggered.
- Questions slide in from the direction you're moving; swipe left and right on a phone.
- Everything is skipped when the device asks for reduced motion.

## 2026-12 · RAID set

- Six new RAID PBQs: Build a RAID array to requirements (config sim), Choose the RAID level, RAID capacity with mixed drives, Which failures destroy the array?, Replace a failed RAID 5 drive, and Diagnose the RAID problem.

## 2026-11 · First release

- 23 original PBQs across all five 220-1201 domains.
- Six question types: drag & drop matching, ordering, categorize, fill-in / dropdown, configuration sims and a command-line emulator.
- Partial credit, shuffling, Leitner spaced repetition, smart practice, a 20-minute exam simulation, light and dark themes, and Export / Import of progress.
