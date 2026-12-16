'use strict';
// Bluff City: opening story cutscene (procedural canvas, hand-drawn look) + first-time GTO tutorial.
// Uses globals from app.js: $, $$, go, sfx, store, loadData, HANDS, POS, buzz.
(() => {
  const INK = '#1B1A17', PAPER = '#FFFDF8', GOLD = '#FFE08A', RED = '#FF5A36', W = 390, H = 844;

  // ---------- drawing kit ----------
  let ctx, T = 0, seed = 1, ink = INK;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const boil = () => { seed = 1 + Math.floor(T * 8) * 7919; };          // lines "boil" 8x per second
  const j = (a = 1.2) => (rnd() - 0.5) * 2 * a;
  function line(pts, w = 3, col) {
    col = col || ink;
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x + j(), y + j()) : ctx.moveTo(x + j(), y + j())); ctx.stroke();
  }
  function circ(x, y, r, fill, w = 3) {
    ctx.beginPath(); ctx.ellipse(x + j(.8), y + j(.8), r + j(.6), r + j(.6), 0, 0, 7);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = ink; ctx.stroke(); }
  }
  function poly(pts, fill, w = 3) {
    ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x + j(), y + j()) : ctx.moveTo(x + j(), y + j())); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  // the hero: yellow-headed stick figure (same as the casino intro)
  function hero(x, y, s, o = {}) {
    const k = s / 66, ph = o.walk || 0, slump = o.slump || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const hx = 27 + slump * 6, hy = 11 + slump * 6;
    const sw = Math.sin(ph) * 9, wr = {};
    if (wr.cape) poly([[22, 22], [32, 22], [42, 52 + Math.sin(T * 4) * 2], [12, 52 + Math.sin(T * 4 + 1) * 2]], RED, 2);
    line([[27, 40], [27 + sw, 61]], 3); line([[27, 40], [27 - sw, 61]], 3);           // legs
    line([[27, 20 + slump * 4], [27, 40]], 3);                                             // body
    if (o.hold) { line([[27, 27], [40, 31], [46, 26]], 3); line([[27, 27], [38, 34], [46, 30]], 3); }
    else if (o.cheer) { line([[27, 26], [14, 10]], 3); line([[27, 26], [40, 10]], 3); }
    else { line([[27, 26], [18 + slump * 3, 38 + slump * 4]], 3); line([[27, 26], [36 - slump * 3, 38 + slump * 4]], 3); }
    circ(hx, hy, 8.5, GOLD);
    // face
    const f = o.face || 'calm';
    if (f === 'sad') { line([[hx - 1, hy - 1], [hx + 1, hy - 1.5]], 1.6, INK); line([[hx + 3, hy - 1.5], [hx + 5, hy - 1]], 1.6, INK); line([[hx, hy + 4.5], [hx + 2, hy + 3], [hx + 4, hy + 4.5]], 1.6, INK); }
    else if (f === 'wow') { circ(hx + 1, hy - 1, 1.6, INK, 0); circ(hx + 5, hy - 1, 1.6, INK, 0); circ(hx + 3, hy + 4, 2, INK, 0); }
    else if (f === 'spark') { star(hx + 1, hy - 1, 2.4, GOLD, 1.2); star(hx + 5.5, hy - 1, 2.4, GOLD, 1.2); line([[hx, hy + 3], [hx + 3, hy + 5], [hx + 6, hy + 3]], 1.6, INK); }
    else { circ(hx + 1, hy - 1, 1.2, INK, 0); circ(hx + 5, hy - 1, 1.2, INK, 0); line([[hx + 1, hy + 3.5], [hx + 4, hy + 4.5]], 1.6, INK); }
    if (o.sweat) { ctx.fillStyle = '#8EC5FF'; ctx.beginPath(); ctx.ellipse(hx - 9, hy - 4 + (T * 20 % 8), 1.8, 2.8, 0, 0, 7); ctx.fill(); }
    if (o.pocket) { poly([[22, 36], [32, 36], [30, 44], [24, 44]], PAPER, 2); }
    if (wr.tie) { poly([[27, 22], [21, 19], [21, 25]], RED, 1.5); poly([[27, 22], [33, 19], [33, 25]], RED, 1.5); }
    if (wr.shades) { poly([[hx - 3, hy - 3], [hx + 2.5, hy - 3], [hx + 2, hy + 0.5], [hx - 2.5, hy + 0.5]], INK, 1); poly([[hx + 3.5, hy - 3], [hx + 9, hy - 3], [hx + 8.5, hy + 0.5], [hx + 4, hy + 0.5]], INK, 1); }
    if (wr.cap) { poly([[hx - 8.5, hy - 3], [hx - 7, hy - 9], [hx, hy - 11], [hx + 7, hy - 9], [hx + 8.5, hy - 3]], RED, 2); line([[hx + 6, hy - 3.5], [hx + 15, hy - 2.5]], 2.5); }
    if (wr.crown) poly([[hx - 7, hy - 7], [hx - 7, hy - 16], [hx - 3.5, hy - 11], [hx, hy - 17], [hx + 3.5, hy - 11], [hx + 7, hy - 16], [hx + 7, hy - 7]], GOLD, 1.8);
    if (wr.chips) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(40, 40 - i * 3, 5, 2, 0, 0, 7); ctx.fillStyle = [RED, PAPER, '#3D7BFF'][i]; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
  }
  // the old master: tall, white beard, robe, round hat, cane
  function master(x, y, s, o = {}) {
    const k = s / 100; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    line([[70, 30], [74, 100]], 3);                                   // cane
    poly([[30, 40], [58, 40], [70, 100], [18, 100]], '#6B5CA5');       // robe
    line([[22, 98], [66, 98]], 2, '#4A3F78');
    circ(44, 20, 11, PAPER);                                            // head
    poly([[34, 22], [54, 22], [49, 48], [44, 54], [39, 48]], PAPER, 2.5); // beard
    line([[38, 17], [42, 16]], 1.8, INK); line([[46, 16], [50, 17]], 1.8, INK);  // brows
    circ(40, 20, 1.2, INK, 0); circ(48, 20, 1.2, INK, 0);
    poly([[28, 11], [60, 11], [54, 7], [34, 7]], '#2E2A40', 2.5); poly([[36, 7], [52, 7], [49, -2], [39, -2]], '#2E2A40', 2.5); // hat
    if (o.give) line([[52, 46], [64 + o.give * 10, 50 - o.give * 6]], 3); else line([[52, 46], [70, 40]], 3);
    line([[36, 46], [28, 66]], 3);
    ctx.restore();
  }
  // the Academy dealer. Hidden in plain sight: a cane leans behind him, and now and then the hat and beard flicker through
  function dealer(x, y, s, o = {}) {
    const k = s / 100; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.globalAlpha = .5; line([[82, 34], [86, 100]], 3); line([[82, 34], [76, 32]], 3); ctx.globalAlpha = 1;   // somebody's cane
    poly([[30, 40], [70, 40], [74, 100], [26, 100]], '#2B1A1F', 3);                      // vest
    line([[50, 40], [50, 100]], 2, PAPER); poly([[44, 40], [56, 40], [50, 48]], RED, 1.5);  // shirt + bow tie
    circ(50, 24, 15, PAPER);
    if (o.beard) poly([[39, 28], [61, 28], [56, 52], [50, 58], [44, 52]], PAPER, 2.5); else line([[41, 28], [45, 31], [50, 29], [55, 31], [59, 28]], 2.5);
    circ(45, 21, 1.6, INK, 0); circ(55, 21, 1.6, INK, 0);
    if (o.hat) { poly([[33, 12], [67, 12], [61, 8], [39, 8]], '#2E2A40', 2.5); poly([[41, 8], [59, 8], [56, -2], [44, -2]], '#2E2A40', 2.5); }
    line([[30, 50], [40, 70]], 3); line([[70, 50], [60, 70]], 3);
    poly([[39, 66], [61, 66], [61, 76], [39, 76]], PAPER, 2); line([[42, 69], [58, 69]], 1.2, RED);   // the deck in his hands
    ctx.restore();
  }
  let REVEAL = !!store.get().reveal, figTaps = 0;
  const HINT = ['Hm? Eyes on the cards, kid.', 'Old man with a cane? Never met him.', 'Plenty of hats in this city.', '...You did not see that. Next hand.'];
  function star(x, y, r, fill, w = 2) {
    const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    poly(p, fill, w);
  }
  function book(x, y, s, glow, open = 0) {
    if (glow > 0) {
      ctx.save(); ctx.globalAlpha = glow * .9; ctx.translate(x, y); ctx.rotate(T * .6);
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = i % 2 ? 'rgba(255,224,138,.55)' : 'rgba(255,240,190,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s * .25, -s * 2.6); ctx.lineTo(s * .25, -s * 2.6); ctx.fill(); }
      ctx.restore();
      const g = ctx.createRadialGradient(x, y, 2, x, y, s * 1.6); g.addColorStop(0, `rgba(255,236,160,${.9 * glow})`); g.addColorStop(1, 'rgba(255,236,160,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 1.6, 0, 7); ctx.fill();
    }
    const w = s, h = s * 1.3;
    if (open > 0) {
      const sp = lerp(0, w * .5, open);
      poly([[x - sp - w * .5, y - h / 2], [x, y - h / 2 + 4], [x, y + h / 2], [x - sp - w * .5, y + h / 2 - 4]], PAPER, 2.5);
      poly([[x + sp + w * .5, y - h / 2], [x, y - h / 2 + 4], [x, y + h / 2], [x + sp + w * .5, y + h / 2 - 4]], PAPER, 2.5);
    } else {
      poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], '#B23A2A', 3);
      line([[x - w / 2 + 5, y - h / 2 + 2], [x - w / 2 + 5, y + h / 2 - 2]], 2, GOLD);
      ctx.fillStyle = GOLD; ctx.font = `700 ${s * .32}px 'Space Grotesk',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('GTO', x + 2, y - 4); ctx.font = `${s * .22}px serif`; ctx.fillText('♠', x + 2, y + s * .3);
    }
  }
  function sparkles(cx, cy, r, n, a = 1) {
    for (let i = 0; i < n; i++) {
      const ang = i * 2.4 + T * (.4 + i % 3 * .2), rr = r * (.4 + ((i * 37) % 60) / 100), tw = .5 + .5 * Math.sin(T * 6 + i);
      ctx.globalAlpha = a * tw; star(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * .8, 3 + tw * 3, GOLD, 1.2);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- scenes ----------
  const RANGE = new Set();  // UTG open range, filled from the solver data when it loads
  const OLD = [
    { cap: 'Every night, the same story.', dur: 4.2, draw: t => {
      ctx.fillStyle = '#2B1A1F'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(195, 420, 20, 195, 420, 300); g.addColorStop(0, 'rgba(255,224,138,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      line([[195, 180], [195, 300]], 2, '#000'); poly([[160, 300], [230, 300], [214, 280], [176, 280]], '#3A2E1C', 2.5); // lamp
      poly([[20, 520], [370, 520], [340, 640], [50, 640]], '#2F7A4A', 4);                                                    // felt
      ['#6B5CA5', '#C0392B', '#2E86C1'].forEach((c, i) => {                                                                 // rivals
        const x = 90 + i * 105; circ(x, 430, 22, c, 3); line([[x, 452], [x, 510]], 4); line([[x - 28, 500], [x + 28, 500]], 4);
        circ(x - 7, 426, 2.4, PAPER, 0); circ(x + 7, 426, 2.4, PAPER, 0); line([[x - 8, 438], [x, 442], [x + 8, 438]], 2.4, PAPER);
      });
      // chips slide from the hero (bottom) to the rivals
      for (let i = 0; i < 7; i++) {
        const p = ease((t * 1.6 - i * .12)), tx = 90 + (i % 3) * 105, sx = 175 + i * 6;
        circ(lerp(sx, tx, p), lerp(610, 540, p), 9, i % 2 ? RED : GOLD, 2.4);
      }
      ctx.save(); hero(150, 600, 160, { slump: ease(t * 1.4 - .4), face: t > .45 ? 'sad' : 'wow', sweat: t > .5 }); ctx.restore();
      if (t > .55) { ctx.globalAlpha = ease((t - .55) * 4); ctx.fillStyle = RED; ctx.font = "700 46px 'Caveat',cursive"; ctx.textAlign = 'center'; ctx.save(); ctx.translate(285, 600); ctx.rotate(-.12); ctx.fillText(L('BUSTED'), 0, 0); ctx.restore(); ctx.globalAlpha = 1; }
    } },
    { cap: 'Down to nothing.', dur: 4.2, draw: t => {
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#141B33'); sky.addColorStop(1, '#2C2A4A'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      circ(310, 150, 34, '#F4EFD8', 0);
      for (let i = 0; i < 5; i++) { const bx = i * 86 - 10, bh = 220 + (i * 71) % 140; poly([[bx, 640 - bh], [bx + 76, 640 - bh], [bx + 76, 640], [bx, 640]], '#1E2240', 2);
        for (let r = 0; r < 5; r++) if ((i + r) % 3) { ctx.fillStyle = (i * r) % 4 ? '#3B3F66' : '#C9A94A'; ctx.fillRect(bx + 14 + (r % 2) * 30, 660 - bh + r * 36, 14, 18); } }
      ctx.fillStyle = '#23223A'; ctx.fillRect(0, 640, W, H - 640); line([[0, 640], [W, 640]], 3, '#000');
      for (let i = 0; i < 9; i++) ctx.fillStyle = 'rgba(255,255,255,.06)', ctx.fillRect(((i * 53 + T * 60) % 420) - 20, 700 + i * 12, 30, 2);
      ctx.strokeStyle = 'rgba(180,200,255,.45)'; ctx.lineWidth = 1.5;                                                       // rain
      for (let i = 0; i < 90; i++) { const x = (i * 97) % W, y = ((i * 131) + T * 700) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); ctx.stroke(); }
      const x = lerp(20, 250, t);
      hero(x, 560, 120, { walk: T * 5, slump: .8, face: 'sad', pocket: true });
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = "700 30px 'Space Grotesk',sans-serif"; ctx.textAlign = 'left';
      ctx.globalAlpha = .5 + .5 * Math.sin(T * 4); ctx.fillText('$0', x + 70, 560); ctx.globalAlpha = 1;
    } },
    { cap: 'Then, under the old lamp...', dur: 4.4, draw: t => {
      ctx.fillStyle = '#12142A'; ctx.fillRect(0, 0, W, H);
      const cone = ctx.createLinearGradient(0, 220, 0, 700); cone.addColorStop(0, 'rgba(255,224,138,.55)'); cone.addColorStop(1, 'rgba(255,224,138,.05)');
      ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(190, 230); ctx.lineTo(320, 690); ctx.lineTo(40, 690); ctx.fill();
      line([[190, 690], [190, 210], [210, 190]], 5); poly([[170, 222], [212, 222], [204, 200], [178, 200]], GOLD, 3);   // lamp post
      ctx.fillStyle = '#1B1C30'; ctx.fillRect(0, 690, W, H); line([[0, 690], [W, 690]], 3, '#000');
      for (let i = 0; i < 60; i++) { const x = (i * 97) % W, y = ((i * 131) + T * 650) % H; ctx.strokeStyle = 'rgba(180,200,255,.3)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke(); }
      const a = ease(t * 2); ctx.globalAlpha = a; master(200, 470, 230, {}); ctx.globalAlpha = 1;
      hero(40, 580, 120, { slump: lerp(.8, .2, ease(t * 2 - .6)), face: t > .5 ? 'wow' : 'sad' });
      if (t > .55) { book(358, 560, 40, ease((t - .55) * 3)); sparkles(358, 560, 70, 8, ease((t - .55) * 3)); }
    } },
    { cap: '"Stop guessing. Learn the ranges."', dur: 4.6, draw: t => {
      const bg = ctx.createRadialGradient(195, 430, 30, 195, 430, 520); bg.addColorStop(0, '#3A2F57'); bg.addColorStop(1, '#0F1022'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const p = ease(t * 1.6);
      master(220, 430, 250, { give: p });
      hero(30, 540, 150, { hold: p > .95, face: p > .95 ? 'spark' : 'wow' });
      const bx = lerp(370, 160, p), by = lerp(500, 560, p) - Math.sin(p * Math.PI) * 60;
      book(bx, by, 46, 1); sparkles(bx, by, 110, 14);
    } },
    { cap: 'Study. Practice. Win.', dur: 5.2, draw: t => {
      ctx.fillStyle = '#FFF6DA'; ctx.fillRect(0, 0, W, H);
      const op = ease(t * 3);
      book(195, 330, 150, .5 * (1 - op) + .3, op);
      // 13x13 range grid unfolding on the pages
      const cs = 14, ox = 195 - cs * 6.5, oy = 330 - cs * 6.5;
      for (let i = 0; i < 169; i++) {
        const r = Math.floor(i / 13), c = i % 13, appear = ease((t - .25) * 3 - (r + c) * .04);
        if (appear <= 0) continue;
        const on = RANGE.size ? RANGE.has(HANDS[i]) : (r === c || (r < 3 && c < 5) || (c > r && r < 2 && c < 9));
        ctx.globalAlpha = appear; ctx.fillStyle = on ? RED : '#EFE8D6'; ctx.fillRect(ox + c * cs + 1, oy + r * cs + 1, cs - 2, cs - 2);
        if (r === c) { ctx.fillStyle = on ? PAPER : '#A79F8C'; ctx.font = "700 6px 'Space Grotesk',sans-serif"; ctx.textAlign = 'center'; ctx.fillText(HANDS[i], ox + c * cs + cs / 2, oy + r * cs + cs / 2 + 3); }
      }
      ctx.globalAlpha = 1;
      hero(150, 560, 170, { hold: true, face: 'spark' }); sparkles(195, 330, 170, 18, op);
      if (t > .82) { ctx.fillStyle = `rgba(255,255,255,${ease((t - .82) * 6)})`; ctx.fillRect(0, 0, W, H); }
    } }
  ];
  // rival silhouettes for the story (same outfits as the Rive cast)
  const RIV = {
    Jun: { head: PAPER, body: '#3E9B4F', hat: '#D7261E', trait: 'calls everything' },
    Theo: { head: PAPER, body: '#2B2B2B', glasses: 1, trait: 'raises everything' },
    Mika: { head: PAPER, body: '#C0392B', hair: '#1B1A17', trait: 'waits for aces' },
    Dex: { head: PAPER, body: '#2E5FA8', phones: '#2E86C1', trait: 'plays perfect' },
    Rosa: { head: PAPER, body: '#E58FB0', bun: '#8A5A3C', trait: 'never folds' }
  };
  function rival(name, x, y, s, mood = 'smirk') {
    const R = RIV[name], k = s / 100; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (R.hair) poly([[24, 6], [56, 6], [62, 60], [18, 60]], R.hair, 2.5);
    poly([[26, 44], [54, 44], [62, 100], [18, 100]], R.body, 3);
    line([[30, 50], [16, 80]], 3); line([[50, 50], [64, 80]], 3);
    circ(40, 24, 15, R.head);
    if (R.hat) { poly([[25, 18], [55, 18], [52, 6], [28, 6]], R.hat, 2.5); line([[25, 18], [14, 20]], 3, R.hat); }
    if (R.bun) circ(40, 6, 7, R.bun, 2.5);
    if (R.phones) { line([[24, 24], [26, 10], [40, 6], [54, 10], [56, 24]], 3, R.phones); circ(24, 26, 4, R.phones, 2); circ(56, 26, 4, R.phones, 2); }
    if (R.glasses) { circ(34, 23, 5, null, 2); circ(47, 23, 5, null, 2); }
    circ(34, 23, 1.4, INK, 0); circ(47, 23, 1.4, INK, 0);
    if (mood === 'smirk') line([[34, 31], [42, 32], [48, 28]], 2, INK); else line([[34, 31], [47, 31]], 2, INK);
    ctx.restore();
  }
  function label(txt, x, y, size = 22, col = PAPER, font = 'Caveat') {
    txt = L(txt);
    ctx.fillStyle = col; ctx.font = `700 ${size}px '${font}',cursive`; ctx.textAlign = 'center'; ctx.fillText(txt, x, y);
  }
  function nightSky(top = '#141B33', bot = '#2C2A4A') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function skyline(base = 640, col = '#1E2240') {
    for (let i = 0; i < 6; i++) { const bx = i * 70 - 10, bh = 200 + (i * 83) % 160; ctx.fillStyle = col; ctx.fillRect(bx, base - bh, 62, bh);
      for (let r = 0; r < 6; r++) if ((i + r) % 3) { ctx.fillStyle = (i * r) % 4 ? '#3B3F66' : '#E8C25A'; ctx.fillRect(bx + 12 + (r % 2) * 24, base + 18 - bh + r * 30, 12, 16); } }
  }
  const NEW = {
    arrive: { cap: 'Bluff City. Pockets full of hope.', dur: 4.6, draw: t => {
      nightSky(); skyline(600); ctx.fillStyle = '#1B1C30'; ctx.fillRect(0, 600, W, H); line([[0, 600], [W, 600]], 3, '#000');
      const on = Math.sin(T * 9) > -0.8;                                                  // flickering neon
      ctx.save(); ctx.shadowColor = '#FF5A36'; ctx.shadowBlur = on ? 22 : 4; label('BLUFF CITY', 195, 230, 64, on ? '#FFE08A' : '#8A7A50'); ctx.restore();
      line([[70, 250], [320, 250]], 3, '#FF5A36');
      const x = lerp(-40, 150, ease(t * 1.3));
      hero(x, 470, 160, { walk: t < .75 ? T * 6 : 0, face: 'calm' });
      poly([[x + 64, 520], [x + 94, 520], [x + 94, 540], [x + 64, 540]], '#C9E8C9', 2.5); label('$500', x + 79, 512, 20, '#C9E8C9', 'Space Grotesk');
    } },
    calls: { cap: 'You played every hand.', dur: 4.4, draw: t => {
      OLD[0].draw(Math.min(t * .35, .3));
      const n = Math.min(3, Math.floor(t * 4)); for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(250 + i * 30, 640 - i * 46); ctx.rotate(-.1); poly([[-34, -20], [34, -20], [34, 12], [-34, 12]], PAPER, 2.5); label('Call!', 0, 3, 22, INK); ctx.restore(); }
    } },
    rivals: { cap: 'They all knew something you didn’t.', dur: 5.6, draw: t => {
      ctx.fillStyle = '#2B1A1F'; ctx.fillRect(0, 0, W, H);
      const names = ['Dex', 'Mika', 'Rosa', 'Jun', 'Theo'];
      names.forEach((nm, i) => {
        const a = ease((t * 1.25 - i * .16) * 4); if (a <= 0) return;
        const x = 20 + (i % 3) * 120 + (i > 2 ? 60 : 0), y = i > 2 ? 420 : 150;
        ctx.globalAlpha = a; rival(nm, x, y + (1 - a) * 30, 110);
        label(nm, x + 44, y + 150, 26); label(RIV[nm].trait, x + 44, y + 176, 18, '#FFC9B8');
        ctx.globalAlpha = 1;
      });
    } },
    montage: { cap: 'Night after night.', dur: 4.6, draw: t => {
      ctx.fillStyle = '#FFF6DA'; ctx.fillRect(0, 0, W, H);
      const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], d = Math.min(6, Math.floor(t * 7.5));
      poly([[95, 150], [295, 150], [295, 380], [95, 380]], PAPER, 4); ctx.fillStyle = RED; ctx.fillRect(97, 152, 196, 50);
      label(days[d], 195, 192, 34, PAPER, 'Space Grotesk'); label(String(d + 12), 195, 320, 110, INK, 'Space Grotesk');
      for (let i = 0; i <= d; i++) { ctx.save(); ctx.globalAlpha = .85; ctx.translate(70 + (i * 53) % 250, 470 + (i % 3) * 70); ctx.rotate(-.2 + (i % 4) * .12); ctx.strokeStyle = '#D7261E'; ctx.lineWidth = 4; ctx.strokeRect(-70, -26, 140, 44); label('BUSTED', 0, 8, 34, '#D7261E'); ctx.restore(); }
      const cash = Math.max(10, Math.round(500 * (1 - t * 1.05))); label('$' + cash, 195, 740, 54, cash > 10 ? INK : '#D7261E', 'Space Grotesk');
    } },
    bench: { cap: 'Alone, out of chips, out of ideas.', dur: 4.2, draw: (t, o = {}) => {
      ctx.fillStyle = '#12142A'; ctx.fillRect(0, 0, W, H);
      const cone = ctx.createLinearGradient(0, 220, 0, 700); cone.addColorStop(0, 'rgba(255,224,138,.5)'); cone.addColorStop(1, 'rgba(255,224,138,.05)');
      ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(250, 230); ctx.lineTo(370, 690); ctx.lineTo(90, 690); ctx.fill();
      line([[250, 690], [250, 210], [270, 190]], 5); poly([[230, 222], [272, 222], [264, 200], [238, 200]], GOLD, 3);
      ctx.fillStyle = '#1B1C30'; ctx.fillRect(0, 690, W, H); line([[0, 690], [W, 690]], 3, '#000');
      poly([[60, 600], [220, 600], [220, 614], [60, 614]], '#6B4A2E', 2.5); line([[72, 614], [72, 690]], 4); line([[208, 614], [208, 690]], 4); line([[60, 600], [60, 560], [220, 560], [220, 600]], 3, '#8A5A3C');
      hero(100, 520, 120, { slump: o.slump != null ? o.slump : 1, face: o.face || 'sad' });
      for (let i = 0; i < 70; i++) { const x = (i * 97) % W, y = ((i * 131) + T * 650) % H; ctx.strokeStyle = 'rgba(180,200,255,.3)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke(); }
      if (t > .5 && !o.face) { ctx.globalAlpha = ease((t - .5) * 3); label('...', 175, 500, 40); ctx.globalAlpha = 1; }
    } },
    clue: { cap: 'He was gone. Just a deck of cards... and a bow tie.', dur: 4.8, draw: t => {
      NEW.bench.draw(0, { face: t > .4 ? 'wow' : 'sad', slump: lerp(1, .2, ease(t * 2)) });
      poly([[150, 584], [184, 584], [184, 600], [150, 600]], PAPER, 2.5); line([[154, 588], [180, 588]], 1.5, RED);   // the deck
      const a = ease(t * 2 - .5); ctx.globalAlpha = a; poly([[192, 586], [204, 592], [192, 598]], RED, 2); poly([[216, 586], [204, 592], [216, 598]], RED, 2); circ(204, 592, 3, RED, 2); ctx.globalAlpha = 1;   // the bow tie
      if (t > .55) sparkles(204, 592, 40, 6, ease((t - .55) * 3));
    } },
    study: { cap: 'Night after night, again. This time, studying.', dur: 5.4, draw: t => {
      ctx.fillStyle = '#1A1410'; ctx.fillRect(0, 0, W, H);
      const fl = 1 + Math.sin(T * 13) * .06, g = ctx.createRadialGradient(300, 520, 10, 300, 520, 330 * fl); g.addColorStop(0, 'rgba(255,200,110,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      poly([[0, 640], [W, 640], [W, 680], [0, 680]], '#6B4A2E', 3);                                     // desk
      poly([[292, 580], [308, 580], [308, 640], [292, 640]], PAPER, 2.5); ctx.fillStyle = '#FFB648'; ctx.beginPath(); ctx.ellipse(300, 566 + Math.sin(T * 13), 6, 12, 0, 0, 7); ctx.fill(); // candle
      hero(40, 470, 150, { hold: true, face: 'spark' });
      // two flash cards: UTG tight, BTN wide, cells lighting up
      [['UTG', 'UTG', [], 150, 160], ['BTN', 'BTN', PFL, 150, 420]].forEach(([lab, hpos, line_, ox, oy], j) => {
        const s = STUDY[j]; poly([[ox - 12, oy - 34], [ox + 200, oy - 34], [ox + 200, oy + 196], [ox - 12, oy + 196]], PAPER, 3);
        label(lab + ' opens', ox + 94, oy - 10, 22, INK);
        for (let i = 0; i < 169; i++) { const r = Math.floor(i / 13), c = i % 13, on = s.has(HANDS[i]) && ease(t * 1.6 - (r + c) * .03) > .5;
          ctx.fillStyle = on ? RED : '#EFE8D6'; ctx.fillRect(ox + c * 14, oy + r * 14, 12, 12); }
      });
    } },
    dawn: { cap: 'Back at dawn. This time, you know.', dur: 5.4, draw: t => {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFB47A'); g.addColorStop(.6, '#FFE3B8'); g.addColorStop(1, '#F4D29C'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      circ(80, 600, 60, '#FFE08A', 0);
      poly([[170, 640], [170, 300], [370, 300], [370, 640]], PAPER, 4); poly([[160, 302], [380, 302], [366, 264], [174, 264]], RED, 3.5);
      label('BLUFF CITY', 270, 352, 34, RED); poly([[240, 520], [300, 520], [300, 640], [240, 640]], GOLD, 3);
      ctx.fillStyle = '#C9A46A'; ctx.fillRect(0, 640, W, H); line([[0, 640], [W, 640]], 3);
      const x = lerp(-30, 210, ease(t * 1.5)); hero(x, 520, 130, { walk: t < .66 ? T * 7 : 0, face: 'spark' });
      if (t > .7) { const a = ease((t - .7) * 5); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(27,26,23,.55)'; ctx.fillRect(0, 0, W, H); label('Bluff City', 195, 420, 84, '#FFE08A'); ctx.globalAlpha = 1; }
      if (t > .9) { ctx.fillStyle = `rgba(255,255,255,${ease((t - .9) * 10)})`; ctx.fillRect(0, 0, W, H); }
    } }
  };
  const PFL = ['UTG:Fold', 'HJ:Fold', 'CO:Fold'], STUDY = [new Set(), new Set()];
  const SCENES = [                                                       // rewritten: one week, $500 -> $10, the lamp, the clue, the study, back for one night
    Object.assign({}, NEW.arrive, { cap: 'Bluff City. $500 and a lot of nerve.' }),
    Object.assign({}, NEW.rivals, { cap: 'Every regular here had a plan.', dur: 4.8 }),
    Object.assign({}, OLD[0], { cap: 'I called everything. Then I went broke.' }),
    Object.assign({}, NEW.montage, { cap: 'Night after night. $500 became $10.' }),
    Object.assign({}, NEW.bench, { cap: 'Ten bucks. Not even cab fare.' }),
    Object.assign({}, OLD[2], { cap: 'Then someone spoke, under the old lamp.' }),
    Object.assign({}, OLD[3], { cap: '"Stop guessing, kid. Learn the ranges."' }),
    NEW.clue,
    Object.assign({}, NEW.study, { cap: 'So I studied. Every single night.', dur: 4.8 }),
    Object.assign({}, NEW.dawn, { cap: 'One night. Ten bucks. This time, I know.' })
  ];

  // ---------- player ----------
  let raf = 0, sc = 0, t0 = 0, done = null;
  function frame(now) {
    const s = SCENES[sc], t = Math.min(1, (now - t0) / 1000 / s.dur); T = now / 1000; boil();
    ctx.save(); const z = 1 + t * .05; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ink = [NEW.montage, NEW.dawn].some(x => x.draw === s.draw) ? INK : '#EDE6D6'; s.draw(t); ctx.restore();
    // scene fade-in from black
    const fi = Math.min(1, (now - t0) / 350); if (fi < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - fi})`; ctx.fillRect(0, 0, W, H); }
    if (t >= 1) return next();
    raf = requestAnimationFrame(frame);
  }
  function show(i) {
    sc = i; t0 = performance.now(); const cap = $('#stCap');
    cap.textContent = SCENES[i].cap; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
    sfx(SCENES[i] === OLD[3] ? 'good' : 'tap'); if (SCENES[i] === OLD[3]) buzz(30);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function next() { if (sc + 1 < SCENES.length) show(sc + 1); else finish(); }
  function finish() { cancelAnimationFrame(raf); rvStop(); store.set({ story: 1 }); const d = done; done = null; d && d(); }
  // ---------- Rive story (cast.riv N_St_* artboards, user 12-16); the canvas SCENES above stay as the fallback ----------
  const RS = [
    { ab: 'N_St_Arrive', d: 5, c: [[.2, 'Bluff City. $500 and a lot of nerve.']] },
    { ab: 'N_St_Table', d: 7.6, ask: 2.5,                                  // user 12-16: the regulars say hi, then YOU make the call (7-2 vs Mika's aces)
      say: [[.3, 40, 362, 'I raise. You fold. Simple.'], [.9, 320, 362, 'I fold 90% of hands. The rest are aces.'], [1.5, 34, 532, 'Uh… which button is call?'], [2.1, 326, 532, 'Ranges, not hands.']], c: [[.2, 'Every regular here had a plan.'], [2.7, 'One hand. Gone.'], [5, 'So I played it again.']] },
    { ab: 'N_St_Loop', d: 31, loop: 1, c: [[.3, 'Again.'], [6.5, 'Same table. Same hand. A new way to lose.'], [16, 'Even the regulars got bored.'], [24.2, 'Fold. For once, the right play.'], [28.4, 'A small pot. But mine.']] },   // user 12-16 (C): ten tries, the dealer's chart, the first real hand
    { ab: 'N_St_Dawn', d: 6, c: [[.2, 'So I studied. Every single night.'], [2.8, 'One night. Ten bucks. This time, I know.']] }
  ];
  let RV = null;                                                        // { r, cv, i, tm }
  const capSay = t => { const cap = $('#stCap'); cap.textContent = t; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); };
  function rvStop() { if (!RV) return; rvClear(); RV.tm.forEach(clearTimeout); if (RV.r) RV.r.cleanup(); RV.cv.remove(); $('#story').classList.remove('rv'); RV = null; }
  function rvShow(i) {
    if (!RV) return; if (i >= RS.length) return finish();
    RV.tm.forEach(clearTimeout); RV.tm = []; RV.i = i; RV.ask = 0; rvClear(); if (RV.r) RV.r.cleanup();
    const s = RS[i], cv = RV.cv; cv.style.opacity = 0; $('#stCap').classList.remove('in');
    const r = RV.r = new rive.Rive({ buffer: riveBuf.slice(0), artboard: s.ab, stateMachines: 'Story', autoplay: true, canvas: cv,
      layout: new rive.Layout({ fit: rive.Fit.Cover, alignment: rive.Alignment.Center }),
      onLoad: () => { if (RV && RV.r === r) { r.resizeDrawingSurfaceToCanvas(); cv.style.opacity = 1; } },
      onLoadError: () => { if (RV && RV.r === r) { rvStop(); show(0); } } });
    const run = (from, to) => {                                          // schedule captions, bubbles and the next scene between two moments of the scene
      s.c.forEach(([t, x]) => t >= from && t < to && RV.tm.push(setTimeout(() => capSay(x), (t - from) * 1000)));
      (s.say || []).forEach(([t, x, y, w]) => t >= from && t < to && RV.tm.push(setTimeout(() => rvSay(x, y, w), (t - from) * 1000)));
      if (to > s.d) RV.tm.push(setTimeout(() => rvShow(i + 1), (s.d - from) * 1000));
    };
    if (s.loop) rvLoop();
    if (s.ask) { run(0, s.ask); RV.tm.push(setTimeout(() => rvAsk(r, () => run(s.ask, 1e9)), s.ask * 1000)); } else run(0, 1e9);
    sfx(s.fx || 'tap'); if (s.fx) buzz(30);
  }
  const rvClear = () => $$('#story .stSay, #stAsk, #story .stLp').forEach(b => b.parentNode && b.parentNode.removeChild(b));
  function rvSay(x, y, txt) {                                           // a regular's one-liner, above their head
    const b = document.createElement('div'); b.className = 'stSay'; b.textContent = L(txt); b.style.left = Math.max(8, Math.min(250, x - 60)) + 'px'; b.style.top = (y - 54) + 'px';
    $('#story').append(b); sfx('pop'); setTimeout(() => b.parentNode && b.parentNode.removeChild(b), 1500);
  }
  function rvAsk(r, resume) {                                           // the story stops: Mika (who only plays aces) shoves. You hold A-Q. Call or fold?
    try { r.pause(); } catch (e) {}
    rvClear();
    const o = document.createElement('div'); o.id = 'stAsk';
    o.innerHTML = `<p>${L('Mika goes all-in.')}</p><div class="tCards">${card('A♠')}${card('Q♦')}</div><div class="stBtns"><button class="act f">${L('Fold')}</button><button class="act c">${L('Call')}</button></div>`;
    $('#story').append(o); RV.ask = 1; sfx('bell'); buzz(20);
    o.onclick = e => e.stopPropagation();
    o.querySelectorAll('button').forEach(btn => btn.onclick = () => {
      const call = btn.classList.contains('c'); sfx(call ? 'flip' : 'tap'); buzz(call ? 60 : 15);
      o.innerHTML = `<p>${L('Mika shows')}</p><div class="tCards">${card('A♥')}${card('A♣')}</div><p class="sm">${L(call ? 'Of course she had it.' : 'Good fold. That night, I never folded.')}</p>`;
      setTimeout(() => { rvClear(); if (!RV || RV.r !== r) return; RV.ask = 0; try { r.play(); } catch (e) {} resume(); }, 2200);
    });
  }
  // C "a two-minute life": hands 2-10 replay the same spot, each lost a new way and faster; then the dealer's chart, then two right plays
  const LOOP_W = { allin: ['Mika', 316, 330, ['A♥', 'A♣'], 'Aces. Again.'], fold: ['Dex', 318, 500, ['7♣', '2♦'], 'A bluff.'], call: ['Theo', 66, 330, ['9♥', '8♥'], 'River flush.'] };
  function lpEl(cls, x, y, html) { const e = document.createElement('div'); e.className = 'stLp ' + cls; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = html; $('#story').append(e); return e; }
  const lpCards = cs => `<div class="tCards sm">${cs.map(card).join('')}</div>`;
  function rvLoop() {
    const at = (t, f) => RV.tm.push(setTimeout(f, t * 1000)), clr = () => $$('#story .stLp').forEach(e => e.remove());
    const ACT = ['allin', 'fold', 'call', 'allin', 'call', 'fold', 'allin', 'call', 'fold'], DUR = [3, 2.6, 2.2, 1.8, 1.5, 1.2, 1, .85, .75];
    let t = .3;
    ACT.forEach((k, i) => {
      const d = DUR[i], [, x, y, cs, tag] = LOOP_W[k];
      at(t, () => { clr(); lpEl('n', 14, 74, '#' + (i + 2)); lpEl('me', 147, 540, lpCards(['A♠', 'Q♦'])); sfx('flip'); });
      at(t + d * .3, () => { lpEl('b', 150, 512, L(k === 'allin' ? 'All-in' : k === 'fold' ? 'Fold' : 'Call')); sfx('tap'); });
      at(t + d * .55, () => { lpEl('v', x - 50, y - 70, lpCards(cs) + `<p>${L(tag)}</p>`); buzz(15); });
      t += d;
    });
    at(t, clr);
    at(19.3, () => rvSay(240, 300, 'Memorize it already, kid.'));          // the dealer slides the chart (Rive 17.3-19), winks at 19.6
    at(22, () => { clr(); lpEl('n', 14, 74, '#12'); lpEl('me', 147, 540, lpCards(['A♠', 'Q♦'])); sfx('flip'); });
    at(22.7, () => lpEl('v', 266, 270, `<p>${L('All-in')}</p>`));
    at(24, () => { lpEl('b', 150, 512, L('Fold')); sfx('good'); });
    at(25.6, () => { clr(); lpEl('n', 14, 74, '#13'); lpEl('me', 147, 540, lpCards(['K♠', '9♠'])); sfx('flip'); });
    at(26.1, () => { lpEl('b', 132, 512, L('Raise 2.5')); sfx('tap'); });
    [[16, 300], [266, 300], [16, 470], [268, 470]].forEach(([x, y], j) => at(26.7 + j * .18, () => lpEl('v f', x, y, `<p>${L('Fold')}</p>`)));
    at(27.6, () => { sfx('good'); buzz(30); });
    at(29.4, clr);
  }
  function rvStart() {
    const cv = document.createElement('canvas'); cv.id = 'stRv'; $('#stCv').after(cv);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    $('#story').classList.add('rv'); RV = { r: null, cv, i: 0, tm: [] }; rvShow(0);
  }
  // story ranges (UTG open, CO open, book grid) come from the solver data, loaded only when the story plays
  const fillStory = () => RANGE.size || loadData('cash').then(d => {
    const rfi = l => d.find(x => x.st === 100 && x.type === 'RFI' && x.line.join() === l.join());
    [[[], 0], [PFL, 1]].forEach(([l, j]) => { const s = rfi(l); if (s) HANDS.forEach((h, i) => { if (s.f.charCodeAt(i * 3) - 48 < 50) STUDY[j].add(h); }); });
    STUDY[0].forEach(h => RANGE.add(h));
  }).catch(() => {});
  function playStory(cb) {
    fillStory();
    done = cb; const cv = $('#stCv'), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'story')); current = 'story';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // Rive story when the runtime arrives in time (it loads after first paint); otherwise the canvas story
    Promise.race([riveReady, new Promise(r => setTimeout(r, 2500))]).then(() => { if (done !== cb) return; window.rive && riveBuf ? rvStart() : show(0); });
  }
  $('#stCv').onclick = () => RV ? (RV.ask || rvShow(RV.i + 1)) : next();
  $('#stSkip').onclick = e => { e.stopPropagation(); finish(); };

  // ---------- tutorial ----------
  // Basics first (seats, blinds, order, moves, hand names), then solver-graded hands (100bb), then the ranges.
  const PF = ['UTG:Fold', 'HJ:Fold', 'CO:Fold'];
  const BASICS = [
    { say: "Kid, first the table. Six seats, and where you sit changes everything.", ring: { dealer: 1, all: 1 } },
    { say: 'The D chip is the dealer Button (BTN). It moves one seat left every hand.', ring: { dealer: 1, hl: ['BTN'] } },
    { say: 'The two seats after it pay blinds before the cards: SB 0.5, BB 1. Every hand.', ring: { dealer: 1, hl: ['SB', 'BB'], blinds: 1 } },
    { say: 'Before the flop, action starts after the BB and goes clockwise. BTN acts 4th, SB and BB last.', ring: { dealer: 1, blinds: 1, order: 1 } },
    { say: 'After the flop, the BTN always acts last. Acting last = seeing what others did. Big edge.', ring: { dealer: 1, hl: ['BTN'], glow: 1 } },
    { q: 'Quick test. Tap the seat that acts FIRST before the flop.', ans: 'UTG', ring: { dealer: 1, blinds: 1, tap: 1 }, why: 'UTG = "under the gun". Five players still act after you, so you need strong hands.' },
    { q: 'Now tap the best seat at the table.', ans: 'BTN', ring: { dealer: 1, blinds: 1, tap: 1 }, why: 'The Button acts last after the flop. That is why it plays the most hands.' },
    { say: 'Early seats (UTG, HJ): play tight. Late seats (CO, BTN): play wide. Blinds: defend smart.', ring: { dealer: 1, zones: 1 } },
    { say: 'Your moves: Fold gives up. Call matches the bet. Raise bets more.', moves: 1 },
    { say: 'Every raise has a name. Sizes are always the TOTAL bet, in big blinds (bb).', ladder: 0 },
    { say: 'Open: the first raise, to 2.5. Nobody raised before you? Open or fold. Just calling 1 (a "limp") is a leak.', ladder: 1 },
    { say: '3-bet: re-raise an open, about 3x. Strong hands, plus a few suited bluffs like A5s.', ladder: 2 },
    { say: '4-bet: re-raise a 3-bet. Now it is mostly big pairs and AK. Then comes All-in.', ladder: 3 },
    { say: 'Facing a raise you have three choices: Fold, Call, or raise again (3-bet).', ladder: 4 },
    { say: 'Hand names: "s" = same suit, "o" = different suits, a pair is just two letters.', names: 1 },
    { hero: 'UTG', line: [], hand: 'AKo', cards: ['A♠', 'K♦'], say: "You're UTG. Five players act behind you. AK offsuit?", why: 'Top hand. Raise from any seat.' },
    { hero: 'UTG', line: [], hand: 'K9o', cards: ['K♣', '9♥'], say: 'Still UTG. Now K9 offsuit.', why: 'Too weak this early. Someone behind often has better.' },
    { hero: 'BTN', line: PF, hand: 'K9o', cards: ['K♣', '9♥'], say: 'Same hand, but you are on the Button. Only the blinds are left.', why: 'Two players left and you act last after the flop. Raise.' },
    { hero: 'BTN', line: PF, hand: '72o', cards: ['7♦', '2♣'], say: 'Button again. 7-2 offsuit, the worst hand in poker.', why: 'Even the best seat cannot save it. Fold.' },
    { hero: 'UTG', line: [], hand: 'T9s', cards: ['T♥', '9♥'], say: 'UTG. Ten-nine suited. Small cards, but same suit and connected.', why: 'Makes straights and flushes. Plays well after the flop. Raise.' },
    { hero: 'BB', line: [...PF, 'BTN:Raise 2.5', 'SB:Fold'], hand: '86s', cards: ['8♥', '6♥'], say: 'Big blind. The Button raises to 2.5. You already paid 1. 8-6 suited?', why: 'Great price: only 1.5 more to see a flop. Suited and connected. Call.' },
    { hero: 'BTN', line: ['UTG:Fold', 'HJ:Fold', 'CO:Raise 2.5'], hand: 'AQs', cards: ['A♠', 'Q♠'], say: 'CO opens to 2.5. You are on the Button with A-Q suited.', why: 'Strong hand, in position. 3-bet for value.' },
    { hero: 'CO', line: ['UTG:Fold', 'HJ:Fold', 'CO:Raise 2.5', 'BTN:3-bet 7.5', 'SB:Fold', 'BB:Fold'], hand: 'KJo', cards: ['K♥', 'J♣'], say: 'You opened CO. The Button 3-bets to 7.5. K-J offsuit?', why: 'Their 3-bet range crushes KJo. Fold and wait.' },
    { hero: 'CO', line: ['UTG:Fold', 'HJ:Fold', 'CO:Raise 2.5', 'BTN:3-bet 7.5', 'SB:Fold', 'BB:Fold'], hand: '99', cards: ['9♦', '9♠'], say: 'Same 3-bet. This time you hold pocket nines.', why: 'A strong pair vs a wide Button 3-bet. 4-bet a bit more often than call. Both are fine.' },
    { hero: 'SB', line: [...PF, 'BTN:Raise 2.5'], hand: 'KTo', cards: ['K♦', 'T♣'], say: 'Small blind. The Button raises. K-T offsuit looks nice...', why: 'Out of position with the BB behind you. From the SB: 3-bet or fold.' },
    { say: 'One more thing: your stack. Chips divided by the big blind = how many bb you have.', depth: 0 },
    { say: 'Deep (40bb+): open, call, 3-bet, all of it. Small suited hands can win a big pot later.', depth: 1 },
    { say: 'Middle (20-25bb): fewer calls. A 3-bet often means all-in.', depth: 2 },
    { say: 'Short (under ~15bb): mostly All-in or Fold. The blinds and ante are a big part of your stack now.', depth: 3 },
    { hero: 'CO', line: ['UTG:Fold', 'HJ:Fold'], hand: '54s', cards: ['5♣', '4♣'], st: 100, say: 'CO with 100bb. 5-4 suited?', why: 'Deep stacks: it can make a straight or flush and win a lot. Raise.' },
    { hero: 'CO', line: ['UTG:Fold', 'HJ:Fold'], hand: '54s', cards: ['5♣', '4♣'], st: 20, say: 'Same hand, same seat. But now you only have 20bb.', why: 'Too short to wait for straights. Fold.' },
    { hero: 'CO', line: ['UTG:Fold', 'HJ:Fold'], hand: 'A5o', cards: ['A♦', '5♠'], st: 40, say: 'CO, 40bb. A-5 offsuit?', why: 'Weak ace, many players left. Fold.' },
    { hero: 'CO', line: ['UTG:Fold', 'HJ:Fold'], hand: 'A5o', cards: ['A♦', '5♠'], st: 10, src: 'tourney', say: 'Tournament, only 10bb (with ante). Same A-5 offsuit.', why: 'Short stack: an ace is strong enough. Shove all-in and steal the pot.' },
    { hero: 'BTN', line: PF, hand: '87s', cards: ['8♥', '7♥'], st: 10, src: 'tourney', say: '10bb on the Button. 8-7 suited.', why: 'Everyone may fold to your shove. That fold equity makes it profitable.' },
    { hero: 'BB', line: [...PF, 'BTN:All-in 10', 'SB:Fold'], hand: '87s', cards: ['8♥', '7♥'], st: 10, src: 'tourney', say: 'Now YOU are in the BB and the Button shoves 10bb. Same 8-7 suited.', why: 'Calling needs a stronger hand than shoving. You cannot make them fold. Fold.' },
    { grid: true, say: 'Red = raise. Early seat: tight. Button: wide. That is the secret. Now go earn it.' }
  ];
  let tmr = 0, STEPS = BASICS, TS = 0, spots = null, tspots = null, ispots = null, CH = null, score = [0, 0];
  const FLD = {};                                                       // flop spot files used by the open chapter
  const COLK = { Fold: '#E6E1D6', Call: '#BFD7FF', Limp: '#BFD7FF', Check: '#BFD7FF', 'All-in': '#FF9B9B' };
  const openKey = l => l.map(x => x.replace(/:Raise [\d.]+$/, ':Raise')).join('/');   // tourney opens are 2-2.3bb, cash 2.5bb: lessons name 'Raise 2.5'
  const findSpot = (hero, line, st = 100, src, sc) => { const S = (src === 'tourney' ? tspots : src === 'icm' ? ispots : spots).filter(s => s.st === st && s.hero === hero && (!sc || s.sc === sc)), k = line.join('/');
    return S.find(s => s.line.join('/') === k) || S.find(s => openKey(s.line) === openKey(line)); };
  const freqs = (s, h) => { const n = s.acts.length, i = HANDS.indexOf(h); return s.acts.map((_, k) => s.f.charCodeAt(i * n + k) - 48); };
  const ZONE = { UTG: 'early', HJ: 'early', CO: 'late', BTN: 'late', SB: 'blind', BB: 'blind' };
  // the mini table; orient = seat drawn at the bottom
  function ring(orient, line = [], o = {}) {
    const acted = Object.fromEntries(line.map(x => x.split(':')));
    return `<div class="tRing${o.tap ? ' tap' : ''}">` + POS.map(p => {
      const a = acted[p] || '', ang = (Math.PI / 2) + (POS.indexOf(p) - POS.indexOf(orient)) * Math.PI / 3;
      const x = 50 + Math.cos(ang) * 40, y = 50 + Math.sin(ang) * 36;
      const cls = ['tSeat', p === o.me ? 'me' : '', (o.hl || []).includes(p) ? 'hl' : '', /Fold/.test(a) ? 'out' : '', /Raise|bet|All-in/.test(a) ? 'up' : /Call/.test(a) ? 'cl' : '', o.zones ? 'z-' + ZONE[p] : '', o.glow && p === 'BTN' ? 'glow' : ''].filter(Boolean).join(' ');
      const ord = o.order ? `<u style="animation-delay:${POS.indexOf(p) * .45}s">${POS.indexOf(p) + 1}</u>` : '';
      const bl = o.blinds && (p === 'SB' || p === 'BB') ? `<em class="bl">${p === 'SB' ? '0.5' : '1'}</em>` : '';
      const d = o.dealer && p === 'BTN' ? '<i class="dchip">D</i>' : '';
      return `<span class="${cls}" data-p="${p}" style="left:${x}%;top:${y}%;${o.order ? `animation-delay:${POS.indexOf(p) * .45}s` : ''}">${p}${a && !/Fold/.test(a) ? '<em>' + a.split(' ')[1] + '</em>' : ''}${bl}${d}${ord}</span>`;
    }).join('') + (o.zones ? '<div class="tZones"><b class="z-early">tight</b><b class="z-late">wide</b><b class="z-blind">defend</b></div>' : '') + '</div>';
  }
  function gridHTML(s, label) {
    return `<div class="tGrid"><b>${label}</b><div>${HANDS.map(h => { const ff = freqs(s, h)[0]; return `<i style="background:linear-gradient(90deg,#FF5A36 ${100 - ff}%,#EFE8D6 0)"></i>`; }).join('')}</div></div>`;
  }
  const rgHTML = st => { if (!Array.isArray(st.rg)) return gridHTML(st.rg, st.label); const s = findSpot(...st.rg); return s ? gridHTML(s, `${st.label} ${100 - s.tot[0]}%`) : ''; };
  const card = c => `<div class="tCard${/[♥♦]/.test(c) ? ' red' : ''}"><b>${c.slice(0, -1)}</b><i>${c.slice(-1)}</i></div>`;
  const SYM = { s: '♠', h: '♥', d: '♦', c: '♣' }, cc = c => card(c[0] + SYM[c[1]]);   // 'Ah' -> a card
  const rowsHTML = rows => `<div class="tRows">${rows.map(([l, cs]) => `<div>${l ? `<b>${l}</b>` : ''}<div class="tCards sm">${cs.map(cc).join('')}</div></div>`).join('')}</div>`;
  // flop decision from our postflop solves: st.fl = [spot, board, node]; graded like the Flop tables (often = good, rare = close)
  function paintFlop(st) {
    const [sn, b, nk] = st.fl, sp = FLD[sn], n = sp.boards[b][nk], s = BC_FLOP.story(sp, nk);
    const pot = +(sp.pot + (/Bet/.test(nk) ? +nk.split(' ').pop() : 0)).toFixed(1);
    $('#tutBody').innerHTML = `<div class="tTags"><span class="tStk"><b>${sp.stack}</b>bb left</span><span class="tStk"><b>${pot}</b>pot</span><span class="tStk">${s.hero === sp.oop ? 'Out of position' : 'In position'}</span></div>${rowsHTML([['', b.match(/../g)]])}<div class="tCards">${st.cards.map(cc).join('')}</div><div class="tActs">${n.a.map((a, k) => `<button class="act" data-k="${k}" style="background:${COLK[a.split(' ')[0]] || '#FFC9B8'}">${a}</button>`).join('')}</div><div id="tutRes" class="hidden"></div>`;
    $$('#tutBody .act').forEach(x => x.onclick = () => flopPick(st, n, +x.dataset.k));
  }
  function flopPick(st, n, k) {
    if (!$('#tutRes').classList.contains('hidden')) return;
    const fr = n.h[st.hand], best = Math.max(...fr), bi = fr.indexOf(best), v = fr[k] >= Math.max(25, best * 0.5) ? 1 : fr[k] >= 10 ? 0.5 : 0;
    $$('#tutBody .act').forEach(x => { const i = +x.dataset.k; x.disabled = true; if (i === bi) x.classList.add('ans'); else if (i === k) x.classList.add('miss'); });
    score[1]++; score[0] += v;
    const a = n.a[bi].split(' '), mix = n.a.map((x, i) => fr[i] >= 10 ? `${x} ${fr[i]}%` : '').filter(Boolean).join(', ');
    verdict(v > 0, (v === 0.5 ? 'Close: a small part of the mix. ' : '') + (best >= 75 ? `With ${st.hand} the solver will ${a[0].toLowerCase()}${a[1] ? ' ' + a[1] + 'bb' : ''} ${best}% of the time.` : `${st.hand} is a mix: ${mix}.`),
      `<div class="tBars fl">${n.a.map((x, i) => `<span><em>${x}</em><s style="width:${fr[i]}%"></s>${fr[i]}%<b></b></span>`).join('')}<small>Whole range: ${n.a.map((x, i) => `${x} ${n.f[i]}%`).join(' · ')}</small></div>`);
  }
  function paintTut() {
    const st = STEPS[TS], body = $('#tutBody');
    sayTut(st.say || st.q || st.choice || (st.rg ? `${st.label}. Red squares are the hands played, half-red ones sometimes.` : ''));
    $('#tutDots').innerHTML = `<i style="width:${Math.round((TS + 1) / STEPS.length * 100)}%"></i>`;
    $('#tutNext').classList.toggle('hidden', !!(st.hand || st.q || st.choice)); $('#tutNext').textContent = 'NEXT';
    if (st.grid) {
      const u = findSpot('UTG', []), b = findSpot('BTN', PF);
      body.innerHTML = `<div class="tGrids">${gridHTML(u, 'UTG opens ' + u.tot[1] + '%')}${gridHTML(b, 'BTN opens ' + b.tot[1] + '%')}</div><div class="tLegend"><span>Pairs: diagonal</span><span>Suited: top-right</span><span>Offsuit: bottom-left</span></div>`; return;
    }
    if (st.moves) {
      body.innerHTML = `<div class="tMoves">${[['Fold', '#E6E1D6', 'Throw the cards away. Lose nothing more.'], ['Call', '#BFD7FF', 'Pay the same as the last bet.'], ['Raise', '#FFC9B8', 'Bet more. Others must pay more to stay.']].map(([n, c, t]) => `<div><span class="act" style="background:${c}">${n}</span><p>${t}</p></div>`).join('')}</div>`; return;
    }
    if (st.fl) return paintFlop(st);
    if (st.pot || st.vs || st.rg || st.choice) {
      const v = st.pot ? potHTML(st.pot[0], st.pot[1], st.show && !st.choice) : st.vs ? eqvHTML(...st.vs) : st.rg ? rgHTML(st) : st.rows ? rowsHTML(st.rows) : '';
      body.innerHTML = v + (st.choice ? `<div class="tActs ch${st.opts.some(o => o.length > 12) ? ' col' : ''}">${st.opts.map((o, k) => `<button class="act" data-k="${k}">${o}</button>`).join('')}</div>` : '') + '<div id="tutRes" class="hidden"></div>';
      if (st.choice) $$('#tutBody .act').forEach(b => b.onclick = () => choose(st, +b.dataset.k));
      return;
    }
    if (st.draw) return paintDraw(st);
    if (st.nr) return paintNR(st);
    if (st.recap) { body.innerHTML = '<div class="tBook">📝</div>'; return; }
    if (!st.ring && !st.hand && !st.grid && !st.moves && !st.names && st.depth === undefined && st.ladder === undefined) { body.innerHTML = '<div class="tBook">📖</div>'; return; }
    if (st.ladder !== undefined) {
      const L = [['Blind', '1', '#E6E1D6'], ['Open', '2.5', '#FFC9B8'], ['3-bet', '7.5', '#FF9F80'], ['4-bet', '22', '#FF7A5C'], ['All-in', '100', '#FF5A36']];
      if (st.ladder === 4) { body.innerHTML = `<div class="tMoves">${[['Fold', '#E6E1D6', 'Give up the hand.'], ['Call 2.5', '#BFD7FF', 'Match the open and see a flop.'], ['3-bet 7.5', '#FFC9B8', 'Re-raise. Take control.']].map(([n, c, x]) => `<div><span class="act" style="background:${c}">${n}</span><p>${x}</p></div>`).join('')}</div>`; return; }
      body.innerHTML = `<div class="tLadder">${L.map(([n, v, c], i) => `<div class="${i <= st.ladder ? 'on' : ''}${i === st.ladder ? ' cur' : ''}" style="--c:${c};--h:${18 + i * 22}px;animation-delay:${i * .12}s"><s></s><b>${v}</b><em>${n}</em></div>`).join('')}</div>`; return;
    }
    if (st.depth !== undefined) {
      const B = [['100', 'Deep', '#CFE6CF', 'Open · Call · 3-bet'], ['40', 'Deep', '#CFE6CF', 'Open · Call · 3-bet'], ['20', 'Middle', '#FFE08A', 'Fewer calls · 3-bet = all-in'], ['10', 'Short', '#FF9B9B', 'All-in or Fold']];
      body.innerHTML = `<div class="tDepth">${B.map(([v, n, c, x], i) => `<div class="${st.depth === 0 || (st.depth === 1 && i < 2) || (st.depth === 2 && i === 2) || (st.depth === 3 && i === 3) ? 'on' : ''}" style="--c:${c}"><span class="tStk"><b>${v}</b>BB</span><em>${n}</em><p>${x}</p></div>`).join('')}</div>`; return;
    }
    if (st.names) {
      body.innerHTML = `<div class="tNames">${[['AKs', ['A♥', 'K♥']], ['AKo', ['A♠', 'K♦']], ['88', ['8♣', '8♦']]].map(([n, cs]) => `<div><div class="tCards sm">${cs.map(card).join('')}</div><b>${n}</b></div>`).join('')}</div>`; return;
    }
    if (st.ring && !st.hand) {
      body.innerHTML = ring('BTN', [], st.ring) + '<div id="tutRes" class="hidden"></div>';
      if (st.q) $$('#tutBody .tSeat').forEach(s => s.onclick = () => askPick(st, s));
      return;
    }
    const sp = st.sp || findSpot(st.hero, st.line, st.st, st.src);
    body.innerHTML = `${st.st ? `<div class="tStk${st.st <= 15 ? ' short' : ''}"><b>${st.st}</b>BB${st.src ? ' · ' + (st.src === 'icm' ? 'ICM' : 'tourney') : ''}</div>` : ''}${ring(st.hero, sp.stk ? st.line.concat(POS.filter(p => !(p in sp.stk)).map(p => p + ':Fold')) : st.line, { me: st.hero, dealer: 1 })}<div class="tCards">${st.cards.map(card).join('')}</div><div class="tActs">${sp.acts.map((a, k) => `<button class="act" data-k="${k}" style="background:${COLK[a.split(' ')[0]] || '#FFC9B8'}">${a.split(' ')[0]}</button>`).join('')}</div><div id="tutRes" class="hidden"></div>`;
    $$('#tutBody .act').forEach(b => b.onclick = () => pick(sp, st, +b.dataset.k));
    clearTimeout(tmr);
    if (st.timer) { body.insertAdjacentHTML('afterbegin', `<div class="tTimer"><s style="animation-duration:${st.timer}s"></s></div>`); tmr = setTimeout(() => pick(sp, st, -1), st.timer * 1000); }
  }
  function verdict(ok, why, extra = '') {
    sfx(ok ? 'good' : 'bad'); buzz(ok ? 15 : 60);
    $('#tutRes').innerHTML = `<div class="tVerdict ${ok ? 'g' : 'b'}">${ok ? 'Correct!' : 'Not quite.'}</div>${extra}`;
    if (why) { sayTut(why); $('#tutSay').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }   // the dealer explains, in his bubble
    $('#tutRes').classList.remove('hidden'); $('#tutNext').classList.remove('hidden'); $('#tutNext').textContent = 'NEXT';
  }
  function choose(st, k) {
    if (!$('#tutRes').classList.contains('hidden')) return;
    $$('#tutBody .act').forEach(b => { const i = +b.dataset.k; b.disabled = true; if (i === st.ans) b.classList.add('ans'); else if (i === k) b.classList.add('miss'); });
    if (st.pot) $('#tutBody .tPot').outerHTML = potHTML(st.pot[0], st.pot[1], 1);
    score[1]++; if (k === st.ans) score[0]++;
    verdict(k === st.ans, st.why);
  }
  function askPick(st, el) {
    if (!$('#tutRes').classList.contains('hidden')) return;
    $$('#tutBody .tSeat').forEach(s => { if (s.dataset.p === st.ans) s.classList.add('ans'); else if (s === el) s.classList.add('miss'); });
    $('#tutBody .tRing').classList.remove('tap');
    score[1]++; if (el.dataset.p === st.ans) score[0]++;
    verdict(el.dataset.p === st.ans, st.why);
  }
  function pick(sp, st, k) {
    clearTimeout(tmr); if (!$('#tutRes').classList.contains('hidden')) return;
    const f = freqs(sp, st.hand), best = f.indexOf(Math.max(...f)), ok = k >= 0 && f[k] >= 50 || k === best || (f[k] >= 30 && Math.max(...f) < 75);
    $$('#tutBody .act').forEach(b => { const i = +b.dataset.k; b.disabled = true; if (i === best) b.classList.add('ans'); else if (i === k) b.classList.add('miss'); });
    score[1]++; if (ok) score[0]++;
    let od = ''; if (st.odds) { const r = villainRange(sp, st.src); if (r) od = oddsHTML(potOdds(sp, st.src), st.hand, eqVs(st.hand, r)); }
    verdict(ok, (k < 0 ? 'Too slow! ' : '') + (st.why || autoWhy(sp, st, f)), od + `<div class="tBars">${sp.acts.map((a, i) => { const v = sp.e[HANDS.indexOf(st.hand) * sp.acts.length + i] / 100; return `<span><em>${a.split(' ')[0]}</em><s style="width:${f[i]}%"></s>${f[i]}%<b>${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}</b></span>`; }).join('')}<small>EV vs fold/check, bb</small></div>`);
  }
  function startTut() {
    TS = 0; $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'tut')); current = 'tut';
    Promise.all([loadData('cash'), loadData('tourney')]).then(([d, e]) => { spots = d; tspots = e; paintTut(); });
  }
  function endTut() { const first = !store.get().tut; store.set({ tut: 1 }); go(first ? 'lobby' : 'home'); }
  $('#tutNext').onclick = () => { sfx('tap'); if (TS + 1 < STEPS.length) { TS++; paintTut(); } else endTut(); };
  $('#tutSkip').onclick = () => endTut();
  // the master's little portrait on the tutorial screen
  function portrait() {
    const cv = $('#tutFig'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = 92 * dpr; cv.height = 110 * dpr;
    const c = cv.getContext('2d'); const loop = now => {
      if (current === 'tut') { ctx = c; T = now / 1000; boil(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, 92, 110); const bob = 6 + Math.sin(T * 2) * 1.5;
        if (REVEAL) master(4, bob, 100, {}); else { const f = T % 11 < .14; dealer(-2, bob, 92, { hat: f, beard: f }); } }
      requestAnimationFrame(loop);
    }; requestAnimationFrame(loop);
  }
  portrait();
  $('#tutFig').onclick = () => { if (REVEAL) return; sayTut(HINT[figTaps++ % HINT.length]); sfx('tap'); };   // poke the dealer
  function sayTut(t) { const b = $('#tutSay'); b.innerHTML = t; b.classList.toggle('long', b.textContent.length > 70); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }



  // ---------- Academy: chapters = teaching cards + curated hands + solver-picked hands + recap ----------
  const B = BASICS, SU = ['♠', '♥', '♦', '♣'];
  // ---------- pot odds & equity (exact all-in equity table, data/eq.json) ----------
  let EQ = null;
  const eqAB = (a, b) => (EQ.q.charCodeAt(a * 169 + b) - 48) / 200, nAB = (a, b) => EQ.n.charCodeAt(a * 169 + b) - 48;
  const combos = h => h.length === 2 ? 6 : h[2] === 's' ? 4 : 12, pc = x => Math.round(x * 100) + '%';
  // the range of the single raiser in sp.line, from their own spot: reach x frequency of the action they took
  function villainRange(sp, src) {
    const ag = sp.line.filter(x => !/:Fold$/.test(x)); if (ag.length !== 1) return null;
    const k = sp.line.indexOf(ag[0]), [v, act] = ag[0].split(':'), vs = findSpot(v, sp.line.slice(0, k), sp.st, src);
    const a = vs ? vs.acts.indexOf(act) : -1; if (a < 0) return null;
    const r = new Array(169).fill(0), n = vs.acts.length;
    for (let j = 0; j < vs.w.length; j += 2) { const i = vs.w[j]; r[i] = vs.w[j + 1] / (combos(HANDS[i]) * 100) * (vs.f.charCodeAt(i * n + a) - 48) / 100; }
    return r;
  }
  function eqVs(h, r) { const a = HANDS.indexOf(h); let s = 0, d = 0; r.forEach((w, b) => { if (w) { const x = nAB(a, b) * w; s += eqAB(a, b) * x; d += x; } }); return d ? s / d : 0; }
  // price of a BB call: tourney shove (BB posted blind 1 + ante 1 from its stack) or a cash open
  function potOdds(sp, src) {
    const ag = sp.line.find(x => !/:Fold$/.test(x)), v = ag.split(':')[0];
    const add = src === 'tourney' ? sp.st - 2 : +ag.split(' ').pop() - 1;
    const pot = src === 'tourney' ? 2 * (sp.st - 1) + 1 + (v === 'SB' ? 0 : 0.5) : sp.pot + add;
    return { add, pot, need: add / pot };
  }
  const oddsHTML = (o, h, q) => `<div class="tOdds"><span>Need<b>${pc(o.need)}</b></span><span class="${q >= o.need ? 'up' : 'dn'}">${h}<b>${pc(q)}</b></span></div>`;
  const potHTML = (pot, add, show) => `<div class="tPot"><div><s style="flex:${pot}"><b>${pot}</b>pot</s><s class="c" style="flex:${add}"><b>${add}</b>you</s></div>${show ? `<p>${add} ÷ (${pot} + ${add}) = <b>${pc(add / (pot + add))}</b></p>` : ''}</div>`;
  const eqvHTML = (a, b, ca, cb) => { const q = eqAB(HANDS.indexOf(a), HANDS.indexOf(b)); return `<div class="tEqv"><div class="tCards sm">${ca.map(card).join('')}</div><i>vs</i><div class="tCards sm">${cb.map(card).join('')}</div></div><div class="tEqBar"><s style="width:${q * 100}%">${pc(q)}</s><span>${100 - Math.round(q * 100)}%</span></div>`; };
  function oddsSteps() {
    const qq = eqAB(HANDS.indexOf('AKo'), HANDS.indexOf('QQ')), sh = findSpot('UTG', [], 10, 'tourney'), r = villainRange({ line: ['UTG:All-in 10'], st: 10 }, 'tourney');
    const L = ['UTG:Fold', 'HJ:Fold', 'CO:Fold', 'BTN:Raise 2.5', 'SB:Fold'], bb = findSpot('BB', L), br = villainRange(bb), o = potOdds(bb);
    let best = null; HANDS.forEach((h, i) => { const f = freqs(bb, h), q = eqVs(h, br), call = bb.e[i * bb.acts.length + 1] / 100; if (f[0] >= 95 && call <= -0.3 && q > o.need + 0.03 && (!best || q > best[1])) best = [h, q, call]; });
    const out = [
      { say: 'Pot odds: what you pay versus what you can win.', pot: [7.5, 2.5] },
      { choice: 'The pot is 7.5. You must call 2.5. How often do you need to win?', opts: ['20%', '25%', '33%', '50%'], ans: 1, pot: [7.5, 2.5],
        why: '2.5 ÷ (7.5 + 2.5) = 25%. Win more often than that and the call makes money.', show: 1 },
      { say: 'Equity: how often your hand wins if all five cards are dealt.', vs: ['AKo', '22', ['A♠', 'K♦'], ['2♣', '2♦']] },
      { choice: 'A♠K♦ against Q♣Q♦. Who is ahead?', opts: ['A-K', 'Q-Q', 'Dead even'], ans: 1, vs: ['AKo', 'QQ', ['A♠', 'K♦'], ['Q♣', 'Q♦']],
        why: `Q-Q wins ${100 - Math.round(qq * 100)}%. A pair is ahead of two high cards before the flop.` },
      { say: `Nobody shows their cards. You play against a range: every hand they would do this with. A-K wins ${pc(eqVs('AKo', r))} against this one.`, rg: sh, label: 'UTG shoves 10bb: ' + sh.tot[1] + '%' },
      { say: 'All-in means no more betting. Equity above the price: call. Below: fold. That simple.' },
      { say: 'Not all-in? Then equity is not enough. Out of position you win less than your equity, and the rake takes a cut.' }
    ];
    if (best) out.push({ hero: 'BB', line: L, hand: best[0], cards: cardsFor(best[0]), st: 100, odds: 1, say: 'Cash, 100bb. BTN opens 2.5.',
      why: `${best[0]} has ${pc(best[1])} against the BTN range and only needs ${pc(o.need)}. Still a fold: calling loses ${(-best[2]).toFixed(2)}bb. Out of position it never wins its full share.` });
    out.push({ say: 'Your turn. Tournament, you are the BB, someone shoves. Check the price, then the equity.' });
    return out;
  }
  // ---------- drill: paint a range on a blank grid (non-fold hands) ----------
  // a step is { draw: hero, line?, st?, src?, say }; no line = folded to hero
  const FT = p => POS.slice(0, POS.indexOf(p)).map(x => x + ':Fold');        // folded to p
  const OP = (o, h, x = []) => [...FT(o), o + ':Raise 2.5', ...POS.slice(POS.indexOf(o) + 1, POS.indexOf(h)).map(p => p + ':Fold'), ...x];
  const drawSteps = (intro, list) => [{ say: intro + ' Paint the glowing cells, then CHECK.' }, ...list];
  // ---------- range narrowing: { nr: [line, upto, seats], st?, src?, say } ----------
  // each seat's range = product of its own action frequencies along the line (exact solver data, nothing estimated);
  // hands its latest action dropped are crossed out
  function seatRange(line, seat, st, src) {
    let w = HANDS.map(() => 1), prev = null;
    line.forEach((x, i) => {
      const [p, a] = x.split(':'); if (p !== seat) return;
      const sp = findSpot(p, line.slice(0, i), st, src), k = sp ? sp.acts.indexOf(a) : -1; if (k < 0) return;
      prev = w; w = w.map((v, h) => v * freqs(sp, HANDS[h])[k] / 100);
    });
    return [w, prev];
  }
  function paintNR(st) {
    const [line, upto, seats] = st.nr, L = line.slice(0, upto), cb = w => w.reduce((a, v, i) => a + v * combos(HANDS[i]), 0) / 13.26;
    $('#tutBody').innerHTML = `${ring(seats[seats.length - 1], L, { dealer: 1 })}<div class="tGrids">${seats.map(p => {
      const [w, prev] = seatRange(L, p, st.st || 100, st.src), was = prev && prev.some(v => v < 1) ? prev : null;
      return `<div class="tGrid nr"><b>${p} ${was ? Math.round(cb(was) * 10) / 10 + '% → ' : ''}${Math.round(cb(w) * 10) / 10}%</b><div>${w.map((v, i) => `<i class="${was && was[i] > 0.05 && v < was[i] * 0.5 ? 'cut' : ''}" style="background:linear-gradient(90deg,#FF5A36 ${Math.round(v * 100)}%,#EFE8D6 0)"></i>`).join('')}</div></div>`; }).join('')}</div>`;
  }
  function paintDraw(st) {
    const sp = findSpot(st.draw, st.line || FT(st.draw), st.st || 100, st.src), on = new Set();
    const pl = HANDS.map(h => freqs(sp, h)[0] < 50), nb = i => [i - 13, i + 13, i % 13 ? i - 1 : -1, i % 13 < 12 ? i + 1 : -1].filter(j => j >= 0 && j < 169);
    // only borderline hands are yours to paint: mixed ones plus the edge of the range (max 18, closest to 50/50 first); the rest is pre-filled and locked
    const ask = new Set(HANDS.map((h, i) => [i, Math.abs(freqs(sp, h)[0] - 50)]).filter(([i, d]) => d < 40 || nb(i).some(j => pl[j] !== pl[i])).sort((x, y) => x[1] - y[1] || Math.random() - .5).slice(0, 18).map(x => x[0]));
    $('#tutBody').innerHTML = `<div class="tDraw">${HANDS.map((h, i) => `<i data-i="${i}" class="${ask.has(i) ? 'ask' : pl[i] ? 'on lk' : 'lk'}">${h}</i>`).join('')}</div><div id="tutRes" class="hidden"></div>`;
    const g = $('#tutBody .tDraw'); let mode = null;
    const hit = e => {
      const el = document.elementFromPoint(e.clientX, e.clientY); if (!el || !g.contains(el) || el.dataset.i === undefined || g.classList.contains('done')) return;
      const i = +el.dataset.i; if (!ask.has(i)) return; if (mode === null) mode = !on.has(i); mode ? on.add(i) : on.delete(i); el.classList.toggle('on', mode);
    };
    g.onpointerdown = e => { mode = null; hit(e); }; g.onpointermove = e => { if (e.buttons) hit(e); }; g.onpointerup = () => { mode = null; };
    $('#tutNext').classList.remove('hidden'); $('#tutNext').textContent = 'CHECK';
    $('#tutNext').onclick = () => {
      $('#tutNext').onclick = nextStep; g.classList.add('done');
      let ok = 0, miss = 0, extra = 0;                                   // graded on the borderline cells only
      ask.forEach(i => { const c = g.children[i]; c.classList.remove('ask'); c.classList.toggle('on', pl[i]); if (pl[i] === on.has(i)) { ok++; c.classList.add('ok'); } else { pl[i] ? miss++ : extra++; c.classList.add(pl[i] ? 'miss' : 'xtra'); } });   // reveal the answer on every asked cell
      const acc = ask.size ? ok / ask.size : 1; score[0] += acc; score[1]++;
      verdict(acc >= 0.8, `${ok}/${ask.size} right. Red = play, empty = fold. Dashed = you missed it, crossed = you added it. Solver plays ${100 - sp.tot[0]}%.`);
    };
  }
  // ---------- chapters ----------
  // pick: { src, st (num|array; cash default 100), type, hero, f(spot), h (hand regex), n, timer, mixed, odds, min (clear-answer %) }
  // R(): a range card from the data, label gets the live play %
  const R = (hero, line, st = 100, src, label) => ({ rg: [hero, line, st, src], label });
  const ag = s => s.line.filter(x => !/:(Fold|Call|Check)/.test(x)), who = x => (x || '').split(':')[0];
  const opener = s => who(s.line.find(x => /:Raise/.test(x))), last = s => who(ag(s).pop());
  const shoved = s => s.line.some(x => /All-in/.test(x)), limped = s => s.line.some(x => /Limp/.test(x));
  const BL = ['SB', 'BB'], ALL_ST = [20, 40, 60, 100];
  const seatOpen = (p, price, name, sub, say) => ({ id: 'o_' + p, price, name, sub, steps: () => [{ say }, R(p, FT(p), 100, 0, p + ' opens')], pick: { type: 'RFI', hero: p, n: 8 } });
  const ACAD_ALL = true;   // for now every Academy chapter is open for everyone (user 12-15); false = buy in order
  const CHAPTERS = [
    // Basics: cash 100bb
    { id: 'table', name: 'Table & seats', sub: 'Positions, blinds, moves', steps: () => [...B.slice(0, 19), B[35]] },
    { id: 'open', price: 3, name: 'Opening', sub: 'Which hands to open from each seat', pick: { type: 'RFI', n: 8 },
      steps: () => [B[10], { say: 'Same hand, different seat, different answer. The later you sit, the more hands you open.', ring: { dealer: 1, zones: 1 } }, B[19]] },
    seatOpen('UTG', 3, 'UTG', 'Five players behind you', 'Five players still act after you. Only strong hands.'),
    seatOpen('HJ', 3, 'Hijack', 'Four behind, a bit wider', 'One fewer player behind. Add a few suited hands and pairs.'),
    seatOpen('CO', 4, 'Cutoff', 'Start stealing', 'Only three behind. Suited aces, broadways and connectors open.'),
    seatOpen('BTN', 4, 'Button steal', 'The best seat at the table', 'Only the blinds left, and you act last after the flop. Open wide.'),
    seatOpen('SB', 5, 'Small blind first in', 'Raise or fold, only BB left', 'Only the BB left, but you act first after the flop. Raise or fold.'),
    { id: 'vsopen', price: 5, name: 'Facing an open', sub: 'Defend the BB, 3-bet or fold the SB', pick: { type: 'vs_open', n: 8 },
      steps: () => [B[13], { say: 'In the BB you already paid 1, so you defend a lot. In the SB you play out of position: 3-bet or fold.', ring: { dealer: 1, hl: ['SB', 'BB'], blinds: 1 } }, B[20], B[21], B[24]] },
    { id: 'bb_btn', price: 5, name: 'BB vs Button', sub: 'Defend wide, you close the action', pick: { type: 'vs_open', hero: 'BB', f: s => opener(s) === 'BTN', n: 8 },
      steps: () => [{ say: 'You already paid 1 and nobody acts after you. Against a wide Button: defend a lot.' }, R('BB', OP('BTN', 'BB'), 100, 0, 'BB vs BTN plays')] },
    { id: 'bb_co', price: 5, name: 'BB vs Cutoff', sub: 'A bit tighter than vs BTN', pick: { type: 'vs_open', hero: 'BB', f: s => opener(s) === 'CO', n: 8 },
      steps: () => [{ say: 'The Cutoff opens fewer hands than the Button. Defend a little less.' }, R('BB', OP('CO', 'BB'), 100, 0, 'BB vs CO plays')] },
    { id: 'bb_early', price: 6, name: 'BB vs early opens', sub: 'UTG and HJ are strong', pick: { type: 'vs_open', hero: 'BB', f: s => ['UTG', 'HJ'].includes(opener(s)), n: 8 },
      steps: () => [{ say: 'UTG opened. Their range is strong. Junk folds, even with a good price.' }, R('BB', OP('UTG', 'BB'), 100, 0, 'BB vs UTG plays')] },
    { id: 'bvb', price: 6, name: 'Blind vs blind', sub: 'SB opens, BB defends', pick: { hero: 'BB', f: s => opener(s) === 'SB' && s.type === 'vs_open', n: 8 },
      steps: () => [{ say: 'Everyone folds, the SB raises. SB opens very wide, so the BB defends very wide.' }, R('BB', OP('SB', 'BB'), 100, 0, 'BB vs SB plays')] },
    { id: 'sb_def', price: 6, name: 'SB: 3-bet or fold', sub: 'No calling from the small blind', pick: { type: 'vs_open', hero: 'SB', n: 8 },
      steps: () => [{ say: 'Small blind facing a raise: 3-bet or fold. A call is out of position with the BB still behind.' }, R('SB', OP('BTN', 'SB'), 100, 0, 'SB vs BTN 3-bets')] },
    { id: 'ip3', price: 7, name: '3-bet in position', sub: 'HJ, CO, BTN facing an open', pick: { type: 'vs_open', f: s => !BL.includes(s.hero), n: 8 },
      steps: () => [{ say: 'Calling here invites a squeeze from the blinds. 3-bet or fold.' }, { say: 'Bluff with hands just below your calls, like A5s. Not AJo: it hates a 4-bet.' }, R('BTN', OP('CO', 'BTN'), 100, 0, 'BTN vs CO plays')] },
    { id: 'vs3', price: 8, name: 'Facing a 3-bet', sub: 'When to fold, call or 4-bet', pick: { type: 'vs_3bet', n: 8 },
      steps: () => [B[11], B[12], { say: 'They re-raised you. Hands that were fine to open are often a fold now. Keep the best, call some suited hands in position.' }, B[22], B[23]] },
    { id: 'grid', price: 6, name: 'Reading ranges', sub: 'Colors, mixes and percentages', pick: { type: 'RFI', n: 6, mixed: 1 },
      steps: () => [B[35], { say: 'Each square is one hand. Pairs on the diagonal, suited above it, offsuit below.' }, { say: 'Half-red squares are mixes: the solver plays them sometimes. Both answers are close in EV, so both count.' }] },
    { id: 'trash', price: 8, name: 'Pretty trash', sub: 'Offsuit faces from early seats', pick: { type: 'RFI', hero: ['UTG', 'HJ', 'CO'], h: /^(K[2-9TJ]|Q[2-9TJ]|J[2-9T]|A[2-9T])o$/, n: 8 },
      steps: () => [{ say: 'KTo looks pretty. From an early seat it is dominated by the hands that continue.' }, { say: 'Offsuit broadways and weak aces: open them late, fold them early.' }] },
    { id: 'suited', price: 8, name: "Suited isn't free", sub: 'Weak suited hands', pick: { type: ['RFI', 'vs_open'], h: /^([KQJ][2-7]|T[2-6]|9[2-5]|[2-8][2-7])s$/, n: 8 },
      steps: () => [{ say: 'Same suit adds only about 3% equity. K3s from UTG is still a fold.' }, { say: 'Suited AND connected or high: those are the ones that play.' }] },
    { id: 'pairs', price: 8, name: 'Small pairs', sub: '22 to 66 by seat', pick: { type: ['RFI', 'vs_open', 'vs_3bet'], h: /^(22|33|44|55|66)$/, n: 8 },
      steps: () => [{ say: 'Small pairs win by hitting a set, about 1 in 8. They need deep stacks and a good price.' }] },
    { id: 'stack', price: 12, name: 'Stack depth', sub: 'Why the same hand changes at 10bb', pick: { src: 'tourney', n: 8 }, steps: () => B.slice(25, 35) },
    { id: 'odds', price: 14, name: 'Pot odds & equity', sub: 'Is the price right?', pick: { src: 'tourney', type: 'call_push', hero: 'BB', odds: 1, n: 8 }, steps: oddsSteps },
    // Advanced: cash, all stacks
    { id: 'v3ip', tab: 1, price: 10, name: '3-bet from the blinds', sub: 'You opened, a blind 3-bets', pick: { type: 'vs_3bet', f: s => BL.includes(last(s)), n: 8 },
      steps: () => [{ say: 'A blind 3-bets your open. You have position, so you can call more: pairs, suited broadways.' }, { say: 'Dominated offsuit hands like KJo and QJo still fold.' }] },
    { id: 'v3oop', tab: 1, price: 10, name: '3-bet from behind', sub: 'You opened, a later seat 3-bets', pick: { type: 'vs_3bet', f: s => !BL.includes(last(s)), n: 8 },
      steps: () => [{ say: 'The 3-bettor sits behind you: you play the flop out of position. Call less, 4-bet or fold more.' }] },
    { id: 'narrow', tab: 1, price: 8, name: 'Watch ranges shrink', sub: 'Every action removes hands', steps: () => { const l = ['UTG:Fold', 'HJ:Fold', 'CO:Raise 2.5', 'BTN:3-bet 7.5', 'SB:Fold', 'BB:Fold', 'CO:Call 7.5']; return [
      { say: 'Every action tells you something. Watch two ranges shrink, hand by hand.' },
      { nr: [l, 3, ['CO']], say: 'CO opens to 2.5. Red: every hand CO opens.' },
      { nr: [l, 4, ['CO', 'BTN']], say: 'You 3-bet from the Button. Your range is small and strong.' },
      { nr: [l, 7, ['CO', 'BTN']], say: 'CO calls. Crossed out: hands CO folds or 4-bets. The best hands 4-bet, so what calls is narrow and has no AA or KK.' }]; } },
    { id: 'squeeze', tab: 1, price: 10, name: 'Squeeze', sub: 'An open and a caller in front', pick: { type: 'vs_open_callers', calls: 1, st: ALL_ST, n: 8 },
      steps: () => [{ say: 'Someone opens, someone just calls. The caller is capped: with a monster they would have 3-bet.' }, { say: 'Squeeze: 3-bet big. Two players to beat, so calls get thin and raises get bigger.' }] },
    { id: 'cold4', tab: 1, price: 12, name: 'Cold 4-bet', sub: 'Open plus 3-bet before you', pick: { type: 'cold_4bet', n: 8 },
      steps: () => [{ say: 'An open and a 3-bet before you act. Two strong ranges. Most hands are a fold, even pretty ones.' }, { say: 'Keep the very best. 4-bet them, or call a few in position.' }] },
    { id: 'jam', tab: 1, price: 10, name: '4-bets & all-in', sub: 'You 3-bet, they 4-bet: fold, call or shove', pick: { type: ['vs_4bet', 'vs_jam'], n: 8 },
      steps: () => [{ say: 'You 3-bet. They came back with a 4-bet. Now the pot is big and stacks are getting short.', ladder: 3 },
        { say: 'Three answers: fold, call, or 5-bet all-in. Aces and kings go all-in. Some hands call in position. Most of the rest fold.' },
        { say: 'A few small aces shove too: the ace blocks their aces. That is a bluff with a reason.' }] },
    { id: 'blockers', tab: 1, price: 12, name: 'Blockers', sub: 'A5s, AK and the 4-bet', pick: { type: ['vs_3bet', 'vs_4bet', 'cold_4bet'], st: ALL_ST, h: /^(A[2-5]s|AKo|AKs|AA|KK|AQo|AJo|KQo)$/, min: 70, n: 8 },
      steps: () => [{ say: 'Holding an ace means they hold fewer aces: fewer AA and AK. That is a blocker.' }, { say: 'A5s blocks AA and AK and can still make a straight. The classic 4-bet bluff.' }, { say: 'AQo and KQo look strong, but they are crushed by a 4-bet range. Fold them.' }] },
    { id: 'd60', tab: 1, price: 10, name: '60bb cash', sub: 'Shorter stacks, heavier 4-bets', pick: { st: 60, type: ['RFI', 'vs_open', 'vs_3bet', 'vs_4bet'], n: 10 },
      steps: () => [{ say: '60bb. Opens barely change. But a 4-bet now puts a third of your stack in.', depth: 1 }] },
    { id: 'd40', tab: 1, price: 12, name: '40bb: 4-bet = all-in', sub: 'Fewer calls, more shoves', pick: { st: 40, type: ['vs_open', 'vs_3bet', 'vs_4bet'], n: 10 },
      steps: () => [{ say: '40bb. A 4-bet is basically all-in. Flatting 3-bets out of position almost disappears.', depth: 1 }, R('BB', OP('BTN', 'BB'), 40, 0, 'BB vs BTN, 40bb')] },
    { id: 'd20', tab: 1, price: 12, name: '20bb: 3-bet = shove', sub: 'High cards beat suited connectors', pick: { st: 20, type: ['RFI', 'vs_open', 'vs_3bet'], f: s => !shoved(s), n: 10 },
      steps: () => [{ say: '20bb. A 3-bet would be most of your stack, so the 3-bet is all-in.', depth: 2 }, { say: 'High cards and fold equity gain value. A5s and 76s lose it: there is no stack left to win later.' }, R('SB', FT('SB'), 20, 0, 'SB first in, 20bb')] },
    { id: 'shove20', tab: 1, price: 12, name: 'Facing a shove', sub: '20bb cash, call or fold', pick: { st: 20, f: s => shoved(s) && s.acts.length === 2, n: 8 },
      steps: () => [{ say: 'They shoved. No more betting: just your equity against their range versus the price.' }, { say: 'Calling needs a better hand than shoving: a call can never make them fold.' }] },
    { id: 'bvb_st', tab: 1, price: 10, name: 'Blind vs blind, every stack', sub: 'SB and BB at 20 to 100bb', pick: { st: ALL_ST, f: s => s.hero === 'SB' && s.type === 'RFI' || s.hero === 'BB' && opener(s) === 'SB' && s.type === 'vs_open', n: 10 },
      steps: () => [{ say: 'Only the blinds left. Ranges are wide on both sides at every stack.' }, { say: 'Shorter stacks: the SB starts to shove, the BB calls less.' }] },
    { id: 'multi', tab: 1, price: 12, name: 'Shove and a caller', sub: 'Two ranges in front', pick: { type: ['vs_3bet_multi', 'vs_4bet_other'], st: ALL_ST, calls: 1, n: 6 },
      steps: () => [{ say: 'An all-in and a call before you. You must beat two ranges, and one already called. Fold a lot.' }] },
    // Tourney: 4-40bb, BB ante
    { id: 't_ante', tab: 2, price: 6, name: 'The ante', sub: 'More dead money, wider opens', pick: { src: 'tourney', st: [20, 25, 40], type: 'RFI', f: s => s.hero !== 'BB', n: 8 },
      steps: () => [{ say: 'Tournament: the BB posts 1 blind plus 1 ante. The pot starts at 2.5, not 1.5.' }, { say: 'More to win before the flop: open wider, defend wider.' }, R('BTN', FT('BTN'), 25, 'tourney', 'BTN opens, 25bb')] },
    { id: 't_push', tab: 2, price: 6, name: 'Push or fold', sub: '4 to 8bb: shove or fold', pick: { src: 'tourney', type: 'push', n: 10 },
      steps: () => [{ say: 'Under about 12bb: shove or fold. A small raise gives them a cheap re-shove.', depth: 3 }, { say: 'The later your seat, the fewer players can wake up with a hand. Shove wider.' }, R('BTN', FT('BTN'), 8, 'tourney', 'BTN shoves 8bb')] },
    { id: 't_call', tab: 2, price: 8, name: 'Calling a shove', sub: 'Tighter than shoving', pick: { src: 'tourney', type: 'call_push', n: 10 },
      steps: () => [{ say: 'Calling needs a better hand than shoving. A shove can win when they fold. A call never can.' }, R('BB', [...FT('BTN'), 'BTN:All-in 8', 'SB:Fold'], 8, 'tourney', 'BB calls BTN 8bb')] },
    { id: 't_10', tab: 2, price: 8, name: '10bb', sub: 'Shove, raise or fold', pick: { src: 'tourney', st: 10, type: ['RFI', 'vs_open'], f: s => !limped(s), n: 10 },
      steps: () => [{ say: '10bb with ante. Shoving is the main weapon. A small raise is rare.' }, R('CO', FT('CO'), 10, 'tourney', 'CO plays 10bb')] },
    { id: 't_limp', tab: 2, price: 8, name: 'SB limp', sub: 'Complete for half a blind', pick: { src: 'tourney', type: 'RFI', hero: 'SB', n: 8 },
      steps: () => [{ say: 'Folded to the SB with an ante. Completing costs 0.5 into a 2.5 pot. Cheap.' }, { say: 'So the solver limps a lot here. Strong hands limp too, so the limp is not weak.' }, R('SB', FT('SB'), 25, 'tourney', 'SB plays 25bb')] },
    { id: 't_vslimp', tab: 2, price: 8, name: 'BB vs limp', sub: 'Check, raise or shove', pick: { src: 'tourney', hero: 'BB', f: s => limped(s) && s.type === 'RFI', n: 8 },
      steps: () => [{ say: 'The SB limps. You can check for free. Raise strong hands and some weak ones.' }, { say: 'Shorter stacks: the raise becomes a shove.' }] },
    { id: 't_limpr', tab: 2, price: 10, name: 'Limp, then raised', sub: 'SB facing the BB', pick: { src: 'tourney', f: s => limped(s) && s.hero === 'SB', n: 8 },
      steps: () => [{ say: 'You limped. The BB raised or shoved. Your limp range was wide: most weak hands fold now.' }] },
    { id: 't_bb', tab: 2, price: 10, name: 'BB defense, ante', sub: 'Great price, defend wide', pick: { src: 'tourney', st: [15, 20, 25, 40], type: 'vs_open', hero: 'BB', f: s => !shoved(s) && !limped(s), n: 8 },
      steps: () => [{ say: 'Blind plus ante already in. A small open gives you a huge price. Defend much wider than in cash.' }, R('BB', OP('BTN', 'BB'), 25, 'tourney', 'BB vs BTN, 25bb')] },
    { id: 't_reshove', tab: 2, price: 10, name: 'Re-shove', sub: '15 to 25bb over an open', pick: { src: 'tourney', st: [15, 20, 25], type: 'vs_open', f: s => !shoved(s) && !limped(s) && s.hero !== 'BB', n: 8 },
      steps: () => [{ say: '15-25bb and someone opens. A shove wins their open plus the blinds and ante, no flop needed.' }, { say: 'Too good to fold, too weak to call? Shove.' }] },
    { id: 't_shove', tab: 2, price: 10, name: 'Open-shove', sub: 'Folded to you at 15-25bb', pick: { src: 'tourney', st: [15, 20, 25], type: 'RFI', f: s => s.hero !== 'BB', n: 8 },
      steps: () => [{ say: 'From about 25bb down, late seats start to shove instead of raise.' }, R('BTN', FT('BTN'), 15, 'tourney', 'BTN plays 15bb')] },
    { id: 't_vsshove', tab: 2, price: 10, name: 'Facing a shove, 15-40bb', sub: 'Call or fold', pick: { src: 'tourney', st: [15, 20, 25, 40], f: s => shoved(s) && s.acts.length === 2 && s.type !== 'vs_squeeze', n: 8 },
      steps: () => [{ say: 'A bigger stack shoves: you risk more. Call tight, with hands that beat their range.' }] },
    { id: 't_vs3', tab: 2, price: 12, name: 'Facing a 3-bet', sub: '15 to 40bb', pick: { src: 'tourney', st: [15, 20, 25, 40], type: 'vs_3bet', n: 8 },
      steps: () => [{ say: 'Short stacks: a 3-bet often leaves only a shove behind. Call or shove, rarely in between.' }] },
    { id: 't_sqz', tab: 2, price: 12, name: 'Squeezed', sub: 'Open, call, then a raise', pick: { src: 'tourney', type: ['vs_squeeze', 'vs_open_callers'], calls: 1, n: 8 },
      steps: () => [{ say: 'Several players in. More dead money, but also more hands that can beat you.' }] },
    { id: 't_40', tab: 2, price: 12, name: '40bb run', sub: 'Deep tournament play', pick: { src: 'tourney', st: 40, type: ['RFI', 'vs_open', 'vs_3bet', 'vs_4bet'], n: 10 },
      steps: () => [{ say: '40bb with ante: almost cash play, but with more dead money in every pot.' }] },
    { id: 't_cold', tab: 2, price: 12, name: 'Cold 4-bet, tourney', sub: 'Open and 3-bet before you', pick: { src: 'tourney', type: 'cold_4bet', n: 8 },
      steps: () => [{ say: 'Two players already raised. Only the top hands go on, usually all-in.' }] },
    // Drills
    { id: 'book', tab: 3, name: 'Range book', sub: 'Every seat\'s opening range', open: () => openPlace('book', 'academy') },
    { id: 'draw', tab: 3, price: 8, name: 'Draw the range', sub: 'Paint each seat\'s opens', steps: () => drawSteps('Paint every hand you would open.', ['UTG', 'HJ', 'CO', 'BTN', 'SB'].map(p => ({ draw: p, say: `${p}. Folded to you.` }))) },
    { id: 'draw_bb', tab: 3, price: 10, name: 'Draw BB defense', sub: 'Paint what the BB plays', steps: () => drawSteps('Paint every hand the BB plays (call or 3-bet).', ['BTN', 'CO', 'UTG', 'SB'].map(o => ({ draw: 'BB', line: OP(o, 'BB'), say: `${o} opens. You are BB.` }))) },
    { id: 'draw_20', tab: 3, price: 10, name: 'Draw 20bb opens', sub: 'Cash, short stack', steps: () => drawSteps('20bb cash. Paint every hand you play (raise or shove).', ['UTG', 'CO', 'BTN', 'SB'].map(p => ({ draw: p, st: 20, say: `${p}, 20bb. Folded to you.` }))) },
    { id: 'draw_push', tab: 3, price: 10, name: 'Draw push ranges', sub: '8bb tournament shoves', steps: () => drawSteps('Paint every hand you shove.', ['UTG', 'CO', 'BTN', 'SB'].map(p => ({ draw: p, st: 8, src: 'tourney', say: `${p}, 8bb. Shove or fold.` }))) },
    { id: 'speed', tab: 3, price: 6, name: 'Speed round', sub: '3 seconds a hand', pick: { type: ['RFI', 'vs_open'], n: 12, timer: 3 },
      steps: () => [{ say: 'Three seconds per hand. No thinking, just knowing. Go!' }] },
    { id: 'blitz_bl', tab: 3, price: 8, name: 'Blitz: blinds', sub: 'SB and BB, 3 seconds', pick: { type: 'vs_open', hero: BL, n: 12, timer: 3 }, steps: () => [{ say: 'Blind defense at speed. Go!' }] },
    { id: 'blitz_pf', tab: 3, price: 8, name: 'Blitz: push/fold', sub: 'Short stacks, 3 seconds', pick: { src: 'tourney', type: ['push', 'call_push'], n: 12, timer: 3 }, steps: () => [{ say: 'Shove, call or fold. Three seconds. Go!' }] },
    { id: 'stacks', tab: 3, price: 10, name: 'Stack shuffle', sub: 'Cash 20 to 100bb mixed', pick: { st: ALL_ST, type: ['RFI', 'vs_open', 'vs_3bet'], n: 12 }, steps: () => [{ say: 'Every hand a new stack. Check the stack first.' }] },
    { id: 'close', tab: 3, price: 10, name: 'Close calls', sub: 'Mixed hands, both answers count', pick: { st: ALL_ST, n: 10, mixed: 1 }, steps: () => [{ say: 'Only close hands. The solver mixes them, so either main answer counts.' }] },
    { id: 'tmix', tab: 3, price: 10, name: 'Tourney mix', sub: '4 to 40bb, every spot', pick: { src: 'tourney', calls: 1, n: 15 }, steps: () => [{ say: 'Any stack, any seat. Read the spot, then act.' }] },
    { id: 'hard', tab: 3, price: 12, name: 'Hard mode', sub: '3-bets and 4-bets, 5 seconds', pick: { st: ALL_ST, type: ['vs_3bet', 'vs_4bet', 'cold_4bet'], n: 12, timer: 5 }, steps: () => [{ say: 'Big pots, little time. Go!' }] },
    { id: 'marathon', tab: 3, price: 15, name: 'Marathon', sub: '25 hands, all cash spots', pick: { st: ALL_ST, calls: 1, n: 25 }, steps: () => [{ say: 'Twenty-five hands. Stay sharp to the end.' }] }
  ];
  const prog = () => store.get().acad || {};
  // one-line story of the action so far, from hero's point of view
  const VB = { Raise: ['open', 'opens'], Limp: ['limp', 'limps'], Call: ['call', 'calls'], Check: ['check', 'checks'], '3-bet': ['3-bet to', '3-bets to'], '4-bet': ['4-bet to', '4-bets to'], 'All-in': ['shove', 'shoves'], Fold: ['fold', 'folds'] };
  function tell(s) {
    const inn = new Set(), out = [];
    s.line.forEach(x => {
      const [p, a] = x.split(':'), [v, amt] = a.split(' '), me = p === s.hero;
      if (v === 'Fold' && !inn.has(p)) return;
      const vb = v === 'Raise' && out.length ? ['raise to', 'raises to'] : VB[v];
      out.push(`${me ? 'You' : p} ${vb[me ? 0 : 1]}${/to$/.test(vb[0]) ? ' ' + amt : ''}`); inn.add(p);
    });
    return (out.length ? out.join(', ') + '.' : 'Folded to you.') + ` You're ${s.hero}.`;
  }
  function cardsFor(h) {
    const s1 = SU[Math.floor(Math.random() * 4)];
    let s2 = h.length === 2 || h[2] === 'o' ? SU[(SU.indexOf(s1) + 1 + Math.floor(Math.random() * 3)) % 4] : s1;
    return [h[0] + s1, h[1] + s2];
  }
  // pick clear (or, for the grid chapter, mixed) decisions from the solver data
  function pickHands(c) {
    const P = c.pick, src = P.src === 'tourney' ? tspots : P.src === 'icm' ? ispots : spots, has = (v, x) => v === undefined || [].concat(v).includes(x), min = P.min || 90;
    const pool = src.filter(s => has(P.st === undefined && !P.src ? 100 : P.st, s.st) && has(P.type, s.type) && has(P.hero, s.hero) && has(P.op, opener(s)) && has(P.la, last(s)) && has(P.sc, s.sc) && (!P.f || P.f(s)) && (P.calls || !s.line.some(x => /:Call/.test(x))));
    const out = [], used = new Set();
    for (let tries = 0; pool.length && out.length < P.n && tries < 600; tries++) {
      const s = pool[Math.floor(Math.random() * pool.length)], n = s.acts.length;
      let live = s.w.filter((v, i) => i % 2 === 0 && !(s.x && s.x.includes(v))); if (P.h) live = live.filter(i => P.h.test(HANDS[i]));
      if (!live.length) continue;
      const hi = live[Math.floor(Math.random() * live.length)];
      const h = HANDS[hi], f = s.acts.map((_, k) => s.f.charCodeAt(hi * n + k) - 48), top = Math.max(...f);
      const fold = f[0] === top, want = out.length % 2 === 0;               // alternate fold / play answers (not with a hand filter)
      if (P.mixed ? top > 75 || top < 40 : top < (tries > 400 ? 75 : min) || (!P.h && tries < 400 && fold === want)) continue;
      const key = s.st + s.hero + s.line.join() + h; if (used.has(key)) continue;
      let why;
      if (P.odds) {                                                        // only hands where price vs equity gives the solver's answer
        const r = villainRange(s, P.src); if (!r) continue;
        const o = potOdds(s, P.src), q = eqVs(h, r); if (Math.abs(q - o.need) < 0.04 || (q > o.need) === fold) continue;
        why = `Pay ${o.add} to win ${o.pot}: you need ${pc(o.need)}. ${h} has ${pc(q)} against their range. ${fold ? 'Fold.' : 'Call.'}`;
      }
      used.add(key);
      out.push({ hero: s.hero, line: s.line, hand: h, cards: cardsFor(h), st: s.st, src: P.src, sp: s, say: (s.note ? s.note.replace(' · ', '. ') + '. ' : '') + tell(s), auto: 1, odds: P.odds, why, timer: P.timer });
    }
    return out;
  }
  // flop chapters: P.fl = [[spot, board, node, 'hand classes'?], ...]; clear hands first, and the right action varies
  function pickFlop(P) {
    const out = [], used = new Set(); let prev = -1;
    for (let t = 0; out.length < P.n && t < 600; t++) {
      const [sn, b, nk, hs] = P.fl[Math.floor(Math.random() * P.fl.length)], sp = FLD[sn], n = sp && sp.boards[b] && sp.boards[b][nk]; if (!n) continue;
      const hl = hs ? hs.split(' ') : Object.keys(n.h), h = hl[Math.floor(Math.random() * hl.length)], fr = n.h[h]; if (!fr) continue;
      const top = Math.max(...fr), bi = fr.indexOf(top), key = sn + b + nk + h;
      if (used.has(key) || (t < 450 && top < 70) || (t < 250 && bi === prev)) continue;
      const cards = BC_FLOP.deal(h, b), s = BC_FLOP.story(sp, nk); if (!cards || !s) continue;
      used.add(key); prev = bi;
      out.push({ fl: [sn, b, nk], hand: h, cards, say: `${s.pre} ${s.now} You're ${s.hero}.` });
    }
    return out;
  }
  function autoWhy(sp, st, f) {
    const n = sp.acts.length, i = HANDS.indexOf(st.hand), e = sp.acts.map((_, k) => sp.e[i * n + k] / 100);
    const best = f.indexOf(Math.max(...f)), nm = a => a.split(' ')[0];
    const ev = e[best] - e[0];
    if (Math.max(...f) < 75) return `${st.hand} is a mix here. The solver splits ${sp.acts.map((a, k) => f[k] >= 10 ? nm(a) + ' ' + f[k] + '%' : '').filter(Boolean).join(', ')}.`;
    return best === 0 ? `${st.hand}: Fold. Playing it loses about ${Math.abs(Math.max(...e.slice(1))).toFixed(2)}bb.` : `${st.hand}: ${nm(sp.acts[best])}. Worth +${ev.toFixed(2)}bb more than folding.`;
  }
  function chapterSteps(c) {
    const base = c.steps();
    if (!c.pick) return base;
    const hands = c.pick.fl ? pickFlop(c.pick) : pickHands(c), recap = hands.splice(Math.max(0, hands.length - 3));
    return [...base, ...hands, { say: 'Recap time. Three more, no hints.', recap: 1 }, ...recap.map(x => Object.assign(x, { say: 'Recap: ' + x.say })), { done: 1, say: '' }];
  }
  function drawAcademy() {
    const p = prog(), own = store.get().acadOwn || {}, first = !p.table, cash = store.get().cash;
    const tab = drawAcademy.tab || 0; let num = 0, prev = 1;            // buy in order: each tab's previous chapter first
    $('#acTabs').innerHTML = TABS.map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${t}</button>`).join('');
    $$('#acTabs button').forEach(b => b.onclick = () => { sfx('tap'); drawAcademy.tab = +b.dataset.t; drawAcademy(); });
    $('#acList').innerHTML = CHAPTERS.map((c, i) => {
      if ((c.tab || 0) !== tab) return ''; num++;
      const r = p[c.id], owned = !c.price || own[c.id] || unlocked() || ACAD_ALL, lock = c.soon || (first && i > 0 && !unlocked() && !ACAD_ALL) || (!owned && !prev); prev = owned;
      const tag = c.soon ? '🔒' : lock ? '🔒' : !owned ? `<s class="${cash >= c.price ? '' : 'poor'}">$${c.price}</s>` : r ? '★ ' + r + '%' : '›';
      return `<button class="acCh${lock ? ' lock' : ''}${r ? ' done' : ''}${!owned && !lock ? ' buy' : ''}" data-i="${i}" ${lock ? 'disabled' : ''}><b>${num}</b><span><em>${c.name}</em><small>${c.sub}</small></span><i>${tag}</i></button>`;
    }).join('');
    $$('#acList .acCh').forEach(b => b.onclick = () => {
      const i = +b.dataset.i, c = CHAPTERS[i], own = store.get().acadOwn || {};
      if (c.open) { sfx('tap'); return c.open(); }
      if (!c.price || own[c.id] || unlocked() || ACAD_ALL) return startChapter(i);
      const cash = store.get().cash;
      if (cash < c.price) { sfx('bad'); buzz(60); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      store.set({ cash: r2(cash - c.price), acadOwn: Object.assign({}, own, { [c.id]: 1 }) }); sfx('unlock'); buzz(30); paintCash(); drawAcademy();
    });
  }
  function openAcademy() { $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'academy')); current = 'academy'; loadData('academy').then(a => { addGen(a); drawAcademy(); setTimeout(loadAll, 800); }); }   // the list needs only academy.json; solver data follows in the background
  const TABS = [[0, 'Basics'], [7, 'Rules'], [6, 'Math'], [1, 'Advanced'], [2, 'Tourney'], [5, 'ICM'], [4, 'Postflop'], [3, 'Drills']];
  // generated chapters (tools/app/build_academy.py -> data/academy.json): steps are plain data, picks are declarative
  const addGen = list => { if (CHAPTERS.gen) return; CHAPTERS.gen = 1; list.forEach(c => { const st = c.steps; c.steps = () => st.map(x => Object.assign({}, x)); if (c.pick && c.pick.h) c.pick.h = new RegExp(c.pick.h); CHAPTERS.push(c); }); };
  const loadAll = () => Promise.all([loadData('cash'), loadData('tourney'), loadData('eq'), loadData('icm'), loadData('academy')]).then(([d, e, q, i, a]) => { spots = d; tspots = e; EQ = q; ispots = i; addGen(a); });
  const loadFlop = c => Promise.all([...new Set(((c.pick || {}).fl || []).map(x => x[0]))].map(k => loadData('flop/' + k).then(d => { FLD[k] = d; })));
  function startChapter(i) {
    sfx('tap'); CH = CHAPTERS[i]; score = [0, 0];
    loadAll().then(() => loadFlop(CH)).then(() => { STEPS = chapterSteps(CH); TS = 0; $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'tut')); current = 'tut'; paintTut(); });
  }
  function finishChapter() {
    const pct = score[1] ? Math.round(score[0] / score[1] * 100) : 100, p = prog(), firstTime = !p[CH.id];
    const reward = firstTime && pct >= 60 ? (CH.price ? Math.round(CH.price * 0.4 * 100) / 100 : 1) : 0;
    p[CH.id] = Math.max(p[CH.id] || 0, pct); store.set({ acad: p, tut: 1 });
    if (reward) { store.set({ cash: r2(store.get().cash + reward) }); paintCash(); }
    sayTut(pct >= 80 ? `${pct}%. You are learning fast, kid.` : pct >= 60 ? `${pct}%. Not bad. Come back and beat it.` : `${pct}%. Read the cards again and retry.`);
    if (!REVEAL && Object.keys(p).length >= 8) {                       // the twist: the dealer was the old master all along
      REVEAL = true; store.set({ reveal: 1 });
      setTimeout(() => { sfx('good'); sayTut('Eight lessons. Time you knew. That chart I slid you, the first night? I wrote it, forty years ago.'); }, 1600);
    }
    $('#tutBody').innerHTML = `<div class="acDone"><b>${pct}%</b><span>${Math.round(score[0] * 10) / 10} / ${score[1]} correct</span>${reward ? `<em>+$${reward}</em>` : ''}</div>`;
    $('#tutNext').classList.remove('hidden'); $('#tutNext').textContent = CH.id === 'table' && firstTime ? "LET'S PLAY" : 'ACADEMY';
    $('#tutNext').onclick = () => { sfx('tap'); $('#tutNext').onclick = nextStep; CH.id === 'table' && firstTime ? go('lobby') : openAcademy(); };
    sfx(pct >= 60 ? 'good' : 'bad');
  }
  function nextStep() { sfx('tap'); if (TS + 1 < STEPS.length && !STEPS[TS + 1].done) { TS++; paintTut(); } else finishChapter(); }
  $('#tutNext').onclick = nextStep;
  $('#tutSkip').onclick = () => { CH && CH.id !== 'table' ? openAcademy() : endTut(); };
  $('#acBack').onclick = () => go('home');
  $('#acad').onclick = () => { sfx('tap'); openAcademy(); };
  // ---------- hooks ----------
  // Lessons button removed from Settings (Academy is on the street)

  // ---------- street places: The Bar, Range book ----------
  const KIND = { hand: 'Famous hand', tip: 'Pro tip', event: 'Big moment', spot: 'Key spot', trivia: 'Fun fact' };
  const cardHTML = c => `<div class="barCard k-${c.kind}"><small>${KIND[c.kind] || c.kind}</small><b>${c.title}${c.year ? ` <em>${c.year}</em>` : ''}</b><p>${c.text}</p>${c.take ? `<p class="take">${c.take}</p>` : ''}</div>`;
  // ---------- The Bar: every story is staged (replayed hands, dialogue, timelines, bartender bits) ----------
  // stage = canvas 390x560 over the Rive room N_Bar (wall, shelves, neon, bartender, counter, felt table); fallback draws the room itself.
  // old 390x380: back wall, shelves, neon, bartender, a small felt table in front; regulars sit on DOM Rive canvases at the counter
  const BS = { cv: null, mode: 'idle', ps: [], board: [], pot: 0, bub: [], tl: [], tlN: 0, say: null, glow: 0, dim: 0, timers: [] };
  const bsLater = (ms, fn) => BS.timers.push(setTimeout(fn, ms));
  const bsClear = () => { BS.timers.forEach(clearTimeout); BS.timers = []; };
  const fmtC = n => { if (n == null) return 'deep'; if (BS.unit === 'bb') return (Math.round(n * 10) / 10) + 'bb'; const v = n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 2 : 0).replace(/\.?0+$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n % 1e3 ? 1 : 0).replace(/\.0$/, '') + 'k' : '' + (Math.round(n * 100) / 100); return (BS.unit === '$' ? '$' : '') + v; };
  const SUITS = { s: '♠', h: '♥', d: '♦', c: '♣' };
  function pcard(x, y, c, up, s = 1) {                                  // a playing card on the stage
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    poly([[-13, -18], [13, -18], [13, 18], [-13, 18]], up ? PAPER : '#C8322A', 2);
    if (up && c) { const red = /[hd]/.test(c[1]); label((c[0] === 'T' ? '10' : c[0]), 0, -1, 17, red ? '#D3122F' : INK, 'Space Grotesk'); label(SUITS[c[1]] || '', 0, 14, 14, red ? '#D3122F' : INK, 'Space Grotesk'); }
    else line([[-8, -12], [8, 12]], 1.5, '#FFB3A6');
    ctx.restore();
  }
  function bubble(x, y, txt, o = {}) {                                   // speech bubble pointing down at (x, y)
    txt = L(txt);
    ctx.font = `700 ${o.size || 14}px 'Space Grotesk',sans-serif`;
    const words = txt.split(' '), lines = [], maxW = o.w || 200; let cur = '';
    words.forEach(w => { if (ctx.measureText(cur + ' ' + w).width > maxW && cur) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
    lines.push(cur);
    let left = o.t0 != null ? Math.floor((T - o.t0) * 38) : 1e9;                  // typewriter: ~38 chars/s, layout fixed by the full text
    const shown = lines.map(l => { const v = l.slice(0, Math.max(0, left)); left -= l.length + 1; return v; });
    const lh = (o.size || 14) + 4, bw = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width))) + 20, bh = lines.length * lh + 12;
    const bx = Math.max(6, Math.min(W - bw - 6, x - bw / 2)), by = o.up ? y + 10 : y - bh - 10;
    if (o.up) poly([[bx, by], [Math.max(bx + 10, x - 6), by], [x, y], [Math.min(bx + bw - 10, x + 8), by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], o.fill || PAPER, 2.5);   // box below, tail up
    else poly([[bx, by], [bx + bw, by], [bx + bw, by + bh], [Math.min(bx + bw - 10, x + 8), by + bh], [x, y], [Math.max(bx + 10, x - 6), by + bh], [bx, by + bh]], o.fill || PAPER, 2.5);
    ctx.fillStyle = o.col || INK; ctx.textAlign = 'left'; shown.forEach((l, i) => ctx.fillText(l, bx + 10, by + 6 + lh * (i + 1) - 5));
  }
  function bartender(x, y, s) {
    const k = s / 100; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    poly([[30, 40], [70, 40], [74, 100], [26, 100]], '#2B1A1F', 3);            // vest
    line([[50, 40], [50, 100]], 2, PAPER); poly([[44, 40], [56, 40], [50, 48]], RED, 1.5);   // shirt + bow tie
    circ(50, 24, 15, PAPER); line([[41, 28], [45, 31], [50, 29], [55, 31], [59, 28]], 2.5);         // head + mustache
    circ(45, 21, 1.6, INK, 0); circ(55, 21, 1.6, INK, 0);
    const wipe = Math.sin(T * 3) * 8; line([[30, 50], [22 + wipe, 70]], 3); line([[70, 50], [80, 66]], 3);
    poly([[16 + wipe, 66], [30 + wipe, 66], [30 + wipe, 76], [16 + wipe, 76]], '#BFD7FF', 2);   // the glass he keeps polishing
    ctx.restore();
  }
  function stick(x, y, s, nm, o = {}) {                                   // a neutral figure for real players in a story
    const k = s / 60; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    line([[0, 4], [0, 30]], 3); line([[0, 12], [-12, 26 + (o.lean || 0)]], 3); line([[0, 12], [12, 26 - (o.lean || 0)]], 3);
    circ(0, -6, 10, o.col || '#E6E1D6'); circ(-3.5, -8, 1.4, INK, 0); circ(3.5, -8, 1.4, INK, 0);
    line([[-3, -1], [3, -1 + (o.smile ? -1 : 0)]], 1.6);
    ctx.restore();
    if (nm) { const L = [].concat(nm), ty = y + s * .55; ctx.font = "800 14px 'Space Grotesk',sans-serif"; const w = Math.min(104, Math.max(...L.map(t => ctx.measureText(t).width)) + 12), h = 4 + L.length * 16;
      poly([[x - w / 2, ty], [x + w / 2, ty], [x + w / 2, ty + h], [x - w / 2, ty + h]], GOLD, 2); ctx.fillStyle = INK; ctx.textAlign = 'center';
      L.forEach((t, i) => { ctx.font = i ? "700 13px 'Space Grotesk',sans-serif" : "800 14px 'Space Grotesk',sans-serif"; let u = t; while (ctx.measureText(u).width > w - 8 && u.length > 3) u = u.slice(0, -2) + '…'; ctx.fillText(u, x, ty + 15 + i * 16); }); }
  }
  function drawBar() {
    if (BS.rv) ctx.clearRect(0, 0, W, 560); else {
    ctx.fillStyle = '#3B2418'; ctx.fillRect(0, 0, W, 560);
    for (let i = 0; i < 7; i++) line([[0, 30 + i * 36], [W, 30 + i * 36]], 1.5, '#2C1A10');
    for (let r = 0; r < 1; r++) { line([[18, 62 + r * 56], [372, 62 + r * 56]], 4, '#7A4A2A');
      for (let i = 0; i < 11; i++) { const bx = 28 + i * 32, col = ['#4E8F5A', '#B9533A', '#E8C25A', '#7CB9D6', '#8A5A9C'][(i + r * 2) % 5]; poly([[bx, 60 + r * 56], [bx + 14, 60 + r * 56], [bx + 14, 38 + r * 56], [bx + 10, 30 + r * 56], [bx + 4, 30 + r * 56], [bx, 38 + r * 56]], col, 1.5); } }
    ctx.save(); ctx.shadowColor = '#7CF0FF'; ctx.shadowBlur = 12 + Math.sin(T * 4) * 4; label('THE BAR', 195, 102, 30, '#BFF6FF', 'Space Grotesk'); ctx.restore();
    bartender(150, 112, 84);
    poly([[0, 200], [W, 200], [W, 222], [0, 222]], '#7A4A2A', 3);                 // counter top
    ctx.fillStyle = '#5E3820'; ctx.fillRect(0, 222, W, 338);
    ctx.beginPath(); ctx.ellipse(195, 442, 180, 92, 0, 0, 7); ctx.fillStyle = '#2E7D4F'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    line([[355, 120], [355, 127]], 2.5, '#7A4A2A'); poly([[341, 136], [369, 136], [364, 132], [346, 132]], '#2E2A40', 2); poly([[348, 132], [362, 132], [359, 124], [351, 124]], '#2E2A40', 2);   // an old hat on a hook
    // the story table
    const dim = BS.dim; if (dim) { ctx.fillStyle = `rgba(0,0,0,${dim * .45})`; ctx.fillRect(0, 0, W, 560); }
    if (BS.mode === 'table') {
      BS.board.forEach((c, i) => pcard(123 + i * 36, 492, c, true, 0.95));
      if (BS.pot) { label('Pot ' + fmtC(BS.pot), 195, 534, 18, GOLD, 'Space Grotesk'); }
      BS.ps.forEach(p => {
        if (p.out) ctx.globalAlpha = 0.45;
        stick(p.x, p.y, 60, [[p.seat, p.name].filter(Boolean).join(' '), fmtC(p.stack)], { lean: p.lean || 0, col: p.col });
        (p.cards || [null, null]).forEach((c, i) => pcard(p.x - 14 + i * 28, p.y + 86, c, p.show && c, 0.8));
        if (p.bet) { const bx = p.x + (p.x < 195 ? 6 : -6), by = p.y + 108; circ(bx, by, 7, RED, 2); poly([[bx - 24, by + 9], [bx + 24, by + 9], [bx + 24, by + 25], [bx - 24, by + 25]], INK, 0); label(fmtC(p.bet), bx, by + 22, 15, GOLD, 'Space Grotesk'); }
        ctx.globalAlpha = 1;
      });
      if (BS.note) label(BS.note, 195, 552, 14, '#BFE3C9', 'Space Grotesk');
    }
    if (BS.mode === 'timeline') {
      line([[30, 430], [360, 430]], 4, GOLD);
      BS.tl.forEach((e, i) => { if (i >= BS.tlN) return; const x = 40 + i * (310 / Math.max(1, BS.tl.length - 1)); circ(x, 430, 8, i === BS.tlN - 1 ? RED : GOLD, 2.5); label(String(e.when || e.year || e.stage || ''), x, 462, 16, PAPER, 'Space Grotesk'); });
      const cur = BS.tl[BS.tlN - 1]; if (cur) bubble(Math.max(80, Math.min(310, 40 + (BS.tlN - 1) * (310 / Math.max(1, BS.tl.length - 1)))), 418, cur.line || cur.text || '', { w: 300, size: 16, t0: BS.tlT });
    }
    if (BS.mode === 'trivia') {                                                   // the bartender slides a drink with the fact
      const t = Math.min(1, (T - BS.t0) / .8), x = lerp(150, 230, t);
      poly([[x, 228], [x + 18, 228], [x + 15, 246], [x + 3, 246]], '#E8C25A', 2); line([[x + 2, 232], [x + 16, 232]], 1.5, PAPER);
      if (t >= 1 && Math.sin(T * 6) > 0) star(x + 26, 220, 6, GOLD, 1.5);
    }
    BS.bub.forEach(b => bubble(b.x, b.y, b.txt, b));
    if (BS.say) bubble(BS.say.x, BS.say.y, BS.say.txt, BS.say.sm ? { w: 340, size: 18, up: 1, t0: BS.say.t0 } : { w: 230, size: 14, t0: BS.say.t0 });
  }
  function startStage() {
    const cv = $('#barCv'); if (!cv) return; const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = 560 * dpr;
    const c = cv.getContext('2d'); BS.cv = cv;
    const loop = now => { if (current !== 'place' || !document.body.contains(cv)) { if (BS.cv === cv) bsClear(); return; } ctx = c; T = now / 1000; boil(); c.setTransform(dpr, 0, 0, dpr, 0, 0); drawBar(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  // ---- a replayed hand. replay = {stakes, players:[{name,seat,stack,cards}], streets:[{street,board,actions:[{p,a,amt,pot?}]}], ask, result}
  // the whole hand is simulated first into frames, so it can be rewatched and stepped back and forth
  function replayFrames(R) {                                                // v3 scene data: posts + actions carry to/add/stack/pot
    BS.unit = R.unit || '';
    const acts = [].concat(...(R.streets || []).map(st => st.actions || []));
    const busy = R.players.filter(p => p.pos !== '—' && p.name !== 'Dead money').filter(p => p.cards || (R.posts || []).some(q => q.p === p.name && q.kind !== 'ante') || acts.some(a => a.p === p.name && a.a !== 'fold' && a.a !== 'uncalled_returned') || (R.ask && R.ask.p === p.name));
    const P = (busy.length ? busy : R.players).slice(0, 4), n = P.length;
    const pos = n === 1 ? [[195, 336]] : n === 2 ? [[92, 346], [298, 346]] : n === 3 ? [[70, 352], [195, 334], [320, 352]] : [[52, 356], [148, 336], [242, 336], [338, 356]];
    const ps = P.map((p, i) => ({ name: p.name === p.pos ? '' : p.name.split(' ').slice(-1)[0], full: p.name, seat: p.pos || '', stack: p.stack, cards: p.cards, x: pos[i][0], y: pos[i][1], bet: 0, lean: 0, out: false }));
    const byName = nm => ps.find(p => p.full === nm) || null;
    const asker = R.ask && byName(R.ask.p);
    const bl = R.blinds || [], fmt = fmtC;
    let board = [], pot = 0;
    const frames = [], snap = o => frames.push(Object.assign({ ps: ps.map(p => Object.assign({}, p)), board: board.slice(), pot, bub: [] }, o));
    const head = (bl.length ? 'Blinds ' + bl.map(fmt).join('/') : '') + (R.ante ? ' · ante ' + fmt(R.ante) : '') + ((R.straddles || []).length ? ' · straddle' : '');
    snap({ note: head });
    (R.posts || []).forEach(q => { const p = byName(q.p); if (p) { p.stack = q.stack; if (q.kind !== 'ante') p.bet = (p.bet || 0) + q.amt; } pot = q.pot; });
    if ((R.posts || []).length) snap({ note: 'Blinds in · ' + head, sfx: 'call' });
    (R.streets || []).forEach(st => {
      if (st.street !== 'preflop') ps.forEach(p => { p.bet = 0; });
      if (st.board && st.board.length) { board = board.concat(st.board); snap({ note: st.street[0].toUpperCase() + st.street.slice(1) + ' · ' + head, sfx: 'deal' }); }
      (st.actions || []).forEach((a, i) => {
        if (R.ask && st.street === R.ask.street && i === R.ask.before_action_index) snap({ ask: 1, note: 'Pot ' + fmt(R.ask.pot) + ' · to call ' + fmt(R.ask.to_call) + ' · stack ' + fmt(R.ask.stack) });
        const p = byName(a.p);
        if (p) {
          if (a.stack != null) p.stack = a.stack;
          if (a.a === 'uncalled_returned') p.bet = Math.max(0, (p.bet || 0) + a.add); else if (a.to != null) p.bet = a.to;
          p.lean = a.a === 'fold' ? -6 : a.a === 'allin' ? 6 : 0; if (a.a === 'fold') p.out = true;
        }
        pot = a.pot;
        const word = { raise: 'Raise to ', bet: 'Bet ', call: 'Call ', check: 'Check', allin: 'All-in ', fold: 'Fold', uncalled_returned: 'Back ' }[a.a] || a.a + ' ';
        const amt = a.a === 'raise' || a.a === 'bet' ? a.to : a.a === 'call' || a.a === 'allin' ? a.add : a.a === 'uncalled_returned' ? -a.add : null;
        const txt = (p ? '' : a.pos + ' ') + word + (amt ? fmt(amt) : '');
        snap({ note: head, bub: [{ x: p ? p.x : 195, y: p ? p.y - 22 : 402, txt: txt.trim(), size: 15, w: 160, fill: a.a === 'allin' ? '#FF9B9B' : a.a === 'fold' ? '#E6E1D6' : PAPER }],
          sfx: a.a === 'fold' ? 'fold' : a.a === 'allin' ? 'allin' : a.a === 'call' ? 'call' : a.a === 'check' ? 'check' : a.a === 'uncalled_returned' ? 'call' : 'raise' });
      });
      if (R.ask && st.street === R.ask.street && R.ask.before_action_index >= (st.actions || []).length) snap({ ask: 1, note: 'Pot ' + fmt(R.ask.pot) + ' · to call ' + fmt(R.ask.to_call) + ' · stack ' + fmt(R.ask.stack) });
    });
    snap({ reveal: 1, say: R.result || '', note: head });
    return { frames, asker };
  }
  function playReplay(c, panel, done) {
    const R = c.replay, { frames, asker } = replayFrames(R), sents = sentences(c.text);
    let k = 0, playing = true, quizzed = false, timer = 0;
    BS.mode = 'table';
    const show = i => {                                                     // draw frame i
      const f = frames[i], end = i === frames.length - 1;
      BS.ps = f.ps.map(p => Object.assign(p, { show: !!p.cards && (end || p.full === (asker && asker.full) || !asker) }));
      BS.board = f.board; BS.pot = f.pot; BS.bub = f.bub || []; BS.say = null;
      BS.note = f.note || ''; BS.dim = f.ask && !quizzed ? 0.4 : 0;
      $$('#rpBar .dot').forEach((d, j) => d.classList.toggle('on', j <= i));
      const cap = $('#rpCap'); if (cap) cap.textContent = sents.slice(0, 1 + Math.floor(i * sents.length / frames.length)).join(' ');
    };
    const ctrl = () => `<div id="rpBar"><button id="rpBack" aria-label="Back">◀</button><button id="rpPlay">${playing ? '❚❚' : '▶'}</button><button id="rpFwd" aria-label="Next">▶</button><button id="rpAgain">↺</button><span>${frames.map(() => '<i class="dot"></i>').join('')}</span></div>`;
    const bindCtrl = () => {
      $('#rpBack').onclick = () => { sfx('tap'); stop(); k = Math.max(0, k - 1); show(k); };
      $('#rpFwd').onclick = () => {                                       // tap = next frame; auto-play keeps going; a question frame always shows its question
        sfx('tap'); clearTimeout(timer); if (frames[k].ask && !quizzed) return ask();
        k = Math.min(frames.length - 1, k + 1); show(k); if (frames[k].sfx) sfx(frames[k].sfx);
        if (k === frames.length - 1) { stop(); return finish(); }
        if (frames[k].ask && !quizzed) return ask();
        playing = true; $('#rpPlay').textContent = '❚❚'; timer = setTimeout(tick, 1700);
      };
      $('#rpPlay').onclick = () => { sfx('tap'); if (playing) stop(); else { playing = true; $('#rpPlay').textContent = '❚❚'; tick(); } };
      $('#rpAgain').onclick = () => { sfx('tap'); stop(); k = 0; show(0); playing = true; $('#rpPlay').textContent = '❚❚'; timer = setTimeout(tick, 900); };
    };
    const stop = () => { playing = false; clearTimeout(timer); const b = $('#rpPlay'); if (b) b.textContent = '▶'; };
    const tick = () => {
      if (!playing || !document.body.contains($('#rpBar'))) return;
      const f = frames[k];
      if (f.ask && !quizzed) return ask();
      if (k >= frames.length - 1) { stop(); return finish(); }
      k++; show(k); if (frames[k].sfx) sfx(frames[k].sfx);
      timer = setTimeout(tick, frames[k].ask ? 300 : 1700);
    };
    const ask = () => {
      sfx('turn'); stop();
      $('#rpQ').innerHTML = `<div class="bAsk">${R.ask.q}</div><div class="tActs ch">${R.ask.opts.map((o, i) => `<button class="act" data-k="${i}">${o}</button>`).join('')}</div>`;
      $$('#rpQ .act').forEach(b => b.onclick = () => {
        const i = +b.dataset.k, ok = i === R.ask.ans; quizzed = true; BS.dim = 0;
        $$('#rpQ .act').forEach(x => { x.disabled = true; if (+x.dataset.k === R.ask.ans) x.classList.add('ans'); else if (x === b) x.classList.add('miss'); });
        sfx(ok ? 'good' : 'bad'); if (ok) { store.set({ cash: r2(store.get().cash + 2) }); paintCash(); setTimeout(() => sfx('coin'), 250); }
        playing = true; $('#rpPlay').textContent = '❚❚'; timer = setTimeout(tick, 700);
      });
    };
    let finished = false;
    const finish = () => { if (finished) return; finished = true; sfx('flip'); if (R.result && $('#rpQ')) $('#rpQ').insertAdjacentHTML('beforeend', `<div class="bAsk sm">${R.result}</div>`); done(); };
    panel(`<div class="bAsk sm" id="rpCap"></div>${ctrl()}<div id="rpQ"></div>`, bindCtrl);
    show(0); timer = setTimeout(tick, 1500);
    BS.timers.push(timer);
  }
  const BAR_ALL = true;                                                      // prototype: every Bar story open for review. Set false for release (1 story / 24h unless Locks off)
  const barFree = () => BAR_ALL || unlocked();
  const sentences = t => (t.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [t]).map(x => x.trim()).filter(Boolean);
  const beat = txt => 1400 + txt.length * 55;                                    // reading time: typing (~26ms/char) + ~44ms/char to read
  const talkBar = n => `<div id="rpBar"><button id="rpBack" aria-label="Back">◀</button><button id="rpPlay">❚❚</button><button id="rpFwd" aria-label="Next">▶</button><button id="rpAgain">↺</button><span>${'<i class="dot"></i>'.repeat(n)}</span></div>`;
  function talk(n, show, dur, done) {                                            // step through n beats: auto-advance, ◀ ▶▶ ↺, pause
    let k = 0, playing = true, timer = 0, ended = false;
    const paint = () => { show(k); $$('#rpBar .dot').forEach((d, j) => d.classList.toggle('on', j <= k)); };
    const end = () => { if (!ended) { ended = true; done(); } };
    const stop = () => { playing = false; clearTimeout(timer); const b = $('#rpPlay'); if (b) b.textContent = '▶'; };
    const tick = () => { if (!playing || !document.body.contains($('#rpBar'))) return; if (k >= n - 1) { stop(); return end(); } k++; paint(); timer = setTimeout(tick, dur(k)); BS.timers.push(timer); };
    const go2 = i => { stop(); k = Math.max(0, Math.min(n - 1, i)); paint(); if (k === n - 1) end(); };
    $('#rpBack').onclick = () => { sfx('tap'); go2(k - 1); };
    $('#rpFwd').onclick = () => { sfx('tap'); const was = playing; go2(k + 1); if (was && k < n - 1) { playing = true; $('#rpPlay').textContent = '❚❚'; timer = setTimeout(tick, dur(k)); BS.timers.push(timer); } };   // skipping ahead keeps auto-play going
    $('#rpAgain').onclick = () => { sfx('tap'); go2(0); playing = true; $('#rpPlay').textContent = '❚❚'; timer = setTimeout(tick, dur(0)); };
    $('#rpPlay').onclick = () => { sfx('tap'); if (playing) stop(); else { playing = true; $('#rpPlay').textContent = '❚❚'; tick(); } };
    paint(); timer = setTimeout(tick, dur(0)); BS.timers.push(timer);
  }
  // one story per 24 hours (rolling); Settings > Locks off = every story, back to back, unseen first; trivia is rare
  const BAR_KF = { review: x => !!x.replay, hand: x => x.kind === 'hand' && !x.replay, spot: x => x.kind === 'spot' && !x.replay, tip: x => x.kind === 'tip', event: x => x.kind === 'event', trivia: x => x.kind === 'trivia' };
  function nextBarCard(B, names) {
    bsClear(); BS.mode = 'idle'; BS.bub = []; BS.say = null; BS.dim = 0; BS.note = ''; BS.unit = '';
    const sv = store.get(), free = barFree(), left = free ? 2 : sv.barLeft || 0, box = $('#barCard'); if (!box) return;
    if (left <= 0) { BS.say = { x: 195, y: 262, txt: 'Last call. See you tomorrow, kid.', sm: 1 }; box.innerHTML = '<button class="pill" id="barNext">Leave</button>'; $('#barNext').onclick = () => go('home'); return; }
    // no kind menu (user 12-16): one shelf after another, hand replays first, then famous hands, spots, tips, history, trivia
    const seen = sv.barSeen || [], tiers = Object.values(BAR_KF).map(f => B.cards.filter(f)), HR = tiers.find(t => t.some(c => !seen.includes(c.id))) || tiers[0];
    const pool = HR.filter(c => !seen.includes(c.id)), all = pool.length ? pool : HR;
    let c;
    { const w = all.map(() => 1), tot = w.reduce((p, q) => p + q, 0); let r = Math.random() * tot, i = 0; while ((r -= w[i]) > 0) i++; c = all[Math.min(i, all.length - 1)]; }
    const who = names[Math.floor(Math.random() * names.length)], seat = $(`.plBar div[data-n="${who}"]`);
    const nod = n => { const d = $(`.plBar div[data-n="${n}"]`); if (d && d.rv) { fire(d.rv, 'raise'); setTimeout(() => fire(d.rv, 'reset'), 1200); } };
    const head = `<div class="bHead k-${c.kind}"><small>${KIND[c.kind] || c.kind}</small><b>${c.title}${c.year ? ` <em>${c.year}</em>` : ''}</b></div>`;
    const panel = (html, bind) => { box.innerHTML = head + html; bind && bind(box); };
    const close = () => {
      store.set(Object.assign({ barSeen: seen.includes(c.id) ? seen : seen.concat(c.id) }, free ? {} : { barLeft: 0, barNext: Date.now() + 864e5 }));
      if (!c.replay && c.kind !== 'trivia') box.insertAdjacentHTML('beforeend', `<div class="bAsk sm">${c.text}</div>`);
      box.insertAdjacentHTML('beforeend', `${c.take ? `<p class="take">${c.take}</p>` : ''}${$('#rpAgain') ? '<button class="pill ghost" id="barAgain">↺ Watch again</button>' : ''}<button class="pill" id="barNext">${free ? `Next story · ${Math.min(HR.length, HR.filter(x => seen.includes(x.id)).length + 1)}/${HR.length}` : 'Last call'}</button>`);
      $('#barNext').onclick = () => { sfx('tap'); nextBarCard(B, names); };
      if ($('#barAgain')) $('#barAgain').onclick = () => $('#rpAgain') && $('#rpAgain').click();
    };
    const bx = seat ? (seat.offsetLeft + seat.offsetWidth / 2) * W / $('#barStage').clientWidth : 195;
    const hy = 262;                                                        // counter edge under the regulars: bubbles hang below it, tail up
    if (c.replay && c.replay.players && c.replay.streets) {
      voice(who, 'hmm'); nod(who); BS.say = { x: bx, y: hy, txt: `${who}: "Let me show you one."`, sm: 1 }; bsLater(1600, () => (BS.say = null));
      playReplay(c, panel, close);
    } else if (c.kind === 'event') {
      BS.mode = 'timeline'; BS.tl = c.timeline && c.timeline.length ? c.timeline : [{ when: c.year || '', line: c.text }]; BS.tlN = 0;
      panel(talkBar(BS.tl.length));
      talk(BS.tl.length, i => { BS.tlN = i + 1; BS.tlT = T; sfx('pop'); }, i => beat(BS.tl[i].line || BS.tl[i].text || ''), close);
    } else if (c.kind === 'trivia') {
      BS.mode = 'trivia'; BS.t0 = T; sfx('pop'); if (BS.rv) fire(BS.rv, 'bartender');
      bsLater(900, () => { BS.say = { x: 195, y: 262, txt: c.text, sm: 1 }; sfx('bell'); panel(''); close(); });
      panel('');
    } else {                                                                     // tips and hands without replay data: a regular tells it, line by line
      const lines = c.dialog && c.dialog.length ? c.dialog : sentences(c.text);
      const txtOf = L => typeof L === 'string' ? L : L.line || L.text;
      panel(talkBar(lines.length));
      talk(lines.length, i => {
        const L = lines[i], mine = typeof L === 'object' && /hero|you/i.test(L.who || '');
        BS.say = { x: mine ? 300 : bx, y: hy, txt: txtOf(L), sm: 1, t0: T };
        if (!mine) { voice(who, 'hmm'); nod(who); }
      }, i => beat(txtOf(lines[i])), close);
    }
  }
  function clearPlace() { (openPlace.rv || []).forEach(r => { try { r && r.cleanup(); } catch (e) {} }); openPlace.rv = []; $$('#place > .bgCv').forEach(c => c.remove()); }   // Rive rooms of the last place
  function openPlace(kind, from = 'home') {
    $('#place .topbar .icon').dataset.go = from;   // ‹ goes back where you came from (Range book -> Academy)
    $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'place')); current = 'place'; paintCash();
    clearPlace();
    const body = $('#plBody'), title = $('#plTitle');
    if (kind === 'book') {
      title.textContent = 'Range book';
      loadAll().then(() => body.innerHTML = `<div class="tGrids wrap">${['UTG', 'HJ', 'CO', 'BTN', 'SB'].map(p => { const sp = findSpot(p, POS.slice(0, POS.indexOf(p)).map(x => x + ':Fold')); return sp ? gridHTML(sp, `${p} opens ${sp.tot[1]}%`) : ''; }).join('')}</div>`);
    } else if (kind === 'museum') {
      title.textContent = 'The Museum';
      const mb = document.createElement('canvas'); mb.className = 'bgCv mBg'; $('#place').prepend(mb);   // dark gallery wall (Rive N_MuseumWall), spotlight + sign
      riveReady.then(() => { if (!window.rive || !riveBuf || !document.body.contains(mb)) return; const r = new rive.Rive({ buffer: riveBuf.slice(0), artboard: 'N_MuseumWall', stateMachine: 'State Machine 1', autoplay: true, canvas: mb,
        layout: new rive.Layout({ fit: rive.Fit.FitWidth, alignment: rive.Alignment.TopCenter }), onLoad: () => r.resizeDrawingSurfaceToCanvas() }); openPlace.rv.push(r); });
      const mc = c => c ? `<i class="mc${/[hd]/.test(c[1]) ? ' r' : ''}">${c[0].replace('T', '10')}${{ s: '♠', h: '♥', d: '♦', c: '♣' }[c[1]]}</i>` : '';
      const hand = f => `<div class="mHand">${f.a.map(mc).join('')}${f.b.length ? '<em>vs</em>' + f.b.map(mc).join('') : ''}${f.board.length ? '<em>on</em>' + f.board.map(mc).join('') : ''}</div>`;
      loadData('museum').then(M => {
        let tab = 'All';
        const wall = () => {
          $('#mTabs').innerHTML = ['All', ...M.tabs].map(t => `<button class="${t === tab ? 'on' : ''}">${t}</button>`).join('');
          $$('#mTabs button').forEach(b => b.onclick = () => { sfx('tap'); tab = b.textContent; wall(); });
          const fs = M.frames.filter(f => tab === 'All' || f.tab === tab);
          $('#mWall').innerHTML = fs.map((f, i) => `<div class="mFr" data-i="${M.frames.indexOf(f)}"><div class="mL"><b>${f.q}</b><div class="mHand">${f.a.map(mc).join('')}${f.b.length ? '<em>vs</em>' + f.b.map(mc).join('') : ''}</div>${f.board.length ? `<div class="mHand mBoard">${f.board.map(mc).join('')}</div>` : ''}</div><strong class="mQ">?</strong></div>`).join('');
          $$('#mWall .mFr').forEach(d => d.onclick = () => zoom(M.frames[+d.dataset.i]));
        };
        const zoom = f => {
          sfx('pop');
          $('#mZoom').innerHTML = `<div class="mStage"><canvas></canvas><div class="mBig"><b>${f.q}</b>${hand(f)}<strong>${f.big}%</strong>${f.rows.map(r => `<div class="mRow"><span>${r[0]}</span><i><u style="width:${Math.min(100, r[1])}%"></u></i><b>${r[1]}%</b></div>`).join('')}<p>${f.tip}</p></div></div>`;
          $('#mZoom').classList.remove('hidden');                       // gold frame (Rive N_Frame_L) drops in, swings and settles; the piece fades in on its mat
          let fr = null; makeRive($('#mZoom canvas'), 'N_Frame_L', 'State Machine 1', true).then(r => { if (r && $('#mZoom canvas')) { fr = r; $('#mZoom .mStage').classList.add('rv'); } else if (r) r.cleanup(); });
          $('#mZoom').onclick = () => { sfx('back'); if (fr) fr.cleanup(); $('#mZoom').innerHTML = ''; $('#mZoom').classList.add('hidden'); };
        };
        body.innerHTML = '<div id="mTabs"></div><div id="mWall"></div><div id="mZoom" class="hidden"></div>';
        wall();
      });
    } else if (kind === 'bar') {
      title.textContent = 'The Bar';
      const sv = store.get(), wait = (sv.barNext || 0) - Date.now();
      if (!barFree() && wait > 0) {
        const hrs = Math.ceil(wait / 36e5);
        body.innerHTML = `<div class="tSay">Last call already. Come back in ${hrs > 1 ? hrs + ' hours' : 'an hour'}, kid.</div><div class="secT">What you heard here</div><div id="barNotes"></div>`;
        const seen = sv.barSeen || []; loadData('bar').then(B => { $('#barNotes').innerHTML = B.cards.filter(x => seen.includes(x.id)).reverse().map(cardHTML).join(''); });
        return;
      }
      if (!barFree()) store.set({ barLeft: 1 });
      const names = Object.keys(LINES).sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));   // who's in tonight
      title.textContent = '';
      body.innerHTML = `<div id="barStage"><canvas id="barRv"></canvas><canvas id="barCv"></canvas><div class="plBar">${names.map(n => `<div data-n="${n}"><canvas width="200" height="200"></canvas><b>${n}</b></div>`).join('')}</div></div><div id="barCard"></div>`;
      $$('#barStage .plBar div').forEach((d, i) => { d.style.left = [-2, 76, 17][i] + '%'; });
      BS.rv = null; startStage();
      makeRive($('#barRv'), 'N_Bar', 'State Machine 1', true).then(r => { if (r && document.body.contains($('#barRv'))) { BS.rv = r; openPlace.rv.push(r); } });
      const BT = ['An old man with a cane? Lots of those around here.', 'The Academy dealer? Quiet guy. Tips well.', 'Funny. The dealer and that old man... never in the same room.'];
      const HAT = 'That hat? A regular left it years ago. Says he will be back for it.';
      $('#barStage').onclick = e => {                                      // tap = next line; the bartender and the old hat answer back
        const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * W / r.width;
        const t = x > 330 && y > 110 && y < 150 ? HAT : x > 160 && x < 232 && y > 120 && y < 235 ? (REVEAL ? 'So you know. Do not tell the regulars.' : BT[(BS.bt = ((BS.bt || 0) + 1) % BT.length)]) : null;
        if (!t) { const b = $('#rpFwd'); if (b) b.click(); return; }
        const prev = BS.say, mine = { x: 195, y: 262, txt: t, sm: 1, t0: T }; BS.say = mine; sfx('tap'); bsLater(3200, () => { if (BS.say === mine) BS.say = prev; });
      };
      $$('.plBar div').forEach(d => makeRive(d.querySelector('canvas'), d.dataset.n).then(r => { d.rv = r; openPlace.rv.push(r); }));
      loadData('bar').then(B => nextBarCard(B, names));
    }
  }

  // ---------- home: Bluff City street (portrait), swipe between the places ----------
  const SKY = { dawn: ['#F6B38E', '#FBE3C0'], day: ['#8CC8F0', '#DDF0FA'], dusk: ['#5B4A8B', '#F49C7A'], night: ['#141B33', '#2C2A4A'] };
  function mood() {                                                     // local time of day + a rainy day now and then (same all day)
    const d = new Date(), h = d.getHours(), t = h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
    const k = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
    return { t, rain: (k * 2654435761 % 1000) / 1000 < 0.25 };
  }
  const SV = { cam: W, vel: 0, drag: null, idx: 1, walk: null, M: mood() };
  function windowGlow(x, y, w, h, lit) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lit ? '#FFE08A' : '#9FB6C8', 2.5); line([[x + w / 2, y], [x + w / 2, y + h]], 2); }
  function sign(txt, x, y, w, fill, col, size = 30) { poly([[x - w / 2, y - 24], [x + w / 2, y - 24], [x + w / 2, y + 16], [x - w / 2, y + 16]], fill, 3); label(txt, x, y + 6, size, col, 'Space Grotesk'); }
  function academy(ox, lit) {
    poly([[ox + 30, 300], [ox + 195, 200], [ox + 360, 300]], '#B9533A', 3);                    // roof
    poly([[ox + 45, 300], [ox + 345, 300], [ox + 345, 640], [ox + 45, 640]], '#E8D5B0', 3);
    for (let i = 0; i < 4; i++) line([[ox + 80 + i * 77, 310], [ox + 80 + i * 77, 630]], 2, '#C9B48E');   // columns
    sign('ACADEMY', ox + 195, 290, 210, PAPER, INK, 28);
    windowGlow(ox + 70, 350, 70, 80, lit); windowGlow(ox + 250, 350, 70, 80, lit);
    master(ox + 262, 352, 70, {});                                                          // the master watches from a window
    poly([[ox + 160, 640], [ox + 160, 520], [ox + 195, 495], [ox + 230, 520], [ox + 230, 640]], '#7A4A2A', 3);   // door
    circ(ox + 218, 580, 3, GOLD, 1.5);
    const b = Math.sin(T * 2) * 3; poly([[ox + 170, 465 + b], [ox + 195, 472 + b], [ox + 220, 465 + b], [ox + 220, 448 + b], [ox + 195, 455 + b], [ox + 170, 448 + b]], PAPER, 2.5);   // book
  }
  function casino(ox, lit) {
    poly([[ox + 35, 230], [ox + 355, 230], [ox + 355, 640], [ox + 35, 640]], '#2B1A1F', 3);
    poly([[ox + 55, 250], [ox + 335, 250], [ox + 335, 340], [ox + 55, 340]], '#1B1A17', 3);   // marquee
    for (let i = 0; i < 15; i++) { const on = Math.floor(T * 6 + i) % 3 !== 0; circ(ox + 64 + i * 19, 258, 3.2, on ? GOLD : '#6B5A2A', 0); circ(ox + 64 + i * 19, 332, 3.2, on ? GOLD : '#6B5A2A', 0); }
    ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 16 + Math.sin(T * 5) * 6; label('CASINO', ox + 195, 312, 50, '#FFE08A', 'Space Grotesk'); ctx.restore();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) windowGlow(ox + 62 + c * 72, 370 + r * 70, 46, 46, lit || (r + c) % 2 === 0);
    poly([[ox + 140, 640], [ox + 140, 520], [ox + 250, 520], [ox + 250, 640]], GOLD, 3); line([[ox + 195, 520], [ox + 195, 640]], 3);
    poly([[ox + 130, 640], [ox + 260, 640], [ox + 290, 700], [ox + 100, 700]], '#C8322A', 0);   // red carpet
    ['♠', '♥', '♦', '♣'].forEach((s, i) => label(s, ox + 80 + i * 77, 505, 24, i % 3 ? RED : PAPER));
  }
  function hall(ox, lit) {
    poly([[ox + 30, 250], [ox + 360, 250], [ox + 360, 640], [ox + 30, 640]], '#2F4E7A', 3);
    poly([[ox + 30, 250], [ox + 195, 175], [ox + 360, 250]], '#24395A', 3);
    star(ox + 195, 222, 20, GOLD, 2.5);
    sign('TOURNEY', ox + 195, 300, 220, GOLD, INK, 30);
    for (let i = 0; i < 4; i++) { const x = ox + 60 + i * 80, wv = Math.sin(T * 3 + i) * 4; poly([[x, 340], [x + 34, 340], [x + 34, 420], [x + 17 + wv, 408], [x, 420]], i % 2 ? RED : PAPER, 2.5); }
    poly([[ox + 150, 640], [ox + 150, 500], [ox + 240, 500], [ox + 240, 640]], '#B98A2E', 3);
    label('🏆', ox + 195, 480, 40, PAPER);
  }
  function museum(ox, lit) {                                            // white stone, columns, a framed card on the banner
    poly([[ox + 20, 600], [ox + 370, 600], [ox + 370, 640], [ox + 20, 640]], '#D8D2C4', 3);
    poly([[ox + 40, 300], [ox + 350, 300], [ox + 350, 600], [ox + 40, 600]], '#F2EEE4', 3);
    poly([[ox + 26, 300], [ox + 195, 205], [ox + 364, 300]], '#E6E0D2', 3);
    sign('MUSEUM', ox + 195, 330, 200, '#F2EEE4', INK, 30);
    for (let i = 0; i < 5; i++) { const x = ox + 62 + i * 64; poly([[x, 360], [x + 22, 360], [x + 22, 590], [x, 590]], '#FFFDF8', 2.5); line([[x - 4, 360], [x + 26, 360]], 4); line([[x - 4, 590], [x + 26, 590]], 4); }
    poly([[ox + 165, 600], [ox + 165, 470], [ox + 225, 470], [ox + 225, 600]], lit ? '#FFD98A' : '#6B4A2B', 3);
    poly([[ox + 168, 230], [ox + 222, 230], [ox + 222, 284], [ox + 168, 284]], '#8A5A2B', 3); poly([[ox + 176, 238], [ox + 214, 238], [ox + 214, 276], [ox + 176, 276]], PAPER, 2);
    label('11.8%', ox + 195, 262, 12, RED, 'Space Grotesk');
  }
  function bar(ox, lit) {
    poly([[ox + 45, 280], [ox + 345, 280], [ox + 345, 640], [ox + 45, 640]], '#7A4A2A', 3);
    for (let i = 0; i < 9; i++) line([[ox + 45, 300 + i * 38], [ox + 345, 300 + i * 38]], 1.5, '#5E3820');
    ctx.save(); ctx.shadowColor = '#7CF0FF'; ctx.shadowBlur = 14; label('THE BAR', ox + 195, 335, 42, '#BFF6FF', 'Space Grotesk'); ctx.restore();
    poly([[ox + 70, 380], [ox + 320, 380], [ox + 320, 500], [ox + 70, 500]], lit ? '#FFD98A' : '#E8C98A', 3);
    for (let i = 0; i < 4; i++) { const x = ox + 100 + i * 60, bob = Math.sin(T * 2 + i * 1.7) * 3; circ(x, 440 + bob, 13, '#2B1A1F', 0); poly([[x - 16, 500], [x - 12, 456 + bob], [x + 12, 456 + bob], [x + 16, 500]], '#2B1A1F', 0); }
    poly([[ox + 160, 640], [ox + 160, 530], [ox + 230, 530], [ox + 230, 640]], '#3E2412', 3);
    label('🍺', ox + 300, 610, 30, PAPER);
  }
  function lamp(x, lit) {
    line([[x, 640], [x, 450]], 4); line([[x, 450], [x + 14, 440]], 3); poly([[x + 6, 438], [x + 26, 438], [x + 22, 452], [x + 10, 452]], lit ? GOLD : '#BFC8CF', 2.5);
    if (lit) { ctx.fillStyle = 'rgba(255,224,138,.18)'; ctx.beginPath(); ctx.moveTo(x + 16, 452); ctx.lineTo(x - 30, 640); ctx.lineTo(x + 62, 640); ctx.fill(); }
  }
  const FG = {                                                          // what the Rive street can't draw: lettering, emoji and glows
    academy: ox => label('ACADEMY', ox + 195, 296, 28, INK, 'Space Grotesk'),
    casino: ox => { ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 16 + Math.sin(T * 5) * 6; label('CASINO', ox + 195, 312, 50, '#FFE08A', 'Space Grotesk'); ctx.restore(); ['♠', '♥', '♦', '♣'].forEach((s, i) => label(s, ox + 80 + i * 77, 505, 24, i % 3 ? RED : PAPER)); },
    hall: ox => label('TOURNEY', ox + 195, 306, 30, INK, 'Space Grotesk'),
    museum: (ox, lit) => museum(ox, lit),
    bar: ox => { ctx.save(); ctx.shadowColor = '#7CF0FF'; ctx.shadowBlur = 14; label('THE BAR', ox + 195, 335, 42, '#BFF6FF', 'Space Grotesk'); ctx.restore(); },
  };
  function drawStreet() {
    const M = SV.M, dark = M.t === 'night' || M.t === 'dusk', [top, bot] = M.rain ? (dark ? ['#20263A', '#3A4258'] : ['#7E8A96', '#B9C2CA']) : SKY[M.t];
    const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (M.t === 'night' && !M.rain) for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,253,248,${0.4 + 0.4 * Math.sin(T * 2 + i)})`; ctx.fillRect((i * 97 - SV.cam * 0.05) % W + (i * 97 - SV.cam * 0.05 < 0 ? W : 0), (i * 53) % 260, 2, 2); }
    if (!M.rain) { const sx = M.t === 'day' ? 320 : M.t === 'dawn' ? 60 : 300; circ(sx, M.t === 'day' ? 90 : 160, 26, M.t === 'night' ? '#F2EBD3' : M.t === 'dusk' ? '#FF9B6B' : '#FFE08A', 0); }
    ctx.save(); ctx.translate(-SV.cam * 0.3 % 420, 0); ctx.globalAlpha = .55; for (let r = 0; r < 2; r++) { ctx.translate(r * 420, 0); skyline(600, dark ? '#1E2240' : '#8FA3B8'); } ctx.restore();
    ctx.fillStyle = '#C9C2B4'; ctx.fillRect(0, 640, W, 60); line([[0, 640], [W, 640]], 3); ctx.fillStyle = dark ? '#2A2A33' : '#55565E'; ctx.fillRect(0, 700, W, H - 700);
    for (let i = -1; i < 9; i++) { const x = i * 80 - SV.cam % 80; ctx.fillStyle = '#E6E1D6'; ctx.fillRect(x, 770, 44, 6); }
    if (SV.rv) { SV.rv.night.value !== dark && (SV.rv.night.value = dark); SV.rv.cam.value !== SV.cam + W && (SV.rv.cam.value = SV.cam + W); ctx = SV.fg; ctx.setTransform(SV.dpr, 0, 0, SV.dpr, 0, 0); ctx.clearRect(0, 0, W, H); }   // buildings come from Rive; text, lamps and the hero go on the layer above
    ctx.save(); ctx.translate(-SV.cam, 0);
    PLACES.forEach((p, i) => { if (Math.abs(i * W - SV.cam) < W * 1.2) { (SV.rv ? p.fg : p.draw)(i * W, dark); if (i) lamp(i * W - 12, dark); } });
    ctx.restore();
    label('Bluff City', 195, 120, 40, dark ? '#FFE08A' : INK);
    // hero: stands mid-sidewalk, walks while the street scrolls or toward a door
    const moving = Math.abs(SV.vel) > 0.5 || SV.drag, w = SV.walk;
    if (w) { const t = Math.min(1, (T - w.t0) / 0.7); hero(195 - 50, lerp(560, 520, t), lerp(110, 78, t), { walk: T * 10, face: 'spark', me: 1 }); ctx.fillStyle = `rgba(0,0,0,${t * 0.8})`; if (t > .6) ctx.fillRect(0, 0, W, H); if (t >= 1 && !w.done) { w.done = 1; w.cb(); } }
    else hero(195 - 50, 560, 110, { walk: moving ? T * 8 : 0, face: 'calm', me: 1 });
    if (M.rain) { ctx.strokeStyle = 'rgba(200,220,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 71 + T * 60) % W, y = (i * 137 + T * 700) % H; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); } ctx.stroke(); }
  }
  const PLACES = [
    { name: 'Academy', ic: '🎓', draw: academy, fg: FG.academy, go: () => $('#acad').click() },
    { name: 'Casino', ic: '🎰', draw: casino, fg: FG.casino, go: () => { window.LOBBY = 'cash'; $('#play').click(); } },
    { name: 'Tourney Hall', ic: '🏆', draw: hall, fg: FG.hall, go: () => { window.LOBBY = 'tourney'; $('#play').click(); } },
    { name: 'The Bar', ic: '🍺', draw: bar, fg: FG.bar, go: () => openPlace('bar') },
    { name: 'Museum', ic: '🖼', draw: museum, fg: FG.museum, go: () => openPlace('museum') }
  ];
  function enterPlace(i) {
    if (SV.walk) return; sfx('tap'); buzz(10);
    SV.walk = { t0: T, cb: () => { SV.walk = null; PLACES[i].go(); } };
  }
  function paintDots() { $$('#streetNav button').forEach((b, k) => { b.classList.toggle('on', k === SV.idx); if (b.sel) b.sel.value = k === SV.idx; }); }
  (function initStreet() {
    const cv = $('#street'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    const c = cv.getContext('2d'); let last = 0;
    const rc = $('#streetRive'), fc = $('#streetFg');                 // Rive buildings sit between the sky canvas and the foreground canvas
    if (rc && fc && window.makeRive) { fc.width = W * dpr; fc.height = H * dpr; SV.dpr = dpr;
      makeRive(rc, 'Street', 'State Machine 1', true).then(r => { const vm = r && r.viewModelInstance, cam = vm && vm.number('cam'), night = vm && vm.boolean('night');
        if (cam && night) { SV.fg = fc.getContext('2d'); SV.rv = { r, cam, night }; rc.style.visibility = fc.style.visibility = 'visible'; } }); }
    $('#streetNav').innerHTML = PLACES.map((p, k) => `<button data-k="${k}" title="${p.name}"><canvas></canvas><span>${p.name.replace(/^The /, '').split(' ')[0]}</span></button>`).join('');
    if (window.makeRive) $$('#streetNav button').forEach((b, k) => makeRive(b.querySelector('canvas'), 'N_Icon_' + ['academy', 'casino', 'tourney', 'bar', 'museum'][k], 'State Machine 1', true).then(r => {
      const sel = r && r.viewModelInstance && r.viewModelInstance.boolean('selected'); if (sel) { b.sel = sel; b.classList.add('rv'); r.resizeDrawingSurfaceToCanvas(); sel.value = k === SV.idx; } }));
    $$('#streetNav button').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k === SV.idx) enterPlace(k); else { SV.idx = k; sfx('tap'); paintDots(); } });
    const sx = e => e.clientX * W / cv.getBoundingClientRect().width;
    cv.onpointerdown = e => { SV.drag = { x: sx(e), cam: SV.cam, moved: 0, t: performance.now() }; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { const d = SV.drag; if (!d) return; const dx = sx(e) - d.x; d.moved = Math.max(d.moved, Math.abs(dx)); SV.cam = Math.max(-40, Math.min((PLACES.length - 1) * W + 40, d.cam - dx)); };
    cv.onpointerup = e => {
      const d = SV.drag; SV.drag = null; if (!d) return;
      const dx = sx(e) - d.x, y = e.clientY * H / cv.getBoundingClientRect().height;
      if (d.moved < 8) { if (y > 190 && y < 700) enterPlace(SV.idx); return; }
      const from = SV.idx; SV.idx = Math.max(0, Math.min(PLACES.length - 1, Math.abs(dx) > 40 ? from + (dx < 0 ? 1 : -1) : Math.round(SV.cam / W)));
      if (SV.idx !== from) sfx('flip'); paintDots();
    };
    paintDots();
    const loop = now => {
      if (current === 'home') {
        const dt = Math.min(0.05, (now - last) / 1000); last = now; T = now / 1000; ctx = c; boil();
        if (!SV.drag) { const tgt = SV.idx * W, v = (tgt - SV.cam) * Math.min(1, dt * 9); SV.vel = v; SV.cam += v; }
        if (now % 60000 < 20) SV.M = mood();
        c.setTransform(dpr, 0, 0, dpr, 0, 0); drawStreet();
      } else last = now;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  })();
  window.BC_STORY = { playStory, startTut, openPlace, clearPlace, setMood: m => { SV.M = m; } };
  playStory(   // every launch starts with the story (user 12-16; tap to skip)
    () => { $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== 'intro')); current = 'intro'; });
  const play = $('#play'), old = play.onclick;
  play.onclick = () => store.get().tut ? old() : startChapter(0);
})();
