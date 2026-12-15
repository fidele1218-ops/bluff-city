// Flop tables (prototype): heads-up flop decisions from our own postflop solves (data/flop/<spot>.json, built by
// tools/app/build_flop.py). A run is 20 hands; the answer is graded against the solver's mix for that exact hand class.
(() => {
  const SU = 's h d c'.split(' '), SYM = { s: '♠', h: '♥', d: '♦', c: '♣' }, RUN = 20;
  const card = (c, big) => `<i class="fc${big ? ' fcB' : ''}${/[hd]/.test(c[1]) ? ' r' : ''}">${c[0] === 'T' ? '10' : c[0]}<b>${SYM[c[1]]}</b></i>`;
  const KIND = l => /^Fold/.test(l) ? 'fold' : /^(Check|Call)/.test(l) ? 'call' : 'raise';
  const COL = { fold: '#A8A397', call: '#3D7BFF', raise: '#FF5A36' };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const pickW = l => { let s = l.reduce((a, x) => a + x[1], 0) * Math.random(); for (const [v, w] of l) if ((s -= w) <= 0) return v; return l[l.length - 1][0]; };
  let F = null;

  // concrete cards for a class like 'AKs' / 'T9o' / '77', avoiding the board
  function deal(cls, board) {
    const used = new Set(board.match(/../g));
    for (let n = 0; n < 200; n++) {
      const a = pick(SU), b = cls.length === 2 || cls[2] === 'o' ? pick(SU.filter(x => x !== a)) : a;
      const c1 = cls[0] + a, c2 = cls[1] + b;
      if (!used.has(c1) && !used.has(c2)) return [c1, c2];
    }
    return null;
  }
  // who acts at this node and what happened before
  function story(sp, node) {
    const pre = sp.kind === '3bp' ? `${sp.opener} opens, ${sp.opener === sp.oop ? sp.ip : sp.oop} 3-bets, ${sp.opener} calls.` : `${sp.opener} opens, ${sp.opener === sp.oop ? sp.ip : sp.oop} calls.`;
    if (node === 'root') return { hero: sp.oop, pre, now: 'First to act.' };
    if (node === 'Check') return { hero: sp.ip, pre, now: `${sp.oop} checks.` };
    const bet = node.split('/')[1].split(' ')[1];
    if (/^Check\/Bet/.test(node)) return { hero: sp.oop, pre, now: `You check, ${sp.ip} bets ${bet}bb.` };
    return null;
  }
  // close and mixed hands come up more often than obvious ones
  const hard = fr => { const m = Math.max(...fr); return m < 70 ? 3 : m < 90 ? 1.5 : m < 99 ? 0.6 : 0.15; };

  async function next() {
    const T = F.T, idx = await loadData('flop/index');
    const names = Object.keys(idx).filter(k => T.st.includes(idx[k].st));
    const sp = await loadData('flop/' + pick(names));
    const opts = [];
    for (const [b, nodes] of Object.entries(sp.boards))
      for (const [nk, n] of Object.entries(nodes)) if (story(sp, nk)) for (const [h, fr] of Object.entries(n.h)) opts.push([[b, nk, h], hard(fr)]);
    const [b, nk, h] = pickW(opts), n = sp.boards[b][nk], hand = deal(h, b);
    if (!hand) return next();
    F.q = { sp, b, nk, h, n, hand, fr: n.h[h], s: story(sp, nk) }; F.done = false;
    draw();
  }
  function draw() {
    const { sp, b, n, hand, s } = F.q;
    const pot = +(sp.pot + (/Bet/.test(F.q.nk) ? +F.q.nk.split(' ').pop() : 0)).toFixed(1);
    $('#plTitle').textContent = F.T.name;
    $('#plBody').innerHTML = `<div id="fq">
      <div class="fqTop"><span class="tag">${F.i + 1}/${RUN}</span><span class="tag">${sp.stack}bb left</span><span class="tag">Pot ${pot}bb</span></div>
      <div class="fqLine">${s.pre}<br><b>Flop.</b> ${s.now}</div>
      <div class="fqFelt"><div class="fqBoard">${b.match(/../g).map(c => card(c)).join('')}</div></div>
      <div class="fqYou">You are <b>${s.hero}</b>${s.hero === sp.oop ? ' (out of position)' : ' (in position)'}</div>
      <div class="fqHand">${hand.map(c => card(c, 1)).join('')}</div>
      <div class="fqActs">${n.a.map((a, k) => `<button class="act fqA" data-k="${k}" style="background:${COL[KIND(a)]}33">${a}</button>`).join('')}</div>
      <div id="fqRes"></div></div>`;
    $$('.fqA').forEach(el => el.onclick = () => answer(+el.dataset.k));
    sfx('deal');
  }
  function answer(k) {
    if (F.done) return; F.done = true;
    const { n, fr, h } = F.q, T = F.T, best = Math.max(...fr);
    const v = fr[k] >= Math.max(25, best * 0.5) ? 'good' : fr[k] >= 10 ? 'mix' : 'bad';
    sfx(v); buzz(v === 'bad' ? [30, 40, 30] : 15);
    const sv = store.get(), fee = F.i === 0 ? Math.min(T.buyin, sv.cash) : 0;
    const gain = r2(v === 'good' ? T.buyin / 14 : v === 'mix' ? T.buyin / 40 : -T.buyin / 20);
    store.set({ cash: Math.max(0, r2(sv.cash - fee + gain)) }); paintCash();
    F.net = r2(F.net - fee + gain); F.good += v === 'good' ? 1 : 0;
    $$('.fqA').forEach((el, j) => { el.disabled = true; if (j === k) el.classList.add('me'); });
    const last = F.i + 1 >= RUN;
    $('#fqRes').innerHTML = `<div class="fqV ${v}">${v === 'good' ? 'Nice!' : v === 'mix' ? 'Close enough' : 'Oops'} <span>${gain < 0 ? '−' : '+'}$${Math.abs(gain).toFixed(2)}</span></div>
      <div class="fqSub">Solver with ${h}</div>
      ${n.a.map((a, j) => `<div class="rrow${j === k ? ' me' : ''}"><span class="lb">${a}</span><span class="bar"><div style="width:${fr[j]}%;background:${COL[KIND(a)]}"></div></span><span class="pc">${fr[j]}%</span></div>`).join('')}
      <div class="fqSub">Whole range: ${n.a.map((a, j) => `${a.split(' ')[0]} ${n.f[j]}%`).join(' · ')}</div>
      <button class="pill" id="fqNext">${last ? `Done · ${F.good}/${RUN} · ${F.net < 0 ? '−' : '+'}$${Math.abs(F.net).toFixed(2)}` : 'Next hand'}</button>`;
    $('#fqNext').onclick = () => { if (last) { sfx('tap'); openLobby(); return; } F.i++; next(); };
  }
  function openLobby() { $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'lobby')); current = 'lobby'; drawLobby(); paintCash(); }

  window.BC_FLOP = {
    deal, story,                                                       // Academy flop chapters reuse these
    start(T) {
      sfx('tap'); F = { T, i: 0, net: 0, good: 0 }; window.BC_STORY && BC_STORY.clearPlace();   // no Museum/Bar room behind the flop table
      $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'place')); current = 'place'; paintCash(); $('#place .topbar .icon').dataset.go = 'lobby';
      $('#plTitle').textContent = T.name; $('#plBody').innerHTML = '<p class="fqSub">Dealing…</p>';
      next().catch(e => { $('#plBody').innerHTML = '<p class="fqSub">Could not load the flop data.</p>'; console.error(e); });
    }
  };
})();
