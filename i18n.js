'use strict';
// Language: Korean by default (Settings switches to English). English is written in the code; other languages are a dictionary (lang/<code>.js) applied to text as it appears.
// Exact text -> I18N.d, templated text -> I18N.p ([regex, replacement]), then phrase rules I18N.f (global [regex, replacement]) for English left inside any string. Data files get a <name>.<code>.json overlay (see loadData).
const LANG = (() => { try { return JSON.parse(localStorage.getItem('ppals') || '{}').lang || 'ko'; } catch (e) { return 'ko'; } })();
const I18N = { d: {}, p: [], f: [] };
if (LANG !== 'en') { document.documentElement.lang = LANG; document.write('<script src="lang/' + LANG + '.js"><\/script>'); }
const EN = /[A-Za-z]{3}/;
function frag(s) { if (EN.test(s)) for (const [re, r] of I18N.f) s = s.replace(re, r); return s; }
function L(s) {
  if (LANG === 'en' || typeof s !== 'string') return s;
  const k = s.trim(); if (!k) return s;
  const v = I18N.d[k]; if (v !== undefined) return k === s ? v : s.replace(k, v);
  for (const [re, r] of I18N.p) if (re.test(k)) { const out = frag(k.replace(re, r)); return k === s ? out : s.replace(k, out); }
  const out = frag(k); return out === k ? s : k === s ? out : s.replace(k, out);
}
if (LANG !== 'en') {
  const SKIP = { SCRIPT: 1, STYLE: 1, CANVAS: 1 };
  const tx = n => { const v = n.nodeValue, w = L(v); if (w !== v) n.nodeValue = w; };
  const walk = r => {
    if (r.nodeType === 3) return tx(r);
    if (r.nodeType !== 1 || SKIP[r.nodeName]) return;
    const it = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) tx(n);
  };
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') tx(m.target); else m.addedNodes.forEach(walk); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
}
