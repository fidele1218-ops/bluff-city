'use strict';
// Language: Korean by default (Settings switches to English). English is written in the code; other languages are a dictionary (lang/<code>.js) applied to text as it appears.
// Exact text -> I18N.d, templated text -> I18N.p ([regex, replacement]). Data files get a <name>.<code>.json overlay (see loadData).
const LANG = (() => { try { return JSON.parse(localStorage.getItem('ppals') || '{}').lang || 'ko'; } catch (e) { return 'ko'; } })();
const I18N = { d: {}, p: [] };
if (LANG !== 'en') { document.documentElement.lang = LANG; document.write('<script src="lang/' + LANG + '.js"><\/script>'); }
function L(s) {
  if (LANG === 'en' || typeof s !== 'string') return s;
  const k = s.trim(); if (!k) return s;
  const v = I18N.d[k]; if (v !== undefined) return k === s ? v : s.replace(k, v);
  for (const [re, r] of I18N.p) if (re.test(k)) { const out = k.replace(re, r); return k === s ? out : s.replace(k, out); }
  return s;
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
