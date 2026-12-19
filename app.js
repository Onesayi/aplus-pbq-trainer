/* PBQ Trainer — engine.
   Question data lives in data/*.js, which push objects onto window.PBQ_BANK.
   See README.md for the question schema. No build step, no dependencies. */
(() => {
'use strict';

const DOMAINS = { 1: 'Mobile Devices', 2: 'Networking', 3: 'Hardware', 4: 'Virtualization & Cloud', 5: 'HW & Network Troubleshooting' };
const TYPES = { match: 'Drag & drop', order: 'Ordering', categorize: 'Categorize', fill: 'Fill-in / select', config: 'Config sim', cli: 'Command line', mcq: 'Multiple choice' };
const STORE_KEY = 'pbq-trainer-core1-v1';
const BOX_DAYS = [0, 1, 3, 7, 16, 35];   // Leitner box -> days until next review
const DAY = 864e5;
const EXAM_SIZE = 5;
const EXAM_MIN_PER_Q = 4;

const $app = document.getElementById('app');
const $mid = document.getElementById('topbar-mid');

// ---------- helpers ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtPct = p => Math.round(p * 100) + '%';
const grade = p => p >= 0.85 ? 'good' : p >= 0.6 ? 'mid' : 'poor';
const normText = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();
const normNums = s => (String(s ?? '').match(/\d+/g) || []).map(Number).sort((x, y) => x - y).join(',');
const normMac = s => String(s ?? '').toLowerCase().replace(/[^0-9a-f]/g, '');
const normCmd = s => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- storage ----------
function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}
const store = Object.assign({ stats: {}, exams: [], settings: {} }, loadStore());
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* private mode etc. */ } }

function record(q, p) {
  const st = store.stats[q.id] || (store.stats[q.id] = { attempts: 0, best: 0, last: 0, box: 0, due: 0 });
  st.attempts++; st.last = p; st.best = Math.max(st.best, p); st.at = Date.now();
  if (p >= 1) st.box = Math.min(st.box + 1, 5);
  else if (p < 0.7) st.box = 1;
  else st.box = Math.max(1, st.box);
  st.due = p < 0.7 ? Date.now() : Date.now() + BOX_DAYS[st.box] * DAY;
  save();
}

// ---------- bank ----------
const tokObj = t => typeof t === 'string' ? { id: t, label: t } : { ...t, id: t.id ?? t.label, label: t.label ?? t.id };
function eachField(q, fn) { q.sections.forEach(s => s.fields.forEach(fn)); }

function normalize(q) {
  if (q.type === 'match') {
    if (!q.pools) q.pools = { main: { label: q.poolLabel || 'Options', tokens: q.tokens } };
    for (const k in q.pools) q.pools[k].tokens = q.pools[k].tokens.map(tokObj);
    const first = Object.keys(q.pools)[0];
    q.slots.forEach(s => {
      if (!s.drops) s.drops = [{ pool: first, answer: s.answer }];
      s.drops.forEach(d => { d.answer = [].concat(d.answer); });
    });
  }
  if (q.type === 'order' || q.type === 'categorize') q.items = q.items.map(tokObj);
  return q;
}
const BANK = (window.PBQ_BANK || []).map(normalize);
// Multiple-choice questions (data/mcq-core1.js) are kept apart from the PBQ bank: they feed the full
// practice exam and the multiple-choice drill, and don't count toward PBQ mastery on the home page.
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
function normalizeMcq(q) {
  q.answer = [].concat(q.answer);
  q.multi = q.answer.length > 1;
  const words = ['', 'one', 'two', 'three', 'four'][q.answer.length] || q.answer.length;
  q.prompt = esc(q.q) + (q.multi ? ` <b>(Choose ${words}.)</b>` : '');
  q.title = plain(q.q).length > 90 ? plain(q.q).slice(0, 87).replace(/\s+\S*$/, '') + '…' : plain(q.q);
  q.explain = q.explain || esc(q.why || '');
  return q;
}
const MCQS = (window.MCQ_BANK || []).map(normalizeMcq);
const ALL = BANK.concat(MCQS);
const byId = Object.fromEntries(ALL.map(q => [q.id, q]));
const HAS_MESSER_MCQ = MCQS.some(q => q.source === 'messer');
const fullSrc = () => store.settings.fullSrc || 'both';
const srcOk = q => fullSrc() === 'both' || q.source === fullSrc();
const HAS_MESSER = BANK.some(q => q.source === 'messer');   // optional local-only pack, not in the repo

// ---------- attempts ----------
function newAttempt(q) {
  const a = { qid: q.id, checked: false, recorded: false, dirty: false, score: null };
  switch (q.type) {
    case 'match':
      a.ans = q.slots.map(s => s.drops.map(() => null));
      a.slotOrder = q.fixedSlots ? q.slots.map((_, i) => i) : shuffle(q.slots.map((_, i) => i));
      a.tokOrder = {};
      for (const k in q.pools) {
        const ids = q.pools[k].tokens.map(t => t.id);
        a.tokOrder[k] = q.fixedTokens ? ids : shuffle(ids);
      }
      break;
    case 'order': {
      const ids = q.items.map(t => t.id);
      let s; do { s = shuffle(ids); } while (ids.length > 1 && s.every((x, i) => x === ids[i]));
      a.ans = s;
      break;
    }
    case 'categorize':
      a.ans = {}; a.itemOrder = shuffle(q.items.map(t => t.id));
      break;
    case 'fill':
      a.ans = q.blanks.map(() => '');
      break;
    case 'config':
      a.ans = {}; a.tab = 0;
      eachField(q, f => { a.ans[f.id] = f.default ?? (f.kind === 'toggle' ? false : ''); });
      break;
    case 'cli':
      a.ans = q.questions.map(() => '');
      a.term = [q.banner || 'Microsoft Windows [Version 10.0.26100.2314]\n(c) Microsoft Corporation. All rights reserved.\n'];
      a.hist = []; a.histPos = 0;
      break;
    case 'mcq':
      a.ans = []; a.optOrder = shuffle(q.options.map((_, i) => i));
      break;
  }
  return a;
}

const matchOk = (q, a, si, di) => q.slots[si].drops[di].answer.includes(a.ans[si][di]);
function fillOk(b, v) {
  const n = b.nums ? normNums : normText;
  return n(v) !== '' && [].concat(b.accept).some(x => n(x) === n(v));
}
function fieldOk(f, v, all) {
  if (typeof f.check === 'function') return !!f.check(v, all);
  const n = f.kind === 'toggle' ? String : f.norm === 'mac' ? normMac : f.norm === 'nums' ? normNums : normText;
  return [].concat(f.answer).some(x => n(x) === n(v));
}
const cliOk = (x, v) => v !== '' && String(x.answer) === String(v);
const mcqOk = (q, a) => a.ans.length === q.answer.length && q.answer.every(i => a.ans.includes(i));

function score(q, a) {
  const marks = [];
  switch (q.type) {
    case 'match': q.slots.forEach((s, si) => s.drops.forEach((_, di) => marks.push(matchOk(q, a, si, di)))); break;
    case 'order': q.items.forEach((t, i) => marks.push(a.ans[i] === t.id)); break;
    case 'categorize': q.items.forEach(t => marks.push(a.ans[t.id] === t.bucket)); break;
    case 'fill': q.blanks.forEach((b, i) => marks.push(fillOk(b, a.ans[i]))); break;
    case 'config': eachField(q, f => marks.push(fieldOk(f, a.ans[f.id], a.ans))); break;
    case 'cli': q.questions.forEach((x, i) => marks.push(cliOk(x, a.ans[i]))); break;
    case 'mcq': marks.push(mcqOk(q, a)); break;   // all-or-nothing, like the real exam
  }
  const earned = marks.filter(Boolean).length;
  return { earned, total: marks.length, p: marks.length ? earned / marks.length : 0 };
}

function revealAnswers(q, a) {
  switch (q.type) {
    case 'match': q.slots.forEach((s, si) => s.drops.forEach((d, di) => { a.ans[si][di] = d.answer[0]; })); break;
    case 'order': a.ans = q.items.map(t => t.id); break;
    case 'categorize': q.items.forEach(t => { a.ans[t.id] = t.bucket; }); break;
    case 'fill': q.blanks.forEach((b, i) => { a.ans[i] = b.show ?? [].concat(b.accept)[0]; }); break;
    case 'config': eachField(q, f => { a.ans[f.id] = f.solution ?? [].concat(f.answer)[0]; }); break;
    case 'cli': q.questions.forEach((x, i) => { a.ans[i] = String(x.answer); }); break;
    case 'mcq': a.ans = q.answer.slice(); break;
  }
}

// ---------- session state ----------
let route = 'home';
let session = null;   // { mode: 'practice'|'exam', ids, idx, attempts, flags, endsAt, submitted }
let sel = null;       // click-to-place selection { el, tok, src }
const filters = Object.assign({ source: '', domain: '', type: '', status: '', text: '' }, store.settings.filters);

function cur() {
  if (!session || route !== 'q') return null;
  const q = byId[session.ids[session.idx]];
  const a = session.attempts[q.id] || (session.attempts[q.id] = newAttempt(q));
  return { q, a };
}
function isLocked() {
  const c = cur();
  return !c || c.a.checked || (session.mode === 'exam' && session.submitted);
}

function weight(q) {
  const s = store.stats[q.id];
  if (!s) return 3;
  let w = s.box <= 1 ? 4 : s.box === 2 ? 2.5 : s.box === 3 ? 1.5 : 1;
  if (s.due <= Date.now()) w *= 1.5;
  return w;
}
function pickWeighted(n, pool) {
  const out = []; const cand = pool.slice(); const perDomain = {};
  while (out.length < n && cand.length) {
    const ws = cand.map(q => weight(q) / (1 + 1.5 * (perDomain[q.domain] || 0)));
    let r = Math.random() * ws.reduce((x, y) => x + y, 0), i = 0;
    while ((r -= ws[i]) > 0 && i < cand.length - 1) i++;
    const q = cand.splice(i, 1)[0];
    perDomain[q.domain] = (perDomain[q.domain] || 0) + 1;
    out.push(q.id);
  }
  return out;
}
const dueList = () => BANK.filter(q => { const s = store.stats[q.id]; return s && s.due <= Date.now() && s.box < 5; })
  .sort((x, y) => store.stats[x.id].due - store.stats[y.id].due);

