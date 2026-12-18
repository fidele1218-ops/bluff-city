// Flop tables: heads-up flop decisions from our own postflop solves (data/flop/<spot>.json for cash, data/tflop for tourney 40/25/20/15bb; built by
// tools/app/build_flop.py), played on the same table screen as the preflop tables (app.js: newFlopHand / chooseFlop).
// The answer is graded against the solver's mix for that exact hand class.
(() => {
  const SU = 's h d c'.split(' ');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const pickW = l => { let s = l.reduce((a, x) => a + x[1], 0) * Math.random(); for (const [v, w] of l) if ((s -= w) <= 0) return v; return l[l.length - 1][0]; };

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
    if (/^Check\/Bet/.test(node)) return { hero: sp.oop, pre, now: `You check, ${sp.ip} bets ${bet}bb.`, bet: +bet };
    return null;
  }
  // n.x = hands never dealt at that node (unconverged, docs/knowledge/20-data-bug-log.md); the range grid still shows them
  // mixed hands come up most, obvious ones rarely (same idea as the preflop tables)
  const hard = fr => { const m = Math.max(...fr); return m < 85 ? 4 : m < 95 ? 2 : 0.1; };
  // grade: an action the solver takes often is right, a rare one is close, one it never takes is wrong
  const grade = (fr, k) => { const best = Math.max(...fr); return fr[k] >= Math.max(25, best * 0.5) ? 'good' : fr[k] >= 10 ? 'mix' : 'bad'; };

  // one question for table T: spot, board, node, hand class, its concrete cards and the solver's mix
  async function pickQ(T) {
    const dir = T.dir || 'flop', idx = await loadData(dir + '/index');
    const names = Object.keys(idx).filter(k => (T.st || []).includes(idx[k].st));
    for (let tries = 0; tries < 20; tries++) {
      const sp = await loadData(dir + '/' + pick(names)), opts = [];
      for (const [b, nodes] of Object.entries(sp.boards))
        for (const [nk, n] of Object.entries(nodes)) if (story(sp, nk)) for (const [h, fr] of Object.entries(n.h)) if (!(n.x || []).includes(h)) opts.push([[b, nk, h], hard(fr)]);
      if (!opts.length) continue;
      const [b, nk, h] = pickW(opts), n = sp.boards[b][nk], hand = deal(h, b);
      if (hand) return { sp, b, nk, h, n, hand, fr: n.h[h], s: story(sp, nk), st: idx[sp.spot] ? idx[sp.spot].st : null };
    }
    throw new Error('no flop question');
  }

  window.BC_FLOP = { deal, story, pickQ, grade };   // Academy flop chapters reuse deal + story
})();
