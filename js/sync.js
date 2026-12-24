/* ============================================================
   MAGI SYSTEMS // NEURAL SYNC TEST
   50 electrode groups in 5 branches, each branch closed by a
   body checkpoint. The sequence is a single "front" (nsStep)
   moving along NS_ORDER: everything behind it is green, so
   moving it backwards un-lights tiles.
   ============================================================ */

/* ---------- layout (1950x800 stage) ---------- */
const NS_W = 1950, NS_H = 800, NS_NODE_W = 160, NS_NODE_H = 44;
const NS_COLX = [150, 420, 690, 960, 1230];
const NS_MAX_EXTRA = 400;       // most the right-hand panels may widen, in stage units
const NS_MIN_H = 340;           // on very short windows, scroll rather than shrink past this
const nsPad = (n, l = 2) => String(n).padStart(l, '0');
const nsTop = r => 110 + r * 60;
const nsMid = r => nsTop(r) + NS_NODE_H / 2;
const nsGap = r => nsTop(r) + NS_NODE_H + 8;

// Branches snake: down the first column, up the second, and so on.
function nsGroup(n) {
  const col = Math.floor((n - 1) / 10), k = (n - 1) % 10;
  const row = col % 2 === 0 ? k : 9 - k;
  return { row, cx: NS_COLX[col], y: nsTop(row) };
}

const NS_CPS = [
  { id: 'cp1', name: 'TORSO',     cx: 285,  cy: 750 },
  { id: 'cp2', name: 'RIGHT ARM', cx: 555,  cy: 50 },
  { id: 'cp3', name: 'LEFT ARM',  cx: 825,  cy: 750 },
  { id: 'cp4', name: 'LEFT LEG',  cx: 1095, cy: 50 },
  { id: 'cp5', name: 'RIGHT LEG', cx: 1365, cy: 750 }
];

// start, eg1..eg10, cp1, eg11..eg20, cp2, ... cp5, end
const NS_ORDER = ['start'];
NS_CPS.forEach((cp, c) => {
  for (let i = 1; i <= 10; i++) NS_ORDER.push('eg' + (c * 10 + i));
  NS_ORDER.push(cp.id);
});
NS_ORDER.push('end');
const NS_LAST = NS_ORDER.length - 1;
const NS_INDEX = {};
NS_ORDER.forEach((id, i) => { NS_INDEX[id] = i; });

// Cross-links: group `to` depends on group `from`.
const NS_XLINKS = [
  { id: 'XC-01', from: 2, to: 43, pts: [[230, nsMid(1)], [270, nsMid(1)], [270, nsGap(1)], [1120, nsGap(1)], [1120, nsMid(2)], [1150, nsMid(2)]], lab: [600, nsGap(1) - 7] },
  { id: 'XC-02', from: 4, to: 35, pts: [[230, nsMid(3)], [270, nsMid(3)], [270, nsGap(3)], [860, nsGap(3)], [860, nsMid(5)], [880, nsMid(5)]], lab: [600, nsGap(3) - 7] },
  { id: 'XC-03', from: 7, to: 15, pts: [[230, nsMid(6)], [305, nsMid(6)], [305, nsMid(5)], [340, nsMid(5)]], lab: [247, nsMid(6) - 7] },
  { id: 'XC-04', from: 9, to: 27, pts: [[230, nsMid(8)], [270, nsMid(8)], [270, nsGap(8)], [590, nsGap(8)], [590, nsMid(6)], [610, nsMid(6)]], lab: [465, nsGap(8) - 7] }
];

