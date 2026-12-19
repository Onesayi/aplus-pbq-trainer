"""Regenerate every README image: the banner, screenshots, the phone mock-up and the demo GIF.

Usage (from the repo root):
    python tools/screenshots.py            # everything
    python tools/screenshots.py cli demo   # just the named shots

Needs Microsoft Edge or Google Chrome, plus `pip install playwright pillow`
(the system browser is used, so `playwright install` isn't required).

Only the original question bank is captured: the optional personal question pack
(data/messer-core1.js) is blocked, so no third-party content can reach the images.
"""
import functools
import http.server
import json
import sys
import threading
import time
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUT = DOCS / "screenshots"
PORT = 8797
URL = f"http://127.0.0.1:{PORT}/index.html"
DAY = 86_400_000

# Example progress so the dashboard isn't empty: (question id, last score, Leitner box, days until due)
SEED_STATS = [
    ("orig-mobile-tech", 1, 3, 6), ("orig-ports-fill", .87, 2, 2), ("orig-ip-classes", 1, 4, 14),
    ("orig-static-ip", .75, 1, 0), ("orig-soho-router", .64, 1, 0), ("orig-wifi-channels", 1, 3, 5),
    ("orig-cloud", .9, 2, 2), ("orig-virt", 1, 3, 7), ("orig-laser", .57, 1, 0), ("orig-raid-calc", .86, 2, 1),
    ("orig-bios", 1, 3, 6), ("orig-ts-method", 1, 4, 12), ("orig-net-ts", .71, 1, 0), ("orig-cli-apipa", 1, 2, 3),
]
SEED_EXAMS = [(6, .58, False), (4, .66, False), (2, .74, True), (1, .83, True)]

