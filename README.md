# A+ PBQ Trainer (220-1201 Core 1)

A browser-based simulator for the **performance-based questions (PBQs)** on the CompTIA A+ 220-1201 exam. You drag and drop, put steps in order, configure a SOHO router and BIOS, and troubleshoot from a simulated Windows command prompt. Every attempt is scored with partial credit, the same way CompTIA scores PBQs.

There are no dependencies and no build step, and it works offline. Plain HTML, CSS and JavaScript.

## Run it
- Download or clone the repo, then open `index.html` in Chrome, Edge or Firefox.
- Your progress is saved in the browser's localStorage. **Export / Import** on the home page moves it to another device.

## Features
| | |
|---|---|
| **29 original PBQs** | Cover all five 220-1201 domains, with extra focus on topics new to 1201: 6 GHz and channel selection, DHCP reservations, containers vs hypervisors, ingress/egress metering, Mini LED, refresh rate and color gamut, BIOS temperature monitoring, missing RAID arrays, and stylus and MDM issues. Includes a 7-question RAID set: building an array to requirements, choosing levels, mixed-drive capacity, failure analysis, drive replacement and diagnosis |
| **6 interaction types** | Drag & drop matching (single or multi-field, image or diagram based), ordering, categorize into buckets, fill-in / dropdown, configuration simulators, and a command-line simulator |
| **Config sims** | SOHO wireless router hardening, BIOS/UEFI setup, access point channel planning from Wi-Fi analyzer output, static printer IP |
| **CLI labs** | Type `ipconfig`, `ping`, `nslookup` and `tracert` to diagnose APIPA and DNS faults, then answer the questions |
| **Test-centre mode** | Looks and flows like exam day: a plain screen with no titles or hints, Mark for review, a Time remaining countdown, an Item review screen (Unseen / Incomplete / Complete), an end-exam confirmation, and an estimated 100–900 scaled score against the 675 pass mark. You choose 3–6 PBQs at 3–5 minutes each |
| **Exam simulation** | 5 PBQs with a 20-minute timer, flag & skip, a question navigator, and results with per-question review |
| **Results by domain** | Every exam ends with a score per domain and one-click practice for each objective you dropped points on |
| **Spaced repetition** | Every question sits in a Leitner box (1 → 3 → 7 → 16 → 35 days). Anything scored below 70% is due again straight away |
| **Fair scoring** | Every slot, field or position is worth one point. Options and slots are shuffled on each attempt, so you can't memorise positions |
| **Accessible** | Mouse/touch drag, click-to-place, and keyboard (Tab + Enter). Light and dark themes, works on mobile |

## Design notes
- **CompTIA's own description:** A+ PBQs are *simulations*, not virtual machines. They have a reset button, you can skip and revisit them, there's **partial credit**, and more than one valid approach can score ([CompTIA](https://www.comptia.org/en-us/resources/test-policies/exam-development/performance-based-questions-explained/)).
- **Formats:** reported formats are matching, drag and drop, ordering, scenario/config, and command line, so the engine supports all of them.
- **Learning science:** retrieval practice, spacing and interleaving (Dunlosky et al., 2013). That's why domains are mixed and missed items come back sooner.

## Project structure
```
index.html            app shell
app.js                engine: rendering, drag & drop, scoring, spaced repetition, exam mode
styles.css            theme tokens (light/dark), layout
data/original-core1.js   question bank
```

## Adding questions
Push objects onto `window.PBQ_BANK` in any `data/*.js` file, then include that file in `index.html`.
If an optional data file is missing, the browser skips it.
Common fields: `id, source, domain (1-5), objective, type, title, prompt (HTML), explain (HTML)`.
Optional: `exhibit` (HTML), `exhibitTitle`, `image`.

| type | key fields |
|---|---|
| `match` | `tokens` + `slots:[{label, answer, why}]`, or multi-field `pools:{k:{label,tokens}}` + `slots:[{img, drops:[{pool, answer}]}]`. Flags: `fixedSlots`, `fixedTokens`, `reuse` |
| `order` | `items:[{label, why, swatch}]` listed in the correct order, plus optional `positions` labels |
| `categorize` | `buckets:[..]`, `items:[{label, bucket, why}]` |
| `fill` | `blanks:[{label, img, accept, nums, options, show, why}]` |
| `config` | `device`, `sections:[{title, note, fields:[{id, label, kind:'select'\|'text'\|'toggle', options, answer \| check(fn)+solution, default, norm:'mac'\|'nums', why}]}]` |
| `cli` | `commands:[{in:[..] \| re, out}]`, `fallback:{ping:'..{arg}..'}`, `hints`, `questions:[{q, options, answer(index), why}]` |

## Disclaimer
This is an independent study project, not affiliated with or endorsed by CompTIA. CompTIA and A+ are trademarks of CompTIA, Inc. All questions in this repository are original. They are not real exam questions and are not taken from any commercial practice material.

Recommended study resources: [Professor Messer's free A+ training](https://www.professormesser.com/) and the official [CompTIA exam objectives](https://www.comptia.org/en-us/certifications/a/).