function nsMainWires() {
  const w = [{ to: 'eg1', pts: [[150, 70], [150, nsTop(0)]] }];
  for (let n = 1; n < 50; n++) {
    if (n % 10 === 0) continue;
    const p = nsGroup(n), q = nsGroup(n + 1);
    w.push({
      to: 'eg' + (n + 1),
      pts: q.row > p.row ? [[p.cx, p.y + NS_NODE_H], [q.cx, q.y]] : [[p.cx, p.y], [q.cx, q.y + NS_NODE_H]]
    });
  }
  NS_CPS.forEach((cp, i) => {
    const last = nsGroup((i + 1) * 10), low = cp.cy > 400;
    w.push({ to: cp.id, pts: [[last.cx, low ? last.y + NS_NODE_H : last.y], [last.cx, cp.cy], [cp.cx - 100, cp.cy]] });
    if (i === NS_CPS.length - 1) {
      w.push({ to: 'end', pts: [[1425, cp.cy - 30], [1425, 660]] });
    } else {
      const next = nsGroup((i + 1) * 10 + 1);
      w.push({ to: 'eg' + ((i + 1) * 10 + 1), pts: [[cp.cx + 100, cp.cy], [next.cx, cp.cy], [next.cx, low ? next.y + NS_NODE_H : next.y]] });
    }
  });
  return w;
}

/* ---------- build the stage once ---------- */
const nsEl = id => document.getElementById(id);
const NS_WIRES = nsMainWires();
const nsNodeEls = [];           // index 0 = EG-01
let nsWireEls, nsXWireEls, nsXLabelEls, nsCpEls, nsLimbEls;

function nsBuild() {
  const markers = { pending: '#FF6600', done: '#00FF66', live: '#FFAA44', xpend: '#FF6600', xok: '#00FF66', xfail: '#FF2200' };
  const line = (cls, pts) => '<polyline class="ns-wire ' + cls + '" points="' + pts.map(p => p.join(',')).join(' ') + '"/>';
  nsEl('nsWires').innerHTML =
    '<defs>' + Object.keys(markers).map(k =>
      '<marker id="ns-mk-' + k + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse">' +
      '<path d="M0,0 L10,5 L0,10 z" fill="' + markers[k] + '"/></marker>').join('') + '</defs>' +
    NS_WIRES.map(w => line('ns-main', w.pts)).join('') +
    NS_XLINKS.map(x => line('ns-cross', x.pts)).join('') +
    '<polygon class="ns-term" id="nsStartShape" points="70,20 210,20 230,45 210,70 70,70 85,45"/>' +
    '<polygon class="ns-term" id="nsEndShape" points="1345,610 1485,610 1505,635 1485,660 1345,660 1360,635"/>';

  const at = (x, y) => 'style="left:' + x + 'px;top:' + y + 'px"';
  let html = NS_CPS.map((cp, i) =>
    '<div class="ns-cp" ' + at(cp.cx - 100, cp.cy - 30) + '><span class="ns-tiny">CHECKPOINT ' + nsPad(i + 1) +
    '</span><span class="ns-cp-name">' + cp.name + '</span></div>').join('');
  for (let n = 1; n <= 50; n++) {
    const g = nsGroup(n), dep = NS_XLINKS.some(x => x.to === n);
    html += '<div class="ns-node" ' + at(g.cx - NS_NODE_W / 2, g.y) + '>' +
      '<div class="ns-node-shape">' + (dep ? '<div class="ns-req"></div>' : '') + '</div>' +
      '<div class="ns-node-face"><div class="ns-node-text"><span class="ns-node-label"></span>' +
      '<span class="ns-node-name">EG-' + nsPad(n) + '</span></div>' +
      '<div class="ns-lamps"><span></span><span></span><span></span></div></div></div>';
  }
  html += NS_XLINKS.map(x => '<span class="ns-xlabel" ' + at(x.lab[0], x.lab[1]) + '>' + x.id + '</span>').join('');
  nsEl('nsTiles').innerHTML = html;

  const all = sel => [...document.querySelectorAll('#sys-sync ' + sel)];
  nsWireEls = all('.ns-main');
  nsXWireEls = all('.ns-cross');
  nsXLabelEls = all('.ns-xlabel');
  nsCpEls = all('.ns-cp');
  nsLimbEls = NS_CPS.map((_, i) => document.querySelector('.ns-limb[data-cp="' + (i + 1) + '"]'));
  all('.ns-node').forEach(el => nsNodeEls.push({ el, label: el.querySelector('.ns-node-label') }));
}