# Fills in correct answers straight from the question bank (used where a shot needs a solved PBQ).
SOLVER_JS = r"""
(() => {
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  const fire = el => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  const byAttr = (attr, val) => [...document.querySelectorAll('[' + attr + ']')].find(e => e.getAttribute(attr) === val);
  window.__byTitle = t => window.PBQ_BANK.find(q => q.title === t);
  window.__currentQ = () => {
    const shown = norm(document.querySelector('.prompt').textContent);
    return [...window.PBQ_BANK, ...(window.MCQ_BANK || [])].find(q => { const d = document.createElement('div'); d.innerHTML = q.prompt; return norm(d.textContent) === shown; });
  };
  // limit: how many parts to answer (the rest stay blank, so they score as wrong)
  window.__solve = (q, limit = 1e9) => {
    q = q || window.__currentQ();
    let n = 0;
    const take = () => n++ < limit;
    if (q.type === 'match') q.slots.forEach((s, si) => s.drops.forEach((d, di) => {
      if (!take()) return;
      const tok = [...document.querySelectorAll('.pool .tok[data-tok]')].find(e => e.dataset.tok === d.pool + '|' + d.answer[0]);
      const drop = byAttr('data-drop', 's:' + si + ':' + di);
      if (tok && drop) { tok.click(); drop.click(); }
    }));
    if (q.type === 'categorize') q.items.forEach(t => {
      if (!take()) return;
      const tok = [...document.querySelectorAll('.tok[data-tok]')].find(e => e.dataset.tok === 'c|' + t.id);
      if (tok) { tok.click(); byAttr('data-drop', 'b:' + t.bucket).click(); }
    });
    if (q.type === 'order') q.items.forEach((t, i) => {
      if (!take()) return;
      let j = [...document.querySelectorAll('.order-item .tok')].map(e => e.dataset.tok.slice(2)).indexOf(t.id);
      while (j > i) { document.querySelector('[data-act="mv"][data-i="' + j + '"][data-d="-1"]').click(); j--; }
    });
    if (q.type === 'fill') document.querySelectorAll('[data-fill]').forEach(el => {
      const b = q.blanks[+el.dataset.fill];
      if (!take()) return;
      el.value = el.tagName === 'SELECT' ? [].concat(b.accept)[0] : (b.show ?? [].concat(b.accept)[0]); fire(el);
    });
    if (q.type === 'config') {
      q.sections.forEach((s, k) => {
        const tab = document.querySelector('[data-act="tab"][data-i="' + k + '"]');
        if (tab) tab.click();
        s.fields.forEach(f => {
          if (!take()) return;
          const el = byAttr('data-cfg', f.id);
          const v = f.solution ?? [].concat(f.answer)[0];
          if (el.type === 'checkbox') el.checked = !!v; else el.value = String(v);
          fire(el);
        });
      });
      document.querySelector('[data-act="tab"][data-i="0"]')?.click();
    }
    if (q.type === 'mcq' && take()) [].concat(q.answer).forEach(i => document.querySelector('[data-mcq="' + i + '"]').click());
    if (q.type === 'mcq' && n > limit) { const wrong = q.options.findIndex((_, i) => ![].concat(q.answer).includes(i)); document.querySelector('[data-mcq="' + wrong + '"]').click(); }
    if (q.type === 'cli') document.querySelectorAll('[data-cliq]').forEach(el => {
      if (!take()) return;
      el.value = String(q.questions[+el.dataset.cliq].answer); fire(el);
    });
    return n;
  };
})();
"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def serve():
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def seed_store(theme):
    now = int(time.time() * 1000)
    stats = {i: {"attempts": 2, "best": max(p, .8), "last": p, "box": box, "due": now + due * DAY, "at": now - DAY}
             for i, p, box, due in SEED_STATS}
    exams = [{"at": now - d * DAY, "n": 5, "p": p, "ids": [], "real": real} for d, p, real in SEED_EXAMS]
    return {"stats": stats, "exams": exams, "settings": {"theme": theme}}


def launch(p):
    for channel in ("msedge", "chrome"):
        try:
            return p.chromium.launch(channel=channel)
        except Exception:
            continue
    return p.chromium.launch()


class Shooter:
    def __init__(self, browser):
        self.browser = browser

    def page(self, theme="light", w=1440, h=900, scale=1, mobile=False, seeded=True):
        ctx = self.browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale,
                                       is_mobile=mobile, has_touch=mobile)
        # Never capture the personal question pack or its images.
        ctx.route("**/data/messer-core1.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body=""))
        ctx.route("**/img/messer/**", lambda r: r.abort())
        store = seed_store(theme) if seeded else {"stats": {}, "exams": [], "settings": {"theme": theme}}
        ctx.add_init_script(f"""
          (() => {{
            let s = 20261207;   // deterministic shuffles, so the images are reproducible
            Math.random = () => {{ s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
              t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }};
            if (!localStorage.getItem('pbq-trainer-core1-v1'))
              localStorage.setItem('pbq-trainer-core1-v1', {json.dumps(json.dumps(store))});
          }})();""")
        pg = ctx.new_page()
        pg.goto(URL)
        pg.wait_for_selector(".landing")
        pg.add_script_tag(content=SOLVER_JS)
        return pg

    @staticmethod
    def open_q(pg, title):
        pg.click(f'tr.q-row:has-text("{title}")')
        pg.wait_for_selector("#qbody")
        pg.add_script_tag(content=SOLVER_JS)

    @staticmethod
    def drag(pg, src, dst, steps=12, frames=None):
        a, b = pg.locator(src).first.bounding_box(), pg.locator(dst).first.bounding_box()
        pg.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        pg.mouse.down()
        for i in range(1, steps + 1):
            x = a["x"] + a["width"] / 2 + (b["x"] + b["width"] / 2 - a["x"] - a["width"] / 2) * i / steps
            y = a["y"] + a["height"] / 2 + (b["y"] + b["height"] / 2 - a["y"] - a["height"] / 2) * i / steps
            pg.mouse.move(x, y)
            if frames is not None and i % 3 == 0:
                frames.append((pg.screenshot(), 70))
        pg.mouse.up()


def tok(label):
    return f'.pool .tok[data-tok]:has-text("{label}")'


def drop_for(slot_label):
    return f'.slot:has-text("{slot_label}") .drop'


# ---------------------------------------------------------------- shots
def shot_banner(s):
    pg = s.page("dark", 1280, 760)
    pg.wait_for_timeout(1200)
    pg.locator(".landing").screenshot(path=DOCS / "banner.png")


def shot_home(s):
    for theme in ("dark", "light"):
        pg = s.page(theme)
        pg.wait_for_timeout(1000)
        pg.screenshot(path=OUT / f"home-{theme}.png")


def shot_drag(s):
    pg = s.page("light")
    s.open_q(pg, "Choose the RAID level")
    s.drag(pg, tok("RAID 10"), drop_for("SQL database server"))
    s.drag(pg, tok("RAID 0"), drop_for("3D render cache"))
    pg.wait_for_timeout(400)
    # pick one up and hold it over its slot: ghost, lit targets and the hovered drop zone
    a, b = pg.locator(tok("RAID 6")).first.bounding_box(), pg.locator(drop_for("Records server")).first.bounding_box()
    pg.mouse.move(a["x"] + 20, a["y"] + 10); pg.mouse.down()
    pg.mouse.move(a["x"] + 60, a["y"] + 40, steps=4)
    pg.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2, steps=10)
    pg.wait_for_timeout(250)
    pg.screenshot(path=OUT / "drag-drop.png")
    pg.mouse.up()


def shot_feedback(s):
    pg = s.page("dark")
    s.open_q(pg, "Diagnose the RAID problem")
    pg.evaluate("__solve(__byTitle('Diagnose the RAID problem'), 3)")
    toks = pg.locator(".pool .tok[data-tok]")
    pg.click('.pool .tok[data-tok]:has-text("RAID level changed")'); pg.locator(".drop").nth(3).click()
    pg.click('[data-act="check"]')
    pg.wait_for_timeout(1400)
    pg.screenshot(path=OUT / "feedback-dark.png")


def shot_config(s):
    pg = s.page("dark")
    s.open_q(pg, "Secure a SOHO wireless router")
    pg.evaluate("__solve(__byTitle('Secure a SOHO wireless router'), 6)")
    pg.click('[data-act="tab"][data-i="1"]')
    pg.evaluate("document.querySelector('.device').scrollIntoView(); scrollBy(0, -70)")
    pg.wait_for_timeout(300)
    pg.screenshot(path=OUT / "router-config-dark.png")


def shot_raid_build(s):
    pg = s.page("light")
    s.open_q(pg, "Build a RAID array to requirements")
    pg.evaluate("__solve(__byTitle('Build a RAID array to requirements'))")
    pg.click('[data-act="check"]')
    pg.wait_for_timeout(1200)
    pg.locator(".device").scroll_into_view_if_needed()
    pg.evaluate("scrollBy(0, -120)")
    pg.screenshot(path=OUT / "raid-config.png")


def shot_cli(s):
    pg = s.page("light")
    s.open_q(pg, "CLI: No network access")
    for cmd in ("ipconfig", "ping 127.0.0.1", "ipconfig /renew"):
        pg.fill("#term-in", cmd); pg.press("#term-in", "Enter"); pg.wait_for_timeout(250)
    pg.evaluate("__solve(__byTitle('CLI: No network access after a desk move'), 1)")
    pg.wait_for_timeout(300)
    pg.screenshot(path=OUT / "cli-apipa.png")


def shot_order(s):
    pg = s.page("light")
    s.open_q(pg, "Laser printing process")
    pg.evaluate("__solve(__byTitle('Laser printing process'), 3)")
    pg.click('[data-act="check"]')
    pg.wait_for_timeout(1300)
    pg.screenshot(path=OUT / "ordering.png")


def shot_categorize(s):
    pg = s.page("dark")
    s.open_q(pg, "Which failures destroy the array?")
    pg.evaluate("__solve(__byTitle('Which failures destroy the array?'), 5)")
    pg.mouse.move(5, 880)
    pg.wait_for_timeout(900)
    pg.screenshot(path=OUT / "categorize-dark.png")


def shot_ram(s):
    pg = s.page("light")
    s.open_q(pg, "Plan three memory upgrades")
    pg.evaluate("__solve(__byTitle('Plan three memory upgrades'))")
    pg.select_option('[data-cfg="ws_slots"]', "DIMM_A1 and DIMM_A2")    # one realistic mistake
    pg.click('[data-act="check"]')
    pg.wait_for_timeout(1300)
    pg.evaluate("document.querySelector('.result-banner').scrollIntoView(); scrollBy(0, -70)")
    pg.wait_for_timeout(300)
    pg.screenshot(path=OUT / "ram-config.png")


def shot_cpu(s):
    pg = s.page("dark")
    s.open_q(pg, "CPU architecture & security chips")
    pg.evaluate("__solve(__byTitle('CPU architecture & security chips'), 5)")
    pg.mouse.move(5, 880)
    pg.wait_for_timeout(900)
    pg.screenshot(path=OUT / "cpu-match-dark.png")


def shot_test_centre(s):
    pg = s.page("light")
    pg.click('[data-act="tc-setup"]')
    pg.wait_for_timeout(200)
    pg.screenshot(path=OUT / "test-centre-start.png")
    pg.select_option('[data-tc="n"]', "4"); pg.select_option('[data-tc="min"]', "4")
    pg.click('[data-act="tc-begin"]')
    pg.wait_for_selector(".tc-bar")
    pg.add_script_tag(content=SOLVER_JS)
    pg.evaluate("__solve()")                                      # Q1 answered
    pg.click('.tc-bar [data-act="next"]')
    pg.click(".tc-mark input")                                    # Q2 seen and marked, left for later
    pg.evaluate("__solve(null, 2)")
    pg.screenshot(path=OUT / "test-centre-question.png")
    pg.click('.tc-bar [data-act="next"]')
    pg.evaluate("__solve()")                                      # Q3 answered, Q4 unseen
    pg.click(".tc-bar .btn.primary")
    pg.wait_for_selector(".tc-review")
    pg.screenshot(path=OUT / "test-centre-review.png")
    # finish: answer Q4, leave Q2 part-done (so the report shows partial credit), then end the exam
    for i in (3,):
        pg.locator(".tc-review tbody tr").nth(i).click()
        pg.evaluate("__solve()")
        pg.click(".tc-bar .btn.primary")
    pg.click('[data-act="ask-end"]')
    pg.screenshot(path=OUT / "test-centre-end.png")
    pg.click('[data-act="end-exam"]')
    pg.wait_for_selector(".tc-report")
    pg.screenshot(path=OUT / "score-report.png", full_page=True)


def shot_mobile(s):
    shots = []
    pg = s.page("dark", 390, 844, scale=2, mobile=True)
    pg.wait_for_timeout(800)
    shots.append(Image.open(_bytes(pg.screenshot())))
    pg = s.page("light", 390, 844, scale=2, mobile=True)
    s.open_q(pg, "Which failures destroy the array?")
    pg.evaluate("__solve(__byTitle('Which failures destroy the array?'), 3)")
    pg.evaluate("scrollTo(0, 0)")
    pg.wait_for_timeout(300)
    shots.append(Image.open(_bytes(pg.screenshot())))

    canvas = Image.new("RGB", (1100, 900), "#0d1b30")
    draw = ImageDraw.Draw(canvas)
    for y in range(900):                                          # soft vertical gradient
        c = int(13 + 10 * y / 900)
        draw.line([(0, y), (1100, y)], fill=(c, 27 + c // 2, 48 + c))
    for i, img in enumerate(shots):
        img = img.resize((360, 779))
        frame = Image.new("RGB", (384, 803), "#05080f")
        mask = Image.new("L", (384, 803), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, 383, 802], 46, fill=255)
        inner = Image.new("L", (360, 779), 0)
        ImageDraw.Draw(inner).rounded_rectangle([0, 0, 359, 778], 36, fill=255)
        frame.paste(img, (12, 12), inner)
        x = 150 + i * 430
        canvas.paste(frame, (x, 48 + i * 0), mask)
    canvas.save(OUT / "mobile.png", optimize=True)


def shot_demo(s):
    """Demo GIF: drag answers into place, check, and watch the marks land."""
    frames = []
    pg = s.page("light", 1180, 860)
    pg.wait_for_timeout(900)
    frames.append((pg.screenshot(), 1400))
    s.open_q(pg, "Choose the RAID level")
    pg.wait_for_timeout(300)
    frames.append((pg.screenshot(), 900))
    for label, slot in (("RAID 5", "Archive NAS"), ("RAID 1", "Home NAS"),
                        ("RAID 1", "Receptionist PC"), ("RAID 0", "3D render cache")):
        s.drag(pg, tok(label), drop_for(slot), steps=12, frames=frames)
        for _ in range(3):
            pg.wait_for_timeout(90); frames.append((pg.screenshot(), 90))
    pg.evaluate("__solve(__byTitle('Choose the RAID level'))")    # place the last two
    pg.wait_for_timeout(300)
    frames.append((pg.screenshot(), 700))
    pg.click('[data-act="check"]')
    for _ in range(8):
        pg.wait_for_timeout(110); frames.append((pg.screenshot(), 110))
    pg.evaluate("scrollTo(0, 0)")
    pg.wait_for_timeout(500)
    frames.append((pg.screenshot(), 3200))

    imgs, durs = [], []
    for png, ms in frames:
        im = Image.open(_bytes(png)).convert("RGB").resize((880, 641), Image.LANCZOS)
        imgs.append(im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE))
        durs.append(ms)
    imgs[0].save(DOCS / "demo.gif", save_all=True, append_images=imgs[1:], duration=durs, loop=0, optimize=True, disposal=1)


def _bytes(b):
    import io
    return io.BytesIO(b)


SHOTS = {
    "banner": shot_banner, "home": shot_home, "drag": shot_drag, "feedback": shot_feedback,
    "config": shot_config, "raid": shot_raid_build, "cli": shot_cli, "order": shot_order,
    "categorize": shot_categorize, "ram": shot_ram, "cpu": shot_cpu, "tc": shot_test_centre, "mobile": shot_mobile, "demo": shot_demo,
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    httpd = serve()
    try:
        with sync_playwright() as p:
            browser = launch(p)
            s = Shooter(browser)
            for name, fn in SHOTS.items():
                if only and name not in only:
                    continue
                print("shot", name)
                fn(s)
            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