function startPractice(ids, idx = 0) {
  if (!ids.length) { toast('No questions match.'); return; }
  session = { mode: 'practice', ids, idx, attempts: {}, flags: {} };
  route = 'q'; render(); scrollTo(0, 0);
}
function startExam() {
  const ids = pickWeighted(EXAM_SIZE, BANK);
  session = { mode: 'exam', ids, idx: 0, attempts: {}, flags: {}, endsAt: Date.now() + ids.length * EXAM_MIN_PER_Q * 60000, submitted: false };
  route = 'q'; render(); scrollTo(0, 0);
}

// Test-centre mode: same scoring as the exam sim, but the screen and flow work like the real exam.
const PASS_SCORE = 675;                          // 220-1201 passing score on the 100–900 scale
const tcOpts = () => Object.assign({ n: 5, min: 4 }, store.settings.tc);
function startRealExam() {
  const o = tcOpts();
  const ids = pickWeighted(Math.min(o.n, BANK.length), BANK);
  session = { mode: 'exam', real: true, ids, idx: 0, attempts: {}, flags: {}, seen: {}, endsAt: Date.now() + ids.length * o.min * 60000, submitted: false };
  route = 'q'; render(); scrollTo(0, 0);
}
// Full practice exam: PBQs first, then multiple choice weighted by the published domain percentages.
const DOMAIN_WEIGHT = { 1: 13, 2: 23, 3: 25, 4: 11, 5: 28 };   // 220-1201 exam objectives, % of the exam
const FULL_FORMS = {
  full: { label: 'Full length', pbq: 5, mcq: 80, min: 90 },
  half: { label: 'Half length', pbq: 3, mcq: 40, min: 45 },
  sprint: { label: 'Sprint', pbq: 2, mcq: 20, min: 25 }
};
const PBQ_WEIGHT = 3;                            // a PBQ counts as much as three multiple-choice questions in the estimate
const fullForm = () => FULL_FORMS[store.settings.fullForm] || FULL_FORMS.full;
function pickMcqs(n) {
  // Largest-remainder split of n across the domains, then weighted picks (new/weak/due first) inside each.
  const total = Object.values(DOMAIN_WEIGHT).reduce((x, y) => x + y, 0);
  const raw = Object.entries(DOMAIN_WEIGHT).map(([d, w]) => ({ d, x: n * w / total }));
  raw.forEach(r => { r.n = Math.floor(r.x); });
  let left = n - raw.reduce((x, r) => x + r.n, 0);
  raw.slice().sort((p, q) => (q.x - q.n) - (p.x - p.n)).forEach(r => { if (left > 0) { r.n++; left--; } });
  let out = [];
  const pool = MCQS.filter(srcOk);
  raw.forEach(r => { out = out.concat(pickWeighted(r.n, pool.filter(q => String(q.domain) === r.d))); });
  if (out.length < n) out = out.concat(pickWeighted(n - out.length, pool.filter(q => !out.includes(q.id))));
  return shuffle(out);
}
function startFullExam() {
  const f = fullForm();
  const pbqs = BANK.filter(srcOk).length ? BANK.filter(srcOk) : BANK;
  const ids = pickWeighted(Math.min(f.pbq, pbqs.length), pbqs).concat(pickMcqs(Math.min(f.mcq, MCQS.filter(srcOk).length)));
  session = { mode: 'exam', real: true, full: true, form: f.label, ids, idx: 0, attempts: {}, flags: {}, seen: {}, endsAt: Date.now() + f.min * 60000, submitted: false };
  route = 'q'; render(); scrollTo(0, 0);
}
// Weighted raw score for a finished exam (PBQs count PBQ_WEIGHT times in a full exam).
function examScore() {
  let sum = 0, w = 0;
  session.ids.forEach(id => {
    const q = byId[id], k = session.full && q.type !== 'mcq' ? PBQ_WEIGHT : 1;
    sum += session.attempts[id].score.p * k; w += k;
  });
  return w ? sum / w : 0;
}

// Has every part of the PBQ been answered? Drives the Item review "Incomplete" status.
function isComplete(q, a) {
  if (!a) return false;
  switch (q.type) {
    case 'match': return a.ans.every(r => r.every(Boolean));
    case 'categorize': return q.items.every(t => a.ans[t.id]);
    case 'fill': return q.blanks.every((b, i) => String(a.ans[i] ?? '').trim() !== '');
    case 'config': { let ok = true; eachField(q, f => { if (f.kind !== 'toggle' && String(a.ans[f.id] ?? '').trim() === '') ok = false; }); return ok; }
    case 'cli': return a.ans.every(v => v !== '');
    case 'mcq': return a.ans.length === q.answer.length;
    default: return !!a.dirty;                   // ordering: complete once the candidate has arranged it
  }
}
function itemStatus(id) {
  if (!session.seen[id]) return 'Unseen';
  return isComplete(byId[id], session.attempts[id]) ? 'Complete' : 'Incomplete';
}

function submitExam(auto, confirmed = false) {
  if (!session || session.submitted) return;
  if (!auto && !confirmed) {
    const blank = session.ids.filter(id => !session.attempts[id]?.dirty).length;
    const msg = blank ? `${blank} PBQ(s) are untouched. Submit anyway?` : 'Submit the exam and see your score?';
    if (!confirm(msg)) return;
  }
  session.ids.forEach(id => {
    const q = byId[id];
    const a = session.attempts[id] || (session.attempts[id] = newAttempt(q));
    a.score = score(q, a); a.checked = true; a.recorded = true;
    record(q, a.score.p);
  });
  session.submitted = true; session.endedAt = Date.now();
  store.exams.push({ at: Date.now(), n: session.ids.length, p: examScore(), ids: session.ids, real: !!session.real, full: !!session.full });
  store.exams = store.exams.slice(-30); save();
  route = 'results'; render(); scrollTo(0, 0);
  if (auto) toast("Time's up — exam submitted.");
}

// ---------- rendering: shell ----------
function render() {
  sel = null;
  const real = !!session?.real;
  document.body.classList.toggle('tc', route === 'tc-start' || route === 'full-start' || (real && (route === 'results' || !session.submitted)));
  document.body.classList.toggle('home', route === 'home');
  if (route === 'home') renderHome();
  else if (route === 'q') renderQuestion();
  else if (route === 'results') renderResults();
  else if (route === 'tc-start') renderTcStart();
  else if (route === 'full-start') renderFullStart();
  else if (route === 'review') renderItemReview();
  renderTopbar();
}

function renderTopbar() {
  if (session?.real && !session.submitted && (route === 'q' || route === 'review')) {
    const id = session.ids[session.idx];
    $mid.innerHTML = `<span class="tc-name">A+ Core 1 practice exam</span><span class="spacer"></span>
      ${route === 'q' ? `<label class="tc-mark"><input type="checkbox" data-act="flag" ${session.flags[id] ? 'checked' : ''}> Mark for review</label>
      <span class="tc-count">Question ${session.idx + 1} of ${session.ids.length}</span>` : '<span class="tc-count">Item review</span>'}
      <span class="timer" id="timer"></span>`;
    tick(); return;
  }
  if (route === 'q' && session) {
    const label = session.mode === 'exam' ? (session.submitted ? 'Exam review' : 'Exam simulation') : 'Practice';
    let h = `<span class="muted small">${label} · ${session.idx + 1} / ${session.ids.length}</span>`;
    if (session.mode === 'exam' && !session.submitted) h += `<span class="timer" id="timer"></span>`;
    $mid.innerHTML = h; tick();
  } else $mid.innerHTML = '';
}

function tick() {
  const t = document.getElementById('timer');
  if (!t || !session || session.mode !== 'exam' || session.submitted) return;
  const left = Math.max(0, session.endsAt - Date.now());
  const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
  t.textContent = `${session.real ? 'Time remaining ' : '⏱ '}${m}:${String(s).padStart(2, '0')}`;
  t.classList.toggle('low', left < 120000);
  if (left <= 0) submitExam(true);
}
setInterval(tick, 1000);

// ---------- rendering: home ----------
function statusOf(q) {
  const s = store.stats[q.id];
  if (!s) return 'new';
  if (s.box >= 3) return 'mastered';
  if (s.due <= Date.now()) return 'due';
  if (s.last < 0.7) return 'weak';
  return 'learning';
}
function filteredBank() {
  const t = filters.text.toLowerCase();
  return BANK.filter(q =>
    (!filters.source || q.source === filters.source) &&
    (!filters.domain || String(q.domain) === filters.domain) &&
    (!filters.type || q.type === filters.type) &&
    (!filters.status || statusOf(q) === filters.status ||
      (filters.status === 'weak' && store.stats[q.id]?.last < 0.7)) &&
    (!t || (q.title + ' ' + (q.ref || '') + ' ' + (q.objective || '')).toLowerCase().includes(t)));
}