function nsFit() {
  const w = nsEl('nsScale').clientWidth;
  if (!w) return; // tab hidden
  // Take whatever height the rest of the tab leaves free, so nothing scrolls.
  const root = document.querySelector('.ns-root'), box = nsEl('nsScale');
  const others = root.getBoundingClientRect().top + window.scrollY + root.offsetHeight - box.offsetHeight
    + parseFloat(getComputedStyle(document.body).paddingBottom);
  const free = Math.max(NS_MIN_H, window.innerHeight - others);
  const scale = Math.min(w / NS_W, free / NS_H);
  nsEl('nsStage').style.transform = 'scale(' + scale + ')';
  // The chart sits on the left; width to spare goes to the result board and link map.
  nsEl('nsStage').style.setProperty('--ns-extra', Math.max(0, Math.min(NS_MAX_EXTRA, w / scale - NS_W)) + 'px');
  box.style.height = Math.floor(NS_H * scale) + 'px';
}

/* ---------- state ---------- */
let nsStep = -1;                // index into NS_ORDER, -1 = standby
let nsPeak = -1;                // furthest step reached; found faults stay red when the front retreats
let nsRunning = false;
let nsTimer = null;
let nsTick = 0, nsFrame = 412;
let nsFailed = new Set();       // group numbers failing right now; a resweep can change it

/* ---------- pilot states: tune the test here ----------
   fault    chance (%) that an electrode group fails the first time it is swept
   shy      how long the front wavers before a checkpoint, [min, max] ms
   retreats fewest times it falls back before crossing
   back     tiles lost per retreat, [min, max]
   floor    furthest it can fall behind the last tile of the branch (max 9)
   slack    how far short of the checkpoint a recovery may stall */
const NS_PILOT = {
  EXCEPTIONAL: { fault: 0,  shy: [300, 600],   retreats: 1, back: [1, 2], floor: 2, slack: 0 },
  NOMINAL:     { fault: 6,  shy: [900, 1600],  retreats: 2, back: [1, 3], floor: 4, slack: 1 },
  SUBNOMINAL:  { fault: 14, shy: [2000, 3000], retreats: 3, back: [2, 5], floor: 6, slack: 2 },
  COMPROMISED: { fault: 28, shy: [3600, 5000], retreats: 4, back: [3, 7], floor: 9, slack: 3 }
};
// Chances on each resweep, as a share of the pilot's fault %.
const NS_RECOVER = 1;           // a failed group passes again
const NS_BREAK = 0.5;           // a working group fails
const NS_MAX_FAULTS = 2;        // a checkpoint fails when its branch has more faults than this
let nsPilot = 'NOMINAL';

/* ---------- test settings ---------- */
const NS_TYPES = ['SINGLE', 'MULTIPLE', 'CONTINUOUS'];
const NS_SPEEDS = [0.5, 1, 1.5, 2];
const NS_MAX_COUNT = 999;
const NS_REST_MS = 2000;        // how long a result stays up before the next test in a series
let nsType = 'SINGLE';
let nsCount = 5;                // tests to run in MULTIPLE
let nsSpeed = 1;
let nsActive = false;           // a series is under way, including the rest between tests
let nsRuns = 0;                 // tests finished in this series

const nsGoal = () => nsType === 'SINGLE' ? 1 : nsType === 'MULTIPLE' ? nsCount : Infinity;

/* ---------- dice ---------- */
// Moves the front to `step` and settles the group it lands on. Only forward
// moves roll; falling back leaves results as they were until the next pass.
function nsSweep(step) {
  const forward = step > nsStep, first = step > nsPeak;
  nsStep = step;
  nsPeak = Math.max(nsPeak, step);
  if (!forward || !NS_ORDER[step].startsWith('eg')) return;

  const n = +NS_ORDER[step].slice(2), P = NS_PILOT[nsPilot];
  const hit = chance => Math.random() * 100 < chance;
  const source = NS_XLINKS.find(x => x.to === n);
  let fails = first ? hit(P.fault) : nsFailed.has(n) ? !hit(P.fault * NS_RECOVER) : hit(P.fault * NS_BREAK);
  if (source && nsFailed.has(source.from)) fails = true; // no recovery while its cross-link source is down
  if (fails) nsFailed.add(n); else nsFailed.delete(n);
}

