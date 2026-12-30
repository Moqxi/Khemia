// Languages. The page is written in English; this swaps every piece of text for the chosen language as it appears.
// Translations live in lang/<code>.json: "ui" maps English text to its translation, with {} for the parts that change, and "names" holds the game's own official names.
(function () {
const LANGS = [['en', 'English', 'en-US'], ['es', 'Español', 'es-419'], ['pt', 'Português', 'pt-BR'], ['fr', 'Français', 'fr-FR'], ['de', 'Deutsch', 'de-DE'], ['ru', 'Русский', 'ru-RU'], ['ja', '日本語', 'ja-JP'], ['ko', '한국어', 'ko-KR'], ['zh', '简体中文', 'zh-CN']];
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, has = c => LANGS.some(l => l[0] === c);
// a new visitor gets their browser's language; someone who already uses Khemia keeps English until they choose
let code = get('khemia.lang'); if (!has(code)) { code = 'en'; let old = false; try { old = !!localStorage.getItem('khemia.slots'); } catch { } if (!old) for (const l of navigator.languages || [navigator.language || 'en']) { const c = String(l).toLowerCase().split('-')[0]; if (has(c)) { code = c; break; } } }
const I = window.I18N = { LANGS, code, loc: LANGS.find(l => l[0] === code)[2], names: null, miss: new Set(), tr, t: s => tr(s) ?? s, set(c) { try { localStorage.setItem('khemia.lang', JSON.stringify(c)); } catch { } location.reload(); } };
document.documentElement.lang = code; let ui = {}, pats = []; const memo = new Map(), done = new WeakMap(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = s => s.replace(/[ \n\r\t]+/g, ' ').trim();
const SENT = /.+?[.!?…](?= +[\p{Lu}\d]|$)|.+$/gu, glue = code === 'ja' || code === 'zh' ? '' : ' ';
// "1 personajes" reads wrong, so a lone 1 takes the singular
const ONE = { es: [/(^|[^\d.,])1 (personaje|arma|artefacto|día|clear|cuenta)s(?=[^\p{L}]|$)/gu, '$11 $2'], pt: [/(^|[^\d.,])1 (?:(personage)ns|(arma|artefato|dia|vitória|conta)s)(?=[^\p{L}]|$)/gu, (_, a, p, w) => a + '1 ' + (p ? 'personagem' : w)], fr: [/(^|[^\d.,])1 (personnage|arme|artéfact|jour|victoire|compte)s(?=[^\p{L}]|$)/gu, '$11 $2'], de: [/(^|[^\d.,])1 (Figur|Waff|Artefakt|Tag|Sieg)(en|e)(?=[^\p{L}]|$)/gu, (_, a, w) => a + '1 ' + (w === 'Waff' ? 'Waffe' : w)] }[code];
function find(k) {                           // a whole string or a pattern
  if (k in ui) return ui[k]; if (k + '.' in ui) return ui[k + '.'].replace(/[.。]$/, ''); if (k.endsWith('.') && k.slice(0, -1) in ui) return ui[k.slice(0, -1)] + (glue ? '.' : '。');
  for (const [re, to] of pats) { const m = re.exec(k); if (!m) continue; let i = 0; return to.replace(/\{(\d?)\}/g, (_, n) => { const v = m[1 + (n === '' ? i++ : +n)]; return tr(v, 1) ?? v; }).replace(/\.\.$/, '.').replace(...(ONE || ['', ''])); } return null;
}
function tr(s, part) {                       // the translation, or null when there is none
  if (code === 'en') return null; const k = norm(s); if (!k || !/\p{L}/u.test(k)) return null; if (memo.has(k)) return memo.get(k); let out = find(k);
  if (out === null) { const l = k.match(SENT) || []; if (l.length > 1) { let n = 0; const r = l.map(x => { const q = x.trim(), t = find(q); if (t === null) { I.miss.add(q); return q; } n++; return t; }); if (n) out = r.join(glue); } }
  if (out === null && !part) I.miss.add(k); if (memo.size > 9000) memo.clear(); memo.set(k, out); return out;
}
const ATTR = ['title', 'aria-label', 'placeholder'], SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);
function text(n) { const v = n.nodeValue; if (done.get(n) === v) return; const t = tr(v); if (t !== null) { const a = /^\s*/.exec(v)[0], b = /\s*$/.exec(v)[0], r = a + t + b; done.set(n, r); if (r !== v) n.nodeValue = r; } }
function attrs(e) { for (const a of ATTR) { const v = e.getAttribute && e.getAttribute(a); if (!v) continue; const k = done.get(e) || {}; if (k[a] === v) continue; const t = tr(v); if (t !== null) { k[a] = t; done.set(e, k); if (t !== v) e.setAttribute(a, t); } } }
function walk(root) {
  if (root.nodeType === 3) { if (root.parentNode && !SKIP.has(root.parentNode.nodeName) && !root.parentNode.closest('[data-raw]')) text(root); return; } if (root.nodeType !== 1 || SKIP.has(root.nodeName) && root.nodeName !== 'TEXTAREA' || root.closest('[data-raw]')) return;
  const w = document.createTreeWalker(root, 5, n => n.nodeType === 1 ? SKIP.has(n.nodeName) || n.hasAttribute('data-raw') ? 2 : 1 : 1); for (let n = root; n; n = w.nextNode()) { if (n.nodeType === 3) text(n); else { if (n.dataset && n.dataset.t && ui['@' + n.dataset.t] && !n.dataset.td) { n.dataset.td = 1; parts(n, ui['@' + n.dataset.t]); } attrs(n); } }
}
function parts(n, html) {                    // a sentence with links or bold words in it: the page's own elements, in the order the translation wants
  const t = document.createElement('template'), old = [...n.children]; t.innerHTML = html; for (const e of [...t.content.children]) { const i = old.findIndex(x => x.nodeName === e.nodeName); if (i < 0) continue; const o = old.splice(i, 1)[0]; o.textContent = e.textContent; for (const c of [o, ...o.childNodes]) done.set(c, c.nodeValue); e.replaceWith(o); } n.replaceChildren(...t.content.childNodes); for (const c of n.childNodes) done.set(c, c.nodeValue);
}
function start() {
  const o = new MutationObserver(l => { for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') walk(m.target); else attrs(m.target); } }); walk(document.body); o.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
}
// {#} is a number and {} is anything; counted words match with and without their s
const NUM = '([\\d.,\\u00a0\\u202f%]*\\d%?)', toRe = q => new RegExp('^' + q.split(/(\{#?\})/).map(x => x === '{#}' ? NUM : x === '{}' ? '((?:(?![.!?…] ).)+?)' : esc(x).replace(/\b(clear|character|artifact|weapon|day|other|five-star|wishe)s\b/g, '$1s?').replace('still need ', 'still needs? ').replace('already fit ', 'already fits? ').replace('need artifacts', 'needs? artifacts?')).join('') + '$', 'u');
function load(d) { ui = Object.create(null); pats = []; for (const k in d.ui) { const q = norm(k); if (q[0] !== '@' && /\{#?\}/.test(q)) pats.push([toRe(q), d.ui[k].replace(/\{#\}/g, '{}'), q.replace(/\{\}/g, '').length]); else ui[q] = d.ui[k]; } pats.sort((a, b) => b[2] - a[2]); I.names = d.names; memo.clear(); }
// no flash of English while the language loads
if (code !== 'en') { const q = document.documentElement.style, show = () => { q.opacity = ''; }; q.opacity = '0'; setTimeout(show, 2500); I.show = show; }
I.ready = code === 'en' ? Promise.resolve() : (window.KLANG ? Promise.resolve(window.KLANG[code]) : fetch(`lang/${code}.json?v=18`).then(r => { if (!r.ok) throw 0; return r.json(); })).then(d => { load(d); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); }).catch(() => { }).then(() => { if (I.show) I.show(); });
I.load = load;
})();
