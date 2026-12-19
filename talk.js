// Table talk + premium-hand effect. Loaded after app.js and flop.js; app.js calls BC_TALK.* at a few points.
'use strict';
(() => {
  // k: reply (to somebody else's raise) | raise | big (3-bet, 4-bet) | jam | call | fold | check | laugh (you missed) | wow (you got it) | streak | idle | prem | ace | pair | mono | high | low
  const MORE = {
    Theo: {
      reply: ['Big talk.', 'Prove it.', 'I\'ve seen bigger.', 'Cute raise.', 'Keep talking.', 'Is that all?'],
      raise: ['Pay up.', 'My pot now.', 'Keep up, kid.', 'Feeling prickly today.'], big: ['Again. Bigger.', 'You call that a raise?', 'Spiky enough for you?'],
      jam: ['ALL of it!', 'Crown on the line!', 'You won\'t call. Nobody does.', 'Look me in the eye, kid.', 'Got the guts?', 'I eat folds for breakfast.', 'Run, kid. Run.'], call: ['Show me.', 'I\'m not scared.', 'Fine. Cheap.'], fold: ['Boring hand.', 'You got lucky.', 'Next one\'s mine.'], check: ['Go on. Bet.', 'Your move, kid.'],
      laugh: ['Thanks, kid!', 'Ouch. That stung.', 'Do that again!', 'I love this table.'], wow: ['Who taught you that?', 'Okay. Respect.', 'Grr. Good one.'], streak: ['Somebody stop this kid!', 'Are you reading my cards?'],
      idle: ['Today, please!', 'I aged a year.', 'Raise. Always raise.', 'Tick tock.'], prem: ['Why are you smiling?', 'I don\'t like that face.'],
      ace: ['Ace! I have one. Maybe.', 'Ace high. Scared?'], pair: ['Trips? Who, me?'], mono: ['All one suit. Juicy.'], high: ['Big cards. My kind.'], low: ['Baby cards. Bet!'] },
    Jun: {
      reply: ['Whoa, easy.', 'Chill, man.', 'Bold move, dude.', 'I felt that.', 'Respect.', 'Spicy.'],
      raise: ['I felt something.', 'Is this how you raise?', 'Oops, too many chips.'], big: ['Uh… even more?', 'My pit says go.'],
      jam: ['Wait, all of it?', 'YOLO, dude.', 'Did I just do that?', 'My hand slipped. All in.', 'No pit, no glory!', 'Whoa. That\'s my rent, man.'], call: ['I\'m in, man.', 'Smooth call.', 'Let\'s see one more.', 'Why not.'], fold: ['I\'m toast.', 'Pass, man.', 'Not ripe yet.'], check: ['Check, dude.', 'Free card?'],
      laugh: ['Been there, man.', 'It happens, dude.', 'Guac happens.'], wow: ['Dude. Smooth.', 'Teach me that.', 'That was ripe.'], streak: ['You\'re on fire, man!', 'Can I sit with you?'],
      idle: ['No rush, dude.', 'I could nap here.', 'Is it my turn?', 'Anyone got chips? The salty kind.'], prem: ['Dude, you\'re glowing.', 'Good one, huh?'],
      ace: ['Ooh, an ace.'], pair: ['Twins!'], mono: ['So pretty. One suit.'], high: ['Fancy flop.'], low: ['Tiny cards. Cute.'] },
    Mika: {
      reply: ['We shall see.', 'Noted.', 'How loud.', 'Mm-hm.', 'Patience.', 'I remember that.'],
      raise: ['I waited an hour for this.', 'Believe me.', 'You should fold.'], big: ['I really have it.', 'This is a warning.'],
      jam: ['Finally. My hand.', 'Goodbye, everyone.', 'I waited all night for this.', 'Fold. I\'m being kind.', 'You know what I have.', 'I never bluff. Think.'], call: ['Against my judgment.', 'Just this once.', 'Hmph. Call.'], fold: ['Too risky.', 'I\'ll wait.', 'Next.', 'Ugh, no.', 'Sour hand.'], check: ['Check. Carefully.', 'I pass.'],
      laugh: ['I would have waited.', 'Sour, isn\'t it?', 'Predictable.'], wow: ['Acceptable.', 'You learned something.', 'Fine. Good.'], streak: ['I am almost impressed.', 'Enjoy it while it lasts.'],
      idle: ['Patience. I like it.', 'I can wait all night.', 'Think. Then fold.', 'My wine is ageing.'], prem: ['You have it. I can tell.', 'I fold already.'],
      ace: ['An ace. Of course.'], pair: ['I don\'t trust pairs.'], mono: ['Someone has the flush.'], high: ['Dangerous board.'], low: ['Nothing there. Good.'] },
    Dex: {
      reply: ['Sizing looks off.', 'Interesting line.', 'Logged.', 'Too polarized.', 'Recalculating.', 'Noted for later.'],
      raise: ['Standard.', 'The chart says raise.', 'Optimal size.'], big: ['Polarized.', 'Top of my range.', 'Blockers matter.'],
      jam: ['Mathematically fine.', 'Fold equity: maximum.', 'The chart says shove.', 'Solve this.', 'Your move. Show your work.', 'This is in my range.'], call: ['Good price.', 'Pot odds. Call.', 'Defending.'], fold: ['Below threshold.', 'Not in my range.', 'Zero EV. Fold.'], check: ['Range check.', 'Balanced check.'],
      laugh: ['Check the chart.', 'Minus EV, friend.', 'I\'m taking notes.', 'Error logged.'], wow: ['Textbook.', 'Solver approved.', 'Matches my notes.'], streak: ['Sample size is growing.', 'Are you a solver?'],
      idle: ['Count your combos.', 'Think in ranges.', 'Position first.', 'Fold equity. Just saying.'], prem: ['Your pulse went up.', 'Top 3% hand. Probably.'],
      ace: ['Ace high. Raiser\'s board.'], pair: ['Paired. Fewer hits.'], mono: ['Monotone. Bet small.'], high: ['High cards. Range bet.'], low: ['Low board. Careful.'] },
    Rosa: {
      reply: ['Oh my!', 'Easy, dear.', 'Somebody\'s brave!', 'Goodness!', 'Such manners.', 'Well, well.'],
      raise: ['Surprise, honey!', 'Just a little raise.', 'Berry big raise!'], big: ['More sugar, honey!', 'Now it\'s a party!'],
      jam: ['All in, sweetie!', 'Time to make some JAM!', 'Every last chip, honey!', 'Mama needs a new pie dish!', 'Call me, dear. I dare you.', 'Oopsie! All of it!'], call: ['I\'ll keep you honest.', 'I\'m staying, dear.', 'You\'re bluffing!', 'Call, call, call!'], fold: ['Just this once, dear.', 'Oh, pickles.'], check: ['After you, dear.', 'Check, sweetie.'],
      laugh: ['Want a hint, dear?', 'Aww, so close.', 'Bless your heart.', 'Next time, sugar.'], wow: ['Look at you!', 'So proud of you!', 'Sweet move!'], streak: ['My little champion!', 'You\'re unstoppable, dear!'],
      idle: ['Take your time, dear.', 'Anyone want pie?', 'Follow your heart!', 'I\'d call.'], prem: ['Ooh, what\'s that smile?', 'Good cards, honey?'],
      ace: ['An ace! Lovely.'], pair: ['Two of a kind, aww.'], mono: ['They all match!'], high: ['Ooh, royalty!'], low: ['Such little ones.'] }
  };
  const FLOPS = {   // more to say about a flop: [ace, pair, mono, high, low], two each
    Theo: [['Ace on board. Mine!', 'I love an ace.'], ['Paired board. Fire away!', 'Somebody has trips. Me.'], ['Flush weather!', 'One suit. I have it.'], ['Broadway! My street.', 'Big board, big bets.'], ['Rags. I bet anyway.', 'Small cards, big mouth.']],
    Jun: [['Ace, dude. Classic.', 'Is ace good here?'], ['Double trouble.', 'Same same.'], ['Matching outfits.', 'All one colour, whoa.'], ['Picture cards, nice.', 'So many faces.'], ['Little guys.', 'Low tide, man.']],
    Mika: [['The ace helps the raiser.', 'I expected that ace.'], ['Paired. Be careful.', 'A pair on board. Hm.'], ['Three of a suit. Sigh.', 'I fold to any bet.'], ['Too many big cards.', 'Somebody hit that.'], ['A quiet board.', 'Small cards. Safe.']],
    Dex: [['Ace high: bet small.', 'Range advantage: raiser.'], ['Paired: bet often.', 'Trips are rare. Bet.'], ['Monotone: check more.', 'Flush combos: few.'], ['Broadway: range bet.', 'Top pairs everywhere.'], ['Low: caller\'s board.', 'Low board: slow down.']],
    Rosa: [['An ace for somebody!', 'Ace! How exciting.'], ['A matching pair!', 'Twins on the table.'], ['All one suit, how neat.', 'Like a matching set!'], ['So many fancy cards!', 'Kings and queens, dear.'], ['Teeny tiny cards.', 'Little ones. Sweet.']]
  };
  for (const n in FLOPS) ['ace', 'pair', 'mono', 'high', 'low'].forEach((k, i) => MORE[n][k].push(...FLOPS[n][i]));
  for (const n in MORE) for (const k in MORE[n]) LINES[n][k] = [...(LINES[n][k] || []), ...MORE[n][k]];
  for (const n in LINES) LINES[n].idle.push(...LINES[n].tell.filter(t => t.length < 32));

  // every line of a list is used once before any comes back
  const bag = {};
  // small talk that belongs to the room (any fruit may say it): about a third of the idle lines at these tables
  const ROOMSAY = {
    starter: ['First day? Relax.', 'Nobody bites here.', 'Fold the junk. That is it.'], cash: ['Deep stacks. Careful.', 'A hundred bigs. Room to play.', 'Deep money, slow hands.'],
    short: ['Sixty bigs. A bit tighter.', 'Not deep, not short.', 'Sixty. Three-bets sting.'], c40: ['Forty bigs. No fancy calls.', 'Forty. One raise from all-in.', 'Mind your stack.'], c20: ['Twenty bigs. Shove comes soon.', 'Short stacks, short tempers.', 'Twenty. Open or shove.'],
    alley: ['Keep your voice down.', 'Cash only back here.', 'You saw nothing.'], t100: ['Long way to the money.', 'Day one. Pace yourself.', 'Nobody wins it on day one.'],
    tourney: ['Blinds go up soon.', 'The antes hurt.', 'Steal before the level ends.'], tmid: ['Twenty-five bigs. Getting tight.', 'Middle stages. Stay alive.', 'Re-shove stacks all around.'], t15: ['Fifteen bigs. One move left.', 'Fifteen. No more small raises.', 'The clock is not your friend.'],
    tpush: ['Shove or fold. Simple.', 'Ten bigs. Pray.', 'No small bets here.'], tmain: ['The Main Event. Breathe.', 'Cameras are on.', 'Smile for the stream.'],
    bubble: ['One from the money…', 'Do not bust now.', 'Fold into the cash?'], ftable: ['Final table. Every chip counts.', 'Mind the pay jumps.', 'Ladder up, kid.'],
    flop: ['Check the texture.', 'Who has the range edge?', 'Small bet, big fold?']
  };
  // lines that belong to the seat or the move, whoever sits there (about a third of the time instead of the fruit's own line)
  const SEATSAY = { rUTG: ['Early seat. Real hand.', 'Under the gun. Believe me.'], rHJ: ['Hijack. Still honest.'], rCO: ['Cutoff. Close enough.', 'Late seat, light hand?'], rBTN: ['Button is mine.', 'Stealing. Sorry.', 'Best seat in the house.'],
    rSB: ['Small blind, big plans.', 'Just you and me, big blind.'], cBB: ['My blind. I defend.', 'Not giving it up.', 'Already paid for it.'], fBlind: ['There goes my blind.', 'Take it. This time.'],
    limp: ['Just a peek.', 'Limping in.', 'Cheap flop, please.'], bet: ['I like this board.', 'Your turn to sweat.', 'Betting. Any questions?'] };
  // first, middle and last hand of a run: each in their own voice
  const MILE = { Theo: ['Sit down, kid.', 'Halfway. Still breathing?', 'Last hand. No mercy.'], Jun: ['Welcome, dude.', 'Ten more, man.', 'Last one, dude.'], Mika: ['Do try to keep up.', 'Halfway. Hm.', 'Final hand. Impress me.'],
    Dex: ['New sample. Hand one.', 'Fifty percent complete.', 'Final data point.'], Rosa: ['Hello, dear! Good luck!', 'Halfway, sweetie!', 'Last one! You got this!'] };
  const line = (n, k) => {
    if (SEATSAY[k]) { if (!bag[k] || !bag[k].length) bag[k] = SEATSAY[k].slice().sort(() => Math.random() - .5); return bag[k].pop(); }
    const rs = k === 'idle' && G.T && (ROOMSAY[G.T.id] || (G.T.flop && ROOMSAY.flop));
    if (rs && Math.random() < .34) { if (!bag[G.T.id] || !bag[G.T.id].length) bag[G.T.id] = rs.slice().sort(() => Math.random() - .5); return bag[G.T.id].pop(); }
    const id = n + k, a = LINES[n] && LINES[n][k]; if (!a) return '';
    if (!bag[id] || !bag[id].length) bag[id] = a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    return bag[id].pop();
  };
  let last = 0;
  // p = chance to speak; a bubble stays readable for at least 1.7 s before another one replaces it
  const FACE = { idle: ['yawn', 'lookL', 'lookR', 'nod', 'smug', 'tilt', 'sig', 'sig'], prem: ['sus', 'sus', 'lookL', 'lookR', 'nervous'], ace: ['wow', 'nod', 'smug'], high: ['smug', 'nod'], low: ['shake', 'nod', 'yawn'], reply: ['sus', 'nod', 'smug', 'shake', 'tilt'] };
  function say(g, k, p, v) {
    const now = Date.now(); if (!g || g.hero || g.out || !g.name || Math.random() > p || now - last < 1700) return false;
    const t = line(g.name, k); if (!t) return false;
    last = now; chat(g, t); if (v) voice(g.name, v); if (FACE[k]) setTimeout(() => fire(g.rive, mood(g, FACE[k])), 120);
    setTimeout(() => { const o = any(seated().filter(x => x !== g)); if (o && Date.now() - (stamp.get(o) || 0) > 1400) fire(o.rive, o.x < g.x ? 'lookR' : 'lookL'); }, 380);   // somebody looks over at whoever spoke
    return true;   // the face goes with the line
  }
  // an opponent goes all-in: the camera flies to the face, the room goes dark, one big line
  function jam(g, lab) {
    if (!g || g.hero || g.out) return;
    const k = 340 / g.S, sc = $('#scene'), c = $('#cam'), old = $('#jam'); if (old) old.remove();
    $('#chat').classList.remove('show'); last = Date.now() + 1500; setTimeout(() => fire(g.rive, 'slam'), 80);   // both fists on the table
    c.style.transformOrigin = g.x + 'px ' + g.head + 'px';
    c.style.transform = `translate(${195 - g.x}px,${262 - g.head}px) scale(${k})`; sc.classList.add('jam');
    const dpr = window.devicePixelRatio || 1; try { g.rive && g.rive.resizeDrawingSurfaceToCanvas(dpr * k); } catch (e) {}   // redraw the face sharp at close-up size
    const el = document.createElement('div'); el.id = 'jam';
    el.innerHTML = `<div class="dk"></div><div class="sp"></div><div class="bn"><small>${nick(g.name)} is</small>ALL IN<b>${lab.split(' ').pop()}bb</b></div><div class="ln"></div>`;
    el.querySelector('.ln').textContent = line(g.name, 'jam'); setTimeout(() => fire(g.rive, 'talk2'), 650);
    $('#table').insertBefore(el, $('#hand'));
    later(350, () => voice(g.name, { Theo: 'laugh', Jun: 'gasp', Mika: 'sigh', Dex: 'hmm', Rosa: 'laugh' }[g.name]));
    later(780, () => fire(g.rive, { Theo: 'smug', Jun: 'nervous', Mika: 'wink', Dex: 'nod', Rosa: 'laugh' }[g.name] || 'smug'));   // after the slam, each in their own way
    later(1800, () => cam(null));
    later(1950, () => inHand().forEach((o, i) => o !== g && setTimeout(() => { stamp.set(o, Date.now()); fire(o.rive, mood(o, ['wow', 'nervous', 'sus', 'sink', 'jump'])); }, lag(o))));   // the table jumps
    setTimeout(() => el.classList.add('off'), 1800); setTimeout(() => sc.classList.remove('jam'), 2080);
    setTimeout(() => { el.remove(); try { g.rive && g.rive.resizeDrawingSurfaceToCanvas(dpr); } catch (e) {} }, 2300);
  }
  const inHand = () => GEO.filter(g => !g.hero && !g.out && g.name && !((G.st.acts[posOf(g)] || {}).kind === 'fold'));
  const any = a => a[Math.floor(Math.random() * a.length)];
  const seated = () => GEO.filter(g => !g.hero && !g.out && g.name);

  // two of them trade a line: [who, line, face, who answers, answer, face]
  const DUO = [['Theo', 'Wake up, Avo!', 'slam', 'Jun', 'Five more minutes, man.', 'yawn'], ['Theo', 'Scared money, Grapey?', 'smug', 'Mika', 'Patient money.', 'sus'],
    ['Rosa', 'Smile, Blu!', 'wink', 'Dex', 'Smiling is minus EV.', 'shake'], ['Dex', 'You open too wide, Piney.', 'lean', 'Theo', 'Stop counting me!', 'slam'],
    ['Jun', 'Nice hat, Berry.', 'nod', 'Rosa', 'Those are my leaves, dear.', 'laugh'], ['Mika', 'Too loud, Piney.', 'sus', 'Theo', 'Too quiet, Grapey!', 'laugh'],
    ['Rosa', 'Snack after this, Avo?', 'wave', 'Jun', 'Always, dude.', 'nod'], ['Dex', 'Your tell is showing.', 'lean', 'Mika', 'I have no tells.', 'smug'],
    ['Jun', 'Chill, little dude.', 'shrug', 'Dex', 'I am chill. Statistically.', 'nervous'], ['Mika', 'You call too much, Berry.', 'shake', 'Rosa', 'I just love flops!', 'shrug'],
    ['Theo', 'Who brought the chart kid?', 'laugh', 'Dex', 'The chart brought me.', 'nod'], ['Rosa', 'Grapey, you look sour.', 'lean', 'Mika', 'I am a grape.', 'shrug'],
    ['Theo', 'A toast to my stack!', 'sig', 'Mika', 'It was mine an hour ago.', 'sus'], ['Dex', 'Let me check my notes.', 'sig', 'Rosa', 'Check the flop, dear.', 'laugh'],
    ['Jun', 'Is it lunch yet?', 'sig', 'Theo', 'You just ate, Avo!', 'laugh'], ['Mika', 'Hmph.', 'sig', 'Rosa', 'Was that a tell, Grapey?', 'lean'],
    ['Rosa', 'Deal me something pretty!', 'sig', 'Dex', 'Pretty is not a hand rank.', 'shake'], ['Theo', 'I never fold!', 'cheer', 'Dex', 'That explains your graph.', 'smug'],
    ['Jun', 'What beats a flush again?', 'tilt', 'Mika', 'Paying attention.', 'sus'], ['Rosa', 'Lucky seat today, Piney?', 'wink', 'Theo', 'My seat is always lucky!', 'cheer'],
    ['Dex', 'Nine percent, by the way.', 'tap', 'Jun', 'Of what, little dude?', 'tilt'], ['Mika', 'Hurry up, Avo.', 'tap', 'Jun', 'Good things ripen slowly.', 'nod'],
    ['Theo', 'Blink if you bluff, Blu.', 'lean', 'Dex', 'I blink at a fixed rate.', 'nervous'], ['Rosa', 'Good game, everyone!', 'bow', 'Mika', 'It is hand three.', 'shrug'],
    ['Theo', 'Is my crown straight?', 'wow', 'Rosa', 'Perfect, dear. Spiky.', 'nod'], ['Jun', 'Anyone seen my pit?', 'lookL', 'Dex', 'It is in your middle.', 'tap'],
    ['Mika', 'One of me fell off.', 'cry', 'Theo', 'You have spares, Grapey!', 'laugh'], ['Dex', 'My leaf is my antenna.', 'wow', 'Jun', 'For what, little dude?', 'tilt'],
    ['Rosa', 'I counted my seeds again.', 'cheer', 'Mika', 'Count your chips.', 'sus'], ['Theo', 'Sweet inside, you know.', 'wink', 'Mika', 'Prove it. Fold once.', 'smug'],
    ['Jun', 'I peaked on Tuesday.', 'yawn', 'Rosa', 'You are still lovely, Avo.', 'wave'], ['Dex', 'Blueberries are superfood.', 'smug', 'Theo', 'Super small food!', 'laugh'],
    ['Mika', 'Wine comes from me.', 'smug', 'Jun', 'Guac comes from me, man.', 'nod'], ['Rosa', 'Who wants shortcake?', 'wave', 'Dex', 'That is self-harm, Berry.', 'nervous'],
    ['Theo', 'Pizza night after this?', 'cheer', 'Mika', 'You do not belong on it.', 'shake'], ['Jun', 'Toast night after this?', 'nod', 'Theo', 'You are obsessed, Avo.', 'shrug']];
  const VO = { laugh: 'laugh', slam: 'grunt', shake: 'sigh', yawn: 'sigh', wave: 'gasp', wink: 'laugh' };   // the little voice that goes with a face
  let duoBag = [];
  function duo(n) {
    const S = seated(), by = x => S.find(g => g.name === x), now = Date.now(); if (now - last < 1700) return false;
    if (!duoBag.length) duoBag = DUO.slice().sort(() => Math.random() - .5);
    const i = duoBag.findIndex(d => by(d[0]) && by(d[3])); if (i < 0) return false;
    const d = duoBag.splice(i, 1)[0], a = by(d[0]), b = by(d[3]), live = () => G.st.deal === n && G.st.pick < 0 && !$('#table').classList.contains('hidden');
    last = now + 1900; chat(a, d[1]); voice(a.name, VO[d[2]] || 'hmm'); stamp.set(a, now); stamp.set(b, now + 2000); fire(a.rive, d[2]); setTimeout(() => live() && fire(b.rive, b.x < a.x ? 'lookR' : 'lookL'), 350);
    later(1900, () => { if (!live()) return; last = Date.now(); chat(b, d[4]); voice(b.name, VO[d[5]] || 'hmm'); fire(b.rive, d[5]); setTimeout(() => live() && fire(a.rive, a.x < b.x ? 'lookR' : 'lookL'), 350); });
    return true;
  }
  // each fruit leans towards its own moves (weight 1 when not listed): Theo is loud, Jun sleepy and kind, Mika proud, Dex jumpy, Rosa soft-hearted
  const TASTE = { Theo: { cheer: 2, jump: 1.5, tilt: 0.4, tap: 3, lean: 1.5, sink: 0.2, shrug: 0.6, wink: 1.5, laugh: 2.5, slam: 3, smug: 2, cry: 0.2, nervous: 0.3, doze: 0.3, nod: 0.5 }, Jun: { tilt: 2, jump: 0.3, shrug: 3, tap: 0.2, lean: 0.4, sus: 0.4, yawn: 3, doze: 4, nod: 2.5, laugh: 0.6, slam: 0.1, smug: 0.4, shake: 0.5 },
    Mika: { tilt: 1.5, cheer: 0.3, jump: 0.2, lean: 2.5, tap: 1.5, shrug: 0.5, sink: 0.3, sus: 3, smug: 3, shake: 2.5, nod: 1.5, laugh: 0.4, cry: 0.3, doze: 0.2, yawn: 0.5, wow: 0.6 }, Dex: { jump: 2.5, tilt: 2, cheer: 0.6, sink: 3, lean: 2, tap: 0.6, sus: 2, nervous: 3, wow: 2, nod: 1.5, slam: 0.2, laugh: 0.5, smug: 0.6 }, Rosa: { cheer: 3, jump: 1.5, shrug: 1.5, sink: 1.5, tap: 0.3, wink: 2.5, sus: 0.5, laugh: 2, cry: 3, wow: 1.5, slam: 0.1, smug: 0.5, shake: 0.4 } };
  const w = (g, m) => (TASTE[g.name] || {})[m] || 1;
  const mood = (g, ms) => { let r = Math.random() * ms.reduce((a, m) => a + w(g, m), 0); return ms.find(m => (r -= w(g, m)) < 0) || ms[0]; };   // one of ms, by this fruit's taste
  const fan = (gs, m) => { let r = Math.random() * gs.reduce((a, g) => a + w(g, m), 0); return gs.find(g => (r -= w(g, m)) < 0) || gs[0]; };   // the seat most likely to do m
  const LAG = { Theo: 0, Rosa: 70, Dex: 130, Mika: 240, Jun: 460 }, lag = o => (LAG[o.name] === undefined ? 120 : LAG[o.name]) + Math.random() * 60;   // reaction time in ms: nobody moves on the same frame
  const stamp = new WeakMap();   // when a seat last started a move of its own, so a glance does not cut it short
  window.BC_TALK = {
    watch(g) {   // somebody starts thinking (g, or you when g is null): the others still in the hand glance over
      const now = Date.now(), x = g ? g.x : 195; if (g) stamp.set(g, now + 600);
      inHand().forEach(o => { if (o !== g && now - (stamp.get(o) || 0) > 1400) { const t = g && Math.random() < 0.12 * w(o, 'sus') ? 'sus' : g && Math.random() < 0.08 * w(o, 'lean') ? 'lean' : o.x < x ? 'lookR' : 'lookL', n = G.st.deal; setTimeout(() => G.st.deal === n && !o.out && fire(o.rive, t), lag(o) * .7); } });   // now and then a doubtful squint instead
    },
    act(g, kind, lab) {
      stamp.set(g, Date.now());
      const loud = g.name === 'Theo' || g.name === 'Rosa' ? 0.15 : 0;
      const then = t => setTimeout(() => g.out && t !== 'shake' || fire(g.rive, t), 80);   // after the move app.js starts
      const pos = posOf(g), sk = lab === 'Bet' ? 'bet' : /^Limp/.test(lab) ? 'limp' : kind === 'raise' && !/3-bet|4-bet|5-bet/.test(lab) && !Object.values(G.st.acts).some(a => a && a !== G.st.acts[pos] && a.kind === 'raise') ? 'r' + pos : kind === 'call' && pos === 'BB' ? 'cBB' : kind === 'fold' && /B$/.test(pos) ? 'fBlind' : '';
      const K = k => SEATSAY[sk] && Math.random() < .35 ? sk : k;   // the seat speaks now and then
      if (kind === 'fold') { if (Math.random() < 0.25 * w(g, 'shake')) setTimeout(() => fire(g.rive, 'shake'), 80); return say(g, K('fold'), g.name === 'Mika' ? 0.35 : 0.14, g.name === 'Mika' ? 'sigh' : ''); }
      if (kind === 'jam') return jam(g, lab);
      if (/^Check/.test(lab)) { then(Math.random() < 0.2 * w(g, 'shrug') ? 'shrug' : 'nod'); return say(g, 'check', 0.4); }
      if (kind === 'call') { then('nod'); return say(g, K('call'), 0.5 + loud); }
      const reply = ok => { const n = G.st.deal, t0 = last; if (ok) later(1900, () => { if (G.st.deal === n && last === t0) say(any(inHand().filter(o => o !== g)), 'reply', 0.4); }); return ok; };   // somebody answers the raise
      if (!/3-bet|4-bet/.test(lab)) return reply(say(g, K('raise'), 0.45 + loud));
      const n = G.st.deal; later(1250, () => { if (G.st.deal === n && !g.out) fire(g.rive, mood(g, ['smug', 'wink'])); });   // pleased with the big raise
      return reply(say(g, 'big', 0.7 + loud));
    },
    board(b) {   // b = 'AhKd4c'
      const c = b.match(/../g), r = c.map(x => x[0]), s = new Set(c.map(x => x[1])).size;
      const k = s === 1 ? 'mono' : new Set(r).size < 3 ? 'pair' : r.includes('A') ? 'ace' : r.filter(x => 'KQJT'.includes(x)).length > 1 ? 'high' : r.every(x => '23456789'.includes(x)) ? 'low' : '';
      const g = any(inHand()); if (!g) return;
      if (!k) { setTimeout(() => fire(g.rive, mood(g, ['lookL', 'lookR', 'nod'])), 200); return; }   // a plain board still gets a glance
      const said = say(g, k, 0.6), f = { mono: ['wow', 'nervous', 'jump'], pair: ['wow', 'sus', 'tilt'], ace: ['smug', 'nervous', 'nod'], high: ['smug', 'nod', 'sus'], low: ['shake', 'yawn', 'lookL'] }[k];
      if (said ? k === 'mono' || k === 'pair' : true) setTimeout(() => fire(g.rive, said ? 'wow' : mood(g, f)), said ? 0 : 200);   // every flop shows on the face of whoever is still in, line or no line
    },
    nosy() {   // you lift your cards: now and then the seat beside you leans over for a look
      const g = GEO.find(o => !o.hero && !o.out && o.name && o.x < 60) , h = GEO.find(o => !o.hero && !o.out && o.name && o.x > 330), o = Math.random() < .5 ? g || h : h || g;
      if (!o || Math.random() > .22 * w(o, 'lean') || Date.now() - last < 1700) return;
      stamp.set(o, Date.now()); fire(o.rive, 'lean'); if (Math.random() < .6) { last = Date.now(); chat(o, { Theo: 'Show me those!', Jun: 'Anything good, dude?', Mika: 'Hm. You blinked.', Dex: 'Estimating your range…', Rosa: 'Ooh, what did you get?' }[o.name]); }
    },
    turn() {   // your turn: somebody gets impatient
      const n = G.st.deal, idle = () => { if (G.st.deal === n && G.st.pick < 0 && !$('#table').classList.contains('hidden')) { if (Math.random() < .3 && duo(n)) return; say(any(seated()), 'idle', 1); } };
      const mi = G.st.runN === 0 ? 0 : G.st.runN === RUN / 2 ? 1 : G.st.runN === RUN - 1 ? 2 : -1;
      if (mi >= 0) later(2400, () => { const g = any(seated()); if (g && MILE[g.name] && G.st.deal === n && G.st.pick < 0 && Date.now() - last > 1700 && !$('#table').classList.contains('hidden')) { last = Date.now(); chat(g, MILE[g.name][mi]); voice(g.name, 'tell'); fire(g.rive, ['wave', 'nod', 'lean'][mi]); } });
      later(3400 + Math.random() * 2600, () => { const g = any(seated()); if (g && Math.random() < .45 && G.st.deal === n && G.st.pick < 0 && Date.now() - (stamp.get(g) || 0) > 1400 && !$('#table').classList.contains('hidden')) fire(g.rive, 'sig'); });   // somebody does their own little thing (a sip, a look at the notes, a huff)
      BC_TALK.watch(null); later(8000, idle); later(19000, idle);
      later(5200, () => { const g = fan(inHand(), 'tap'); if (g && Math.random() < 0.5 && G.st.deal === n && G.st.pick < 0 && !$('#table').classList.contains('hidden')) fire(g.rive, 'tap'); });   // fingers drum while you think
      later(24000, () => { const g = fan(seated(), 'doze'); if (g && G.st.deal === n && G.st.pick < 0 && !$('#table').classList.contains('hidden')) fire(g.rive, 'doze'); });   // somebody nods off
      later(13500, () => { const g = fan(inHand(), 'yawn'); if (g && G.st.deal === n && G.st.pick < 0 && !$('#table').classList.contains('hidden')) fire(g.rive, 'yawn'); });   // and somebody yawns
    },
    shove(soft, all) {   // your all-in: everybody still in the hand reacts, each at their own speed; a 3-bet or 4-bet: only whoever you raised looks up
      const L = soft && !all ? inHand().filter(o => posOf(o) === G.st.last) : inHand();
      L.forEach(o => setTimeout(() => { stamp.set(o, Date.now()); fire(o.rive, mood(o, soft ? ['sus', 'lean', 'tilt', 'nervous'] : ['wow', 'nervous', 'lean', 'sus'])); }, 60 + lag(o))); },
    react(v, f, who) {
      const hot = G.st.streak, good = v === 'good';
      if (good && hot && hot % 5 === 0) { later(500, () => { if (say(who, 'streak', 1, 'gasp')) fire(who.rive, 'wow'); inHand().forEach((o, i) => o !== who && setTimeout(() => { stamp.set(o, Date.now()); fire(o.rive, mood(o, ['wow', 'sus', 'nervous', 'tilt'])); }, 150 + lag(o))); }); return; }   // five in a row: the whole table notices
      const riv = who && typeof rival === 'function' && rival() === who.name;   // your rival always answers, and bigger
      if (riv && v !== 'mix') { later(500, () => { say(who, good ? 'wow' : 'laugh', 1, good ? 'gasp' : 'laugh'); stamp.set(who, Date.now()); fire(who.rive, good ? mood(who, ['slam', 'cry', 'sink']) : mood(who, ['cheer', 'laugh', 'smug'])); }); return; }
      const p = v === 'bad' ? 0.75 : good ? (Math.max(...f) < 90 ? 0.6 : 0.3) : 0;
      if (p) later(500, () => { if (say(who, good ? 'wow' : 'laugh', p, good ? 'gasp' : 'laugh')) fire(who.rive, good ? (Math.max(...f) < 90 ? 'wow' : mood(who, hot >= 4 ? ['cry', 'wrong', 'slam', 'sink'] : ['wrong', 'nod', 'slam', 'shrug'])) : mood(who, ['smug', 'correct', 'laugh', 'cheer'])); });
      else if (good && hot >= 3 && who && Math.random() < 0.4) later(500, () => fire(who.rive, 'nervous'));   // you are on a roll
    }
  };

  // ---------- premium hands: AA KK QQ JJ AK ----------
  const NAME = { AA: 'Pocket aces', KK: 'Pocket kings', QQ: 'Pocket queens', JJ: 'Pocket jacks', AKs: 'Ace-king suited', AKo: 'Ace-king' };
  const css = document.createElement('style'); css.textContent = `
#prem{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden;animation:pmOut .35s 2s ease-in both}
#prem .dk{position:absolute;inset:0;background:radial-gradient(circle at 50% 640px,rgba(27,26,23,0) 110px,rgba(27,26,23,.72) 330px);animation:pmIn .2s both}
#prem .ry{position:absolute;left:-205px;top:240px;width:800px;height:800px;border-radius:50%;background:repeating-conic-gradient(rgba(255,208,74,.85) 0 9deg,rgba(255,208,74,0) 9deg 22.5deg);-webkit-mask:radial-gradient(circle,#000 70px,transparent 380px);mask:radial-gradient(circle,#000 70px,transparent 380px);animation:pmIn .25s both,pmSpin 14s linear infinite}
#prem .bn{position:absolute;left:50%;top:468px;transform:translate(-50%,-50%) rotate(-3deg);white-space:nowrap;padding:4px 22px 7px;border:3px solid #1B1A17;border-radius:16px;background:#FFD04A;color:#1B1A17;box-shadow:4px 4px 0 #1B1A17;font:700 38px/1 'Caveat',cursive;animation:pmPop .45s cubic-bezier(.2,1.7,.4,1) both}
#prem.top .bn{background:#FF5A36;color:#FFFDF8;font-size:46px}
#prem i{position:absolute;left:195px;top:640px;width:24px;height:24px;margin:-12px;font:700 26px/24px system-ui;text-align:center;color:#FFD04A;-webkit-text-stroke:1.5px #1B1A17;animation:pmFly var(--d) var(--w) cubic-bezier(.15,.7,.5,1) both}
#premRv{position:absolute;left:262px;top:352px;width:118px;height:118px;z-index:4;pointer-events:none;opacity:0}
#premRv.on{animation:pmPeach 2.45s cubic-bezier(.2,1.5,.4,1) both}
@keyframes pmPeach{0%{opacity:0;transform:translateY(70px)}12%,86%{opacity:1;transform:none}100%{opacity:0;transform:translateY(50px)}}
#hand{z-index:5}#acts{z-index:10}
#hand.prem .card{animation:tremble .08s linear 8;box-shadow:0 0 0 4px #FFD04A,0 0 30px 10px rgba(255,208,74,.95);overflow:hidden}
#hand.prem .card::after{content:'';position:absolute;inset:-30%;background:linear-gradient(105deg,transparent 42%,rgba(255,208,74,.75) 50%,transparent 58%);animation:pmShine 1.6s .3s ease-in-out 2 both}
#jam{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden;transition:opacity .3s}#jam.off{opacity:0}
#jam .dk{position:absolute;inset:0;background:radial-gradient(circle at 195px 322px,rgba(27,26,23,0) 135px,rgba(27,26,23,.85) 300px);animation:pmIn .25s both}
#jam .sp{position:absolute;left:-305px;top:-178px;width:1000px;height:1000px;background:repeating-conic-gradient(from 3deg,rgba(255,253,248,.8) 0 1.6deg,transparent 1.6deg 7deg,rgba(255,90,54,.8) 7deg 9deg,transparent 9deg 15deg);-webkit-mask:radial-gradient(circle,transparent 185px,#000 330px);mask:radial-gradient(circle,transparent 185px,#000 330px);animation:pmIn .2s both,jmSp .24s steps(2) infinite}
#jam .bn{position:absolute;left:50%;top:128px;transform:translate(-50%,-50%) rotate(-4deg);display:flex;align-items:center;gap:10px;white-space:nowrap;padding:6px 18px;border:4px solid #1B1A17;border-radius:16px;background:#FF5A36;color:#FFFDF8;font:700 40px/1 'Space Grotesk',system-ui;box-shadow:5px 5px 0 #1B1A17;animation:jmBn .4s .12s cubic-bezier(.2,1.7,.4,1) both}
#jam .bn small{font:700 25px/1 'Caveat',cursive}#jam .bn b{font-size:22px;padding:4px 9px;border:3px solid #1B1A17;border-radius:10px;background:#FFD04A;color:#1B1A17}
#jam .ln{position:absolute;left:50%;top:500px;transform:translateX(-50%);width:max-content;max-width:330px;padding:8px 20px 10px;border:4px solid #1B1A17;border-radius:22px;background:#FFFDF8;color:#1B1A17;font:700 32px/1.05 'Caveat',cursive;text-align:center;text-wrap:balance;box-shadow:4px 4px 0 #1B1A17;animation:jmLn .35s .4s cubic-bezier(.2,1.7,.4,1) both}
#jam .ln::before{content:'';position:absolute;left:50%;top:-20px;margin-left:-12px;border:12px solid transparent;border-top:0;border-bottom:18px solid #1B1A17}
#scene.jam #cam{transition:transform .32s cubic-bezier(.3,1.25,.5,1)}#scene.jam #tagsLayer,#scene.jam #bets{opacity:0}
#table:has(#scene.jam) #prompt{visibility:hidden}
@keyframes jmSp{to{transform:rotate(7.5deg)}}@keyframes jmBn{from{opacity:0;transform:translate(-50%,-50%) rotate(-4deg) scale(2.4)}}@keyframes jmLn{from{opacity:0;transform:translateX(-50%) scale(.3)}}
@keyframes pmIn{from{opacity:0}}@keyframes pmOut{to{opacity:0}}@keyframes pmSpin{to{transform:rotate(360deg)}}
@keyframes pmPop{from{opacity:0;transform:translate(-50%,-50%) rotate(-3deg) scale(.2)}}
@keyframes pmFly{0%{opacity:0;transform:scale(.3)}15%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1.1)}}
@keyframes pmShine{from{transform:translateX(-90%)}to{transform:translateX(90%)}}
@media (prefers-reduced-motion:reduce){#jam .sp{animation:none}#jam .bn,#jam .ln{animation:pmIn .2s both}#prem .ry,#prem .bn{animation:none}#premRv.on{animation:none;opacity:1}#prem i{display:none}#hand.prem .card,#hand.prem .card::after{animation:none}#hand.prem .card::after{display:none}}`;
  document.head.appendChild(css);
  window.premium = function () {
    const h = G.q.h, top = h === 'AA' || h === 'KK', old = $('#prem'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'prem'; if (top) el.className = 'top';
    const N = top ? 26 : 16;
    el.innerHTML = `<div class="dk"></div><div class="ry"></div>${Array.from({ length: N }, (_, i) => {
      const a = Math.PI * (1.05 + 0.9 * i / (N - 1)), r = 190 + (i * 67) % 190;
      return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * 1.25)}px;--r:${(i * 97) % 360 - 180}deg;--d:${(1 + (i % 4) * .18).toFixed(2)}s;--w:${((i % 5) * .06).toFixed(2)}s">${'♠♥♣♦★'[i % 5]}</i>`;
    }).join('')}<div class="bn">${NAME[h] || h}!</div>`;
    $('#table').insertBefore(el, $('#hand')); $('#hand').classList.add('prem');
    // your peach pops up beside the banner: eyes wide for aces and kings, a sly grin for the rest
    let pc = $('#premRv'); if (!pc) { pc = document.createElement('canvas'); pc.id = 'premRv'; $('#table').insertBefore(pc, $('#hand')); }
    pc.classList.remove('on'); void pc.offsetWidth; pc.classList.add('on');
    reactRv('premRv', 'F_Hero', top ? 'wow' : 'smug'); const pr = REACT.premRv;
    pr.then(r => r && r.play()); if (top) later(1150, () => pr.then(r => r && fire(r, 'laugh')));
    setTimeout(() => { pc.classList.remove('on'); pr.then(r => r && r.pause()); }, 2500);
    punch(top ? 2 : 1); sfx('unlock'); if (top) later(250, () => sfx('coin')); buzz([35, 45, 35, 45, 35, 45, 180]);
    setTimeout(() => el.remove(), 2400);
    later(1300, () => { if (G.st.pick < 0) say(any(seated()), 'prem', 0.8); });
  };
  // poke a fruit: tap one at the table and it answers in its own way (nothing else changes)
  const POKE = { Theo: [['Hands off, kid!', 'slam'], ['Hey! Prickly!', 'sus'], ['Want a fight?', 'laugh'], ['Mind the crown!', 'jump'], ['You poke, I raise.', 'smug'], ['Ha! Again!', 'cheer']], Jun: [['Whoa, dude.', 'tilt'], ['That tickles, man.', 'laugh'], ['Easy on the pit.', 'shrug'], ['Mmm? I was napping.', 'yawn'], ['Still ripe, dude.', 'nod'], ['Gentle, man. I bruise.', 'wow']],
    Mika: [['Do not touch.', 'shake'], ['Excuse you.', 'sus'], ['I bruise easily.', 'bow'], ['You will pop one.', 'wow'], ['Count them. All there?', 'lean'], ['Hmph. Sour hands.', 'sus']], Dex: [['Personal space!', 'jump'], ['Contact logged.', 'nervous'], ['Please stop.', 'sink'], ['My leaf! Careful!', 'wow'], ['Poke rate: too high.', 'tap'], ['That is not in my notes.', 'tilt']],
    Rosa: [['Oh! Hello, dear!', 'wave'], ['Hee hee!', 'laugh'], ['Careful, sweetie.', 'wink'], ['Mind my seeds, dear!', 'jump'], ['Are you hungry, honey?', 'lean'], ['Oh, you little rascal!', 'cheer']] };
  let pokeAt = 0, pokeN = 0;
  $('#scene').addEventListener('click', e => {
    const c = $('#cam'), rc = c.getBoundingClientRect(), now = Date.now(); if (!rc.width || now - pokeAt < 900 || $('#scene').classList.contains('jam')) return;
    const x = (e.clientX - rc.left) / rc.width * c.offsetWidth, y = (e.clientY - rc.top) / rc.height * c.offsetHeight;
    const g = GEO.find(o => !o.hero && o.name && o.rive && POKE[o.name] && Math.abs(x - o.x) < o.S * .3 && y > o.head - o.S * .1 && y < o.head + o.S * .5); if (!g) return;
    const k = POKE[g.name][pokeN++ % POKE[g.name].length]; pokeAt = now; last = now; stamp.set(g, now); chat(g, k[0]); voice(g.name, VO[k[1]] || 'hmm'); fire(g.rive, k[1]); buzz(8);
  });
})();