function nsClearBoard() {
  nsStep = nsPeak = -1;
  nsFailed.clear();
}

function nsCheckpointFails(i) {
  let faults = 0;
  for (let n = i * 10 + 1; n <= i * 10 + 10; n++) if (nsFailed.has(n)) faults++;
  return faults > NS_MAX_FAULTS;
}

function nsVerdict() {
  const lost = NS_CPS.filter((_, i) => nsCheckpointFails(i)).length;
  return lost === 0 ? 'FULL' : lost === 1 ? 'PARTIAL' : 'FAILED';
}

/* ---------- sequencing ---------- */
const NS_STEP_MS = 220;         // normal pace

// The front falls back from the checkpoint and creeps up again, at random
// depths and speeds set by the pilot state. Returns [step, holdMs] moves and
// ends on the last tile before the checkpoint.
function nsWaver(edge, pilot) {
  const P = NS_PILOT[pilot], moves = [];
  const budget = rand(P.shy[0], P.shy[1]);
  let pos, spent = 0, retreats = 0;
  const go = (to, ms) => { pos = to; spent += ms; moves.push([to, ms]); };

  // sometimes it loses its nerve one tile early
  go(edge - 1, rand(80, 240));
  if (rand(0, 1)) go(edge, rand(80, 240));
  while (spent < budget || retreats < P.retreats) {
    const low = Math.max(edge - P.floor, pos - rand(P.back[0], P.back[1]));
    while (pos > low) go(pos - 1, pos - 1 === low ? rand(90, 300) : rand(40, 80));
    const high = Math.max(low + 1, edge - pick([0, rand(0, P.slack)]));
    while (pos < high) go(pos + 1, pos + 1 === high ? rand(70, 280) : rand(60, 130));
    retreats++;
  }
  while (pos < edge) go(pos + 1, 90);
  return moves;
}

function nsPlanRun(pilot) {
  const moves = [];
  let at = 0;
  NS_CPS.forEach(cp => {
    const cpStep = NS_INDEX[cp.id], edge = cpStep - 1;
    while (at < edge - 1) moves.push([at++, NS_STEP_MS]);
    moves.push(...nsWaver(edge, pilot), [cpStep, NS_STEP_MS]);
    at = cpStep + 1;
  });
  moves.push([NS_LAST, 0]);
  return moves;
}

function nsInitiate() {
  if (nsActive) return;
  nsActive = true;
  nsRuns = 0;
  nsRunTest();
}

function nsRunTest() {
  nsClearBoard();
  const moves = nsPlanRun(nsPilot);
  nsRunning = true;
  const next = () => {
    const [step, hold] = moves.shift();
    const prev = nsStep;
    nsSweep(step);
    nsSoundStep(prev, step);
    if (!moves.length) {
      nsRunning = false;
      nsRuns++;
      nsActive = nsRuns < nsGoal();
    }
    nsRender();
    // speed is read on every step, so changing it mid-test takes effect at once
    if (nsRunning) nsTimer = setTimeout(next, hold / nsSpeed);
    else if (nsActive) nsTimer = setTimeout(nsRunTest, NS_REST_MS / nsSpeed);
  };
  next();
}

// First press stops the whole series, second press clears the board.
function nsAbort() {
  clearTimeout(nsTimer);
  nsSoundStop();
  if (nsActive) nsActive = nsRunning = false;
  else { nsClearBoard(); nsRuns = 0; }
  nsRender();
}

/* ---------- menu windows ----------
   The main menu, plus windows that open to its right: 'type', 'pilot',
   'speed' or 'sound', and 'count' beyond 'type'. */