// Original hero illustration (inline SVG, no image files): a CPU on a circuit board wired to the kit A+ covers.
const HERO_ART = (() => {
  const pins = [];
  for (let i = 0; i < 6; i++) {
    const p = 225 + i * 14;
    pins.push(`M${p} 117V125`, `M${p} 215V223`, `M207 ${p - 50}H215`, `M305 ${p - 50}H313`);
  }
  const traces = [
    'M215 150H160V95H122',      // CPU -> server
    'M260 125V72',              // CPU -> cloud
    'M305 150H360V88H395',      // CPU -> router
    'M305 190H350V255H380',     // CPU -> laptop
    'M215 190H170V262H134',     // CPU -> phone
    'M260 215V281'              // CPU -> RAID drives
  ];
  const tr = traces.map(d => `<path class="trace" d="${d}"/>`).join('');
  const fl = traces.map((d, i) => `<path class="flow f${i}" d="${d}"/>`).join('');
  return `<svg class="hero-art" viewBox="0 0 520 340" role="img" aria-label="Illustration: a CPU on a circuit board linked to a server, router, laptop, phone, cloud and RAID drives">
  <defs>
    <linearGradient id="hg-chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4170"/><stop offset="1" stop-color="#0d213b"/></linearGradient>
    <linearGradient id="hg-dev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16304f"/><stop offset="1" stop-color="#0d1e34"/></linearGradient>
    <filter id="hg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g fill="none">${tr}${fl}</g>
  <g class="pins">${pins.map(d => `<path d="${d}"/>`).join('')}</g>
  <rect x="215" y="125" width="90" height="90" rx="8" fill="url(#hg-chip)" stroke="#4fb3ff" stroke-width="1.5"/>
  <rect x="229" y="139" width="62" height="62" rx="4" fill="none" stroke="#4fb3ff" stroke-opacity=".45"/>
  <text x="260" y="166" class="chip-t">A+</text><text x="260" y="184" class="chip-s">220-1201</text>

  <g class="dev"><rect x="55" y="52" width="66" height="84" rx="5"/>
    <path d="M55 80H121M55 108H121" class="ln"/>
    <circle cx="66" cy="66" r="3" class="led l1"/><circle cx="66" cy="94" r="3" class="led l2"/><circle cx="66" cy="122" r="3" class="led l3"/>
    <path d="M78 66H112M78 94H112M78 122H112" class="ln"/></g>
  <text x="88" y="152" class="lbl">SRV-01</text>

  <g class="dev"><path d="M226 66a16 16 0 0 1 4-31a22 22 0 0 1 41-6a17 17 0 0 1 21 20a12 12 0 0 1-3 17Z"/></g>
  <text x="300" y="60" class="lbl" style="text-anchor:start">IaaS · SaaS</text>

  <g class="dev"><rect x="395" y="72" width="76" height="32" rx="5"/>
    <path d="M410 72V52M456 72V52" class="ln"/>
    <circle cx="410" cy="88" r="2.6" class="led l2"/><circle cx="421" cy="88" r="2.6" class="led l1"/><circle cx="432" cy="88" r="2.6" class="led l3"/></g>
  <g class="wifi"><path d="M440 46a12 12 0 0 1 16 0"/><path d="M434 40a20 20 0 0 1 28 0"/><path d="M428 34a28 28 0 0 1 40 0"/></g>
  <text x="433" y="120" class="lbl">192.168.1.1</text><text x="487" y="44" class="lbl">5 GHz</text>

  <g class="dev"><rect x="380" y="226" width="80" height="50" rx="4"/><path d="M370 282H470L462 292H378Z"/></g>
  <text x="388" y="244" class="term">C:\\&gt; ipconfig</text><text x="388" y="258" class="term">169.254.x.x?</text>
  <rect x="388" y="263" width="6" height="8" class="cursor"/>

  <g class="dev"><rect x="104" y="236" width="30" height="54" rx="6"/><path d="M114 284H124" class="ln"/></g>
  <text x="119" y="306" class="lbl">MDM</text>

  <g class="dev"><rect x="228" y="281" width="64" height="12" rx="3"/><rect x="228" y="296" width="64" height="12" rx="3"/><rect x="228" y="311" width="64" height="12" rx="3"/>
    <circle cx="284" cy="287" r="2.2" class="led l1"/><circle cx="284" cy="302" r="2.2" class="led l3"/><circle cx="284" cy="317" r="2.2" class="led l2"/></g>
  <text x="260" y="337" class="lbl">RAID 6</text>
</svg>`;
})();

function renderHome() {
  const attempted = BANK.filter(q => store.stats[q.id]);
  const mastered = BANK.filter(q => (store.stats[q.id]?.box || 0) >= 3).length;
  const due = dueList();
  const avg = attempted.length ? attempted.reduce((x, q) => x + store.stats[q.id].last, 0) / attempted.length : 0;
  const lastExams = store.exams.slice(-5).reverse();

  const bars = Object.entries(DOMAINS).map(([d, name]) => {
    const qs = BANK.filter(q => String(q.domain) === d);
    const p = qs.length ? qs.reduce((x, q) => x + (store.stats[q.id]?.last || 0), 0) / qs.length : 0;
    const seen = qs.filter(q => store.stats[q.id]).length;
    return `<div class="dbar"><span>${d}.0 ${esc(name)}</span><div class="track" title="${seen}/${qs.length} attempted"><div class="fill" style="width:${p * 100}%"></div></div><b class="small">${fmtPct(p)}</b></div>`;
  }).join('');

  const list = filteredBank();
  const rows = list.map((q, i) => {
    const s = store.stats[q.id];
    const chip = s ? `<span class="score-chip ${grade(s.last)}">${fmtPct(s.last)}</span>` : '<span class="muted small">—</span>';
    const dots = s ? `<span class="box-dots" title="Spaced-repetition box ${s.box}/5">${'●'.repeat(s.box)}<span class="off">${'●'.repeat(5 - s.box)}</span></span>` : '';
    return `<tr class="q-row" data-act="open" data-i="${i}">
      <td><b>${esc(q.title)}</b><div class="small muted">${esc(q.ref || '')}${q.ref ? ' · ' : ''}Obj ${esc(q.objective)}</div></td>
      <td><span class="pill ${q.source}">${q.source === 'messer' ? 'Messer' : 'Original'}</span></td>
      <td class="hide-sm small">${q.domain}.0 ${esc(DOMAINS[q.domain])}</td>
      <td class="hide-sm small">${esc(TYPES[q.type])}</td>
      <td>${chip}</td><td class="hide-sm">${dots}</td></tr>`;
  }).join('');

  const opt = (v, label, curv) => `<option value="${esc(v)}" ${curv === v ? 'selected' : ''}>${esc(label)}</option>`;
  $app.innerHTML = `
  <section class="landing">
    <div class="landing-copy">
      <span class="eyebrow"><span class="live"></span>CompTIA A+ 220-1201 · Core 1 · PBQ Trainer</span>
      <h1>Master the hands-on questions <span class="grad">before exam day</span></h1>
      <p>${BANK.length} performance-based questions${HAS_MESSER ? ` (${BANK.filter(q => q.source === 'messer').length} from your Professor Messer practice exams, ${BANK.filter(q => q.source === 'original').length} original)` : ''} and ${MCQS.length} multiple-choice questions${HAS_MESSER_MCQ ? ` (${MCQS.filter(q => q.source === 'messer').length} from Professor Messer)` : ''}: drag and drop, ordering, router and BIOS configuration sims, a working command prompt, and full-length timed practice exams. PBQs are scored with partial credit, just like the real exam.</p>
      <div class="row landing-cta">
        <button class="btn primary" data-act="full-setup">Start a full practice exam</button>
        <button class="btn glass" data-act="smart">Smart practice</button>
      </div>
      <div class="landing-stats">
        <div><b>${attempted.length}/${BANK.length}</b><span>Attempted</span></div>
        <div><b>${mastered}</b><span>Mastered</span></div>
        <div><b>${fmtPct(avg)}</b><span>Avg score</span></div>
        <div><b>${due.length}</b><span>Due today</span></div>
      </div>
    </div>
    <div class="landing-art">${HERO_ART}</div>
  </section>

  <section class="hero">
    <div class="card">
      <h3>Study modes</h3>
      <div class="modes">
        <button class="mode primary" data-act="full-setup"><h3>Full practice exam</h3><p>${FULL_FORMS.full.pbq} PBQs then ${FULL_FORMS.full.mcq} multiple choice in ${FULL_FORMS.full.min} minutes, weighted by exam domain. Scaled score.</p></button>
        <button class="mode" data-act="mcq-drill" ${MCQS.length ? '' : 'disabled style="opacity:.5"'}><h3>Multiple-choice drill</h3><p>25 questions weighted to new and missed ones, with the reason after every answer.</p></button>
        <button class="mode" data-act="tc-setup"><h3>PBQ test-centre mode</h3><p>Looks and flows like the real exam: no hints, mark for review, item review, scaled score.</p></button>
        <button class="mode" data-act="exam"><h3>Exam simulation</h3><p>${EXAM_SIZE} PBQs, ${EXAM_SIZE * EXAM_MIN_PER_Q}-min timer, flag &amp; skip, scored at the end with partial credit.</p></button>
        <button class="mode" data-act="smart"><h3>Smart practice</h3><p>10 PBQs weighted to new, weak and due items. Instant per-item feedback.</p></button>
        <button class="mode" data-act="due" ${due.length ? '' : 'disabled style="opacity:.5"'}><h3>Review due (${due.length})</h3><p>Spaced repetition: missed items come back sooner, mastered ones later.</p></button>
      </div>
    </div>
    <div class="card">
      <h3>Mastery by exam domain</h3>
      <div class="domain-bars">${bars}</div>
      ${lastExams.length ? `<h3 style="margin-top:16px">Recent exam sims</h3><div class="row">${lastExams.map(e => `<span class="pill" title="${new Date(e.at).toLocaleString()}"><span class="score-chip ${grade(e.p)}">${fmtPct(e.p)}</span> · ${new Date(e.at).toLocaleDateString()}</span>`).join('')}</div>` : ''}
      <details style="margin-top:14px"><summary><b>PBQ exam-day tactics</b></summary>
        <ul class="tips" style="margin-top:8px">
          <li>PBQs come first. Read each one; if it's long, <b>flag it and skip</b> — answer the multiple choice, then return. Simulations can be revisited.</li>
          <li><b>Partial credit is awarded</b>, so fill every box even when unsure. Never leave a slot empty.</li>
          <li>Check for “not all options will be used” — distractors are normal.</li>
          <li>Use the <b>Reset</b> button if a sim gets messy, but budget time: ~4–5 min per PBQ max.</li>
          <li>PBQs test the same objectives as MCQs. Knowing the objectives cold beats memorising formats.</li>
        </ul>
      </details>
    </div>
  </section>

  <section class="card">
    <div class="filters">
      <h3 style="margin:0 8px 0 0">Question bank</h3>
      ${HAS_MESSER ? `<select data-filter="source">${opt('', 'All sources', filters.source)}${opt('messer', 'Professor Messer', filters.source)}${opt('original', 'Original', filters.source)}</select>` : ''}
      <select data-filter="domain">${opt('', 'All domains', filters.domain)}${Object.entries(DOMAINS).map(([d, n]) => opt(d, `${d}.0 ${n}`, filters.domain)).join('')}</select>
      <select data-filter="type">${opt('', 'All types', filters.type)}${Object.entries(TYPES).map(([k, n]) => opt(k, n, filters.type)).join('')}</select>
      <select data-filter="status">${opt('', 'Any status', filters.status)}${opt('new', 'New', filters.status)}${opt('weak', 'Weak (<70%)', filters.status)}${opt('due', 'Due', filters.status)}${opt('mastered', 'Mastered', filters.status)}</select>
      <input data-filter="text" placeholder="Search…" value="${esc(filters.text)}" style="min-width:140px">
      <span class="spacer"></span>
      <button class="btn primary" data-act="practice-all" ${list.length ? '' : 'disabled'}>Practice these (${list.length})</button>
    </div>
    <div style="overflow-x:auto"><table class="bank">
      <thead><tr><th>Question</th><th>Source</th><th class="hide-sm">Domain</th><th class="hide-sm">Type</th><th>Last</th><th class="hide-sm">Box</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" class="muted">No questions match these filters.</td></tr>'}</tbody>
    </table></div>
    <div class="row" style="margin-top:14px">
      <span class="muted small">Progress is saved in this browser.</span><span class="spacer"></span>
      <button class="btn ghost" data-act="export">Export progress</button>
      <button class="btn ghost" data-act="import">Import</button>
      <button class="btn ghost" data-act="wipe">Reset progress</button>
      <input type="file" id="import-file" accept="application/json" hidden>
    </div>
  </section>`;
}

