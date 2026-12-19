<div align="center">

<img src="docs/banner.png" alt="A+ PBQ Trainer: master the hands-on questions before exam day" width="100%">

# A+ PBQ Trainer · CompTIA 220-1201 (Core 1)

**Practise the performance-based questions in your browser.** Drag and drop, put steps in order, harden a SOHO router, set up a BIOS, build a RAID array and troubleshoot from a working command prompt. Every attempt is scored with partial credit, the way CompTIA scores PBQs.

[![Live demo](https://img.shields.io/badge/▶_live_demo-practise_now-e11d48?style=for-the-badge)](https://onesayi.github.io/aplus-pbq-trainer/)
[![Test-centre mode](https://img.shields.io/badge/exam_day-test--centre_mode-1e3a8a?style=for-the-badge)](https://onesayi.github.io/aplus-pbq-trainer/)

![Vanilla JS](https://img.shields.io/badge/vanilla-JavaScript-f7df1e?logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
![No build step](https://img.shields.io/badge/build_step-none-blue)
![Works offline](https://img.shields.io/badge/works-offline-0e7490)
![Responsive](https://img.shields.io/badge/mobile-responsive-8a5cf6)
![Dark mode](https://img.shields.io/badge/theme-light_%2F_dark-111827)
![License](https://img.shields.io/badge/license-source--available-orange)

[Features](#-features) · [Question types](#-six-question-types) · [Test-centre mode](#-test-centre-mode) · [Screenshots](#-screenshots) · [Question bank](#-question-bank) · [How scoring works](#-how-scoring-works) · [Run it](#-run-it-locally) · [Architecture](#-architecture) · [Roadmap](#-roadmap)

</div>

---

<p align="center"><img src="docs/demo.gif" alt="Demo: dragging RAID levels onto six systems, checking the answer and scoring 6/6" width="88%"></p>

## Why this exists

The PBQs are the hardest part of the A+ exam to study for. They come first, they eat the clock, and most practice material only offers multiple choice. Reading about RAID 6 is not the same as being handed six blank drives and a list of requirements.

CompTIA describes its PBQs as **simulations, not virtual machines**: they have a reset button, you can skip and come back, there's **partial credit**, and more than one valid approach can score ([source](https://www.comptia.org/en-us/resources/test-policies/exam-development/performance-based-questions-explained/)). The reported formats are matching, drag and drop, ordering, configuration scenarios and command line.

**A+ PBQ Trainer** builds all of those formats in plain HTML, CSS and JavaScript, then adds what a textbook can't: instant per-item feedback, spaced repetition that brings weak topics back sooner, and a test-centre mode that looks and behaves like exam day.

I built it to prepare for my own A+ exam, and I use it to tutor students working toward their first IT support role.

## ✨ Features

| | |
|---|---|
| 🧩 **35 original PBQs** | All five 220-1201 domains, with extra weight on topics new to 1201: 6 GHz and channel planning, DHCP reservations, containers vs hypervisors, Mini LED, refresh rate and colour gamut, BIOS temperature monitoring, missing RAID arrays, stylus and MDM issues |
| 🧠 **RAM & CPU set** | DIMM vs SO-DIMM, ECC and channel modes, DDR4 vs DDR5, a three-machine memory upgrade sim, CPU architecture with TPM and HSM, a step-by-step CPU upgrade, and diagnosing CPU, RAM and motherboard faults |
| 💽 **7-question RAID set** | Build an array to requirements, choose levels, mixed-drive capacity, which failures destroy the array, replace a failed drive in order, and diagnose controller problems |
| 🖥️ **Configuration sims** | A tabbed SOHO router admin page, a BIOS/UEFI setup utility, a RAID controller utility, a memory upgrade parts order, an access point with Wi-Fi analyzer output, and a printer's IPv4 settings |
| ⌨️ **Command-line labs** | Type `ipconfig`, `ping`, `nslookup` and `tracert` into a simulated Windows prompt, read the output, then answer the diagnosis questions |
| 📝 **Full practice exam** | Built like the real thing: 5 PBQs first, then 80 multiple-choice questions in 90 minutes, drawn by the official domain weights (13 / 23 / 25 / 11 / 28%). Includes *Choose two* questions, Mark for review, Item review, and an estimated 100–900 scaled score with PBQ, multiple-choice and per-domain breakdowns. Half-length (45 min) and sprint (25 min) versions too |
| ✔️ **139 original multiple-choice questions** | Every objective, with the reason behind each answer. A **multiple-choice drill** serves 25 at a time, weighted toward new and missed questions |
| 🏛️ **Test-centre mode** | A plain exam-day screen with no titles or hints, Mark for review, Time remaining, Item review (Unseen / Incomplete / Complete), an end-exam confirmation and an estimated 100–900 scaled score against the 675 pass mark |
| ⏱️ **Exam simulation** | 5 PBQs, a 20-minute timer, flag and skip, a question navigator, and results with per-question review |
| 📊 **Results by domain** | Every exam ends with a score per domain and a one-click **Practise** button for each objective you dropped points on |
| 🔁 **Spaced repetition** | Every question sits in a Leitner box (1 → 3 → 7 → 16 → 35 days). Anything under 70% is due again straight away |
| 🎯 **Smart practice** | 10 PBQs weighted toward new, weak and overdue questions, spread across domains so you aren't drilled on one topic |
| ✅ **Fair scoring** | Every slot, field or position is worth one point. Tokens and slots are shuffled each attempt, so you can't memorise positions |
| 🪄 **Micro-interactions** | Tokens lift when picked up, valid drop zones light up, wrong drops shake, items glide into place and marks pop in on Check. All motion respects *reduce motion* and is switched off in test-centre mode |
| ♿ **Accessible** | Mouse and touch drag, click-to-place, and keyboard (Tab + Enter). Light and dark themes, swipe between questions on a phone |
| 💾 **Private by default** | Progress lives in your browser's localStorage. No account, no server, no tracking. **Export / Import** moves it between devices |

## 🧩 Six question types

| Type | What you do | Example |
|---|---|---|
| **Drag & drop matching** | Drag answers into slots. Some use several answer pools per slot or a labelled diagram, and some let you reuse a token | *Choose the RAID level*, *Build the SOHO network diagram* |
| **Ordering** | Put the steps of a process in order | *Laser printing process*, *Upgrade a CPU* |
| **Categorize** | Sort items into buckets | *Hypervisors vs containers*, *Which failures destroy the array?* |
| **Fill-in / dropdown** | Type a value or pick from a list | *Port number drill*, *RAID capacity with mixed drives* |
| **Configuration sim** | Work through a device's settings pages to meet every requirement | *Secure a SOHO wireless router*, *Configure BIOS/UEFI* |
| **Command line** | Investigate with real commands, then answer questions on what you found | *CLI: No network access after a desk move* |

## 🏛️ Test-centre mode

Exam-day nerves come from the unfamiliar, so this mode copies the *feel* of the real thing as closely as a browser can:

- A plain light screen, a system font, square buttons and **no animation**.
- No titles, objective tags, hints or feedback until you end the exam.
- **Mark for review**, a **Question X of Y** counter and a **Time remaining** countdown in the top bar.
- **Item review** lists every question as *Unseen*, *Incomplete* or *Complete*, with shortcuts to review marked or incomplete items.
- **End exam** asks for confirmation and warns you about anything incomplete or marked.
- The score report shows an **estimated scaled score** (100 + 800 × raw %) against the **675** pass mark, your score per domain, and a **Practise** button for each objective you missed.

You choose 3–6 PBQs at 3–5 minutes each (default: 5 PBQs × 4 minutes). CompTIA doesn't publish its scaling or PBQ weighting, so the scaled score is a guide, not a prediction.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/test-centre-start.png" alt="Test-centre start screen with exam rules and length settings"></td>
    <td width="50%"><img src="docs/screenshots/test-centre-question.png" alt="Test-centre question with Mark for review ticked and the timer running"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Start screen.</b> The rules, then pick the number of PBQs and time per PBQ.</sub></td>
    <td align="center"><sub><b>A question.</b> No title or hints. Question 2 is marked for review.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/test-centre-end.png" alt="Item review with Unseen, Incomplete and Complete statuses and the end-exam confirmation"></td>
    <td><img src="docs/screenshots/score-report.png" alt="Score report: 780 out of 900, pass, with per-domain bars and a Practise 5.2 button"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Item review.</b> End exam warns that one question is incomplete and one is marked.</sub></td>
    <td align="center"><sub><b>Score report.</b> 780/900 scaled, per-domain bars, and one click to practise objective 5.2.</sub></td>
  </tr>
</table>

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-light.png" alt="Home page in light mode: circuit-board hero, study modes and mastery by domain"></td>
    <td width="50%"><img src="docs/screenshots/home-dark.png" alt="Home page in dark mode"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Home.</b> Progress at a glance, study modes and mastery by exam domain.</sub></td>
    <td align="center"><sub><b>Dark mode.</b> Every screen has a light and dark theme.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/drag-drop.png" alt="Dragging RAID 6 onto the Records server slot"></td>
    <td><img src="docs/screenshots/feedback-dark.png" alt="Partial credit: 3 of 5 correct, with ticks, crosses and the correct answers shown"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Drag and drop.</b> The token lifts and the slot under it lights up.</sub></td>
    <td align="center"><sub><b>Partial credit.</b> 3/5, with the correct answer and the reason under each miss.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/router-config-dark.png" alt="SOHO router admin page with nine requirements and a DHCP client list"></td>
    <td><img src="docs/screenshots/raid-config.png" alt="RAID controller utility: RAID 6 with 5 member drives and a hot spare, scored 4/4"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Router config sim.</b> Nine requirements across six settings pages.</sub></td>
    <td align="center"><sub><b>RAID controller sim.</b> Build a virtual disk that meets every requirement.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/cli-apipa.png" alt="Command prompt showing ipconfig, ping 127.0.0.1 and a failed ipconfig /renew"></td>
    <td><img src="docs/screenshots/ordering.png" alt="Laser printing order question scored 4 of 7 with corrections"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>CLI lab.</b> An APIPA address and a DHCP timeout. What's the next step?</sub></td>
    <td align="center"><sub><b>Ordering.</b> Each position is marked, so 4/7 still earns points.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/ram-config.png" alt="Memory upgrade sim: the slot choice is marked wrong with the correct slots and reason shown"></td>
    <td><img src="docs/screenshots/cpu-match-dark.png" alt="Matching CPU architecture terms such as x64, ARM and multithreading"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>RAM upgrade sim.</b> Both modules on channel A runs single-channel, so the manual's slots win.</sub></td>
    <td align="center"><sub><b>CPU architecture.</b> x64, ARM, multithreading, virtualization, TPM and HSM.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/categorize-dark.png" alt="Categorize RAID failure scenarios into Data lost and Array survives"></td>
    <td><img src="docs/screenshots/mobile.png" alt="The trainer on two phones: home page and a categorize question"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Categorize.</b> Which failures does a 4-drive RAID 10 survive?</sub></td>
    <td align="center"><sub><b>On a phone.</b> Tap to place, swipe between questions.</sub></td>
  </tr>
</table>

## 📚 Question bank

35 original questions, mapped to the official 220-1201 objectives.

| Domain | Exam weight | PBQs | Questions |
|---|:---:|:---:|---|
| **1.0 Mobile Devices** | 13% | 1 | Mobile connectivity & management |
| **2.0 Networking** | 23% | 7 | Port number drill · Classify IPv4 addresses · Assign a static IP to a printer · Secure a SOHO wireless router · Wireless channel selection · Wi-Fi frequency bands · Build the SOHO network diagram |
| **3.0 Hardware** | 25% | 16 | Display technologies & specs · Copper vs coax vs fiber · RAM characteristics · DDR4 vs DDR5 · Plan three memory upgrades · RAID minimums & usable capacity · Build a RAID array to requirements · Choose the RAID level · RAID capacity with mixed drives · Which failures destroy the array? · Power & motherboard connectors · CPU architecture & security chips · Upgrade a CPU · Configure BIOS/UEFI for a new workstation · Laser printing process · Printer maintenance by type |
| **4.0 Virtualization & Cloud** | 11% | 2 | Hypervisors vs containers · Cloud models & characteristics |
| **5.0 HW & Network Troubleshooting** | 28% | 9 | Troubleshooting methodology · Diagnose CPU, RAM and motherboard problems · Storage & RAID troubleshooting · Replace a failed RAID 5 drive · Diagnose the RAID problem · Mobile device troubleshooting · Network symptoms to causes · CLI: No network access after a desk move · CLI: Websites won't load |

| Type | Count |
|---|:---:|
| Drag & drop matching | 13 |
| Categorize | 7 |
| Configuration sim | 6 |
| Ordering | 4 |
| Fill-in / dropdown | 3 |
| Command line | 2 |

## 🧮 How scoring works

```mermaid
flowchart LR
    A[Check answer] --> B[One point per slot,<br/>field or position]
    B --> C{Score}
    C -->|100%| D[Move up a Leitner box<br/>due in 1 → 3 → 7 → 16 → 35 days]
    C -->|70–99%| E[Keep the box<br/>due on its normal date]
    C -->|under 70%| F[Back to box 1<br/>due again now]
    D --> G[(localStorage)]
    E --> G
    F --> G
    G --> H[Smart practice weights<br/>new, weak and due PBQs]
```

| Rule | Detail |
|---|---|
| **Partial credit** | Every slot, blank, setting or position is worth one point. 7/9 scores 78%, not zero |
| **Shuffling** | Tokens, slots and options are shuffled on every attempt, so you learn the content, not the layout |
| **Flexible answers** | Fill-ins accept equivalent forms (case, spacing, MAC address separators, number order). Some config fields are checked by a rule rather than one fixed value, so any valid answer scores |
| **Mastered** | A question in box 3 or higher: three perfect attempts, with none under 70% in between |
| **Weak** | Last attempt under 70% |
| **Smart practice** | New questions weigh 3, box 1 weighs 4, box 2 weighs 2.5, box 3 weighs 1.5, higher weighs 1; overdue ×1.5. Each extra pick from the same domain makes that domain less likely, so a session mixes topics |
| **Scaled score** | Test-centre mode maps the raw percentage onto 100–900 (100 + 800 × raw). 675 is the 220-1201 pass mark |

## 🚀 Run it locally

There's nothing to install.

```powershell
git clone https://github.com/Onesayi/aplus-pbq-trainer.git
cd aplus-pbq-trainer
start index.html        # or just double-click index.html
```

It runs from `file://` in Chrome, Edge or Firefox. If you'd rather serve it:

```powershell
python -m http.server 8000   # then open http://localhost:8000
```

**Deploy:** the live demo is GitHub Pages serving the `main` branch as-is. Any static host works.

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Data["data/*.js"]
        Q[original-core1.js<br/>35 PBQs] --> BANK[(window.PBQ_BANK)]
        OPT[optional extra packs] -.-> BANK
    end
    BANK --> N[normalize<br/>defaults, shuffles, ids]
    N --> R[render<br/>home · question · review · results]
    R --> UI[DOM]
    UI -->|drag, click, type, keys| H[event handlers]
    H --> S[score<br/>partial credit]
    S --> L[record<br/>Leitner box + due date]
    L --> ST[(localStorage)]
    ST --> R
```

```
index.html                 app shell; loads the data files, then app.js
app.js                     the engine: rendering, drag & drop, CLI emulator, scoring,
                           spaced repetition, exam and test-centre modes, motion
styles.css                 light/dark theme tokens, layout, micro-interactions,
                           test-centre theme, landing page
data/original-core1.js     the question bank
img/                       diagram images used by questions
docs/                      README banner, demo GIF and screenshots
tools/screenshots.py       regenerates every image in docs/
```

**Design decisions**

- **No framework, no build.** One HTML file, one engine, one stylesheet. It opens straight from disk or a USB stick, and there's nothing to update or break.
- **Questions are data.** Each PBQ is a plain object in `window.PBQ_BANK`. The engine knows six types; a new question never needs new code.
- **One drag system for every input.** Pointer events cover mouse, pen and touch; click-to-place and Tab + Enter use the same code path, so keyboard users get every question type.
- **Motion with a purpose.** FLIP animations (Web Animations API) show *where* a token went, and a shake shows *why* a drop was refused. It's all skipped for *reduce motion* and in test-centre mode, where the real exam has none.
- **Optional data packs fail soft.** Extra question files can be listed in `index.html`; if one is missing, the browser skips it and the app still loads.

## ➕ Adding questions

Push objects onto `window.PBQ_BANK` in any `data/*.js` file, then include that file in `index.html`.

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

Have an idea for a PBQ? [Open a question request](../../issues/new?template=question_request.md).

## 🧠 Skills demonstrated

| Area | Where it shows |
|---|---|
| **CompTIA A+ content** | 35 scenario questions across all five Core 1 domains, written against the 220-1201 objectives, each with a reason for every answer |
| **Instructional design** | Retrieval practice, spacing and interleaving (Dunlosky et al., 2013), partial credit, and feedback that explains *why* |
| **Front-end engineering** | A dependency-free SPA: state, rendering, pointer-event drag and drop, a command-line emulator, timers, import/export |
| **UX and accessibility** | Keyboard and touch support, light/dark themes, reduced-motion support, a separate exam-day mode |
| **Tooling** | A Playwright + Pillow script that rebuilds every screenshot and the demo GIF from the live app |

## 🗺️ Roadmap

- [x] Six PBQ formats, including config sims and a CLI emulator
- [x] Partial credit, spaced repetition and smart practice
- [x] RAID scenario set
- [x] RAM and CPU set
- [x] Micro-interactions
- [x] Test-centre mode with an estimated scaled score
- [x] Results by domain with one-click practice
- [x] Full practice exam: PBQs plus multiple choice, 90 minutes
- [ ] More Domain 1 (mobile) and Domain 4 (cloud) PBQs
- [ ] Core 2 (220-1202): Windows settings, command line, security and operational procedures
- [ ] Installable offline app (PWA)
- [ ] Screen-reader announcements for drops and marks

## 🖼️ Regenerating screenshots

```powershell
pip install playwright pillow
python tools/screenshots.py              # everything
python tools/screenshots.py tc demo      # just the test-centre shots and the GIF
```

The script serves the repo locally, drives it with your installed Edge or Chrome, seeds some example progress, and fills in answers from the question bank. Shuffles use a fixed seed, so the images come out the same every time.

## ⚖️ Disclaimer

This is an independent study project, not affiliated with or endorsed by CompTIA. CompTIA and A+ are trademarks of CompTIA, Inc. Every question in this repository is original. None are real exam questions, and none are taken from commercial practice material.

Recommended study resources: [Professor Messer's free A+ training](https://www.professormesser.com/) and the official [CompTIA exam objectives](https://www.comptia.org/en-us/certifications/a/).

## 📄 License

Source-available. You may read the code and run it for your own personal learning. You may not use it in paid training, host it for others, or redistribute it without written permission. See [LICENSE](LICENSE).

## 👤 Author

**Alistair Nhiwatiwa**, IT Support Technician · CompTIA Network+ · studying toward CCNA and CompTIA A+
Eight years as the sole IT support function for a 24/7 hotel and spa in Kempton Park, South Africa.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Alistair_Nhiwatiwa-0a66c2?logo=linkedin&logoColor=white)](https://linkedin.com/in/alistair-nhiwatiwa)
[![GitHub](https://img.shields.io/badge/GitHub-Onesayi-181717?logo=github)](https://github.com/Onesayi)
[![YouTube](https://img.shields.io/badge/YouTube-PacketPath_Academy-ff0000?logo=youtube&logoColor=white)](https://www.youtube.com/playlist?list=PLFZtPsciWGKA21PdcfbpKMSxO2_qmacv3)

**More of my work**

| Project | What it is |
|---|---|
| [Shift One · Help Desk Simulator](https://github.com/Onesayi/shift-one-helpdesk-simulator) | Work a Tier 1 service desk shift in the browser, graded on what you actually fixed. Includes a Service Coordinator mode |
| [CCNA Mega Lab](https://github.com/Onesayi/ccna-mega-lab) | Two-site enterprise network in Packet Tracer: OSPF, VLANs, EtherChannel, HSRP, NAT, IPv6 |
| [Active Directory & SIEM Lab](https://github.com/Onesayi/active-directory-siem-lab) | Domain controller, Sysmon and Splunk with simulated attacks and documented detections |
| [ConnectWise PSA Tutorial](https://github.com/Onesayi/connectwise-psa-tutorial) | Seven-lesson beginner guide to the MSP ticketing platform |
| [PacketPath Academy](https://www.youtube.com/playlist?list=PLFZtPsciWGKA21PdcfbpKMSxO2_qmacv3) | YouTube channel on networking fundamentals and CCNA prep |

<sub>Company names, hostnames, people and tickets in the scenarios (for example Kestrel-Office and PC-114) are fictional. Product names such as Windows are used only to make the simulations realistic.</sub>