function nsToggleMenu(open) {
  const on = nsEl('nsMenu').classList.toggle('open', open);
  nsOpenSub(null);
  nsEl('nsMenuBtn').classList.toggle('open', on);
  nsEl('nsMenuBtn').setAttribute('aria-expanded', on);
}

function nsOpenSub(name) {
  document.querySelectorAll('.ns-sub').forEach(w =>
    w.classList.toggle('open', w.dataset.sub === name || (name === 'count' && w.dataset.sub === 'type')));
  document.querySelectorAll('[data-opens]').forEach(b => {
    const on = document.querySelector('.ns-sub[data-sub="' + b.dataset.opens + '"]').classList.contains('open');
    b.classList.toggle('open', on);
    b.setAttribute('aria-expanded', on);
  });
}

// Pressing the item of an open window closes it again.
function nsToggleSub(btn) {
  const parent = btn.closest('.ns-sub');
  nsOpenSub(btn.classList.contains('open') ? (parent ? parent.dataset.sub : null) : btn.dataset.opens);
}

function nsSetPilot(state) {
  if (nsActive) return;
  nsPilot = state;
  nsOpenSub(null);
  nsRender();
}

function nsSetSpeed(speed) {
  nsSpeed = speed;
  nsOpenSub(null);
  nsRender();
}

function nsSetType(type) {
  if (nsActive) return;
  nsType = type;
  nsRuns = 0;
  nsOpenSub(null);
  nsRender();
}

function nsAskCount(btn) {
  nsToggleSub(btn);
  const input = nsEl('nsCountInput');
  input.value = nsCount;
  input.classList.remove('bad');
  if (btn.classList.contains('open')) { input.focus(); input.select(); }
}

function nsConfirmCount() {
  const input = nsEl('nsCountInput'), n = Number(input.value);
  const ok = Number.isInteger(n) && n >= 1 && n <= NS_MAX_COUNT;
  input.classList.toggle('bad', !ok);
  if (!ok) { input.focus(); return; }
  if (nsActive) return;
  nsCount = n;
  nsSetType('MULTIPLE');
}

