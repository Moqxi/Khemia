// Turns a list of upgrades into materials, and the materials into a day-by-day resin plan.
(function (root) {
const TALENT = [[3, 6], [2, 3], [4, 4], [6, 6], [9, 9], [4, 4, 1], [6, 6, 1], [12, 9, 2], [16, 12, 2]], TIER = [0, 1, 1, 1, 1, 2, 2, 2, 2], TMORA = [12500, 17500, 25000, 30000, 37500, 120000, 260000, 450000, 700000];
// character ascension 1 to 6: gem tier and count, boss drops, specialties, common drop tier and count, Mora
const ASC = [[0, 1, 0, 3, 0, 3, 20000], [1, 3, 2, 10, 0, 15, 40000], [1, 6, 4, 20, 1, 12, 60000], [2, 3, 8, 30, 1, 18, 80000], [2, 6, 12, 45, 2, 12, 100000], [3, 6, 20, 60, 2, 24, 120000]];
const FT = [0, 1, 1, 2, 2, 3], ET = [0, 0, 1, 1, 2, 2], FORGE = { 5: [[5, 5, 3], [5, 18, 12], [9, 9, 9], [5, 18, 14], [9, 14, 9], [6, 27, 18]], 4: [[3, 3, 2], [3, 12, 8], [6, 6, 6], [3, 12, 9], [6, 9, 6], [4, 18, 12]], 3: [[2, 2, 1], [2, 8, 5], [4, 4, 4], [2, 8, 6], [4, 6, 4], [3, 12, 8]] };
const FMORA = { 5: [10000, 20000, 30000, 45000, 55000, 65000], 4: [5000, 15000, 20000, 30000, 35000, 45000], 3: [5000, 10000, 15000, 20000, 25000, 30000] };
const EXP = [[1, 20, 120175], [20, 40, 578325], [40, 50, 579100], [50, 60, 854125], [60, 70, 1195925], [70, 80, 1611875], [80, 90, 3423125]], CAP = [20, 40, 50, 60, 70, 80, 90], ascOf = l => l > 80 ? 6 : l > 70 ? 5 : l > 60 ? 4 : l > 50 ? 3 : l > 40 ? 2 : l > 20 ? 1 : 0;
// what 20 resin brings on average at the top level, counted in the lowest tier; a world boss costs 40 and a weekly one 30, then 60 after the third
const BOOK = 10.12, ORE = 17, BOSS = 2.55, WEEK = 2.4, MORA = 60000, WIT = 122500;
const add = (o, k, n) => { if (n) o[k] = (o[k] || 0) + n; };
// materials for one upgrade. c: the character now, w: the weapon now
function needs(s, M, c = {}, w = {}) {
  const m = { i: {}, mora: 0, exp: 0, art: 0 }, id = M.C[s.who] || [];
  if (s.type === 'talent') for (let l = s.from; l < s.to; l++) { const q = l - 1, [b, mob, wk] = TALENT[q], base = Array.isArray(id[0]) ? id[0][q] : id[0]; if (base) { add(m.i, base + TIER[q], b); add(m.i, id[1] + TIER[q], mob); add(m.i, id[2], wk); } m.mora += TMORA[q]; if (l === 9) m.crown = 1; }
  if (s.type === 'level') {
    for (const [a, b, e] of EXP) if (s.from < b && s.to > a) { const p = (Math.min(b, s.to) - Math.max(a, s.from)) / (b - a); m.exp += p * e; m.mora += p * e / 5; }
    for (let q = c.ascension ?? ascOf(s.from); q < ascOf(s.to); q++) { const [gt, g, boss, sp, mt, mob, mo] = ASC[q]; if (id.length > 5) { add(m.i, id[3] + gt, g); add(m.i, id[4], boss); add(m.i, id[5], sp); add(m.i, id[1] + mt, mob); } m.mora += mo; }
  }
  if (s.type === 'weapon') { const r = s.r || 5, x = M.W[s.weapon], T = FORGE[r]; if (T) { for (let q = w.ascension ?? ascOf(s.from); q < 6; q++) { if (x) { add(m.i, x[0] + FT[q], T[q][0]); add(m.i, x[1] + ET[q], T[q][1]); add(m.i, x[2] + ET[q], T[q][2]); } m.mora += FMORA[r][q]; } m.mora += (r >= 5 ? 906000 : r === 4 ? 604000 : 398000) * Math.max(0, 1 - Math.pow(s.from / 90, 3.2)); } }
  if (s.type === 'farm') m.art = s.resin;
  return m;
}
const base = (id, M) => { const r = M.I[id][0], k = +id; return k >= 114000 && k < 115000 ? k - (r - 2) : k - (r - 2); };   // the lowest tier of a book or forging series
// what is still missing of one series, counted in its lowest tier; spare low tiers are crafted up, three into one
function short(need, have, from, n) { let up = 0, eq = 0; for (let t = 0; t < n; t++) { const h = (have[from + t] || 0) + Math.floor(up / 3), q = need[from + t] || 0; if (h >= q) up = h - q; else { eq += (q - h) * 3 ** t; up = 0; } } return eq; }
// every place resin has to go, with how much each upgrade adds on top of the ones before it
function streams(list, M, have = {}, o = {}) {
  const S = new Map(), sum = {}, tot = { mora: 0, exp: 0 }, at = (k, x) => { if (!S.has(k)) S.set(k, { k, cum: [], left: 0, ...x }); return S.get(k); };
  list.forEach((m, n) => {
    for (const i in m.i) add(sum, i, m.i[i]); tot.mora += m.mora; tot.exp += m.exp;
    for (const i in sum) { const x = M.I[i]; if (!x || x.length < 2) continue;
      if (x[1] === 9) { const wk = String(i).startsWith('1130') && WEEKLY.has(x[2]); at(wk ? 'w' + x[2] : 'b' + x[2], { type: wk ? 'weekly' : 'boss', foe: x[2], ids: [] }).ids.push(+i); }
      else { const b = base(i, M), f = +i >= 114000; at('d' + b, { type: f ? 'forge' : 'book', base: b, g: x[1], dom: x[2] }); } }
    for (const s of S.values()) {
      if (s.type === 'book') s.cum[n] = short(sum, have, s.base, 3) / BOOK; else if (s.type === 'forge') s.cum[n] = short(sum, have, s.base, 4) / ORE;
      else if (s.type === 'boss' || s.type === 'weekly') { s.ids = [...new Set(s.ids)]; s.cum[n] = s.ids.reduce((q, i) => q + Math.max(0, (sum[i] || 0) - (have[i] || 0)), 0) / (s.type === 'boss' ? BOSS : WEEK); }
    }
    if (m.art) { const s = at('a' + m.dom, { type: 'art', dom: m.dom, set: m.set, n: 0 }); s.n += m.art / 20; }
    for (const s of S.values()) if (s.type === 'art') s.cum[n] = s.n;
    if (!o.noLey) { at('mora', { type: 'mora' }).cum[n] = Math.max(0, tot.mora - (have[202] || 0)) / MORA; at('exp', { type: 'exp' }).cum[n] = Math.max(0, tot.exp - 20000 * (have[104003] || 0)) / WIT; }
  });
  for (const s of S.values()) { for (let i = 0; i < list.length; i++) s.cum[i] = +(s.cum[i] || 0).toFixed(4); s.left = s.cum[list.length - 1] || 0; }
  return { list: [...S.values()].filter(s => s.left > .02), sum };
}
let WEEKLY = new Set();
const setM = M => { WEEKLY = new Set(); for (const k in M.C) { const x = M.I[M.C[k][2]]; if (x && x[1] === 9) WEEKLY.add(x[2]); } };
const D0 = s => Date.parse(s + 'T12:00Z') / 864e5, iso = n => new Date(n * 864e5).toISOString().slice(0, 10), dow = n => new Date(n * 864e5).getUTCDay();
// Battle Pass levels that carry something for a build: chests of books (paid), Fragile Resin (both tracks)
const GUIDES = [5, 10, 15, 20, 25, 35, 40], PHILO = [45, 50], FRAG = [5, 15, 25, 35, 45], PERWEEK = 10;
function run(L, o, save, any) {
  const S = L.map(s => ({ ...s, left: s.left, done: 0, log: [] })), start = D0(o.start), opens = (o.opens || []).map(D0), vers = (o.vers || []).map(D0), out = []; let fr = +o.fragile || 0, cond = 0, rest = 0, wk = {}, cheap = 3, bp = o.bpLevel, used = 0;
  const openAll = d => dow(d) === 0 || opens.some(x => d >= x && d < x + 7), can = (s, d) => s.g === undefined || openAll(d) || (dow(d) - 1) % 3 === s.g, todo = () => S.some(s => s.left > .02);
  const take = (s, n) => { const x = Math.min(s.left, n); s.left -= n; s.done += n; if (s.left < .02) s.left = 0; return x; };
  for (let d = start, n = 0; n < 240 && (todo() || !n); d++, n++) {
    const day = { date: iso(d), open: openAll(d) && dow(d) !== 0, sun: dow(d) === 0, l: [], fr: 0, cond: 0, free: 0, got: [] }, put = (s, r, resin) => { const e = day.l.find(q => q.k === s.k); if (e) { e.n += r; e.resin += resin; } else day.l.push({ k: s.k, n: r, resin }); };
    if (dow(d) === 1 || !n) { wk = {}; cheap = 3; }
    // rewards from the pass, level by level
    if (vers.includes(d)) bp = 0; if (n) { const was = bp; bp = Math.min(50, bp + PERWEEK / 7); const hit = l => l.filter(q => q > was + 1e-9 && q <= bp + 1e-9).length, lv = bp - was;
      const f = hit(FRAG) * (o.bp ? 2 : 1); if (f) { fr += f; day.got.push(['frag', f]); }
      const mo = S.find(s => s.k === 'mora'), ex = S.find(s => s.k === 'exp'); if (mo) mo.left = Math.max(0, mo.left - lv * (o.bp ? 43200 : 10800) / MORA), mo.done += lv * (o.bp ? 43200 : 10800) / MORA; if (ex) ex.left = Math.max(0, ex.left - lv * (o.bp ? 85200 : 21600) / WIT), ex.done += lv * (o.bp ? 85200 : 21600) / WIT;
      if (o.bp) for (const [l, v, nm] of [[GUIDES, 15, 'guide'], [PHILO, 45, 'philo']]) for (let q = hit(l); q > 0; q--) { const s = S.filter(z => z.type === 'book' && z.left > .02).sort((a, b) => b.left - a.left)[0]; if (s) { s.done += v / BOOK; s.left = Math.max(0, s.left - v / BOOK); day.got.push([nm, 1, s.k]); } } }
    let pool = 180 + 60 * (+o.refill || 0) + rest; rest = 0;
    for (const s of S.filter(s => s.type === 'weekly' && s.left > .02 && !wk[s.k]).sort((a, b) => b.left - a.left)) { const c = cheap > 0 ? 30 : 60; if (pool < c) continue; pool -= c; cheap--; wk[s.k] = 1; take(s, 1); put(s, 1, c); }
    const runs = (s, fragile, upto) => { let k = Math.ceil((upto === undefined ? s.left : Math.min(s.left, upto - s.done)) - .02); if (k <= 0) return; const go = r => { take(s, r); put(s, r, r * 20); k -= r; }; let r = Math.min(k, Math.floor(cond / 20)); if (r > 0) { cond -= r * 20; day.cond += r * 20; go(r); } r = Math.min(k, Math.floor(pool / 20)); if (r > 0) { pool -= r * 20; go(r); } while (fragile && k > 0 && fr > 0) { fr--; used++; day.fr++; pool += 60; r = Math.min(k, Math.floor(pool / 20)); pool -= r * 20; go(r); } };
    for (const s of S.filter(s => s.g !== undefined && s.left > .02 && can(s, d)).sort((a, b) => b.left - a.left)) runs(s, true);
    const wait = S.some(s => s.g !== undefined && s.left > .02); if (save && wait) { const x = Math.min(200 - cond, Math.floor(pool / 40) * 40); if (x > 0) { cond += x; pool -= x; day.keep = x; } }
    const boss = (f, i) => { for (const s of S.filter(s => s.type === 'boss' && s.left > .02).sort((a, b) => b.left - a.left)) while (s.left > .02 && (i === undefined || s.done < s.cum[i] - .02)) { if (pool < 40) { if (f && fr > 0) { fr--; used++; day.fr++; pool += 60; } else break; } pool -= 40; take(s, 1); put(s, 1, 40); } };
    // first whatever finishes an upgrade that only waits for these, then the rest
    const c1 = cond, hide = save && wait, ley = ['art', 'exp', 'mora']; if (hide) cond = 0;
    for (let i = 0; i < o.steps; i++) { if (S.some(s => (s.g !== undefined || s.type === 'weekly') && s.left > .02 && s.done < s.cum[i] - .02)) continue; boss(any, i); for (const t of ley) for (const s of S) if (s.type === t && s.left > .02) runs(s, any, s.cum[i]); }
    if (hide) cond = c1;
    boss(any); for (const s of S.filter(s => ['mora', 'exp', 'art'].includes(s.type) && s.left > .02).sort((a, b) => 'aem'.indexOf(a.type[0]) - 'aem'.indexOf(b.type[0]))) { const c0 = cond; if (save && wait) cond = 0; runs(s, any); if (save && wait) cond = c0; }
    const x = Math.min(200 - cond, Math.floor(pool / 40) * 40); if (x > 0 && wait) { cond += x; pool -= x; day.keep = (day.keep || 0) + x; } rest = Math.min(20, pool); day.free = pool - rest; day.bp = bp; for (const s of S) s.log.push(s.done); out.push(day);
  }
  return { days: out, S, ok: !todo(), n: out.length, used };
}
function plan(steps, M, o) {
  setM(M); const N = steps.map(s => ({ ...needs(s, M, s.c, s.w), dom: s.dom, set: s.set })), { list, sum } = streams(N, M, o.have || {}, o); if (!list.length) return { days: [], n: 0, sum, needs: N, streams: [], when: steps.map(() => 0), ok: true };
  const go = { ...o, steps: steps.length }, best = [[0, 0], [0, 1], [1, 0], [1, 1], ...(+o.fragile ? [[0, 0, 1], [1, 0, 1]] : [])].map(([a, b, z]) => run(list, z ? { ...go, fragile: 0 } : go, a, b)).sort((a, b) => (b.ok - a.ok) || a.n - b.n || a.used - b.used)[0];
  // an upgrade is ready on the day the last thing it needs has come in
  const when = steps.map((_, i) => best.S.reduce((q, s) => { const c = s.cum[i], p = i ? s.cum[i - 1] : 0; if (c <= p + .001 || c < .02) return q; const d = s.log.findIndex(x => x >= c - .02); return Math.max(q, d < 0 ? best.n - 1 : d); }, 0));
  let hold = null, hd = -1; for (const s of best.S) { const d = s.log.findIndex(x => x >= s.cum[s.cum.length - 1] - .02); if (d > hd) { hd = d; hold = s.k; } }
  return { ...best, sum, needs: N, streams: list, when, hold };
}
root.Planner = { plan, needs, streams, short, base, ascOf, dow: s => dow(D0(s)), next: (s, n) => iso(D0(s) + n), gap: (a, b) => D0(b) - D0(a) };
})(typeof window === 'undefined' ? globalThis : window);
