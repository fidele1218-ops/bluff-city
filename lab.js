// Range Lab: both players' ranges narrowed action by action along one line (preflop from the app's preflop data,
// then the flop from data/flop). Opens on the flop with the preflop already played; Back steps through it.
// Shows hand types side by side (two pair+, top pair, ...), each range's equity, and the 13x13 grids. Study only, no grading.
(() => {
  const COMBOS = h => h.length === 2 ? 6 : h[2] === 's' ? 4 : 12;
  const SYM = { s: '♠', h: '♥', d: '♦', c: '♣' }, RK = '23456789TJQKA', SU = 'shdc';
  const KIND = l => /^Fold/.test(l) ? 'fold' : /^(Check|Call|Limp)/.test(l) ? 'call' : 'raise';
  const card = c => `<i class="lbC${/[hd]/.test(c[1]) ? ' r' : ''}">${c[0] === 'T' ? '10' : c[0]}${SYM[c[1]]}</i>`;
  const pretty = b => b.match(/../g).map(c => (c[0] === 'T' ? '10' : c[0]) + SYM[c[1]]).join(' ');
  const OPP = { UTG: 'Mika', HJ: 'Dex', CO: 'Jun', BTN: 'Theo', SB: 'Jun', BB: 'Rosa' };   // the regular (fruit) who plays the other seat
  const ON = p => nick(OPP[p]);   // shown name (fruit nickname); OPP keeps the internal id for Rive
  const ME_C = '#7FB7E8', OPP_C = '#F4A27A';
  let L = null;

  // ---------- cards + a 5-7 card hand score (category * 1e6 + kickers) ----------
  const cid = c => RK.indexOf(c[0]) * 4 + SU.indexOf(c[1]);
  function topStraight(m) { if ((m & 0b1000000001111) === 0b1000000001111 && !(m & 0b10000)) { /* wheel only if no 6-high */ } for (let t = 12; t >= 4; t--) { const n = 0b11111 << (t - 4); if ((m & n) === n) return t; } return (m & 0b1000000001111) === 0b1000000001111 ? 3 : -1; }
  function score(cs) {
    const cnt = new Array(13).fill(0), sm = [0, 0, 0, 0], sc = [0, 0, 0, 0]; let rm = 0;
    for (const c of cs) { const r = c >> 2, s = c & 3; cnt[r]++; sm[s] |= 1 << r; sc[s]++; rm |= 1 << r; }
    const K = (cat, ...k) => cat * 1e6 + k.reduce((a, x, i) => a + x * 13 ** (4 - i), 0);
    let fl = -1; for (let s = 0; s < 4; s++) if (sc[s] >= 5) { const t = topStraight(sm[s]); if (t >= 0) return K(8, t); fl = sm[s]; }
    let q = -1; const tr = [], pr = [], sg = [];
    for (let r = 12; r >= 0; r--) { if (cnt[r] === 4) q = r; else if (cnt[r] === 3) tr.push(r); else if (cnt[r] === 2) pr.push(r); else if (cnt[r] === 1) sg.push(r); }
    if (q >= 0) return K(7, q, Math.max(tr[0] ?? -1, pr[0] ?? -1, sg[0] ?? -1));
    if (tr.length && (tr.length > 1 || pr.length)) return K(6, tr[0], Math.max(tr[1] ?? -1, pr[0] ?? -1));
    if (fl >= 0) { const k = []; for (let r = 12; r >= 0 && k.length < 5; r--) if (fl & 1 << r) k.push(r); return K(5, ...k); }
    const st = topStraight(rm); if (st >= 0) return K(4, st);
    if (tr.length) return K(3, tr[0], sg[0], sg[1]);
    if (pr.length > 1) return K(2, pr[0], pr[1], Math.max(pr[2] ?? -1, sg[0] ?? -1));
    if (pr.length) return K(1, pr[0], sg[0], sg[1], sg[2]);
    return K(0, ...sg.slice(0, 5));
  }
  // what a hand is on this flop (0 strong .. 4 nothing); preflop: a rough family
  const FLOP_T = ['Two pair or better', 'Top pair or overpair', 'Weaker pair', 'Draw', 'Nothing'];
  const PRE_T = ['Pairs', 'Two big cards', 'Ace-small', 'Suited', 'Other'];
  function flopType(a, b, bd) {
    const cat = Math.floor(score([a, b, ...bd]) / 1e6), br = bd.map(c => c >> 2), top = Math.max(...br);
    const catB = br[0] === br[1] && br[1] === br[2] ? 3 : br[0] === br[1] || br[1] === br[2] || br[0] === br[2] ? 1 : 0;
    if (cat >= 4 || cat >= catB + 2) return 0;
    const r1 = a >> 2, r2 = b >> 2;
    if (r1 === r2) { if (r1 > top) return 1; if (!br.includes(r1)) return 2; }
    else { if (r1 === top || r2 === top) return 1; if (br.includes(r1) || br.includes(r2)) return 2; }
    const all = [a, b, ...bd];
    for (let s = 0; s < 4; s++) if (all.filter(c => (c & 3) === s).length >= 4 && ((a & 3) === s || (b & 3) === s)) return 3;
    let m = 0; all.forEach(c => m |= 1 << (c >> 2));
    for (let lo = 1; lo <= 8; lo++) { const n = 0b1111 << lo; if ((m & n) === n && ((n >> r1) & 1 || (n >> r2) & 1)) return 3; }
    return 4;
  }
  const preType = h => h.length === 2 ? 0 : RK.indexOf(h[1]) >= 8 ? 1 : h[0] === 'A' ? 2 : h[2] === 's' ? 3 : 4;
  // every unblocked combo of a weighted range: [card1, card2, weight, hand index]
  function combos(w, bd) {
    const out = [], used = new Set(bd);
    HANDS.forEach((h, i) => {
      if (!w[i]) return; const cs = [];
      for (const x of SU) for (const y of SU) {
        if (h.length === 2 ? x >= y : h[2] === 's' ? x !== y : x === y) continue;
        const a = cid(h[0] + x), b = cid(h[1] + y); if (!used.has(a) && !used.has(b)) cs.push([a, b]);
      }
      // w already carries card removal (w * unblocked / all): spread it back over the combos that remain
      const per = cs.length ? w[i] * COMBOS(h) / cs.length : 0;
      cs.forEach(([a, b]) => out.push([a, b, per, i]));
    });
    return out;
  }
  function types(w) {
    const t = [0, 0, 0, 0, 0]; let all = 0;
    if (L.k >= L.pre) { const bd = L.bd; combos(w, bd).forEach(([a, b, x]) => { t[flopType(a, b, bd)] += x; all += x; }); }
    else HANDS.forEach((h, i) => { const x = w[i] * COMBOS(h); t[preType(h)] += x; all += x; });
    return t.map(x => all ? x / all * 100 : 0);
  }
  // range vs range equity by sampling (fixed seed so the number doesn't flicker between redraws)
  function equity(wa, wb) {
    const bd = L.k >= L.pre ? L.bd : [], A = combos(wa, bd), B = combos(wb, bd);
    if (!A.length || !B.length) return null;
    const cum = X => { let s = 0; return X.map(c => s += c[2]); }, ca = cum(A), cb = cum(B);
    let seed = 0x9E3779B9; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // mulberry32
    const pick = (X, cx) => { const v = rnd() * cx[cx.length - 1]; let lo = 0, hi = cx.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cx[m] < v) lo = m + 1; else hi = m; } return X[lo]; };
    let win = 0, n = 0;
    for (let it = 0; it < 16000 && n < 6000; it++) {
      const a = pick(A, ca), b = pick(B, cb); if (a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1]) continue;
      const used = new Set([...bd, a[0], a[1], b[0], b[1]]), run = bd.slice();
      while (run.length < 5) { const c = Math.floor(rnd() * 52); if (!used.has(c)) { used.add(c); run.push(c); } }
      const sa = score([a[0], a[1], ...run]), sb = score([b[0], b[1], ...run]);
      win += sa > sb ? 1 : sa === sb ? 0.5 : 0; n++;
    }
    return n ? win / n * 100 : null;
  }

  // ---------- the line ----------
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
  function flopStep(nk) {
    const n = L.sp.boards[L.board][nk]; if (!n) return null;
    const who = nk === 'Check' ? L.sp.ip : L.sp.oop;
    return { who, acts: n.a, mix: i => n.h[HANDS[i]] || null, nk, street: 'Flop' };
  }
  const nextNode = (nk, lab) => nk === 'root' ? (/^Check/.test(lab) ? 'Check' : null) : nk === 'Check' ? (/^Bet/.test(lab) ? 'Check/' + lab : null) : null;
  const share = (w, f, k) => { let a = 0, t = 0; HANDS.forEach((h, i) => { if (!w[i]) return; const m = f(i); if (!m) return; const s = m.reduce((x, y) => x + y, 0) || 1; a += w[i] * COMBOS(h) * m[k] / s; t += w[i] * COMBOS(h); }); return t ? a / t * 100 : 0; };
  const pctOf = w => HANDS.reduce((a, h, i) => a + w[i] * COMBOS(h), 0) / (L.k >= L.pre ? 1176 : 1326) * 100;   // of the combos still possible (the flop removes 150)
  const colors = acts => { const reds = ['#FFA98F', '#FF5A36', '#B3123B'], nb = acts.filter(a => KIND(a) === 'raise').length; let r = nb === 1 ? 1 : 0; return acts.map(a => KIND(a) === 'fold' ? '#A8A397' : KIND(a) === 'call' ? '#3D7BFF' : reds[Math.min(2, r++)]); };
  const other = () => L.me === L.sp.oop ? L.sp.ip : L.sp.oop;
  const nm = p => p === L.me ? 'You' : ON(p);
  const verb = (who, a) => `${who === L.me ? 'you' : ON(who)} ${who === L.me ? a.replace(/^(\w+)/, s => s.toLowerCase()) : a.replace(/^(\w+)/, s => (s.toLowerCase() + (/(s|h)$/.test(s) ? 'es' : 's')).replace(/^3-bets$/, '3-bets'))}`;

  // ---------- drawing ----------
  function grid(pos, step) {
    const w = L.w[pos], act = step && step.who === pos, col = act ? colors(step.acts) : null;
    return `<div class="lbG" data-p="${pos}">${HANDS.map((h, i) => {
      const v = w[i]; let bg = pos === L.me ? ME_C : OPP_C;
      if (act && v) { const m = step.mix(i); if (m) { const s = m.reduce((x, y) => x + y, 0) || 1; let x = 0; bg = 'linear-gradient(to right,' + m.map((f, k) => { const a = x; x += f / s * 100; return `${col[k]} ${a}% ${x}%`; }).join(',') + ')'; } }
      return `<div class="${h === L.mark ? 'mk' : ''}" style="--o:${v ? Math.max(0.18, v) : 0.06};--bg:${bg}"><b>${h}</b></div>`;
    }).join('')}</div>`;
  }
  function stats() {
    const key = L.spot + '|' + L.board + '|' + L.me + '|' + L.hist.map(h => h.who + ' ' + h.a).join('/');
    if (L.cache && L.cache.key === key) return L.cache;
    const o = other();
    return L.cache = { key, tm: types(L.w[L.me]), to: types(L.w[o]), eq: equity(L.w[L.me], L.w[o]) };
  }
  function players() {
    const o = other(), S = stats();
    $('#lbPo .t').innerHTML = `<b>${ON(o)} · ${o}</b><span>${pctOf(L.w[o]).toFixed(0)}% of all hands</span>`;
    $('#lbPm .t').innerHTML = `<b>You · ${L.me}</b><span>${pctOf(L.w[L.me]).toFixed(0)}% of all hands</span>`;
    if (L.oppName !== OPP[o]) { L.oppName = OPP[o]; if (L.oppR) L.oppR.cleanup(); L.oppR = null; const cv = $('#lbCvO'); window.makeRive && makeRive(cv, OPP[o]).then(r => { if (L && L.oppName === OPP[o]) { L.oppR = r; r && stand(r); } else r && r.cleanup(); }); }
    return S;
  }
  function draw() {
    const step = L.steps[L.k], o = other(), S = players(), flop = L.k >= L.pre, T = flop ? FLOP_T : PRE_T;
    const parts = L.hist.map(x => `<span class="${x.k}">${x.who} ${x.a}</span>`);
    if (flop) parts.splice(L.pre, 0, `<span class="flop">Flop</span>`);
    const eq = S.eq == null ? '' : `<div class="lbEq"><i style="width:${100 - S.eq}%"></i><span>${ON(o)} ${Math.round(100 - S.eq)}%</span><em>equity</em><span>You ${Math.round(S.eq)}%</span></div>`;
    const bars = `<div class="lbTypes">${T.map((t, j) => `<div class="lbTy"><span class="l"><em>${S.to[j].toFixed(0)}%</em><i style="width:${S.to[j]}%"></i></span><b>${t}</b><span class="r"><i style="width:${S.tm[j]}%"></i><em>${S.tm[j].toFixed(0)}%</em></span></div>`).join('')}</div>`;
    const col = step ? colors(step.acts) : [];
    const legend = step ? `<div class="lbLeg">${step.who === L.me ? 'Your' : ON(step.who) + "'s"} grid shows what each hand does: ${step.acts.map((a, k) => `<span style="--c:${col[k]}">${a}</span>`).join('')}</div>` : '';
    const grids = `<div class="lbPair${L.zoom ? ' zoom' : ''}">${[o, L.me].filter(p => !L.zoom || p === L.zoom).map(p => `<div><div class="lbH">${nm(p)} · ${p}</div>${grid(p, step)}</div>`).join('')}</div>${legend}`;
    const acts = step ? step.acts.map((a, k) => {
      const ok = step.fixed != null ? k === step.fixed : true;
      return `<button class="act${ok && step.fixed != null ? ' go' : ''}" data-k="${k}" ${ok ? '' : 'disabled'} style="background:${col[k]}66">${a}<small>${share(L.w[step.who], step.mix, k).toFixed(0)}% of hands</small></button>`;
    }).join('') : '';
    $('#lbTop').innerHTML = `<button class="lbSpot" id="lbSpotB">${L.st}bb · ${L.kind === 'srp' ? 'Raised pot' : '3-bet pot'} · ${L.sp.opener} vs ${L.sp.opener === L.sp.oop ? L.sp.ip : L.sp.oop}<span>${L.edit ? 'Done ▴' : 'Change ▾'}</span></button>
      ${L.edit ? setup() : ''}
      <div class="lbLine">${parts.join('<em>›</em>') || '<span>Start</span>'}</div>
      ${flop ? `<div class="lbBoard">${L.board.match(/../g).map(card).join('')}<button id="lbNew">New flop</button></div>` : `<div class="lbBoard dim">Preflop · flop ${pretty(L.board)} comes next</div>`}`;
    // simple by default (user 12-17 "too complex"): both grids, one line, the next move, Back. Equity, hand-type bars and extra buttons sit under More.
    $('#lbMain').innerHTML = `<div class="lbSay">${L.hist.length ? L.say || '' : `Nobody has acted yet, so both players could still hold any hand. Tap the lit button to keep only the hands that ${step.acts[step.fixed].split(' ')[0].toLowerCase()}.`}</div>
      ${grids}
      <div class="lbWho">${step ? `<b>${step.who === L.me ? 'Your' : ON(step.who) + "'s"}</b> turn (${step.who}) · ${step.street}` : 'End of the line: Back, or a new flop'}</div>
      <div class="tActs lbActs">${acts}</div>
      <div class="lbRow end"><button id="lbBack" ${L.hist.length ? '' : 'disabled'}>◀ Back</button><button id="lbMore">${L.more ? 'Less ▴' : 'More ▾'}</button></div>
      ${L.more ? `${eq}${bars}<div class="lbRow end"><button id="lbSwap">Swap seats</button><button id="lbReset">↺ Flop again</button></div>` : ''}`;
    $('#lbSpotB').onclick = () => { sfx('tap'); L.edit = !L.edit; draw(); };
    if (L.edit) bindSetup();
    $('#lbMore').onclick = () => { sfx('tap'); L.more = !L.more; draw(); };
    $$('#lab .lbG').forEach(g => g.onclick = () => { sfx('tap'); L.zoom = L.zoom ? null : g.dataset.p; draw(); });
    $$('#lab .lbActs .act').forEach(b => b.onclick = () => act(+b.dataset.k));
    $('#lbBack').onclick = () => { sfx('tap'); const h = L.hist.pop(); if (h) { L.w = h.w; L.k = h.kk; L.steps = h.steps; L.say = h.say; draw(); } };
    if (L.more) $('#lbSwap').onclick = () => { sfx('tap'); L.me = o; L.cache = null; L.say = `Now you are ${L.me}. ${ON(o)} plays ${o}.`; draw(); };
    if (L.more) $('#lbReset').onclick = () => { sfx('tap'); load(L.spot, L.board); };
    const nb = $('#lbNew'); if (nb) nb.onclick = () => pay(() => { sfx('flip'); load(L.spot); if (L.oppR) fire(L.oppR, 'lean'); if (L.meR) setTimeout(() => L && L.meR && fire(L.meR, 'tilt'), 240); });   // both look at the new cards
  }
  // spot picker: a handful of common spots instead of dropdowns (user 12-17 "too complex")
  const PICKS = [['100bb_BTN_BB_srp', 'BTN opens, BB calls'], ['100bb_CO_BB_srp', 'CO opens, BB calls'], ['100bb_SB_BB_srp', 'SB opens, BB calls'], ['100bb_UTG_BTN_srp', 'UTG opens, BTN calls'],
    ['100bb_BTN_BB_3bp', 'BB 3-bets the BTN'], ['100bb_CO_BTN_3bp', 'BTN 3-bets the CO'], ['40bb_BTN_BB_srp', '40bb: BTN vs BB'], ['20bb_BTN_BB_srp', '20bb: BTN vs BB']];
  const setup = () => `<div class="lbSet">${PICKS.filter(([k]) => L.idx[k]).map(([k, t]) => `<button data-s="${k}" class="${k === L.spot ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const bindSetup = () => $$('#lab .lbSet button').forEach(b => b.onclick = () => {
    if (b.dataset.s === L.spot) { L.edit = false; return draw(); }
    pay(() => { const k = b.dataset.s; L.edit = false; L.st = L.idx[k].st; L.kind = /3bp$/.test(k) ? '3bp' : 'srp'; load(k); });
  });
  // the first visit is free; after that every spot you open costs 1 Juice (the one you walk in with too). Pro = unlimited (user 12-17)
  const pay = f => L.free || isPro() ? f() : spendJuice(f);

  // one action: the actor keeps each hand in proportion to how often it takes that action
  function act(k, quiet) {
    const step = L.steps[L.k]; if (!step) return;
    const a = step.acts[k], kind = KIND(a);
    if (!quiet) { sfx(kind === 'fold' ? 'fold' : kind === 'call' ? 'call' : 'raise'); }
    const before = L.k >= L.pre ? types(L.w[step.who]) : null, sh = share(L.w[step.who], step.mix, k);
    L.hist.push({ who: step.who, a, k: kind, w: JSON.parse(JSON.stringify(L.w)), kk: L.k, steps: L.steps.slice(), say: L.say, sh });
    const w = L.w[step.who].slice();
    HANDS.forEach((h, i) => { if (!w[i]) return; const m = step.mix(i); if (!m) { w[i] = 0; return; } const s = m.reduce((x, y) => x + y, 0) || 1; w[i] *= m[k] / s; if (w[i] < 0.005) w[i] = 0; });
    L.w = Object.assign({}, L.w, { [step.who]: w });
    L.k++;
    if (L.k === L.pre) L.steps[L.k] = flopStep('root');
    else if (step.nk) { const nx = nextNode(step.nk, a); L.steps[L.k] = nx ? flopStep(nx) : null; }
    if (L.k === L.pre) { const bc = new Set(L.board.match(/../g)); [L.sp.oop, L.sp.ip].forEach(p => { L.w[p] = L.w[p].map((v, i) => { const h = HANDS[i]; if (!v) return 0; let ok = 0, all = 0; for (const x of SU) for (const y of SU) { if (h.length === 2 ? x >= y : h[2] === 's' ? x !== y : x === y) continue; all++; if (!bc.has(h[0] + x) && !bc.has(h[1] + y)) ok++; } return v * ok / (all || 1); }); }); }
    // plain-language line: how much of the range took this action, and how its make-up changed
    let say = `${verb(step.who, a)}: ${sh.toFixed(0)}% of the hands ${step.who === L.me ? 'you' : 'they'} had do this. ${nm(step.who)} now ${step.who === L.me ? 'hold' : 'holds'} ${pctOf(L.w[step.who]).toFixed(0)}% of all hands.`;
    if (kind === 'fold') say = `${verb(step.who, a)}: these ${sh.toFixed(0)}% are the hands that give up here.`;
    else if (before) {
      const after = types(L.w[step.who]), d = after.map((x, j) => x - before[j]);
      const up = d.indexOf(Math.max(...d)), dn = d.indexOf(Math.min(...d));
      if (d[up] > 3) say += ` More ${FLOP_T[up].toLowerCase()} (${before[up].toFixed(0)}% → ${after[up].toFixed(0)}%)`;
      if (d[dn] < -3) say += `${d[up] > 3 ? ',' : ' Fewer'} ${d[up] > 3 ? 'fewer ' : ''}${FLOP_T[dn].toLowerCase()} (${before[dn].toFixed(0)}% → ${after[dn].toFixed(0)}%)`;
      if (d[up] > 3 || d[dn] < -3) say += '.';
    }
    L.say = say[0].toUpperCase() + say.slice(1);
    if (!quiet) {
      const r = step.who === L.me ? L.meR : L.oppR; if (r) fire(r, kind === 'fold' ? 'fold' : kind === 'raise' ? 'raise' : 'nod'); const w = step.who === L.me ? L.oppR : L.meR; if (w) setTimeout(() => L && fire(w, kind === 'raise' ? ['sus', 'nervous', 'lookL'][L.k % 3] : kind === 'fold' ? 'smug' : 'lookL'), 420);   // whoever moves shows it; a call or check is a nod
      draw();
    }
  }
  function pick(st, kind) {
    const list = Object.keys(L.idx).filter(k => L.idx[k].st === st && k.endsWith('_' + kind));
    L.st = st; L.kind = kind; L.list = list;
    if (!list.length) { L.spot = null; $('#lbTop').innerHTML = setup(); $('#lbMain').innerHTML = '<p class="fqSub">No spots here yet.</p>'; bindSetup(); return; }
    load(list.includes(L.spot) ? L.spot : list.find(k => /_BTN_BB_/.test(k)) || list[0]);
  }
  // ctx (from a table): { upto: actions to play, flop: [labels after the preflop], me, mark }
  async function load(spot, board, ctx) {
    const [cash, sp] = await Promise.all([loadData('cash'), loadData('flop/' + spot)]);
    const st = L.idx[spot].st, steps = preSteps(cash, sp, st);
    if (!steps) { $('#lbMain').innerHTML = '<p class="fqSub">This spot has no matching preflop data.</p>'; return; }
    const boards = Object.keys(sp.boards);
    Object.assign(L, { spot, sp, st, kind: sp.kind, list: Object.keys(L.idx).filter(k => L.idx[k].st === st && k.endsWith('_' + sp.kind)),
      board: board && sp.boards[board] ? board : boards[Math.floor(Math.random() * boards.length)], steps, pre: steps.length, k: 0, hist: [], cache: null, zoom: null,
      w: { [sp.oop]: HANDS.map(() => 1), [sp.ip]: HANDS.map(() => 1) } });
    L.bd = L.board.match(/../g).map(cid);
    if (ctx && ctx.me) L.me = ctx.me;
    if (!L.me || (L.me !== sp.oop && L.me !== sp.ip)) L.me = sp.oop;
    L.mark = ctx ? ctx.mark : null;
    // play the preflop (and, from a table, the flop actions before the hero) so it opens on a real decision
    const upto = ctx ? ctx.upto : L.pre;
    while (L.k < Math.min(upto, L.pre) && L.steps[L.k]) act(L.steps[L.k].fixed, true);
    (ctx && ctx.flop || []).forEach(lab => { const s = L.steps[L.k]; const k = s ? s.acts.indexOf(lab) : -1; if (k >= 0) act(k, true); });
    const pv = { Raise: ['opens', 'open'], Call: ['calls', 'call'], '3-bet': ['3-bets', '3-bet'] };
    const pre = L.hist.slice(0, L.pre).map(x => { const v = pv[x.a.split(' ')[0]] || [x.a, x.a]; return x.who === L.me ? `you (${x.who}) ${v[1]} with ${x.sh.toFixed(0)}% of your hands` : `${ON(x.who)} (${x.who}) ${v[0]} with ${x.sh.toFixed(0)}% of hands`; });
    if (ctx) L.say = `Your spot: ${L.me} with ${ctx.mark}. Its square is outlined. The colours on your grid show what the solver does with each hand.`;
    else L.say = `Preflop: ${pre.join(', then ')}. Bright squares are the hands each player can still hold. Tap a move below to play on.`;
    draw();
  }
  function open(from = 'home', ctx) {
    const free = !store.get().labUsed; store.set({ labUsed: 1 }); L = Object.assign(L || {}, { free });
    return free || isPro() ? enter(from, ctx) : new Promise(r => spendJuice(() => r(enter(from, ctx))));
  }
  async function enter(from, ctx) {
    $('#place .topbar .icon').dataset.go = from;
    $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'place')); current = 'place';
    window.BC_STORY && BC_STORY.clearPlace();
    $('#plTitle').textContent = 'Range Lab';
    $('#plBody').innerHTML = `<div id="lab"><div id="lbTop"><p class="fqSub">Loading…</p></div>
      <div class="lbPl"><div class="lbP" id="lbPo"><canvas id="lbCvO"></canvas><div class="t"></div></div><div class="lbP me" id="lbPm"><div class="t"></div><canvas id="lbCvM"></canvas></div></div>
      <div id="lbMain"></div></div>`;
    L = Object.assign(L || {}, { oppName: null, oppR: null, edit: false });
    L.meR = null; window.makeRive && makeRive($('#lbCvM'), 'F_Hero', 'State Machine 1', true).then(r => { if (L) L.meR = r; });
    L.idx = await loadData('flop/index');
    if (ctx) { L.st = L.idx[ctx.spot].st; L.kind = L.idx[ctx.spot] && /3bp$/.test(ctx.spot) ? '3bp' : 'srp'; return load(ctx.spot, ctx.board, ctx); }
    pick(L.st || 100, L.kind || 'srp');
  }

  // ---------- links from the tables: the same spot, opened on the hero's decision ----------
  async function forPre(sp, h) {
    const idx = await loadData('flop/index'), nf = sp.line.filter(x => !/:Fold$/.test(x)), key = (a, b, k) => `${sp.st}bb_${a}_${b}_${k}`;
    const has = k => idx[k] ? k : null;
    if (!nf.length) { const k = has(key(sp.hero, 'BB', 'srp')) || Object.keys(idx).find(x => x.startsWith(`${sp.st}bb_${sp.hero}_`)); return k ? { spot: k, upto: 0, me: sp.hero, mark: h } : null; }
    const [p1, a1] = nf[0].split(':');
    if (nf.length === 1 && /^Raise/.test(a1)) { const k = has(key(p1, sp.hero, 'srp')) || has(key(p1, sp.hero, '3bp')); return k ? { spot: k, upto: 1, me: sp.hero, mark: h } : null; }
    if (nf.length === 2 && p1 === sp.hero && /^3-bet/.test(nf[1].split(':')[1])) { const k = has(key(sp.hero, nf[1].split(':')[0], '3bp')); return k ? { spot: k, upto: 2, me: sp.hero, mark: h } : null; }
    return null;
  }
  function forFlop(q) {
    const nk = q.nk, flop = nk === 'root' ? [] : nk === 'Check' ? ['Check'] : ['Check', nk.split('/')[1]];
    return { spot: q.sp.spot, board: q.b, upto: 9, flop, me: q.s.hero, mark: q.h };
  }
  // the two portraits stop drawing while the Lab is not on screen
  new MutationObserver(() => { if (!L) return; const on = !$('#place').classList.contains('hidden'); [L.oppR, L.meR].forEach(r => { try { r && (on ? r.play() : r.pause()); } catch (e) {} }); }).observe($('#place'), { attributes: true, attributeFilter: ['class'] });
  window.BC_LAB = { open, forPre, forFlop };
})();