/* ---------- rendering ---------- */
function nsRender() {
  const step = nsStep, running = nsRunning;
  const complete = step === NS_LAST && !running;
  const found = [...nsFailed].sort((a, b) => a - b);
  const lastFault = found[found.length - 1];
  const verdict = complete ? nsVerdict() : null;

  const status = id => {
    if (id.startsWith('eg') && found.includes(+id.slice(2))) return 'fault';
    if (NS_INDEX[id] < step) return id.startsWith('cp') && nsCheckpointFails(id.slice(2) - 1) ? 'fault' : 'done';
    if (NS_INDEX[id] === step) return complete ? 'done' : 'live';
    return 'pending';
  };
  const linkState = x => ({ done: 'ok', fault: 'fail' }[status('eg' + x.from)] || 'wait');
  const setSt = (el, st) => { if (el.dataset.st !== st) el.dataset.st = st; };
  const setWire = (el, st) => {
    if (el.dataset.st === st) return;
    el.dataset.st = st;
    el.setAttribute('marker-end', 'url(#ns-mk-' + st + ')');
  };
  const text = (id, s, cls) => {
    const el = nsEl(id);
    el.textContent = s;
    if (cls !== undefined) el.className = cls;
  };

  /* electrode groups */
  let passed = 0;
  nsNodeEls.forEach(({ el, label }, i) => {
    const n = i + 1, st = status('eg' + n), x = NS_XLINKS.find(l => l.to === n);
    if (st === 'done') passed++;
    setSt(el, st);
    if (x) {
      const r = linkState(x);
      if (el.dataset.req !== r) el.dataset.req = r;
      label.textContent = st === 'fault' && r === 'ok'
        ? '!! FAULT'
        : 'REQ EG-' + nsPad(x.from) + ' ' + { ok: 'PASS', wait: 'WAIT', fail: 'FAIL' }[r];
    } else {
      label.textContent = { fault: '!! FAULT', live: 'ACTIVATING', done: 'ACTIVE' }[st] || 'ELECTRODE GRP';
    }
  });

  /* checkpoints and the body parts they connect */
  let cpPassed = 0;
  NS_CPS.forEach((cp, i) => {
    const st = status(cp.id);
    if (st === 'done') cpPassed++;
    setSt(nsCpEls[i], st);
    setSt(nsLimbEls[i], st);
  });
  setSt(nsEl('nsBrain'), running ? 'live' : cpPassed === 5 ? 'done' : 'pending');
  text('nsLinkCount', nsPad(cpPassed) + ' / 05', cpPassed === 5 ? 'hi' : '');

  /* wires */
  NS_WIRES.forEach((w, i) => {
    const b = NS_INDEX[w.to];
    setWire(nsWireEls[i], b < step || (b === step && complete) ? 'done' : b === step ? 'live' : 'pending');
  });
  let linksMet = 0;
  NS_XLINKS.forEach((x, i) => {
    const r = linkState(x), st = { ok: 'xok', wait: 'xpend', fail: 'xfail' }[r];
    if (r === 'ok') linksMet++;
    setWire(nsXWireEls[i], st);
    setSt(nsXLabelEls[i], st);
  });

  /* terminators and result */
  const startSt = step < 0 ? 'pending' : step === 0 && running ? 'live' : 'done';
  const endSt = !complete ? 'pending' : verdict === 'FULL' ? 'ok' : 'bad';
  setSt(nsEl('nsStart'), startSt); setSt(nsEl('nsStartShape'), startSt);
  setSt(nsEl('nsEnd'), endSt); setSt(nsEl('nsEndShape'), endSt);
  const result = complete ? verdict : step >= 0 && !running ? 'FAILED' : null;
  document.querySelectorAll('.ns-verdict').forEach(v => v.classList.toggle('on', v.dataset.result === result));
  nsEl('nsResult').setAttribute('aria-label', 'Sync result: ' + (result || 'pending'));

  /* header status */
  const faultName = lastFault && 'EG-' + nsPad(lastFault);
  const offline = found.length ? ' // ' + nsPad(found.length) + ' GRP OFFLINE' : '';
  if (running && lastFault && nsPeak - NS_INDEX['eg' + lastFault] < 4) {
    const linked = NS_XLINKS.some(x => x.from === lastFault || (x.to === lastFault && nsFailed.has(x.from)));
    text('nsStatus', '!! ' + (linked ? 'CROSS-LINK' : 'ELECTRODE') + ' FAULT // ' + faultName + ' !!', 'ns-status fault');
  }
  else if (running) text('nsStatus', 'SYNC IN PROGRESS', 'ns-status ok');
  else if (verdict === 'FULL') text('nsStatus', 'SYNC COMPLETE' + offline, 'ns-status ok');
  else if (verdict === 'PARTIAL') text('nsStatus', 'PARTIAL SYNC' + offline, 'ns-status bad');
  else if (verdict) text('nsStatus', '!! SYNC FAILED !!' + offline, 'ns-status bad');
  else if (step >= 0) text('nsStatus', '!! TEST ABORTED !!', 'ns-status bad');
  else text('nsStatus', 'STANDBY', 'ns-status');

  /* progress and readouts */
  const pct = step < 0 ? 0 : Math.round(step / NS_LAST * 100);
  nsEl('nsFill').style.width = pct + '%';
  nsEl('nsFill').className = 'ns-fill' + (running || endSt === 'ok' ? ' ok' : step >= 0 ? ' bad' : '');
  text('nsPct', nsPad(pct, 3) + '%');
  text('nsPilotNow', nsPilot);
  text('nsPilotVal', nsPilot);
  text('nsTypeVal', nsType === 'MULTIPLE' ? 'MULTIPLE \u00d7' + nsCount : nsType);
  text('nsSoundVal', nsSoundOn ? 'ON' : 'OFF');
  text('nsSpeedVal', nsSpeed.toFixed(1) + '\u00d7');
  document.querySelectorAll('.ns-opt').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.val === { pilot: nsPilot, type: nsType, speed: String(nsSpeed), sound: nsSoundOn ? 'ON' : 'OFF' }[b.dataset.key]);
    b.disabled = b.dataset.key === 'sound' ? b.dataset.val === 'ON' && !NS_SOUND_READY
      : nsActive && b.dataset.key !== 'speed'; // speed may change mid-test
  });
  nsEl('nsCountOk').disabled = nsActive;

  text('nsRunNow', nsPad(nsRuns, 3));
  text('nsRunGoal', nsGoal() === Infinity ? '/ CONT' : '/ ' + nsPad(nsGoal(), 3));
  text('nsRunMode', nsType);

  const ratio = step < 0 ? 0 : passed / 50 * 100 + (running ? (nsTick * 37 % 9) / 10 : 0);
  text('nsRatio', ratio.toFixed(1).padStart(4, '0') + '%', 'ns-val' + (endSt === 'ok' ? ' ok' : found.length ? ' bad' : ''));
  const cur = step >= 0 ? NS_ORDER[step] : null;
  text('nsCurrent', !cur ? '---' : cur === 'start' ? 'SEQ-00' : cur === 'end' ? 'END OF TEST'
    : cur.startsWith('eg') ? 'EG-' + nsPad(cur.slice(2)) : NS_CPS.find(c => c.id === cur).name);
  text('nsPassed', nsPad(passed) + ' / 50');
  text('nsCps', nsPad(cpPassed) + ' / 05');
  text('nsFaults', nsPad(found.length) + (lastFault ? ' // ' + faultName : ''), 'ns-val' + (lastFault ? ' bad' : ''));
  text('nsLinks', nsPad(linksMet) + ' / 04');
  nsEl('nsStartBtn').disabled = nsActive;
}