// ---------- rendering: full practice exam ----------
function renderFullStart() {
  const cur = store.settings.fullForm || 'full';
  const opts = Object.entries(FULL_FORMS).map(([k, f]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${f.label}: ${f.pbq} PBQs + ${f.mcq} multiple choice, ${f.min} min</option>`).join('');
  const f = fullForm();
  $app.innerHTML = `<div class="tc-panel">
    <h2>A+ Core 1 (220-1201) full practice exam</h2>
    <p>Built like the real exam: performance-based questions first, then multiple choice. You have <b>${f.min} minutes</b> for <b>${f.pbq + f.mcq} questions</b>. The real exam has up to 90 questions in 90 minutes, and you need <b>${PASS_SCORE}</b> on a 100–900 scale to pass.</p>
    <ul class="tips">
      <li><b>Budget your time.</b> If a PBQ is taking more than 4–5 minutes, tick <b>Mark for review</b>, move on, and come back after the multiple choice.</li>
      <li>Some questions say <b>Choose two</b>. They count only if every choice is right.</li>
      <li>Multiple-choice questions are drawn by domain weight: Mobile 13%, Networking 23%, Hardware 25%, Virtualization & Cloud 11%, Troubleshooting 28%.</li>
      <li>There are no hints or marks until you end the exam. Then you can review every answer with an explanation.</li>
    </ul>
    <div class="tc-opts"><label>Exam length <select data-full="form">${opts}</select></label>
      ${HAS_MESSER || HAS_MESSER_MCQ ? `<label>Questions from <select data-full="src">${[['both', 'Original + Professor Messer'], ['messer', 'Professor Messer only'], ['original', 'Original only']].map(([v, t]) => `<option value="${v}" ${fullSrc() === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}</div>
    ${HAS_MESSER_MCQ ? `<p class="muted small">Your local question pool: ${MCQS.filter(q => q.source === 'messer').length} Professor Messer and ${MCQS.filter(q => q.source === 'original').length} original multiple-choice questions, ${BANK.length} PBQs.</p>` : ''}
    <div class="row" style="margin-top:18px"><button class="btn" data-act="home">Back</button><span class="spacer"></span>
      <button class="btn primary" data-act="full-begin">Begin exam</button></div>
  </div>`;
}

// ---------- rendering: test-centre mode ----------
function renderTcStart() {
  const o = tcOpts();
  const pick = (key, vals) => `<select data-tc="${key}">${vals.map(([v, t]) => `<option value="${v}" ${o[key] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  $app.innerHTML = `<div class="tc-panel">
    <h2>A+ Core 1 practice exam: performance-based questions</h2>
    <p>This mode works like exam day. Questions have no titles, objective tags or hints, and nothing is marked until you end the exam.</p>
    <ul class="tips">
      <li>On the real exam, the PBQs usually come first. You can move back and forth and change any answer until you end the exam.</li>
      <li>Tick <b>Mark for review</b> on anything you want to revisit. <b>Item review</b> lists every question as Unseen, Incomplete or Complete.</li>
      <li>Partial credit counts, so answer every part. <b>Reset</b> puts a simulation back to its starting state.</li>
      <li>When the timer reaches zero, the exam ends and is scored automatically.</li>
    </ul>
    <div class="tc-opts">
      <label>Number of PBQs ${pick('n', [[3, '3'], [4, '4'], [5, '5'], [6, '6']])}</label>
      <label>Time per PBQ ${pick('min', [[3, '3 min (tight)'], [4, '4 min (standard)'], [5, '5 min (relaxed)']])}</label>
      <span class="muted">Total: <b>${o.n * o.min} minutes</b></span>
    </div>
    <div class="row" style="margin-top:18px"><button class="btn" data-act="home">Back</button><span class="spacer"></span>
      <button class="btn primary" data-act="tc-begin">Begin exam</button></div>
  </div>`;
}

function renderItemReview() {
  const ids = session.ids;
  const marked = ids.filter(id => session.flags[id]);
  const open = ids.filter(id => itemStatus(id) !== 'Complete');
  const rows = ids.map((id, i) => {
    const st = itemStatus(id);
    return `<tr class="q-row" data-act="goto" data-i="${i}"><td>Question ${i + 1}</td>
      <td><span class="tc-status ${st.toLowerCase()}">${st}</span></td><td>${session.flags[id] ? '⚑ Marked' : ''}</td></tr>`;
  }).join('');
  const confirmBox = session.confirmEnd ? `<div class="tc-confirm" role="alertdialog" aria-label="End exam">
      <p><b>End the exam?</b> ${open.length ? `${open.length} question${open.length > 1 ? 's are' : ' is'} not complete. ` : ''}${marked.length ? `${marked.length} marked for review. ` : ''}You can't change any answers after this.</p>
      <div class="row"><button class="btn primary" data-act="end-exam">Yes, end the exam</button><button class="btn" data-act="cancel-end">No, return to review</button></div>
    </div>` : '';
  $app.innerHTML = `<div class="tc-panel">
    <h2>Item review</h2>
    <p class="muted">Select a question to return to it. Your answers are kept until you end the exam.</p>
    <table class="bank tc-review"><thead><tr><th>Question</th><th>Status</th><th>Marked</th></tr></thead><tbody>${rows}</tbody></table>
    ${confirmBox}
    <div class="row" style="margin-top:16px">
      <button class="btn" data-act="rev-marked" ${marked.length ? '' : 'disabled'}>Review marked (${marked.length})</button>
      <button class="btn" data-act="rev-open" ${open.length ? '' : 'disabled'}>Review incomplete (${open.length})</button>
      <span class="spacer"></span>
      ${session.confirmEnd ? '' : '<button class="btn primary" data-act="ask-end">End exam</button>'}
    </div>
  </div>`;
}

// Domain and objective breakdown for any finished exam.
function examBreakdown() {
  const dom = {}, missed = new Set();
  session.ids.forEach(id => {
    const q = byId[id], s = session.attempts[id].score;
    const d = dom[q.domain] || (dom[q.domain] = { sum: 0, n: 0 });
    d.sum += s.p; d.n++;                         // average per question, same as the overall score
    if (s.p < 1) missed.add(q.objective);
  });
  const bars = Object.keys(dom).sort().map(d => {
    const p = dom[d].sum / dom[d].n;
    return `<div class="dbar"><span>${d}.0 ${esc(DOMAINS[d])}</span><div class="track"><div class="fill ${grade(p)}" style="width:${p * 100}%"></div></div><b class="small">${fmtPct(p)}</b></div>`;
  }).join('');
  const objs = [...missed].sort((x, y) => x.localeCompare(y, undefined, { numeric: true }))
    .map(o => `<button class="btn" data-act="obj" data-obj="${esc(o)}">Practise ${esc(o)}</button>`).join('');
  return `<h3 style="margin-top:18px">Score by domain</h3><div class="domain-bars">${bars}</div>
    ${objs ? `<h3 style="margin-top:16px">Objectives to review</h3><div class="row">${objs}</div>` : '<p class="muted">Every objective in this exam scored 100%.</p>'}`;
}

// ---------- rendering: question ----------
function pills(q) {
  return `<span class="pill ${q.source}">${q.source === 'messer' ? 'Messer ' + esc(q.ref || '') : 'Original'}</span>
    <span class="pill">${q.domain}.0 ${esc(DOMAINS[q.domain])}</span>
    <span class="pill">Obj ${esc(q.objective)}</span>
    <span class="pill">${esc(TYPES[q.type])}</span>`;
}

function renderQuestion() {
  const { q, a } = cur();
  const exam = session.mode === 'exam';
  const locked = isLocked();
  const fb = a.checked;
  const first = session.idx === 0, last = session.idx === session.ids.length - 1;

  if (session.real && !session.submitted) {
    // Test-centre screen: the question text and the simulation only. No title, tags, feedback or hints.
    session.seen[q.id] = true;
    $app.innerHTML = `
    <div class="qwrap tc-q">
      <div class="prompt">${q.prompt}</div>
      ${q.exhibit ? `<div class="exhibit">${q.exhibitTitle ? `<div class="exhibit-title">${esc(q.exhibitTitle)}</div>` : ''}${q.exhibit}</div>` : ''}
      ${q.image ? `<div class="exhibit"><img class="banner-img" src="${esc(q.image)}" alt="Exhibit"></div>` : ''}
      <div id="qbody">${renderBody(q, a, false, false)}</div>
      <div class="actions tc-bar">
        <button class="btn" data-act="reset">Reset</button><span class="spacer"></span>
        <button class="btn" data-act="prev" ${first ? 'disabled' : ''}>Previous</button>
        <button class="btn" data-act="${last ? 'review' : 'next'}">Next</button>
        <button class="btn primary" data-act="review">Item review</button>
      </div>
    </div>`;
    if (q.type === 'cli') scrollTerm();
    return;
  }

  const nav = exam ? `<div class="exam-nav">${session.ids.map((id, i) =>
    `<button data-act="goto" data-i="${i}" class="${i === session.idx ? 'cur' : ''} ${session.attempts[id]?.dirty ? 'done' : ''} ${session.flags[id] ? 'flag' : ''}" title="PBQ ${i + 1}">${i + 1}</button>`).join('')}</div>` : '';

  let banner = '';
  if (fb && a.score) {
    const g = grade(a.score.p);
    banner = `<div class="result-banner ${g}">${a.revealed ? 'Answer revealed' : g === 'good' ? 'Nice work' : g === 'mid' ? 'Partial credit' : 'Needs work'} — ${a.score.earned} / ${a.score.total} correct (${fmtPct(a.score.p)})</div>`;
  }

  let actions;
  if (exam && !session.submitted) {
    actions = `<button class="btn" data-act="prev" ${first ? 'disabled' : ''}>← Prev</button>
      <button class="btn ${session.flags[q.id] ? 'on' : ''}" data-act="flag">⚑ ${session.flags[q.id] ? 'Flagged' : 'Flag for review'}</button>
      <button class="btn" data-act="reset">Reset</button><span class="spacer"></span>
      ${last ? '' : '<button class="btn" data-act="next">Next →</button>'}
      <button class="btn primary" data-act="submit">Submit exam</button>`;
  } else if (exam) {
    actions = `<button class="btn" data-act="prev" ${first ? 'disabled' : ''}>← Prev</button>
      <button class="btn" data-act="results">Back to results</button><span class="spacer"></span>
      <button class="btn" data-act="next" ${last ? 'disabled' : ''}>Next →</button>`;
  } else {
    actions = `<button class="btn" data-act="prev" ${first ? 'disabled' : ''}>← Prev</button>
      ${fb ? '<button class="btn primary" data-act="retry">Try again</button>' : '<button class="btn primary" data-act="check">Check answer</button>'}
      ${fb ? '' : '<button class="btn" data-act="reset">Reset</button><button class="btn ghost" data-act="reveal">Show answer</button>'}
      <span class="spacer"></span>
      <button class="btn" data-act="next" ${last ? 'disabled' : ''}>Next →</button>
      <button class="btn ghost" data-act="home">End session</button>`;
  }

  $app.innerHTML = `
  <div class="qwrap ${locked ? 'locked' : ''}">
    ${nav}
    <div class="qhead"><h2>${q.type === 'mcq' ? 'Multiple choice' : esc(q.title)}</h2>${pills(q)}</div>
    <div class="prompt">${q.prompt}</div>
    ${q.exhibit ? `<div class="exhibit">${q.exhibitTitle ? `<div class="exhibit-title">${esc(q.exhibitTitle)}</div>` : ''}${q.exhibit}</div>` : ''}
    ${q.image ? `<div class="exhibit"><img class="banner-img" src="${esc(q.image)}" alt="Exhibit"></div>` : ''}
    ${banner}
    <div id="qbody">${renderBody(q, a, locked, fb)}</div>
    ${fb ? explainBlock(q) : ''}
    <div class="actions">${actions}</div>
  </div>`;
  if (q.type === 'cli') scrollTerm();
}

function renderBodyOnly() {
  const { q, a } = cur();
  document.getElementById('qbody').innerHTML = renderBody(q, a, isLocked(), a.checked);
  if (q.type === 'cli') scrollTerm();
}

function renderBody(q, a, locked, fb) {
  switch (q.type) {
    case 'match': return bodyMatch(q, a, fb);
    case 'order': return bodyOrder(q, a, locked, fb);
    case 'categorize': return bodyCategorize(q, a, fb);
    case 'fill': return bodyFill(q, a, locked, fb);
    case 'config': return bodyConfig(q, a, locked, fb);
    case 'cli': return bodyCli(q, a, locked, fb);
    case 'mcq': return bodyMcq(q, a, locked, fb);
  }
  return '';
}

function explainBlock(q) {
  const src = q.source === 'messer'
    ? `Source: Professor Messer 220-1201 Core 1 Practice Exams v1.12 — ${esc(q.ref)}${q.page ? `, answer page ${q.page}` : ''}.${q.video ? ` Video: <a href="${esc(q.video)}" target="_blank" rel="noopener">${esc(q.video)}</a>` : ''}`
    : `Original question written for this trainer, mapped to 220-1201 objective ${esc(q.objective)}.`;
  return `<div class="explain">${q.explain ? `<h4>Why</h4><div>${q.explain}</div>` : ''}<div class="source" style="margin-top:8px">${src}</div></div>`;
}

const fixLine = txt => `<div class="fix">✓ Correct: ${esc(txt)}</div>`;
const whyLine = txt => txt ? `<div class="why">${esc(txt)}</div>` : '';

// match
function tokHtml(q, pool, id, src) {
  const t = q.pools[pool].tokens.find(x => x.id === id);
  if (!t) return '';
  return `<div class="tok ${t.img ? 'has-img' : ''}" data-tok="${esc(pool)}|${esc(id)}" data-src="${esc(src)}" tabindex="0" role="button">${t.img ? `<img src="${esc(t.img)}" alt="">` : ''}<span>${esc(t.label)}</span></div>`;
}
function tokLabel(q, pool, id) { return q.pools[pool].tokens.find(x => x.id === id)?.label ?? id; }

function bodyMatch(q, a, fb) {
  const used = new Set();
  if (!q.reuse) q.slots.forEach((s, si) => s.drops.forEach((d, di) => { if (a.ans[si][di]) used.add(d.pool + '|' + a.ans[si][di]); }));
  const slots = a.slotOrder.map(si => {
    const s = q.slots[si];
    const drops = s.drops.map((d, di) => {
      const v = a.ans[si][di];
      const st = fb ? (matchOk(q, a, si, di) ? 'ok' : 'bad') : '';
      return `<div class="drop ${st}" data-drop="s:${si}:${di}" tabindex="0" role="button" aria-label="Drop zone: ${esc(d.ph || q.pools[d.pool].label)}">${v ? tokHtml(q, d.pool, v, `s:${si}:${di}`) : `<span class="ph">${esc(d.ph || q.pools[d.pool].label)}</span>`}</div>`;
    }).join('');
    const fixes = fb ? s.drops.map((d, di) => matchOk(q, a, si, di) ? '' : fixLine(tokLabel(q, d.pool, d.answer[0]))).join('') : '';
    return `<div class="slot ${s.img ? '' : 'no-img'}">
      ${s.img ? `<img class="slot-img" src="${esc(s.img)}" alt="${esc(s.alt || 'Exhibit')}">` : ''}
      <div>${s.label || s.letter ? `<div class="slot-label">${s.letter ? `<span class="letter">${esc(s.letter)}</span>` : ''}${esc(s.label || '')}</div>` : ''}
        <div class="drops">${drops}</div>${fixes}${fb ? whyLine(s.why) : ''}</div></div>`;
  }).join('');
  const pools = Object.entries(q.pools).map(([k, p]) => {
    const toks = a.tokOrder[k].filter(id => q.reuse || !used.has(k + '|' + id)).map(id => tokHtml(q, k, id, 'pool')).join('');
    return `<div class="pool" data-drop="pool:${esc(k)}"><h4>${esc(p.label)}</h4><div class="toks">${toks || '<span class="empty">All placed — drag one back here to remove it.</span>'}</div></div>`;
  }).join('');
  return `<div class="match-grid"><div class="slots">${slots}</div><div class="pools">${pools}</div></div>`;
}

// order
function bodyOrder(q, a, locked, fb) {
  const item = id => q.items.find(t => t.id === id);
  return `<ol class="order-list">${a.ans.map((id, i) => {
    const t = item(id);
    const st = fb ? (q.items[i].id === id ? 'ok' : 'bad') : '';
    const pos = q.positions ? q.positions[i] : `Step ${i + 1}`;
    return `<li class="order-item ${st}" data-drop="pos:${i}">
      <span class="pos">${esc(pos)}</span>
      <div class="tok" data-tok="o|${esc(id)}" data-src="pos:${i}" tabindex="0" role="button">
        <span class="row" style="flex-wrap:nowrap;width:100%">${t.swatch ? `<span class="swatch" style="background:${t.swatch}"></span>` : ''}<span>${esc(t.label)}</span><span class="grip">⋮⋮</span></span>
      </div>
      <span class="mv">${locked ? '' : `<button data-act="mv" data-i="${i}" data-d="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button><button data-act="mv" data-i="${i}" data-d="1" aria-label="Move down" ${i === a.ans.length - 1 ? 'disabled' : ''}>↓</button>`}</span>
      ${fb && st === 'bad' ? fixLine(q.items[i].label) : ''}${fb && st === 'bad' ? whyLine(q.items[i].why) : ''}
    </li>`;
  }).join('')}</ol>`;
}

// categorize
function bodyCategorize(q, a, fb) {
  const tok = (t, src) => {
    const st = fb ? (a.ans[t.id] === t.bucket ? 'ok' : 'bad') : '';
    return `<div class="tok ${st}" data-tok="c|${esc(t.id)}" data-src="${esc(src)}" tabindex="0" role="button"><span>${esc(t.label)}</span></div>`;
  };
  const items = a.itemOrder.map(id => q.items.find(t => t.id === id));
  const unplaced = items.filter(t => !a.ans[t.id]);
  const buckets = q.buckets.map(b => `<div class="bucket" data-drop="b:${esc(b)}"><h4>${esc(b)}</h4><div class="toks">${items.filter(t => a.ans[t.id] === b).map(t => tok(t, 'b:' + b)).join('')}</div></div>`).join('');
  const review = fb ? `<div class="cat-review">${q.items.filter(t => a.ans[t.id] !== t.bucket || t.why).map(t =>
    `<div>${a.ans[t.id] === t.bucket ? '✓' : '✗'} <b>${esc(t.label)}</b> → ${esc(t.bucket)}${t.why ? ` <span class="muted">— ${esc(t.why)}</span>` : ''}</div>`).join('')}</div>` : '';
  return `<div class="pool cat-pool" data-drop="pool:items"><h4>Items to place</h4><div class="toks">${unplaced.map(t => tok(t, 'pool')).join('') || '<span class="empty">All items placed.</span>'}</div></div>
    <div class="buckets">${buckets}</div>${review}`;
}

// fill
function bodyFill(q, a, locked, fb) {
  return `<div class="blanks">${q.blanks.map((b, i) => {
    const st = fb ? (fillOk(b, a.ans[i]) ? 'ok' : 'bad') : '';
    const ctl = b.options
      ? `<select data-fill="${i}" ${locked ? 'disabled' : ''}><option value="">— select —</option>${b.options.map(o => `<option ${a.ans[i] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : `<input data-fill="${i}" value="${esc(a.ans[i])}" placeholder="${esc(b.ph || 'Type answer')}" ${locked ? 'disabled' : ''} autocomplete="off">`;
    return `<div class="blank ${b.img ? 'has-img' : ''} ${st}">
      ${b.img ? `<img src="${esc(b.img)}" alt="${esc(b.label || 'Exhibit')}">` : ''}
      ${b.label ? `<label>${esc(b.label)}</label>` : ''}${ctl}
      ${fb && st === 'bad' ? fixLine(b.show ?? [].concat(b.accept)[0]) : ''}${fb ? whyLine(b.why) : ''}</div>`;
  }).join('')}</div>`;
}

// config sim
function bodyConfig(q, a, locked, fb) {
  const tab = a.tab || 0;
  const sec = q.sections[tab];
  const nav = q.sections.map((s, i) => {
    let mk = '';
    if (fb) mk = s.fields.every(f => fieldOk(f, a.ans[f.id], a.ans)) ? '<span class="mk" style="color:var(--ok)">✓</span>' : '<span class="mk" style="color:var(--bad)">✗</span>';
    return `<button data-act="tab" data-i="${i}" class="${i === tab ? 'cur' : ''}">${esc(s.title)}${mk}</button>`;
  }).join('');
  const rows = sec.fields.map(f => {
    const v = a.ans[f.id];
    const st = fb ? (fieldOk(f, v, a.ans) ? 'ok' : 'bad') : '';
    let ctl;
    if (f.kind === 'select') ctl = `<select data-cfg="${esc(f.id)}" ${locked ? 'disabled' : ''}><option value="">— select —</option>${f.options.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    else if (f.kind === 'toggle') ctl = `<label class="switch"><input type="checkbox" data-cfg="${esc(f.id)}" ${v ? 'checked' : ''} ${locked ? 'disabled' : ''}><span>${esc(f.onLabel || 'Enabled')}</span></label>`;
    else ctl = `<input data-cfg="${esc(f.id)}" value="${esc(v)}" placeholder="${esc(f.ph || '')}" ${locked ? 'disabled' : ''} autocomplete="off" spellcheck="false">`;
    const show = f.show ?? (f.kind === 'toggle' ? ([].concat(f.answer)[0] ? 'Enabled (checked)' : 'Disabled (unchecked)') : [].concat(f.answer)[0]);
    return `<div class="cfg-row ${st}"><label>${esc(f.label)}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</label><div>${ctl}</div>
      ${fb && st === 'bad' ? fixLine(show) : ''}${fb ? whyLine(f.why) : ''}</div>`;
  }).join('');
  return `<div class="device"><div class="device-bar"><span class="dots"><i></i><i></i><i></i></span>${esc(q.device || 'Device configuration')}</div>
    <div class="device-body"><nav class="device-nav">${nav}</nav>
    <div class="device-panel"><h3 style="margin:0">${esc(sec.title)}</h3>${sec.note ? `<div class="small muted">${sec.note}</div>` : ''}${rows}</div></div></div>`;
}

// command line sim
function bodyCli(q, a, locked, fb) {
  const host = q.host || 'C:\\Users\\tech>';
  const qs = q.questions.map((x, i) => {
    const st = fb ? (cliOk(x, a.ans[i]) ? 'ok' : 'bad') : '';
    return `<div class="cli-q ${st}"><p>${i + 1}. ${esc(x.q)}</p>
      <select data-cliq="${i}" ${locked ? 'disabled' : ''}><option value="">— select —</option>${x.options.map((o, j) => `<option value="${j}" ${String(a.ans[i]) === String(j) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
      ${fb && st === 'bad' ? fixLine(x.options[x.answer]) : ''}${fb ? whyLine(x.why) : ''}</div>`;
  }).join('');
  const hints = q.hints ? `<div class="cmd-hints">Try: ${q.hints.map(h => `<code data-act="cmd" data-cmd="${esc(h)}">${esc(h)}</code>`).join(' ')}</div>` : '';
  return `<div class="cli-grid">
    <div><div class="terminal"><div class="tbar"><span>Command Prompt</span><span>${esc(q.machine || '')}</span></div>
      <div class="tbody" id="tbody" data-act="focus-term"><div id="tlines">${esc(a.term.join('\n'))}</div><div class="inrow"><span>${esc(host)}</span><input id="term-in" data-term spellcheck="false" autocomplete="off" aria-label="Command input"></div></div></div>${hints}</div>
    <div class="cli-qs">${qs}</div></div>`;
}
// multiple choice
function bodyMcq(q, a, locked, fb) {
  const opts = a.optOrder.map((i, k) => {
    const on = a.ans.includes(i), right = q.answer.includes(i);
    const st = fb ? (right ? 'ok' : on ? 'bad' : '') : '';
    return `<label class="mcq-opt ${st} ${on ? 'on' : ''}"><input type="${q.multi ? 'checkbox' : 'radio'}" name="mcq-${esc(q.id)}" data-mcq="${i}" ${on ? 'checked' : ''} ${locked ? 'disabled' : ''}>
      <span class="mcq-letter">${'ABCDEFGH'[k]}</span><span>${esc(q.options[i])}</span>${fb && right && !on ? '<span class="mcq-missed">correct answer</span>' : ''}</label>`;
  }).join('');
  return `<div class="mcq ${fb ? (mcqOk(q, a) ? 'is-ok' : 'is-bad') : ''}">${opts}</div>`;
}

function scrollTerm() { const b = document.getElementById('tbody'); if (b) b.scrollTop = b.scrollHeight; }

function runCommand(q, a, raw) {
  const host = q.host || 'C:\\Users\\tech>';
  const cmd = raw.trim();
  a.term.push(host + raw);
  if (cmd) { a.hist.push(raw); a.histPos = a.hist.length; }
  if (!cmd) { /* blank line */ }
  else if (/^cls$/i.test(cmd)) a.term = [];
  else if (/^(help|\/\?|\?)$/i.test(cmd)) a.term.push('Commands available in this simulation:\n  ' + (q.hints || []).join('\n  ') + '\n  cls\n');
  else {
    const n = normCmd(cmd);
    const hit = q.commands.find(c => (c.in || []).some(x => normCmd(x) === n) || (c.re && new RegExp(c.re, 'i').test(cmd)));
    if (hit) a.term.push(hit.out.replace(/\{arg\}/g, cmd.split(/\s+/).slice(1).join(' ')));
    else {
      const word = n.split(' ')[0];
      const fb = q.fallback && q.fallback[word];
      if (fb) a.term.push(fb.replace(/\{arg\}/g, cmd.split(/\s+/).slice(1).join(' ')));
      else if (['ipconfig', 'ping', 'nslookup', 'tracert', 'netstat', 'pathping', 'hostname', 'net', 'netsh', 'arp', 'route'].includes(word))
        a.term.push('This command variation is not part of this simulation. Type "help" to see what is available.\n');
      else a.term.push(`'${cmd.split(/\s+/)[0]}' is not recognized as an internal or external command,\noperable program or batch file.\n`);
    }
  }
  document.getElementById('tlines').textContent = a.term.join('\n');
  scrollTerm();
}

// ---------- results ----------
const fullFormMin = () => (Object.values(FULL_FORMS).find(f => f.label === session.form) || FULL_FORMS.full).min;
function renderResults() {
  const rows = session.ids.map((id, i) => {
    const q = byId[id]; const a = session.attempts[id];
    return `<tr><td>${i + 1}</td><td><b>${esc(q.title)}</b><div class="small muted">${esc(TYPES[q.type])} · ${q.domain}.0 ${esc(DOMAINS[q.domain])}</div></td>
      <td><span class="score-chip ${grade(a.score.p)}">${a.score.earned}/${a.score.total} (${fmtPct(a.score.p)})</span></td>
      <td><button class="btn" data-act="goto" data-i="${i}">Review</button></td></tr>`;
  }).join('');
  const p = examScore();
  let head;
  if (session.full) {
    const scaled = Math.round(100 + 800 * p), pass = scaled >= PASS_SCORE;
    const pb = session.ids.filter(id => byId[id].type !== 'mcq'), mc = session.ids.filter(id => byId[id].type === 'mcq');
    const pbP = pb.length ? pb.reduce((x, id) => x + session.attempts[id].score.p, 0) / pb.length : 0;
    const mcRight = mc.filter(id => session.attempts[id].score.p === 1).length;
    const used = Math.round(((session.endedAt || Date.now()) - (session.endsAt - fullFormMin() * 60000)) / 60000);
    head = `<div class="row"><div><div class="muted small">Estimated scaled score · ${esc(session.form)} practice exam</div>
        <div class="big-score">${scaled}<span class="muted" style="font-size:18px;font-weight:400"> / 900</span></div>
        <div class="tc-verdict ${pass ? 'pass' : 'fail'}">${pass ? 'Pass' : 'Below the passing score'} · passing score ${PASS_SCORE}</div></div>
      <span class="spacer"></span><button class="btn primary" data-act="full-setup">New practice exam</button><button class="btn" data-act="home">Home</button></div>
      <div class="full-sections">
        <div><b>${fmtPct(pbP)}</b><span>Performance-based (${pb.length}, partial credit)</span></div>
        <div><b>${mcRight}/${mc.length}</b><span>Multiple choice correct (${fmtPct(mc.length ? mcRight / mc.length : 0)})</span></div>
        <div><b>${Math.min(used, fullFormMin())} min</b><span>Time used of ${fullFormMin()}</span></div>
      </div>
      <p class="muted small">Raw score ${fmtPct(p)}, with each PBQ counted as ${PBQ_WEIGHT} multiple-choice questions, mapped onto CompTIA's 100–900 scale. CompTIA doesn't publish its real scaling or weighting, so treat this as a guide: aim for 85%+ raw before booking. Select Review on any question to see the answer and why.</p>`;
  } else if (session.real) {
    const scaled = Math.round(100 + 800 * p), pass = scaled >= PASS_SCORE;
    head = `<div class="row"><div><div class="muted small">Estimated scaled score</div>
        <div class="big-score">${scaled}<span class="muted" style="font-size:18px;font-weight:400"> / 900</span></div>
        <div class="tc-verdict ${pass ? 'pass' : 'fail'}">${pass ? 'Pass' : 'Below the passing score'} · passing score ${PASS_SCORE}</div></div>
      <span class="spacer"></span><button class="btn primary" data-act="tc-setup">New test-centre exam</button><button class="btn" data-act="home">Home</button></div>
      <p class="muted small">Raw PBQ score ${fmtPct(p)}, mapped straight onto CompTIA's 100–900 scale. CompTIA doesn't publish its real scaling or PBQ weighting, so treat this as a guide only. Select Review to see what you got wrong.</p>`;
  } else {
    head = `<div class="row"><div><div class="muted small">PBQ section score (partial credit)</div><div class="big-score score-chip ${grade(p)}">${fmtPct(p)}</div></div>
      <span class="spacer"></span><button class="btn primary" data-act="exam">New exam sim</button><button class="btn" data-act="home">Home</button></div>
      <p class="muted small">CompTIA doesn't publish PBQ weighting. Aim for 85%+ here before exam day; anything under 70% has been scheduled for review tomorrow.</p>`;
  }
  $app.innerHTML = `<div class="card ${session.real ? 'tc-panel tc-report' : ''}">${head}
    <table class="results-table"><thead><tr><th>#</th><th>${session.full ? 'Question' : 'PBQ'}</th><th>Score</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    ${examBreakdown()}</div>`;
}

// ---------- drop logic ----------
function splitTok(tok) { const i = tok.indexOf('|'); return [tok.slice(0, i), tok.slice(i + 1)]; }

function doDrop(tok, src, target, fromRect) {
  const c = cur(); if (!c || isLocked()) return;
  const { q, a } = c;
  const [pool, id] = splitTok(tok);
  const before = tokRects();
  let changed = false;

  if (q.type === 'match') {
    if (target.startsWith('pool:')) {
      if (src.startsWith('s:')) { const [, si, di] = src.split(':'); a.ans[si][di] = null; changed = true; }
    } else if (target.startsWith('s:')) {
      const [, si, di] = target.split(':');
      const d = q.slots[si].drops[di];
      if (d.pool !== pool) { pulse(dropEl(target), 'shake'); buzz([12, 40, 12]); toast(`That box takes a "${q.pools[d.pool].label}" item.`); return; }
      if (src === target) return;
      const prev = a.ans[si][di];
      if (src.startsWith('s:')) { const [, ssi, sdi] = src.split(':'); a.ans[ssi][sdi] = prev; }
      a.ans[si][di] = id; changed = true;
    }
  } else if (q.type === 'order') {
    if (target.startsWith('pos:') && src.startsWith('pos:')) {
      const from = +src.slice(4), to = +target.slice(4);
      if (from !== to) { a.ans.splice(from, 1); a.ans.splice(to, 0, id); changed = true; }
    }
  } else if (q.type === 'categorize') {
    if (target.startsWith('b:')) { a.ans[id] = target.slice(2); changed = true; }
    else if (target.startsWith('pool:')) { delete a.ans[id]; changed = true; }
  }
  if (!changed) return;
  a.dirty = true; renderBodyOnly();
  const tEl = dropEl(target);
  const placed = tEl && [...tEl.querySelectorAll('.tok[data-tok]')].find(e => e.dataset.tok === tok);
  flip(before, placed, fromRect);
  buzz(8);
}

// ---------- motion (micro-interactions) ----------
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => reduceMotion.matches || document.body.classList.contains('tc'); // the exam screen has no animation
const EASE = 'cubic-bezier(.2,.8,.2,1)';
let lastPointer = 'mouse';
const buzz = p => { if (lastPointer === 'touch' && navigator.vibrate) try { navigator.vibrate(p); } catch { /* unsupported */ } };
const dropEl = key => [...$app.querySelectorAll('[data-drop]')].find(e => e.dataset.drop === key) || null;

// Restart a one-shot CSS animation class on an element.
function pulse(el, cls, delay = 0) {
  if (!el || calm()) return;
  el.classList.remove(cls); void el.offsetWidth;
  if (delay) el.style.animationDelay = delay + 'ms';
  el.classList.add(cls);
  el.addEventListener('animationend', function done(ev) {
    if (ev.target !== el || ev.animationName !== cls) return; // ignore the ::after badge and child animations
    el.classList.remove(cls); el.style.animationDelay = ''; el.removeEventListener('animationend', done);
  });
}

// FLIP: remember where each token was, then animate it from there to its new place after a re-render.
function tokRects() {
  const m = new Map(), dup = new Set();
  $app.querySelectorAll('.tok[data-tok]').forEach(el => { const k = el.dataset.tok; if (m.has(k)) dup.add(k); else m.set(k, el.getBoundingClientRect()); });
  dup.forEach(k => m.delete(k));
  return m;
}
function flip(before, placed, fromRect) {
  if (calm()) return;
  const els = [...$app.querySelectorAll('.tok[data-tok]')];
  const count = els.reduce((m, el) => m.set(el.dataset.tok, (m.get(el.dataset.tok) || 0) + 1), new Map());
  els.forEach(el => {
    const r0 = el === placed && fromRect ? fromRect : count.get(el.dataset.tok) === 1 ? before.get(el.dataset.tok) : null;
    if (!r0) { if (el === placed) pulse(el, 'pop'); return; }
    const r1 = el.getBoundingClientRect();
    const dx = r0.left - r1.left, dy = r0.top - r1.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) { if (el === placed) pulse(el, 'pop'); return; }
    const anim = el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: el === placed ? 260 : 210, easing: EASE });
    if (el === placed) anim.onfinish = () => pulse(el, 'pop');
  });
}

// While a token is picked up (drag or click-to-place), light up where it can go.
function markTargets(tok) {
  const c = cur(); if (!c || document.body.classList.contains('tc')) return; // no hints on the exam screen
  const [pool] = splitTok(tok);
  $app.querySelectorAll('.drop[data-drop], .bucket[data-drop], .pool[data-drop]').forEach(el => {
    const k = el.dataset.drop;
    let ok = true;
    if (c.q.type === 'match' && k.startsWith('s:')) { const [, si, di] = k.split(':'); ok = c.q.slots[si].drops[di].pool === pool; }
    if (k.startsWith('pool:') && c.q.type === 'match') ok = k.slice(5) === pool;
    el.classList.add(ok ? 'can-drop' : 'no-drop');
  });
}
function clearTargets() { $app.querySelectorAll('.can-drop, .no-drop').forEach(el => el.classList.remove('can-drop', 'no-drop')); }

// After "Check answer": banner rises, marks pop in one after another, wrong ones shake.
function feedbackMotion() {
  if (calm()) return;
  pulse($app.querySelector('.result-banner'), 'rise');
  [...$app.querySelectorAll('#qbody :is(.drop, .blank, .cfg-row, .cli-q, .order-item, .tok, .mcq-opt):is(.ok, .bad)')]
    .forEach((el, i) => pulse(el, el.classList.contains('ok') ? 'pop-ok' : 'shake', Math.min(i * 55, 700)));
}

// ---------- pointer drag & drop ----------
let drag = null, suppressClick = false;

$app.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const t = e.target.closest('.tok[data-tok]');
  lastPointer = e.pointerType || 'mouse';
  if (!t || isLocked()) return;
  drag = { el: t, x: e.clientX, y: e.clientY, started: false };
});
window.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.started) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    const r = drag.el.getBoundingClientRect();
    const g = drag.el.cloneNode(true);
    g.classList.add('ghost'); g.classList.remove('sel');
    g.style.width = r.width + 'px';
    document.body.appendChild(g);
    Object.assign(drag, { started: true, ghost: g, ox: drag.x - r.left, oy: drag.y - r.top });
    drag.el.classList.add('dragging-src');
    clearSel();
    document.body.classList.add('dragging');
    markTargets(drag.el.dataset.tok);
  }
  e.preventDefault();
  drag.ghost.style.left = (e.clientX - drag.ox) + 'px';
  drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
  if (over !== drag.over) { drag.over?.classList.remove('over'); over?.classList.add('over'); drag.over = over; }
  if (e.clientY < 70) scrollBy(0, -14); else if (e.clientY > innerHeight - 50) scrollBy(0, 14);
}, { passive: false });
function endDrag(e) {
  const d = drag; drag = null;
  if (!d || !d.started) return;
  d.over?.classList.remove('over'); clearTargets();
  document.body.classList.remove('dragging');
  suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);
  const target = e ? document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]') : null;
  const gr = d.ghost.getBoundingClientRect();
  let finished = false;
  const finish = () => { if (finished) return; finished = true; d.ghost.remove(); d.el.classList.remove('dragging-src'); };
  if (!target) {
    // Dropped on nothing: glide back to where it came from.
    if (calm() || !d.el.isConnected) { finish(); return; }
    const sr = d.el.getBoundingClientRect();
    d.ghost.animate([{ transform: 'rotate(-1.5deg) scale(1.04)' }, { transform: `translate(${sr.left - gr.left}px, ${sr.top - gr.top}px)` }],
      { duration: 200, easing: EASE, fill: 'forwards' }).onfinish = finish;
    setTimeout(finish, 450); // never leave a ghost behind if animation frames are throttled
    return;
  }
  finish();
  doDrop(d.el.dataset.tok, d.el.dataset.src, target.dataset.drop, gr);
}
window.addEventListener('pointerup', e => endDrag(e));
window.addEventListener('pointercancel', () => endDrag(null));

function clearSel() { if (sel) { sel.el.classList.remove('sel'); clearTargets(); } sel = null; }
function setSel(el) { clearSel(); sel = { el, tok: el.dataset.tok, src: el.dataset.src }; el.classList.add('sel'); markTargets(sel.tok); pulse(el, 'pop'); }

// ---------- events ----------
document.addEventListener('click', e => {
  if (suppressClick) return;
  const act = e.target.closest('[data-act]');
  if (act && !act.disabled) { handleAct(act.dataset.act, act); return; }
  if (route !== 'q' || isLocked()) return;
  const tok = e.target.closest('.tok[data-tok]');
  const drop = e.target.closest('[data-drop]');
  if (tok) {
    if (sel && sel.el === tok) { clearSel(); return; }
    if (sel && drop && tok.dataset.src !== 'pool') { const s = sel; clearSel(); doDrop(s.tok, s.src, drop.dataset.drop); return; }
    setSel(tok); return;
  }
  if (drop && sel) { const s = sel; clearSel(); doDrop(s.tok, s.src, drop.dataset.drop); }
});

document.addEventListener('keydown', e => {
  const t = e.target;
  if (t.id === 'term-in') {
    const c = cur(); if (!c) return;
    if (e.key === 'Enter') { e.preventDefault(); runCommand(c.q, c.a, t.value); t.value = ''; }
    else if (e.key === 'ArrowUp' && c.a.hist.length) { e.preventDefault(); c.a.histPos = Math.max(0, c.a.histPos - 1); t.value = c.a.hist[c.a.histPos] || ''; }
    else if (e.key === 'ArrowDown' && c.a.hist.length) { e.preventDefault(); c.a.histPos = Math.min(c.a.hist.length, c.a.histPos + 1); t.value = c.a.hist[c.a.histPos] || ''; }
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('.tok[data-tok], [data-drop]')) { e.preventDefault(); t.click(); }
  if (e.key === 'Escape') clearSel();
});

$app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.tc != null) { store.settings.tc = { ...tcOpts(), [t.dataset.tc]: +t.value }; save(); render(); return; }
  if (t.dataset.full != null) { store.settings[t.dataset.full === 'src' ? 'fullSrc' : 'fullForm'] = t.value; save(); render(); return; }
  if (t.dataset.filter != null) {
    filters[t.dataset.filter] = t.value;
    store.settings.filters = filters; save();
    if (t.tagName === 'INPUT') { clearTimeout(renderHome.t); renderHome.t = setTimeout(() => { renderHome(); const i = $app.querySelector('[data-filter="text"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200); }
    else renderHome();
    return;
  }
  const c = cur(); if (!c || isLocked()) return;
  if (t.dataset.fill != null) c.a.ans[+t.dataset.fill] = t.value;
  else if (t.dataset.cfg != null) c.a.ans[t.dataset.cfg] = t.type === 'checkbox' ? t.checked : t.value;
  else if (t.dataset.cliq != null) c.a.ans[+t.dataset.cliq] = t.value;
  else if (t.dataset.mcq != null) {
    const i = +t.dataset.mcq;
    if (c.q.multi) c.a.ans = t.checked ? [...new Set(c.a.ans.concat(i))] : c.a.ans.filter(x => x !== i);
    else c.a.ans = [i];
    $app.querySelectorAll('.mcq-opt').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  }
  else return;
  c.a.dirty = true;
});

function go(i, dir = Math.sign(i - session.idx)) {
  if (i < 0 || i >= session.ids.length) return;
  session.idx = i; route = 'q'; render(); scrollTo(0, 0);
  if (dir) pulse($app.querySelector('.qwrap'), dir > 0 ? 'in-r' : 'in-l');
}

// Swipe left/right on a phone to move between questions (ignored on tokens, fields, terminal and wide exhibits).
let swipe = null;
$app.addEventListener('touchstart', e => {
  swipe = null;
  if (route !== 'q' || !session || e.touches.length !== 1) return;
  if (e.target.closest('.tok, input, select, textarea, button, .terminal, .exhibit, .device-nav')) return;
  const t = e.touches[0]; swipe = { x: t.clientX, y: t.clientY, at: Date.now() };
}, { passive: true });
$app.addEventListener('touchend', e => {
  const s = swipe; swipe = null;
  if (!s || route !== 'q' || !session) return;
  const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
  if (Date.now() - s.at > 700 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
  const i = session.idx + (dx < 0 ? 1 : -1);
  if (i < 0 || i >= session.ids.length) { pulse($app.querySelector('.qwrap'), 'shake'); return; }
  go(i);
}, { passive: true });

function handleAct(act, el) {
  const c = cur();
  switch (act) {
    case 'home':
      if (session && session.mode === 'exam' && !session.submitted && route === 'q' && !confirm('Leave the exam? Your answers will be lost.')) return;
      route = 'home'; session = null; render(); break;
    case 'theme': {
      const dark = document.documentElement.dataset.theme
        ? document.documentElement.dataset.theme === 'dark'
        : matchMedia('(prefers-color-scheme: dark)').matches;
      store.settings.theme = dark ? 'light' : 'dark'; save(); applyTheme(); break;
    }
    case 'exam': startExam(); break;
    case 'tc-setup': session = null; route = 'tc-start'; render(); scrollTo(0, 0); break;
    case 'tc-begin': startRealExam(); break;
    case 'full-setup': session = null; route = 'full-start'; render(); scrollTo(0, 0); break;
    case 'full-begin': startFullExam(); break;
    case 'mcq-drill': startPractice(pickWeighted(Math.min(25, MCQS.length), MCQS)); break;
    case 'review': route = 'review'; session.confirmEnd = false; render(); scrollTo(0, 0); break;
    case 'rev-marked': case 'rev-open': {
      const i = session.ids.findIndex(id => act === 'rev-marked' ? session.flags[id] : itemStatus(id) !== 'Complete');
      if (i >= 0) go(i, 0);
      break;
    }
    case 'ask-end': session.confirmEnd = true; render(); $app.querySelector('.tc-confirm .btn')?.focus(); break;
    case 'cancel-end': session.confirmEnd = false; render(); break;
    case 'end-exam': submitExam(false, true); break;
    case 'obj': startPractice(shuffle(ALL.filter(q => q.objective === el.dataset.obj).map(q => q.id))); break;
    case 'smart': startPractice(pickWeighted(Math.min(10, BANK.length), BANK)); break;
    case 'due': startPractice(dueList().map(q => q.id)); break;
    case 'open': startPractice(filteredBank().map(q => q.id), +el.dataset.i); break;
    case 'practice-all': startPractice(shuffle(filteredBank().map(q => q.id))); break;
    case 'prev': go(session.idx - 1); break;
    case 'next': go(session.idx + 1); break;
    case 'goto': go(+el.dataset.i); break;
    case 'results': route = 'results'; render(); break;
    case 'submit': submitExam(false); break;
    case 'flag': session.flags[c.q.id] = !session.flags[c.q.id]; render(); break;
    case 'check':
      c.a.score = score(c.q, c.a); c.a.checked = true;
      if (!c.a.recorded) { record(c.q, c.a.score.p); c.a.recorded = true; }
      render(); feedbackMotion(); break;
    case 'reveal':
      if (!c.a.recorded) { record(c.q, 0); c.a.recorded = true; }
      revealAnswers(c.q, c.a); c.a.score = score(c.q, c.a); c.a.checked = true; c.a.revealed = true; render(); break;
    case 'retry': case 'reset':
      session.attempts[c.q.id] = newAttempt(c.q); render(); break;
    case 'mv': {
      if (isLocked()) return;
      const i = +el.dataset.i, j = i + +el.dataset.d;
      if (j < 0 || j >= c.a.ans.length) return;
      const before = tokRects();
      [c.a.ans[i], c.a.ans[j]] = [c.a.ans[j], c.a.ans[i]]; c.a.dirty = true; renderBodyOnly(); flip(before);
      $app.querySelector(`[data-act="mv"][data-i="${j}"][data-d="${el.dataset.d}"]`)?.focus();
      break;
    }
    case 'tab': c.a.tab = +el.dataset.i; renderBodyOnly(); break;
    case 'focus-term': if (window.getSelection().toString() === '') document.getElementById('term-in')?.focus(); break;
    case 'cmd': { const i = document.getElementById('term-in'); if (i && !isLocked()) { i.value = el.dataset.cmd; i.focus(); } break; }
    case 'export': {
      const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob); link.download = `pbq-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); break;
    }
    case 'import': document.getElementById('import-file').click(); break;
    case 'wipe':
      if (confirm('Erase all saved scores and review schedule?')) { store.stats = {}; store.exams = []; save(); render(); toast('Progress reset.'); }
      break;
  }
}

$app.addEventListener('change', e => {
  if (e.target.id !== 'import-file' || !e.target.files[0]) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!data || typeof data.stats !== 'object') throw new Error('bad file');
      store.stats = data.stats; store.exams = data.exams || []; save(); render(); toast('Progress imported.');
    } catch { toast('That file is not a PBQ Trainer export.'); }
  };
  r.readAsText(e.target.files[0]);
});

function applyTheme() {
  if (store.settings.theme) document.documentElement.dataset.theme = store.settings.theme;
  else delete document.documentElement.dataset.theme;
}

window.addEventListener('beforeunload', e => {
  if (session && session.mode === 'exam' && !session.submitted) { e.preventDefault(); e.returnValue = ''; }
});

applyTheme();
render();
})();
