// Range Lab: both players' ranges on two 13x13 grids, narrowed action by action along one line
// (preflop from the app's preflop data, then the flop from data/flop). Study only, no grading.
(() => {
  const COMBOS = h => h.length === 2 ? 6 : h[2] === 's' ? 4 : 12;
  const SYM = { s: '♠', h: '♥', d: '♦', c: '♣' };
  const KIND = l => /^Fold/.test(l) ? 'fold' : /^(Check|Call|Limp)/.test(l) ? 'call' : 'raise';
  const card = c => `<i class="lbC${/[hd]/.test(c[1]) ? ' r' : ''}">${c[0] === 'T' ? '10' : c[0]}${SYM[c[1]]}</i>`;
  let L = null;   // { idx, spot, sp, board, pre, w: {POS: weights}, steps: [...], k, hist, me }

  // the preflop spot where `hero` acts after exactly the non-fold actions `nf` (e.g. ['BTN:Raise 2.5'])
  const findPre = (cash, st, hero, nf) => cash.find(s => s.st === st && s.hero === hero && s.line.filter(x => !/:Fold$/.test(x)).join('|') === nf.join('|'));
  const mixOf = (sp, i) => { const n = sp.acts.length, f = []; for (let k = 0; k < n; k++) f.push(sp.f.charCodeAt(i * n + k) - 48); return f; };

  // preflop steps of a flop spot: opener raises, the other calls or 3-bets, (3-bet pot) the opener calls
  function preSteps(cash, fs, st) {
    const op = fs.opener, other = fs.opener === fs.oop ? fs.ip : fs.oop, three = fs.kind === '3bp';
    const rfi = findPre(cash, st, op, []); if (!rfi) return null;
    const ra = rfi.acts.findIndex(a => /^Raise/.test(a)); if (ra < 0) return null;
    const vo = findPre(cash, st, other, [op + ':' + rfi.acts[ra]]); if (!vo) return null;
    const da = vo.acts.findIndex(a => three ? /^3-bet/.test(a) : /^Call/.test(a)); if (da < 0) return null;
    const out = [{ who: op, sp: rfi, a: ra }, { who: other, sp: vo, a: da }];
    if (three) {
      const v3 = findPre(cash, st, op, [op + ':' + rfi.acts[ra], other + ':' + vo.acts[da]]); if (!v3) return null;
      const ca = v3.acts.findIndex(a => /^Call/.test(a)); if (ca < 0) return null;
      out.push({ who: op, sp: v3, a: ca });
    }
    return out.map(s => ({ who: s.who, acts: s.sp.acts, mix: i => mixOf(s.sp, i), fixed: s.a, street: 'Preflop' }));
  }
  // flop decision at node nk (null = the line ended)
  function flopStep(nk) {
    const n = L.sp.boards[L.board][nk]; if (!n) return null;
    const who = nk === 'Check' ? L.sp.ip : L.sp.oop;
    return { who, acts: n.a, mix: i => n.h[HANDS[i]] || null, nk, street: 'Flop' };
  }
  const nextNode = (nk, lab) => nk === 'root' ? (/^Check/.test(lab) ? 'Check' : null) : nk === 'Check' ? (/^Bet/.test(lab) ? 'Check/' + lab : null) : null;

  const share = (w, f, k) => { let a = 0, t = 0; HANDS.forEach((h, i) => { if (!w[i]) return; const m = f(i); if (!m) return; const s = m.reduce((x, y) => x + y, 0) || 1; a += w[i] * COMBOS(h) * m[k] / s; t += w[i] * COMBOS(h); }); return t ? a / t * 100 : 0; };
  const pctOf = w => HANDS.reduce((a, h, i) => a + w[i] * COMBOS(h), 0) / 1326 * 100;
  const colors = acts => { const reds = ['#FFA98F', '#FF5A36', '#B3123B'], nb = acts.filter(a => KIND(a) === 'raise').length; let r = nb === 1 ? 1 : 0; return acts.map(a => KIND(a) === 'fold' ? '#A8A397' : KIND(a) === 'call' ? '#3D7BFF' : reds[Math.min(2, r++)]); };

  function grid(pos, step) {
    const w = L.w[pos], act = step && step.who === pos, col = act ? colors(step.acts) : null;
    return `<div class="lbG" data-p="${pos}">${HANDS.map((h, i) => {
      const v = w[i]; let bg = pos === L.sp.oop ? '#7FB7E8' : '#F4A27A';
      if (act && v) { const m = step.mix(i); if (m) { const s = m.reduce((x, y) => x + y, 0) || 1; let x = 0; bg = 'linear-gradient(to right,' + m.map((f, k) => { const a = x; x += f / s * 100; return `${col[k]} ${a}% ${x}%`; }).join(',') + ')'; } }
      return `<div style="--o:${v ? Math.max(0.18, v) : 0.06};--bg:${bg}"><b>${h}</b></div>`;
    }).join('')}</div>`;
  }
  const setup = () => `<div class="lbSet"><select id="lbSt">${[100, 60, 40, 20].map(s => `<option value="${s}" ${s === L.st ? 'selected' : ''}>${s}bb</option>`).join('')}</select>
    <select id="lbKd">${['srp', '3bp'].map(k => `<option value="${k}" ${k === L.kind ? 'selected' : ''}>${k === 'srp' ? 'Raised pot' : '3-bet pot'}</option>`).join('')}</select>
    <select id="lbSp">${(L.list || []).map(s => `<option value="${s}" ${s === L.spot ? 'selected' : ''}>${s.split('_')[1]} vs ${s.split('_')[2]}</option>`).join('')}</select></div>`;
  const bindSetup = () => { $('#lbSt').onchange = e => pick(+e.target.value, L.kind); $('#lbKd').onchange = e => pick(L.st, e.target.value); const sp = $('#lbSp'); if (sp) sp.onchange = e => load(e.target.value); };
  function draw() {
    const step = L.steps[L.k], other = L.me === L.sp.oop ? L.sp.ip : L.sp.oop;
    const head = p => `<div class="lbH"><b>${p === L.me ? 'You' : 'Opp.'} · ${p}</b><span>${pctOf(L.w[p]).toFixed(1)}%</span></div>`;
    const parts = L.hist.map(x => `<span class="${x.k}">${x.t}</span>`);
    if (L.k >= L.pre) parts.splice(L.pre, 0, `<span class="flop">Flop ${L.board.match(/../g).map(c => (c[0] === 'T' ? '10' : c[0]) + SYM[c[1]]).join(' ')}</span>`);
    const line = parts.join('<em>›</em>');
    const acts = step ? step.acts.map((a, k) => {
      const ok = step.fixed != null ? k === step.fixed : step.street === 'Flop';
      return `<button class="act" data-k="${k}" ${ok ? '' : 'disabled'} style="background:${colors(step.acts)[k]}55">${a}<small>${share(L.w[step.who], step.mix, k).toFixed(0)}%</small></button>`;
    }).join('') : '';
    $('#plBody').innerHTML = `<div id="lab">
      ${setup()}
      <div class="lbLine">${line || 'Blinds in. Everyone has every hand.'}</div>
      ${L.k >= L.pre ? `<div class="lbBoard">${L.board.match(/../g).map(card).join('')}<button id="lbNew">New flop</button></div>` : '<div class="lbBoard dim">Preflop</div>'}
      <div class="lbPair${L.zoom ? ' zoom' : ''}">${[other, L.me].filter(p => !L.zoom || p === L.zoom).map(p => `<div>${head(p)}${grid(p, step)}</div>`).join('')}</div>
      <div class="lbWho">${step ? `<b>${step.who}</b> ${step.who === L.me ? '(you)' : ''} to act · ${step.street}` : 'End of the line'}</div>
      <div class="tActs lbActs">${acts}</div>
      <div class="lbRow end"><button id="lbBack" ${L.hist.length ? '' : 'disabled'}>◀ Back</button><button id="lbSwap">Swap seats</button><button id="lbReset">↺ Start over</button></div>
    </div>`;
    bindSetup();
    $$('#lab .lbG').forEach(g => g.onclick = () => { sfx('tap'); L.zoom = L.zoom ? null : g.dataset.p; draw(); });
    $$('#lab .lbActs .act').forEach(b => b.onclick = () => act(+b.dataset.k));
    $('#lbBack').onclick = () => { sfx('tap'); const h = L.hist.pop(); if (h) { L.w = h.w; L.k = h.kk; L.steps = h.steps; draw(); } };
    $('#lbSwap').onclick = () => { sfx('tap'); L.me = other; draw(); };
    $('#lbReset').onclick = () => { sfx('tap'); load(L.spot, L.board); };
    const nb = $('#lbNew'); if (nb) nb.onclick = () => { sfx('flip'); load(L.spot); };
  }
  function act(k) {
    const step = L.steps[L.k]; if (!step) return;
    sfx(KIND(step.acts[k]) === 'fold' ? 'fold' : KIND(step.acts[k]) === 'call' ? 'call' : 'raise');
    L.hist.push({ t: `${step.who} ${step.acts[k]}`, k: KIND(step.acts[k]), w: JSON.parse(JSON.stringify(L.w)), kk: L.k, steps: L.steps.slice() });
    const w = L.w[step.who].slice();
    HANDS.forEach((h, i) => { if (!w[i]) return; const m = step.mix(i); if (!m) { w[i] = 0; return; } const s = m.reduce((x, y) => x + y, 0) || 1; w[i] *= m[k] / s; if (w[i] < 0.005) w[i] = 0; });
    L.w = Object.assign({}, L.w, { [step.who]: w });
    L.k++;
    if (L.k === L.pre) L.steps[L.k] = flopStep('root');
    else if (step.nk) { const nx = nextNode(step.nk, step.acts[k]); L.steps[L.k] = nx ? flopStep(nx) : null; }
    // board cards remove hands that hold them
    if (L.k === L.pre) { const bc = new Set(L.board.match(/../g)); [L.sp.oop, L.sp.ip].forEach(p => { L.w[p] = L.w[p].map((v, i) => { const h = HANDS[i]; if (!v) return 0; let ok = 0, all = 0; for (const a of 'shdc') for (const b of 'shdc') { if (h.length === 2 ? a >= b : h[2] === 's' ? a !== b : a === b) continue; all++; if (!bc.has(h[0] + a) && !bc.has(h[1] + b)) ok++; } return v * ok / (all || 1); }); }); }
    draw();
  }
  function pick(st, kind) {
    const list = Object.keys(L.idx).filter(k => L.idx[k].st === st && k.endsWith('_' + kind));
    L.st = st; L.kind = kind; L.list = list;
    if (!list.length) { L.spot = null; $('#plBody').innerHTML = `<div id="lab">${setup()}<p class="fqSub">No spots here yet.</p></div>`; bindSetup(); return; }
    load(list.includes(L.spot) ? L.spot : list.find(k => /_BTN_BB_/.test(k)) || list[0]);
  }
  async function load(spot, board) {
    const [cash, sp] = await Promise.all([loadData('cash'), loadData('flop/' + spot)]);
    const st = L.idx[spot].st, steps = preSteps(cash, sp, st);
    if (!steps) { $('#plBody').innerHTML = '<p class="fqSub">This spot has no matching preflop data.</p>'; return; }
    const boards = Object.keys(sp.boards);
    Object.assign(L, { spot, sp, st, board: board || boards[Math.floor(Math.random() * boards.length)], steps, pre: steps.length, k: 0, hist: [],
      w: { [sp.oop]: HANDS.map(() => 1), [sp.ip]: HANDS.map(() => 1) } });
    if (!L.me || (L.me !== sp.oop && L.me !== sp.ip)) L.me = sp.oop;
    draw();
  }
  async function open(from = 'home') {
    $('#place .topbar .icon').dataset.go = from;
    $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'place')); current = 'place';
    window.BC_STORY && BC_STORY.clearPlace();
    $('#plTitle').textContent = 'Range Lab'; $('#plBody').innerHTML = '<p class="fqSub">Loading…</p>';
    L = L || {}; L.idx = await loadData('flop/index');
    pick(L.st || 100, L.kind || 'srp');
  }
  window.BC_LAB = { open };
})();