/* ---------- boot ---------- */
const nsOption = (key, val, name, note, action, extra = '') =>
  '<button class="ns-menu-item ns-opt" type="button" data-key="' + key + '" data-val="' + val + '" onclick="' + action + '"' + extra + '>' +
  '<span class="ns-opt-lamp"></span><span class="ns-menu-name">' + name + '</span>' + note + '</button>';
nsEl('nsPilotList').innerHTML = Object.keys(NS_PILOT).map(k =>
  nsOption('pilot', k, k, '<span class="ns-menu-val">FAULT ' + nsPad(NS_PILOT[k].fault) + '%</span>', "nsSetPilot('" + k + "')")).join('');
nsEl('nsSpeedList').innerHTML = NS_SPEEDS.map(s =>
  nsOption('speed', s, s.toFixed(1) + '&times;', '', 'nsSetSpeed(' + s + ')')).join('');
nsEl('nsSoundWip').hidden = NS_SOUND_READY;
nsEl('nsSoundList').innerHTML = ['ON', 'OFF'].map(v =>
  nsOption('sound', v, v, '', 'nsSetSound(' + (v === 'ON') + ')')).join('');
nsEl('nsTypeList').innerHTML = NS_TYPES.map(t => t === 'MULTIPLE'
  ? nsOption('type', t, t, '<span class="ns-menu-arrow">&#9656;</span>', 'nsAskCount(this)', ' data-opens="count"')
  : nsOption('type', t, t, '', "nsSetType('" + t + "')")).join('');
nsEl('nsCountInput').max = NS_MAX_COUNT;
nsEl('nsCountInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') nsConfirmCount();
  if (e.key === 'Escape') nsOpenSub('type');
});
nsBuild();
nsRender();
nsFit();
window.addEventListener('resize', nsFit);
window.addEventListener('load', nsFit);
if (window.ResizeObserver) new ResizeObserver(nsFit).observe(nsEl('nsScale'));

setInterval(() => {
  nsTick++; nsFrame++;
  if (document.hidden || !nsEl('sys-sync').classList.contains('active')) return;
  nsEl('nsClock').textContent = ts();
  nsEl('nsFrame').textContent = nsPad(nsFrame, 6);
}, NS_STEP_MS);
