// Turns a team into one short formula, then searches gear, teams, boss plans and upgrades with it.
(function (root) {
const C = root.Core, R = root.Roles, SLOTS = C.SLOTS;
const ELE = ['anemo', 'geo', 'electro', 'hydro', 'pyro', 'cryo', 'dendro', 'physical'];
const STAT = ['hp', 'hp_', 'atk', 'atk_', 'def', 'def_', 'eleMas', 'enerRech_', 'critRate_', 'critDMG_', 'heal_', 'physical_dmg_', 'anemo_dmg_', 'geo_dmg_', 'electro_dmg_', 'hydro_dmg_', 'pyro_dmg_', 'cryo_dmg_', 'dendro_dmg_'], SI = Object.fromEntries(STAT.map((s, i) => [s, i]));
let D = null;                                  // { acc, meta, engine, inv, bySlot, setsOk }
const dec = (k, v) => k.endsWith('_') ? v / 100 : v;

/* ---------- formula ---------- */
class Tape {
  constructor(c) {
    this.op = Uint8Array.from(c.op); this.st = Int32Array.from(c.st); this.a = Int32Array.from(c.args); this.cv = Float64Array.from(c.cv);
    this.name = {}; c.names.forEach((n, i) => this.name[n] = i); this.x = new Float64Array(c.names.length); this.v = new Float64Array(c.op.length);
    const w = new Map(); this.rows = c.out.map(o => { const q = new Map(); for (const [n, k] of o.hits) { q.set(n, (q.get(n) || 0) + k); w.set(n, (w.get(n) || 0) + k); } return [...q]; });
    this.hits = [...w]; this.er = c.out.map(o => o.enerRech_); this.raw = c.out;
    this.all = Int32Array.from(c.op.map((_, i) => i)); this.dep = new Uint8Array(c.op.length);
  }
  set(n, val) { const i = this.name[n]; if (i !== undefined) this.x[i] = val; }
  run(nodes) {
    const { op, st, a, cv, x, v } = this;
    for (let q = 0; q < nodes.length; q++) {
      const i = nodes[q], s = st[i], e = st[i + 1]; let r;
      switch (op[i]) {
        case 0: r = x[cv[i]]; break; case 1: r = cv[i]; break;
        case 2: r = v[a[s]]; for (let k = s + 1; k < e; k++) r += v[a[k]]; break;
        case 3: r = v[a[s]]; for (let k = s + 1; k < e; k++) r *= v[a[k]]; break;
        case 4: r = v[a[s]]; for (let k = s + 1; k < e; k++) if (v[a[k]] < r) r = v[a[k]]; break;
        case 5: r = v[a[s]]; for (let k = s + 1; k < e; k++) if (v[a[k]] > r) r = v[a[k]]; break;
        case 6: r = v[a[s]] >= v[a[s + 1]] ? v[a[s + 2]] : v[a[s + 3]]; break;
        case 7: { const y = v[a[s]]; r = y < 0 ? 1 - y / 2 : y >= .75 ? 1 / (y * 4 + 1) : 1 - y; break; }
        default: r = v[a[s]] / (v[a[s]] + v[a[s + 1]]);
      }
      v[i] = r;
    }
  }
  total() { this.run(this.all); let t = 0; for (const [n, w] of this.hits) t += this.v[n] * w; return t; }
  shares() { return this.rows.map(r => r.reduce((t, [n, w]) => t + this.v[n] * w, 0)); }
  // steps that depend on the open inputs; everything else keeps the value from the last full run
  focus(names) {
    const { op, st, a, cv, dep } = this, open = new Set(names.map(n => this.name[n]).filter(i => i !== undefined)), out = []; dep.fill(0);
    for (let i = 0; i < op.length; i++) { let d = 0; if (op[i] === 0) d = open.has(cv[i]) ? 1 : 0; else for (let k = st[i]; k < st[i + 1]; k++) if (dep[a[k]]) { d = 1; break; } if (d) { dep[i] = 1; out.push(i); } }
    let base = 0; const H = [], W = []; for (const [n, w] of this.hits) if (dep[n]) { H.push(n); W.push(w); } else base += this.v[n] * w;
    return { nodes: Int32Array.from(out), base, H: Int32Array.from(H), W: Float64Array.from(W) };
  }
  sum(F) { let t = F.base; const { H, W } = F, v = this.v; for (let i = 0; i < H.length; i++) t += v[H[i]] * W[i]; return t; }
}
const cache = new Map();
function compile(T) {
  const id = JSON.stringify([T.lite ? 1 : 0, T.user ? T.members.map(m => [m.conditional, m.bonusStats, m.rotation, m.offField]) : 0, T.duration, T.live, T.active, T.enemy, T.conditional, T.members.map(m => [m.key, m.level, m.constellation, m.talent, m.weapon.key, m.weapon.level, m.weapon.refinement, m.rotation.length])]);
  let t = cache.get(id); if (t) { cache.delete(id); cache.set(id, t); return t; }
  t = new Tape(D.engine.compile(T)); cache.set(id, t); if (cache.size > 160) cache.delete(cache.keys().next().value); return t;
}
const pieceStats = new WeakMap();
function vec(a) {
  let s = pieceStats.get(a); if (s) return s; s = new Float64Array(STAT.length);
  if (SI[a.mainStatKey] !== undefined) s[SI[a.mainStatKey]] += D.engine.mainStat(a.mainStatKey, a.rarity, Math.min(a.level, a.rarity * 4));
  for (const q of a.substats) if (SI[q.key] !== undefined) s[SI[q.key]] += dec(q.key, q.value);
  pieceStats.set(a, s); return s;
}
function wear(t, i, arts) {
  for (const s of STAT) t.set(i + '.' + s, 0); for (const k in D.meta.A) t.set(i + '.#' + k, 0);
  const sum = new Float64Array(STAT.length), n = {}; for (const a of arts) { const s = vec(a); for (let k = 0; k < sum.length; k++) sum[k] += s[k]; n[a.setKey] = (n[a.setKey] || 0) + 1; }
  STAT.forEach((s, k) => t.set(i + '.' + s, sum[k])); for (const k in n) t.set(i + '.#' + k, n[k]);
}
const setRes = (t, res) => ELE.forEach(e => t.set('res.' + e, (res && res[e] !== undefined ? res[e] : res && res.all !== undefined ? res.all : 10) / 100));
const wearAll = (t, T) => T.members.forEach((m, i) => wear(t, i, m.artifacts));
const build = (keys, gear, o = {}) => { const T = R.build(keys, D.acc, D.meta, D.live ? { enemyLevel: 100, ...o.enemy, live: 1 } : o.enemy, null, { allSets: 1, loose: o.loose, lite: o.lite, who: keys.map(k => { const x = D.acc.characters.find(q => q.key === k), v = gear && gear[k] && gear[k].over; return { key: k, constellation: v && v.constellation !== undefined ? v.constellation : x ? x.constellation : 0 }; }) }); if (!T) return null; for (const m of T.members) { const g = gear && gear[m.key]; if (g) { if (g.weapon) { m.weapon = g.weapon; } if (g.artifacts) m.artifacts = g.artifacts; if (g.over) Object.assign(m, g.over); } } refit(T); return T; };
// weapon buffs depend on the weapon in hand, so toggles are rebuilt after gear changes
function refit(T) { if (T.user) return refitUser(T); const c = { ...R.ctx(T.members.map(m => m.key), D.meta, T.members), live: T.live, lite: T.lite }; T.members.forEach((m, i) => R.condition(m, c, D.meta, i ? R.SUP[m.key] : R.MAIN[m.key], 1)); }

// a team from the page keeps its own rotation and kit toggles; only weapon and set toggles are worked out again
const fromPage = (B, G) => { const T = { ...B, user: 1, members: B.members.map(m => ({ ...C.clone(m), ...(G && G[m.key] ? { weapon: G[m.key].weapon, artifacts: G[m.key].artifacts } : {}), mine: C.buffsFor(m, D.meta).filter(x => x.g === 'kit').map(x => [x.p, C.getC(m, x.p)]) })) }; refit(T); return T; };
function refitUser(T) { const keys = [T.active, ...T.members.map(m => m.key).filter(k => k !== T.active)], c = { ...R.ctx(keys, D.meta, T.members), live: T.live }; for (const m of T.members) { R.condition(m, c, D.meta, null, 1); for (const [p, v] of m.mine) C.setC(m, p, v); } }

/* ---------- gear ---------- */
const ER = { Xiao: 120, Neuvillette: 105, Mavuika: 100, Varesa: 100, Mualani: 100, Skirk: 100, Arlecchino: 100, Anastasya: 120, Sandrone: 110, Flins: 115, Zibai: 120, Varka: 115, Vesna: 115, YumemizukiMizuki: 130, Clorinde: 110, Alhaitham: 130, Lohen: 110, Wanderer: 110 };
const SER = { Furina: 165, Xianyun: 180, Faruzan: 230, Bennett: 215, Iansan: 180, Nicole: 180, Durin: 130, Columbina: 130, Ineffa: 130, Sucrose: 160, KaedeharaKazuha: 150, Fischl: 125, YaeMiko: 100, Odette: 100, Anastasya: 130, Mitya: 110, Alyosha: 180, Xilonen: 160, Escoffier: 150, Xingqiu: 210, Xiangling: 200, Prune: 150, Aino: 160, Mona: 230, Diona: 200, Jean: 180, Linnea: 110, Illuga: 150, Ifa: 150, TravelerCryo: 160, Rosaria: 160, Baizhu: 160, KukiShinobu: 120, Qiqi: 120, Layla: 100, Lauma: 140, Citlali: 165, Vodyanitsa: 140, Danica: 130, Chevreuse: 140 };
const erOf = (k, main) => (main ? ER[k] : SER[k]) || 100;
// best five pieces for member i of T, everyone else fixed; pool = pieces still free
function gearFor(t, T, i, pool, erMin, o = {}) {
  const names = STAT.map(s => i + '.' + s), sets = {}; t.run(t.all);
  const act = STAT.map((s, k) => t.name[i + '.' + s] !== undefined ? k : -1).filter(k => k >= 0), slot = act.map(k => t.name[i + '.' + STAT[k]]), L = act.length, x = t.x, erId = t.er[i];
  const P = SLOTS.map(sl => pool.filter(a => a.slotKey === sl)); for (const a of pool) (sets[a.setKey] ??= new Set()).add(a.slotKey);
  const V = P.map(l => l.map(a => { const s = vec(a), q = new Float64Array(L); for (let k = 0; k < L; k++) q[k] = s[act[k]]; return q; }));
  for (let s = 0; s < 5; s++) if (!P[s].length) return null;
  let F, evals = 0; const sum = new Float64Array(L);
  const val = () => { evals++; for (let k = 0; k < L; k++) x[slot[k]] = sum[k]; t.run(F.nodes); let v = t.sum(F); const er = t.v[erId]; if (er * 100 < erMin) v *= Math.max(.2, 1 - 2.5 * (erMin / 100 - er)); return v; };
  const reset = pick => { sum.fill(0); for (let s = 0; s < 5; s++) if (pick[s] >= 0) { const q = V[s][pick[s]]; for (let k = 0; k < L; k++) sum[k] += q[k]; } };
  const setCounts = cnt => { for (const k in D.meta.A) t.set(i + '.#' + k, cnt[k] || 0); };
  const countOf = pick => { const n = {}; for (let s = 0; s < 5; s++) { const k = P[s][pick[s]].setKey; n[k] = (n[k] || 0) + 1; } return n; };
  // climb by swapping one piece, then two at a time, inside the lists given
  const climb = (lists, pick, free) => {
    const swap = (s, j) => { const a = V[s][pick[s]], b = V[s][j]; for (let k = 0; k < L; k++) sum[k] += b[k] - a[k]; pick[s] = j; if (free) setCounts(countOf(pick)); };
    reset(pick); if (free) setCounts(countOf(pick)); let best = val(), moved = true, guard = 0;
    while (moved && guard++ < 12) {
      moved = false;
      for (let s = 0; s < 5; s++) { const from = pick[s]; let bj = from; for (const j of lists[s]) if (j !== from) { swap(s, j); const v = val(); if (v > best * (1 + 1e-9)) { best = v; bj = j; moved = true; } } swap(s, bj); }
      if (moved) continue;
      if (o.quick) break;
      for (let s = 0; s < 5 && !moved; s++) for (let r = s + 1; r < 5 && !moved; r++) { const f1 = pick[s], f2 = pick[r]; let b1 = f1, b2 = f2; for (const j of lists[s]) { swap(s, j); for (const l of lists[r]) { swap(r, l); const v = val(); if (v > best * (1 + 1e-9)) { best = v; b1 = j; b2 = l; } } swap(r, f2); } swap(s, b1); swap(r, b2); if (b1 !== f1 || b2 !== f2) moved = true; }
    }
    return { v: best, pick: pick.slice() };
  };
  const all = P.map(l => l.map((_, j) => j)), four = Object.keys(sets).filter(k => sets[k].size >= 4 && (!o.sets || o.sets.includes(k)) && D.meta.A[k]), found = [];
  // rank pieces roughly so off-set lists stay short
  F = t.focus(names); setCounts({}); t.run(t.all); F = t.focus(names);
  const short = P.map((l, s) => { const mid = SLOTS.map((_, r) => 0); reset(mid); return l.map((_, j) => { const a = V[s][0], b = V[s][j]; for (let k = 0; k < L; k++) sum[k] += b[k] - a[k]; const v = val(); for (let k = 0; k < L; k++) sum[k] += a[k] - b[k]; return [j, v]; }).sort((p, q) => q[1] - p[1]).slice(0, 14).map(p => p[0]); });
  const tryset = (k, quick) => {
    setCounts({ [k]: 4 }); t.run(t.all); F = t.focus(names); let b = null; const old = o.quick; o.quick = quick;
    for (let off = 0; off < 5; off++) { const lists = P.map((l, s) => s === off ? short[s] : l.map((a, j) => a.setKey === k ? j : -1).filter(j => j >= 0)); if (lists.some(l => !l.length)) continue; const r = climb(lists, lists.map(l => l[0]), false); if (!b || r.v > b.v) b = r; }
    o.quick = old; return b && { ...b, set: k };
  };
  for (const k of four) { const r = tryset(k, true); if (r) found.push(r); }
  found.sort((a, b) => b.v - a.v); let top = found.slice(0, o.nsets || 4).map(f => tryset(f.set, false)).filter(Boolean).sort((a, b) => b.v - a.v);
  if (!o.sets) {                                 // two pairs, or no set at all
    F = t.focus([...names, ...Object.keys(D.meta.A).map(k => i + '.#' + k)]);
    const start = short.map(l => l[0]), q = o.quick; o.quick = true; top.push(climb(o.nsets === 1 ? short : all, start, true)); o.quick = q; top.sort((a, b) => b.v - a.v);
  }
  const b = top[0]; if (!b) return null; const arts = b.pick.map((j, s) => P[s][j]); wear(t, i, arts); return { artifacts: arts, v: b.v, evals };
}
const inSeason = o => { const v = o && o.ver, U = root.Teams; return !v || !U ? null : { w: k => U.out.weapon(k, v), a: k => U.out.set(k, v), c: k => U.out.char(k, v) }; };
const wList = (k, usedW, o = {}) => { const all = wAll(k, usedW, o), S = inSeason(o), u = o.real && root.Teams && root.Teams.uses[k], a = S ? all.filter(w => S.w(w.key)) : all, b = u ? a.filter(w => u.has(w.key) || SIG[k] === w.key) : a; return b.length ? b : a.length ? a : all; };
const wAll = (k, usedW, o = {}) => { const ty = D.meta.C[k].w, best = {}; for (const w of D.acc.weapons) { if (!D.meta.W[w.key] || D.meta.W[w.key].w !== ty || (usedW && usedW.has(w.id)) || (w.level < 70 && !o.low)) continue; const q = best[w.key]; if (!q || w.level > q.level || (w.level === q.level && w.refinement > q.refinement)) best[w.key] = w; } return Object.values(best); };
const asW = w => ({ id: w.id, key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement });
const score = (t, T, o) => { setRes(t, o.res); wearAll(t, T); const v = t.total(); let p = 1; T.members.forEach((m, i) => { const e = t.v[t.er[i]] * 100, n = o.er && o.er[m.key] !== undefined ? o.er[m.key] : erOf(m.key, T.user ? m.key === T.active : i === 0); if (e < n) p *= Math.max(.5, 1 - 1.2 * (n - e) / 100); }); return v * p; };
// weapons and artifacts for the listed members; pieces in used stay where they are
const loc = k => k.startsWith('Traveler') ? 'Traveler' : k, home = (k, id) => { const w = D.acc.weapons.find(x => x.id === id); return !!w && w.location === loc(k); };
function gearTeam(keys, o = {}) {
  const usedA = new Set(o.usedA), usedW = new Set(o.usedW), G = {}, order = o.only || keys, SS = inSeason(o);
  for (const k of keys) { const b = (o.gear && o.gear[k]) || D.build[k]; if (b) G[k] = { weapon: b.weapon, artifacts: b.artifacts, over: b.over }; }
  let T = o.base ? fromPage(o.base, G) : build(keys, G, { ...o, lite: 1 }); if (!T) return null;
  keys.forEach((k, i) => { G[k] ??= { weapon: T.members[i].weapon, artifacts: T.members[i].artifacts }; });
  const locked = k => { const a = new Set(usedA), w = new Set(usedW); for (const j of keys) if (j !== k && G[j] && G[j].set) { G[j].artifacts.forEach(p => a.add(p.id)); w.add(G[j].weapon.id); } return { a, w }; };
  if (o.only) for (const k of keys) if (!o.only.includes(k)) G[k].set = 1;
  for (let pass = 0; pass < (o.passes || 2); pass++) for (const k of order) {
    const i = keys.indexOf(k), lead = o.base ? k === o.base.active : i === 0, { a, w } = locked(k), pool = D.acc.artifacts.filter(p => !a.has(p.id) && (!SS || SS.a(p.setKey))), er = o.er && o.er[k] !== undefined ? o.er[k] : erOf(k, lead);
    let W = o.weapon === false ? [] : wList(k, w, { ver: o.ver, real: o.real }), cur = G[k] && G[k].weapon; if (cur && (w.has(cur.id) || (SS && !SS.w(cur.key)))) cur = null; if (!cur && W.length && !(!pass || o.deep)) cur = asW(W[0]);
    const tryW = x => { T.members[i].weapon = x; refit(T); const t = compile(T); setRes(t, o.res); wearAll(t, T); return t; };
    let rank;
    if (!W.length || (pass && !o.deep)) rank = [cur || T.members[i].weapon]; else {
      rank = W.map(asW).map(x => { const t = tryW(x); return [x, score(t, T, o) * (o.real && home(k, x.id) ? 1.02 : 1)]; }).sort((p, q) => q[1] - p[1]); rank = rank.filter(r => r[1] > rank[0][1] * .93).slice(0, 2).map(r => r[0]);
    }
    let best = null;
    for (const x of rank) { const t = tryW(x), g = gearFor(t, T, i, pool, er, { nsets: o.nsets || (i ? 3 : 5) }); if (g && (!best || g.v > best.v)) best = { ...g, weapon: x }; }
    // what they already wear stays on when it is within 2%, so fewer pieces have to move
    if (best && o.real) { const own = D.acc.artifacts.filter(p => p.location === loc(k)); if (own.length === 5 && own.every(p => !a.has(p.id) && (!SS || SS.a(p.setKey))) && new Set(own.map(p => p.slotKey)).size === 5) { const t = tryW(best.weapon), at = l => { wear(t, i, l); t.run(t.all); let v = 0; for (const [n, q] of t.hits) v += t.v[n] * q; const e = t.v[t.er[i]] * 100; return e < er ? v * Math.max(.2, 1 - 2.5 * (er - e) / 100) : v; }, v0 = at(best.artifacts), v1 = at(own); if (v1 > v0 * .98) best = { ...best, artifacts: own }; } }
    if (!best) { G[k] = { ...G[k], weapon: rank[0], artifacts: [], set: 1 }; } else G[k] = { ...G[k], weapon: best.weapon, artifacts: best.artifacts, set: 1 };
    T.members[i].weapon = G[k].weapon; T.members[i].artifacts = G[k].artifacts; refit(T);
  }
  const gear = {}; for (const k of keys) gear[k] = { weapon: G[k].weapon, artifacts: G[k].artifacts, ...(G[k].over ? { over: G[k].over } : {}) };
  if (!o.lite && !o.base) T = build(keys, gear, o);
  return { keys, gear, T, ...measure(T, o) };
}
function measure(T, o = {}) { const t = compile(T); setRes(t, o.res); wearAll(t, T); const total = t.total(), sh = t.shares(); return { dps: total / T.duration, duration: T.duration, share: sh.map(s => s / total), er: T.members.map((_, i) => Math.round(t.v[t.er[i]] * 100)), sustain: T.sustain }; }

/* ---------- fights ---------- */
const cryoSt = p => /Sc\d?$|Ss\d?$|ScDmg|SsDmg|Stellar|stellar/.test(p);
const NATLAN = ['Mavuika', 'Mualani', 'Varesa', 'Iansan', 'Xilonen', 'Ororon', 'Kachina', 'Ifa', 'Citlali', 'Chasca', 'Kinich'], MOON = ['Flins', 'Ineffa', 'Lauma', 'Nefer', 'Columbina', 'Zibai', 'Linnea', 'Illuga', 'Aino', 'Jahoda'];
const YANG = ['Xiao', 'Ganyu', 'Keqing', 'HuTao', 'Yanfei', 'Chongyun', 'Zhongli'], YIN = ['Yelan', 'Shenhe', 'Xianyun', 'Zhongli'], SLOW = ['Nicole', 'Iansan', 'Chevreuse', 'Bennett', 'RaidenShogun', 'Jean', 'Xianyun', 'Faruzan', 'KaedeharaKazuha', 'Xilonen'];
const SHIELDER = { Nicole: 'pyro', Ineffa: 'electro', Layla: 'cryo', Diona: 'cryo', Baizhu: 'dendro', Kirara: 'dendro', Noelle: 'geo', Zhongli: 'geo', Citlali: 'cryo', Danica: 'electro' };
const BREAK = { cryo: { pyro: 2, electro: 1, anemo: .5, hydro: .4, geo: .5 }, pyro: { hydro: 2, electro: 1, cryo: .5, dendro: .5, anemo: .5, geo: .5 }, hydro: { electro: 1, cryo: 1, pyro: .5, dendro: .6, anemo: .5, geo: .5 }, electro: { pyro: 1, cryo: 1, dendro: 1, hydro: 1, anemo: .5, geo: .5 }, geo: { geo: 1.3 } };
function profile(T, t) {                          // what this team brings to a boss mechanic
  const keys = T.members.map(m => m.key), c = R.ctx(keys, D.meta, T.members), el = k => D.meta.C[k].e, hits = {}, L = T.duration; let rage = 0, rate = 0, lunarHits = 0, scE = 0;
  T.members.forEach(m => { const e = el(m.key); for (const h of m.rotation) { const p = h.path.join('.'), st = cryoSt(p); if (h.path[0] !== 'reaction') { hits[e] = (hits[e] || 0) + h.weight / L; if (st && e === 'electro') scE += h.weight / L; } rate += h.weight / L; if (/lunar/i.test(p)) lunarHits += h.weight / L; rage += h.weight * (h.path[0] === 'reaction' ? (/stellar/.test(p) ? 10 : 1) : e === 'cryo' ? (c.stellar && st ? 10 : 3) : 1); } });
  t.run(t.all); const sh = t.shares(), tot = sh.reduce((a, b) => a + b, 0) || 1, by = {}; let stD = 0, lunD = 0; keys.forEach((k, i) => { by[el(k)] = (by[el(k)] || 0) + sh[i] / tot; for (const [n, w, p] of t.raw[i].hits) { if (cryoSt(p)) stD += t.v[n] * w; if (/lunar/i.test(p)) lunD += t.v[n] * w; } });
  const app = e => keys.reduce((s, k, i) => s + (el(k) !== e ? 0 : i === 0 ? 1.1 : SLOW.includes(k) ? .2 : .45), 0), els = {}; for (const e of c.els) els[e] = 1;
  return { rage: rage / L, rate, hits, lunarHits, scE: c.sc ? scE : 0, by, els, phec: c.phec, mainEl: c.mainEl, st: !!c.stellar, rad: c.rad.length > 0, main: keys[0], stellar: c.stellar ? stD / tot : 0, lunar: lunD / tot, ns: keys.some(k => NATLAN.includes(k)), gleam: keys.filter(k => MOON.includes(k)).length > 1, ec: c.els.has('hydro') && c.els.has('electro'), bloom: c.els.has('dendro') && c.els.has('hydro'), plunge: ['Xiao', 'Varesa'].includes(keys[0]), heal: c.heal, shield: keys.map(k => SHIELDER[k]).find(Boolean) || '', ench: keys.some(k => YANG.includes(k)) && keys.some(k => YIN.includes(k)), blunt: ['claymore'].includes(D.meta.C[keys[0]].w), app: e => Math.min(1.7, app(e)) };
}
// plays one fight phase by phase; the main character's burst waits for openings
function fight(b, T, eff = .9, mult = 1, X = root.Teams && root.Teams.fix ? root.Teams.fix(T.members.map(m => m.key), b.m) : { k: 1 }) {
  eff *= X.k;
  const t = compile(T); wearAll(t, T); const memo = {}, LIM = 600, R0 = { all: 10, ...(b.res || {}) }; setRes(t, R0); const p = profile(T, t), seg = [], len = T.duration, field = (R.MAIN[T.members[0].key] || { field: 12 }).field, ALIGN = .7, el = T.members.map(m => D.meta.C[m.key].e);
  const d = res => { const k = JSON.stringify(res); if (!memo[k]) { setRes(t, res); t.total(); const q = t.shares(), e = eff * mult / len, by = {}; q.forEach((v, i) => by[el[i]] = (by[el[i]] || 0) + v * e); memo[k] = { m: q[0] * e, s: q.slice(1).reduce((x, y) => x + y, 0) * e, by }; } return memo[k]; };
  const F = { max: +b.hp, hp: +b.hp, s: 0, LIM, p, R: R0, scale: 1, note: '', debt: 0, on: () => F.hp > 1 && F.s < LIM,
    mark(k, l, t0) { const q = seg[seg.length - 1]; if (F.s - t0 < .05) return; if (q && q[0] === k && q[3] === l && Math.abs(q[2] - t0) < .06) q[2] = F.s; else seg.push([k, t0, F.s, l]); },
    go(sec, res, k = 'norm', l = '', floor = 0) { if (!F.on() || sec <= 0) return 0; const D0 = d(res), A = { m: D0.m * F.scale, s: D0.s * F.scale }, need = F.hp - floor, t0 = F.s, h0 = F.hp; if (need <= 0) return 0; sec = Math.min(sec, LIM - F.s);
      if (k === 'open' && sec < 45) { const x = Math.max(0, ALIGN * ((field + Math.min(field, Math.max(0, sec - len))) / field * len - sec)), dps = A.s + A.m * (1 + x / sec), u = Math.min(sec, need / Math.max(1, dps)); F.s += u; F.hp -= u * dps; F.debt += x; }
      else { const u1 = Math.min(sec, F.debt, need / Math.max(1, A.s)); F.s += u1; F.hp -= u1 * A.s; F.debt -= u1; const left = F.hp - floor; if (left > 1 && sec > u1) { const u2 = Math.min(sec - u1, left / Math.max(1, A.s + A.m)); F.s += u2; F.hp -= u2 * (A.s + A.m); } }
      F.mark(k, l, t0); return (h0 - F.hp) / F.max; },
    wait(sec, k = 'ward', l = '', count = 0, res) { if (!F.on()) return 0; const t0 = F.s; sec = Math.min(sec, LIM - F.s); F.s += sec; F.mark(k, l, t0); const q = d(res || R0); return count ? sec * (q.m + q.s) / F.max : 0; },
    absorb(amount, res, l, cap = 999) { if (!F.on()) return 0; const q = d(res), u = Math.min(cap, amount / Math.max(1, (q.m + q.s) * F.scale)); F.wait(u, 'ward', l); return u; },
    rate: e => { let r = 0; for (const k in BREAK[e]) r += p.app(k) * BREAK[e][k]; if (e === 'geo') r += (p.blunt ? 1 : .15) + (p.els.pyro && p.els.electro ? .8 : 0); return r; },
    wardT(u, e, l, cap = 999) { const x = Math.min(cap, u / Math.max(.05, F.rate(e))); F.wait(x, 'ward', l); return x; },
    ward(u, e, l, cap = 999, res) { const x = Math.min(cap, u / Math.max(.05, F.rate(e))); return F.wait(x, 'ward', l, 1, res); },
    lose(f) { if (F.hp > 1) F.hp = Math.min(F.max, F.hp - f * F.max); }, revive(f) { F.hp = f * F.max; F.max = F.max * Math.max(1, f); },
    byIn: res => Object.entries(d(res).by).sort((x, y) => y[1] - x[1]).map(x => x[0]), domIn: res => Object.entries(d(res).by).sort((x, y) => y[1] - x[1])[0][0], miss(m) { F.note = m; }, never(m) { F.note = m; F.s = LIM; } };
  if (X.plain) {                              // people have cleared this boss with these four: total damage against total HP, with the phases stretched over it
    const q = d(R0), s = Math.min(LIM, F.hp / Math.max(1, q.m + q.s)); const m = fight(b, T, eff / X.k, mult, { k: X.also || X.k }); if (X.also && m.t > s) return m;
    return { t: s, seg: m.t < 595 ? m.seg.map(z => [z[0], +(z[1] * s / m.t).toFixed(1), +(z[2] * s / m.t).toFixed(1), z[3]]) : [['norm', 0, +s.toFixed(1), 'Fight']], note: '' }; }
  root.Bosses.M[b.m].run(F); if (F.hp > 1) F.s = LIM;
  return { t: Math.min(LIM, F.s), seg: seg.map(q => [q[0], +q[1].toFixed(1), +q[2].toFixed(1), q[3]]).slice(0, 24), note: F.note };
}
// how much more damage the fight needs to fit in the limit
function gap(b, T, eff, limit = 120) { if (fight(b, T, eff).t <= limit) return 1; let lo = 1, hi = 12; if (fight(b, T, eff, hi).t > limit) return 99; for (let i = 0; i < 14; i++) { const m = Math.sqrt(lo * hi); fight(b, T, eff, m).t <= limit ? hi = m : lo = m; } return hi; }
const FOCUS = { shell: { cryo: -30 }, sweeper: { all: 30, cryo: -30 }, lion: { all: -60, cryo: -120, anemo: -120 }, sculptor: { all: 30, anemo: 15 } }, mainRes = b => ({ all: 10, ...(b.res || {}), ...(FOCUS[b.m] || {}) });

/* ---------- every team on the account ---------- */
const valid = keys => !!R.build(keys, D.acc, D.meta, undefined, null, { allSets: 1, dry: 1 });
const total = (keys, o) => { const T = build(keys, D.build, o); if (!T) return 0; const t = compile(T); setRes(t); wearAll(t, T); T.tot = t.total(); return T; };
const built = () => new Set([...R.mains(D.acc), ...R.sups(D.acc)]), front = (ids, has) => ids.filter(m => R.MAIN[m] && ids.every(j => j === m || R.SUP[j]) && (!has || has.has(m))).map(m => [m, ...ids.filter(j => j !== m)]).filter(l => R.ok(l, D.meta));
function homes(k, o = {}) {                      // the two most logged line-ups on this account that use this character, with different characters on the field if possible
  if (!root.Teams) return []; const has = built(), v = o.ver ? parseFloat(o.ver) : 99, l = []; has.add(k); for (const t of root.Teams.LIST) { if (!t.keys.includes(k) || !t.keys.every(q => has.has(q))) continue; let n = 0; for (const r of t.runs) if (r.v <= v) n += r.f ? .25 * r.n : r.n; if (n) l.push([n, t]); }
  l.sort((a, b) => b[0] - a[0]); const out = []; for (const [, t] of l) { const f = front(t.keys)[0]; if (!f || (out.length && out[0][0] === f[0] && f[0] !== k)) continue; out.push(f); if (out.length > 1) break; } return out;
}
function bestBuild(k, isMain, o = {}) {
  const one = l => { const g = gearTeam(l, { only: [k], passes: 1, lite: 1, loose: 1, ver: o.ver, real: o.real, gear: Object.fromEntries(l.map(q => [q, null])) }); return g && g.gear[k]; }, H = o.real ? homes(k, o).map(one).filter(Boolean) : [], own = worn(k, o), same = (a, b) => a.weapon.id === b.weapon.id && a.artifacts.every(x => b.artifacts.some(y => y.id === x.id));
  const first = H[0] || pairBuild(k, isMain, o); if (!first) return null; const alt = []; for (const x of [H[1], own]) if (x && ![first, ...alt].some(y => same(x, y))) alt.push(x); return { ...first, alt };
}
function worn(k, o = {}) { const l = loc(k), S = inSeason(o), w = D.acc.weapons.find(x => x.location === l && D.meta.W[x.key] && x.level >= 70), a = D.acc.artifacts.filter(x => x.location === l); return w && a.length === 5 && new Set(a.map(x => x.slotKey)).size === 5 && (!S || (S.w(w.key) && a.every(x => S.a(x.setKey)))) ? { weapon: asW(w), artifacts: a } : null; }
// which of each member's builds suits this line-up best
function choose(keys) {
  const pick = keys.map(() => 0), at = p => Object.fromEntries(keys.map((k, i) => [k, p[i] ? D.build[k].alt[p[i] - 1] : D.build[k]])); if (!keys.every(k => D.build[k])) return null; const val = p => { const T = build(keys, at(p), { lite: 1 }); if (!T) return 0; const t = compile(T); setRes(t); wearAll(t, T); return t.total() / T.duration; };
  let v = val(pick); keys.forEach((k, i) => (D.build[k].alt || []).forEach((_, j) => { const p = pick.slice(); p[i] = j + 1; const x = val(p); if (x > v * 1.003) { v = x; pick[i] = j + 1; } })); return pick;
}
// limited five-stars in a line-up, counted the way stygian.moe does: every copy of a character and of a weapon is one
const LIMC = k => D.meta.C[k].r === 5 && !k.startsWith('Traveler') && !STD.includes(k), STWP = /^(Skyward|AmosBow|LostPrayer|WolfsGravestone|AquilaFavonia|PrimordialJadeWingedSpear|QuantumCatalyst|ExaiphanesBlade)/;
const spend = (keys, gear) => keys.reduce((q, k) => { const c = D.acc.characters.find(x => x.key === k), w = gear && gear[k] && gear[k].weapon; return q + (LIMC(k) ? 1 + (c ? c.constellation : 0) : 0) + (w && D.meta.W[w.key].r === 5 && !STWP.test(w.key) ? w.refinement : 0); }, 0);
const wearing = (keys, g) => g && g.some(Boolean) ? { ...D.build, ...Object.fromEntries(keys.map((k, i) => [k, g[i] && D.build[k] && (D.build[k].alt || [])[g[i] - 1] || D.build[k]])) } : D.build;
function pairBuild(k, isMain, o = {}) {                  // the strongest set this character could wear if they had first pick
  const mains = R.mains(D.acc), tries = isMain ? [[k]] : mains.map(m => [m, k]).filter(l => l[0] !== k && valid(l)); let keys = tries[0];
  if (isMain) { let b = 0; for (const s of R.sups(D.acc)) if (s !== k && valid([k, s])) { const T = build([k, s], null, { lite: 1 }); if (!T) continue; const t = compile(T); setRes(t); wearAll(t, T); const v = t.total(); if (v > b) { b = v; keys = [k, s]; } } if (!keys || !valid(keys)) keys = [k]; }
  else if (tries.length) { let b = 0; for (const l of tries.slice(0, 18)) { const a = build([l[0]], null, { loose: 1, lite: 1 }), T = build(l, null, { lite: 1 }); if (!T || !a) continue; const t = compile(T); setRes(t); wearAll(t, T); const v = t.total() / T.duration, ta = compile(a); setRes(ta); wearAll(ta, a); const g = v / (ta.total() / a.duration + 1); if (g > b) { b = g; keys = l; } } }
  if (!keys) return null; const g = gearTeam(keys, { only: [k], passes: 1, lite: 1, loose: 1, ver: o.ver, real: o.real, gear: Object.fromEntries(keys.map(q => [q, null])) }); return g && g.gear[k];
}
function scan(main, o = {}, step) {
  const S = R.sups(D.acc).filter(k => k !== main), need = R.MAIN[main].need || [], lite = { lite: 1 }, ln = Math.log;
  if (o.only) { let c = 0; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) for (let k = j + 1; k < S.length; k++) { const l = [S[i], S[j], S[k]]; if ((!need.length || need.every(x => l.includes(x))) && R.ok([main, ...l], D.meta)) c++; } return finish(main, S, [], c, o, step, 0); }
  const T0 = total([main], { ...lite, loose: 1 }), one = {}, two = {}; let n = 0, exact = 0;
  for (const k of S) { const T = total([main, k], { ...lite, loose: 1 }); one[k] = T && T.tot ? ln(T.tot) : ln(T0.tot); step && step(.12 * ++n / S.length); }
  const rank = S.slice().sort((a, b) => one[b] - one[a]), wide = new Set([...rank.slice(0, o.wide || 24), ...S.filter(k => ['Odette', 'Anastasya', 'Columbina', 'Furina', 'Bennett', 'Sucrose', 'YaeMiko', 'Ineffa', ...need].includes(k))]);
  const pk = (a, b) => a < b ? a + '|' + b : b + '|' + a, W = [...wide], t0 = ln(T0.tot); let m = 0; const np = W.length * (W.length - 1) / 2;
  for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { const l = [main, W[i], W[j]], T = total(l, { ...lite, loose: 1 }); two[pk(W[i], W[j])] = T ? ln(T.tot) : t0; if (++m % 10 === 0) step && step(.12 + .5 * m / np); }
  const pair = (a, b) => two[pk(a, b)] ?? one[a] + one[b] - t0, list = [];
  const R0 = R.MAIN[main]; let count = 0;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) for (let k = j + 1; k < S.length; k++) {
    const l = [S[i], S[j], S[k]]; if (need.length && !need.every(x => l.includes(x))) continue; if (o.ban && l.some(x => o.ban.includes(x))) continue; const keys = [main, ...l]; if (!R.ok(keys, D.meta)) continue; count++;
    const [a, b, c] = l, e = pair(a, b) + pair(a, c) + pair(b, c) - one[a] - one[b] - one[c] + t0, dur = Math.max(R0.t, R0.field + (R0.k || 1) * (R.SUP[a].t + R.SUP[b].t + R.SUP[c].t));
    const hi = Math.max(pair(a, b), pair(a, c), pair(b, c)); list.push({ keys, e: Math.min(e, hi + 1.1) - ln(dur) });
  }
  list.sort((a, b) => b.e - a.e); return finish(main, S, spread(list, o.top || 70, 6), count, o, step, .62);
}
function finish(main, S, pick, count, o, step, from) {
  const out = [], have = new Set(pick.map(p => p.keys.slice().sort().join())), R0 = R.MAIN[main]; let q = 0;
  for (const t of root.Teams ? root.Teams.LIST : []) if (t.keys.includes(main) && t.keys.every(k => k === main || S.includes(k)) && !have.has(t.keys.slice().sort().join())) { const keys = [main, ...t.keys.filter(k => k !== main)]; if (R.ok(keys, D.meta)) pick.push({ keys }); }
  for (const c of pick) { const g = root.Teams && root.Teams.level(c.keys) >= 2 ? choose(c.keys) : null, T = build(c.keys, wearing(c.keys, g), {}); step && step(from + (1 - from) * ++q / pick.length); if (!T) continue; const t = compile(T); setRes(t); wearAll(t, T); const r = { keys: c.keys, dps: Math.round(t.total() / T.duration), dur: T.duration, sus: T.sustain ? 1 : 0 }; if (g && g.some(Boolean)) r.g = g; if (o.bosses) r.t = times(c.keys, o); out.push(r); }
  out.sort((a, b) => b.dps - a.dps); return { main, count, src: R0.src, teams: out };
}
function spread(l, n, per) {                     // the leaders, plus leaders without each popular partner, so three teams can be split
  const keep = new Set(l.slice(0, n)), cnt = {}; for (const x of l.slice(0, n)) for (const k of x.keys.slice(1)) cnt[k] = (cnt[k] || 0) + 1;
  const pop = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 9).map(x => x[0]);
  const add = (f, m) => { let q = 0; for (const x of l) { if (q >= m) break; if (f(x)) { keep.add(x); q++; } } };
  for (const k of pop) { add(x => !x.keys.includes(k), per); for (const j of pop) if (j > k) add(x => !x.keys.includes(k) && !x.keys.includes(j), 2); }
  add(x => R.sustain(x.keys), 12); return [...keep];
}
const times = (keys, o, g) => { const T = build(keys, wearing(keys, g), { enemy: enemyOf(o), lite: keys[0] === 'Xiao' ? 1 : 0 }); return T ? o.bosses.map(b => +fight(b, T, o.eff).t.toFixed(1)) : null; };

/* ---------- three teams, nothing shared ---------- */
// every line-up arrives with t (time per boss), p (how much people use it there), ch (clears at this investment or less) and mine (your own clear, in seconds)
// every team has to bring what its boss asks for; line-ups that don't are only offered when nothing else comes close
function split(found, o) { const run = must => { for (const lo of o.real ? [3, 1.5, .8, .3, 0] : [0]) { const r = split1(found, o, lo, must); if (r.length) return r; } return []; }, a = run(1), b = run(0); return !a.length || (b.length && b[0].c * 2 < a[0].c) ? [...b, ...a].slice(0, o.keep || 10) : a; }
const reach = (t, ch, mine) => Math.min(mine || 999, t);
function split1(found, o, lo, must) {
  const pool = found.flatMap(f => f.teams.filter(t => t.t && (!o.sustain || t.sus))), doubt = p => o.real ? .5 * Math.exp(-p / 2.2) : .02 * Math.exp(-p / 2.2), by = {}, floor = o.skin ? 0 : 92, goal = o.skin ? 60 : 105;
  const cost = (t, i) => { const x = reach(t.t[i], t.ch ? t.ch[i] : 0, t.mine && t.mine[i]); return (Math.max(floor, x) + Math.max(0, x - goal) * 2) * (1 + (t.mine && t.mine[i] ? 0 : doubt(t.p ? t.p[i] : 0))) + (t.nw ? t.nw.length : 0) * (o.nw || 0); };
  const L = o.bosses.map((b, i) => pool.filter(t => t.t[i] < 590 && (!must || (t.mine && t.mine[i]) || root.Bosses.meets(b.m, t.keys, D.meta)) && ((t.p ? t.p[i] : 0) >= lo || (t.mine && t.mine[i]))).map(t => ({ keys: t.keys, c: cost(t, i), t: t.t[i] })).sort((a, b) => a.c - b.c).slice(0, 420)); if (L.some(l => !l.length)) return [];
  const id = {}; let bit = 0; const mask = ks => { const m = [0, 0, 0, 0]; for (const k of ks) { const n = id[k] ??= bit++; m[Math.floor(n / 30)] |= 1 << (n % 30); } return m; }; L.forEach(l => l.forEach(x => x.m = mask(x.keys)));
  const hit = (a, b) => (a[0] & b[0]) | (a[1] & b[1]) | (a[2] & b[2]) | (a[3] & b[3]); let best = Infinity; const m2 = L[2][0].c, m1 = L[1][0].c, cut = () => best * 1.45;
  for (const a of L[0]) { if (a.c + m1 + m2 > cut()) break; for (const b of L[1]) { if (a.c + b.c + m2 > cut()) break; if (hit(a.m, b.m)) continue; const u = a.m.map((x, q) => x | b.m[q]); for (const d of L[2]) { const c = a.c + b.c + d.c; if (c > cut()) break; if (hit(u, d.m)) continue; const k = [a, b, d].map(x => x.keys[0]).join(), z = by[k] ??= []; if (z.length < 2 || c < z[1].c) { z.push({ c, teams: [a.keys, b.keys, d.keys] }); z.sort((x, y) => x.c - y.c); z.length = Math.min(2, z.length); } if (c < best) best = c; break; } } }
  return Object.values(by).flat().sort((a, b) => a.c - b.c).slice(0, o.keep || 10);
}
function gearPlan(teams, o) {                     // hand out weapons and artifacts across three teams, hardest fight first
  const G = [], order = [0, 1, 2].map(i => [i, (times(teams[i], o) || [])[i] || 999]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  for (let pass = 0; pass < 2; pass++) for (const i of order) {
    const usedA = [], usedW = []; G.forEach((g, j) => { if (g && j !== i) for (const k of g.keys) { g.gear[k].artifacts.forEach(a => usedA.push(a.id)); usedW.push(g.gear[k].weapon.id); } });
    const prev = G[i], g = gearTeam(teams[i], { usedA, usedW, res: mainRes(o.bosses[i]), enemy: enemyOf(o, i), ver: o.ver, real: o.real, gear: prev ? prev.gear : null, passes: pass ? 1 : 2 }); if (!g) return null;
    const f = fight(o.bosses[i], g.T, o.eff); if (prev && prev.t <= f.t) continue; G[i] = { ...g, nw: teams[i].filter(k => (o.fresh || []).includes(k)), t: f.t, seg: f.seg, note: f.note };
  }
  return G;
}

/* ---------- what to invest in ---------- */
const DOMAIN = { 'Thorny Crown of the Mountain Wind': ['CelestialGift', 'DisenchantmentInDeepShadow'], 'Midsummer Courtyard': ['ThunderingFury', 'Thundersoother'], 'Valley of Remembrance': ['ViridescentVenerer', 'MaidenBeloved'], 'Ridge Watch': ['TenacityOfTheMillelith', 'PaleFlame'], 'Peak of Vindagnyr': ['BlizzardStrayer', 'HeartOfDepth'], 'Domain of Guyun': ['ArchaicPetra', 'RetracingBolide'], 'Hidden Palace of Zhou Formula': ['CrimsonWitchOfFlames', 'Lavawalker'], 'Clear Pool and Mountain Cavern': ['BloodstainedChivalry', 'NoblesseOblige'], 'The Lost Valley': ['VermillionHereafter', 'EchoesOfAnOffering'], 'Momiji-Dyed Court': ['ShimenawasReminiscence', 'EmblemOfSeveredFate'], 'Slumbering Court': ['HuskOfOpulentDreams', 'OceanHuedClam'], 'Spire of Solitary Enlightenment': ['DeepwoodMemories', 'GildedDreams'], 'City of Gold': ['DesertPavilionChronicle', 'FlowerOfParadiseLost'], 'Molten Iron Fortress': ['NymphsDream', 'VourukashasGlow'], 'Denouement of Sin': ['MarechausseeHunter', 'GoldenTroupe'], 'Waterfall Wen': ['SongOfDaysPast', 'NighttimeWhispersInTheEchoingWoods'], 'Faded Theater': ['FragmentOfHarmonicWhimsy', 'UnfinishedReverie'], 'Sanctum of Rainbow Spirits': ['ScrollOfTheHeroOfCinderCity', 'ObsidianCodex'], 'Derelict Masonry Dock': ['LongNightsOath', 'FinaleOfTheDeepGalleries'], 'Frostladen Machinery': ['NightOfTheSkysUnveiling', 'SilkenMoonsSerenade'], "Moonchild's Treasures": ['AubadeOfMorningstarAndMoon', 'ADayCarvedFromRisingWinds'], 'Inverted Glacier': ['ScarletProof', 'HeartOfTheFurnace'] };
const setDomain = k => Object.keys(DOMAIN).find(d => DOMAIN[d].includes(k));
const MORA = 3000, GREEN = 20 / 10.12, WEEKLY = 12.5, RUNS = 63;   // Mora per resin, resin per green talent book, resin per weekly boss drop, domain runs in a week of resin
const farms = new Map();                        // farming odds for one member in one team; constellations and weapons hardly change them
const CROWN = 700;                              // Crowns are rare, so a talent at 10 has to earn one
const TB = [3, 6, 12, 18, 27, 36, 54, 108, 144], TM = [12500, 17500, 25000, 30000, 37500, 120000, 260000, 450000, 700000], TW = [0, 0, 0, 0, 0, 1, 1, 2, 2];
const talentCost = l => TB[l - 1] * GREEN + TM[l - 1] / MORA + TW[l - 1] * WEEKLY;
const EXP = [[60, 70, 1195925], [70, 80, 1611875], [80, 90, 3423125]], ASC = { 4: [12, 80000], 5: [20, 100000], 6: [20, 120000] };
function levelCost(m, to) { let r = 0; for (const [a, b, e] of EXP) if (m.level < b && to >= b) { const p = m.level > a ? (b - m.level) / (b - a) : 1; r += p * e / 122500 * 20 + p * e / 5 / MORA; } const need = to > 80 ? 6 : to > 70 ? 5 : 4; for (let q = m.ascension + 1; q <= need; q++) if (ASC[q]) r += ASC[q][0] / 2.55 * 40 + ASC[q][1] / MORA; return r; }
function weaponCost(w, r) { const g = r >= 5 ? [5, 15, 27, 45, 81, 162] : [3, 9, 18, 27, 54, 108]; let c = 0; for (let q = w.ascension; q < 6; q++) c += g[q] / 17 * 20; return c + (r >= 5 ? 1130000 : 750000) * Math.max(0, 1 - Math.pow(w.level / 90, 3.2)) / MORA; }
const MAIN5 = { flower: [['hp', 1]], plume: [['atk', 1]], sands: [['hp_', 26.68], ['atk_', 26.66], ['def_', 26.66], ['enerRech_', 10], ['eleMas', 10]], goblet: [['hp_', 19.25], ['atk_', 19.25], ['def_', 19], ['pyro_dmg_', 5], ['electro_dmg_', 5], ['cryo_dmg_', 5], ['hydro_dmg_', 5], ['anemo_dmg_', 5], ['geo_dmg_', 5], ['dendro_dmg_', 5], ['physical_dmg_', 5], ['eleMas', 2.5]], circlet: [['hp_', 22], ['atk_', 22], ['def_', 22], ['critRate_', 10], ['critDMG_', 10], ['heal_', 10], ['eleMas', 4]] };
const SUBW = [['hp', 6, 298.75], ['atk', 6, 19.45], ['def', 6, 23.15], ['hp_', 4, 5.83], ['atk_', 4, 5.83], ['def_', 4, 7.29], ['enerRech_', 4, 6.48], ['eleMas', 4, 23.31], ['critRate_', 3, 3.89], ['critDMG_', 3, 7.77]];
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const draw = l => { let t = 0; for (const x of l) t += x[1]; t *= rnd(); for (const x of l) if ((t -= x[1]) <= 0) return x; return l[l.length - 1]; };
function drop(slot) {                             // stats of a random 5-star piece raised to +20
  const s = new Float64Array(STAT.length), m = draw(MAIN5[slot])[0]; if (SI[m] !== undefined) s[SI[m]] += D.engine.mainStat(m, 5, 20);
  const left = SUBW.filter(x => x[0] !== m), own = []; for (let i = 0; i < 4; i++) { const x = draw(left); left.splice(left.indexOf(x), 1); own.push(x); }
  const n = 4 + (rnd() < .2 ? 5 : 4); for (let i = 0; i < n; i++) { const x = i < 4 ? own[i] : own[Math.floor(rnd() * 4)]; s[SI[x[0]]] += dec(x[0], x[2] * (.7 + .1 * Math.floor(rnd() * 4))); } return s;
}
// average damage gain from farming one domain for member i, after 1..weeks weeks
function farm(T, i, dom, weeks, o, start = 0) {
  const t = compile(T); setRes(t, o.res); wearAll(t, T); const v0 = t.total(), k = T.members[i].key, erMin = Math.min(erOf(k, i === 0), t.v[t.er[i]] * 100), arts = T.members[i].artifacts; if (arts.length < 5) return null;
  const names = STAT.map(s => i + '.' + s), sets = DOMAIN[dom], F = t.focus([...names, ...[...new Set([...sets, ...arts.map(a => a.setKey)])].map(q => i + '.#' + q)]), slots = STAT.map((s, q) => t.name[i + '.' + s]);
  const base = SLOTS.map(sl => { const a = arts.find(q => q.slotKey === sl); return { s: vec(a), k: a.setKey }; }), TRY = 24, out = new Array(weeks).fill(0);
  const val = w => { for (let q = 0; q < STAT.length; q++) if (slots[q] !== undefined) t.x[slots[q]] = w[0].s[q] + w[1].s[q] + w[2].s[q] + w[3].s[q] + w[4].s[q]; const n = {}; for (const p of w) n[p.k] = (n[p.k] || 0) + 1; for (const q of [...sets, ...arts.map(a => a.setKey)]) t.set(i + '.#' + q, n[q] || 0); t.run(F.nodes); const v = t.sum(F); return t.v[t.er[i]] * 100 < erMin - .5 ? 0 : v; };
  for (let r = 0; r < TRY; r++) { seed = 1000 + r * 77; let w = base.slice(), best = v0; for (let wk = 0; wk < weeks; wk++) { for (let q = 0; q < Math.round(RUNS * 1.068); q++) { const s = Math.floor(rnd() * 5), p = { s: drop(SLOTS[s]), k: sets[rnd() < .5 ? 0 : 1] }, c = w.slice(); c[s] = p; const v = val(c); if (v > best) { best = v; w = c; } } out[wk] += Math.log(best / v0) / TRY; } }
  wearAll(t, T); return out;
}
function upgrade(g, b, o) {                       // cheapest list of upgrades that makes this team fit the time limit
  const keys = g.keys, res = mainRes(b), gear = Object.fromEntries(keys.map(k => [k, { ...g.gear[k], over: { ...(g.gear[k].over || {}) } }])), en = { enemy: o.enemy, lite: quick(keys) };
  const mk = () => build(keys, gear, en), val = T => { const t = compile(T); setRes(t, res); wearAll(t, T); return Math.log(t.total()); };
  let T = mk(); const T0 = T, E = o.eff * match(g, T0, res, o), need0 = gap(b, T, E, o.limit), steps = [], goal = Math.log(need0), nw = g.nw || []; if (need0 <= 1.0001) { const u = { need: 1, lim: o.limit, steps, reached: true, t: fight(b, T, E).t, resin: 0, dps0: g.dps, dps: g.dps }; if (nw.length) u.buy = { items: nw.map(k => ({ type: 'char', who: k, n: 1, dps: g.dps, t: u.t })), after: { resin: 0, steps: [], reached: true, t: u.t } }; return u; }
  let base = val(T); const own = k => T.members[keys.indexOf(k)], F = {}, start = Object.fromEntries(keys.map(k => [k, gear[k]])), tal0 = Object.fromEntries(keys.map((k, i) => [k, { ...T0.members[i].talent }]));
  const withOver = (k, x, fn) => { const old = gear[k]; gear[k] = { ...old, ...(x.weapon ? { weapon: x.weapon } : {}), over: { ...old.over, ...(x.over || {}) } }; const r = fn(mk()); if (!x.keep) gear[k] = old; return r; };
  const opts = () => { const l = [];
    for (const k of keys) { const m = own(k), cap = m.ascension >= 6 ? 10 : m.ascension >= 5 ? 8 : 6;
      for (const q of ['auto', 'skill', 'burst']) { const lv = m.talent[q]; if (lv < cap) l.push({ id: k + q + lv, type: 'talent', who: k, talent: q, from: lv, to: lv + 1, crown: lv === 9, resin: talentCost(lv), cost: talentCost(lv) + (lv === 9 ? CROWN : 0), x: { over: { talent: { ...m.talent, [q]: lv + 1 } } } }); }
      if (m.level < 90) { const to = m.level < 80 ? 80 : 90; l.push({ id: k + 'lv' + to, type: 'level', who: k, from: m.level, to, resin: levelCost(m, to), x: { over: { level: to, ascension: to === 90 ? 6 : 5 } } }); }
      if (m.weapon.level < 90) l.push({ id: k + 'w', type: 'weapon', who: k, weapon: m.weapon.key, from: m.weapon.level, to: 90, resin: weaponCost(m.weapon, D.meta.W[m.weapon.key].r), x: { weapon: { ...m.weapon, level: 90, ascension: 6 } } });
      for (const w of wList(k, o.usedW, { low: 1, ver: o.ver, real: o.real })) if (w.level < 90 && w.key !== m.weapon.key && D.meta.W[w.key].r >= 4 && !keys.some(j => gear[j].weapon.id === w.id)) l.push({ id: k + w.key, type: 'weapon', who: k, weapon: w.key, wid: w.id, swap: 1, from: w.level, to: 90, resin: weaponCost(w, D.meta.W[w.key].r), x: { weapon: { ...asW(w), level: 90, ascension: 6 } } });
    } return l; };
  const gainOf = q => withOver(q.who, q.x, T2 => val(T2)) - base, memo = {};
  // artifacts: one domain per member, a day of resin at a time
  keys.forEach((k, i) => { const n = C.setCount(T.members[i].artifacts), main = Object.entries(n).sort((a, c) => c[1] - a[1])[0]; if (!main) return; const dom = setDomain(main[0]); if (!dom) return; const fk = [keys.join(), k, dom, JSON.stringify(res), ...T.members[i].artifacts.map(a => a.id)].join('|'); if (!farms.has(fk)) farms.set(fk, farm(T, i, dom, 8, { res })); const c = farms.get(fk); if (c) F[k] = { dom, set: main[0], c, d: 0 }; });
  const DAY = RUNS * 20 / 7, CO = q => q.cost || q.resin, got = (f, d) => { const w = Math.floor(d / 7), a0 = w ? f.c[w - 1] : 0; return w >= f.c.length ? f.c[f.c.length - 1] : a0 + (f.c[w] - a0) * (d - 7 * w) / 7; }, farmed = () => { let q = 0; for (const k in F) q += got(F[k], F[k].d); return q; };
  const base0 = base, sum = () => base - base0 + farmed(), clears = () => gap(b, T, E * Math.exp(farmed()), o.limit) <= 1.0005; let guard = 0;
  while (guard++ < 160) {
    if (sum() >= goal && clears()) break;
    const l = opts(), rem = goal - sum(); let bestQ = null, bestE = 0, end = null;
    for (const q of l) { const g1 = memo[q.id] ??= gainOf(q), e = g1 / CO(q); if (g1 > .0015 && e > bestE) { bestE = e; bestQ = q; } if (rem > 0 && g1 >= rem && (!end || CO(q) < CO(end))) end = q; }
    for (const k in F) { const f = F[k]; if (f.d >= f.c.length * 7) continue; const w = Math.floor(f.d / 7), week = f.c[w] - (w ? f.c[w - 1] : 0), gn = got(f, f.d + 1) - got(f, f.d), e = gn / DAY; if (week > .003 && e > bestE) { bestE = e; bestQ = { type: 'farm', who: k, dom: f.dom, set: f.set, resin: DAY }; } }
    if (!bestQ) break;
    if (end && (bestQ.type === 'farm' ? rem / bestE : CO(bestQ)) >= CO(end)) bestQ = end;                 // one cheap step that finishes the job beats a longer way round
    if (bestQ.type === 'farm') { F[bestQ.who].d++; continue; }
    const g2 = gainOf(bestQ); if (g2 < memo[bestQ.id] * .8) { memo[bestQ.id] = g2; continue; } withOver(bestQ.who, { ...bestQ.x, keep: 1 }, () => 0); T = mk(); base = val(T);
    const { x, id, ...st } = bestQ; if (st.type === 'weapon' && st.swap) { const j = steps.findIndex(p => p.type === 'weapon' && p.who === st.who); if (j >= 0) steps.splice(j, 1); }
    steps.push({ ...st, w: x.weapon });
  }
  // only what is needed: drop every step the team can do without, dearest first
  const wearSteps = l => { for (const k of keys) gear[k] = { ...start[k], over: { ...start[k].over } }; for (const q of l) { const g1 = gear[q.who], was = g1.over; if (q.type === 'talent') g1.over = { ...was, talent: { ...(was.talent || tal0[q.who]), [q.talent]: q.to } }; else if (q.type === 'level') g1.over = { ...was, level: q.to, ascension: q.to === 90 ? 6 : 5 }; else g1.weapon = q.w; } T = mk(); base = val(T); };
  const loose = (l, q) => { if (q.type === 'talent') return !l.some(z => z.type === 'talent' && z.who === q.who && z.talent === q.talent && z.to > q.to); if (q.type !== 'level') return true; const top = Math.max(0, ...l.filter(z => z.type === 'talent' && z.who === q.who).map(z => z.to)); return !l.some(z => z.type === 'level' && z.who === q.who && z.to > q.to) && top <= (q.from >= 80 ? 8 : 6); };
  if (steps.length + Object.values(F).filter(f => f.d).length > 0 && clears()) {
    let again = true, list = steps.slice();
    while (again) { again = false; for (const q of list.slice().sort((x, y) => CO(y) - CO(x))) { if (!list.includes(q) || !loose(list, q)) continue; const cut = list.filter(z => z !== q); wearSteps(cut); if (clears()) { list = cut; again = true; } } }
    wearSteps(list); steps.splice(0, steps.length, ...list);
    for (const k of Object.keys(F).sort((x, y) => got(F[x], F[x].d) / (F[x].d || 1) - got(F[y], F[y].d) / (F[y].d || 1))) { const f = F[k]; let lo = 0, hi = f.d; while (lo < hi) { const m = lo + hi >> 1; f.d = m; if (clears()) hi = m; else lo = m + 1; } f.d = hi; }
  }
  // what each one adds, in order, with repeated steps joined
  wearSteps([]); let at = base; const seq = steps.slice(); seq.forEach((q, i) => { wearSteps(seq.slice(0, i + 1)); q.gain = base - at; at = base; });
  for (const k in F) if (F[k].d) steps.push({ type: 'farm', who: k, dom: F[k].dom, set: F[k].set, days: F[k].d, resin: F[k].d * DAY, gain: got(F[k], F[k].d) });
  const out = []; for (const { w, cost, ...s } of steps) { const p = out.find(q => q.type === s.type && q.who === s.who && s.type === 'talent' && q.talent === s.talent); if (p) { p.resin += s.resin; p.gain += s.gain; p.to = s.to; p.crown = p.crown || s.crown; } else out.push({ ...s }); }
  const far = Math.exp(farmed()), t = fight(b, T, E, far).t, resin = out.reduce((q, z) => q + z.resin, 0); let c = 0; out.forEach((q, i) => { c += q.gain; q.dps = Math.round(g.dps * Math.exp(c)); q.t = i === out.length - 1 ? t : fight(b, T0, E, Math.exp(c)).t; });
  const u = { need: need0, lim: o.limit, steps: out, reached: t <= o.limit + .5, t, resin, dps0: g.dps, dps: out.length ? out[out.length - 1].dps : g.dps };
  if (o.pull && o.pull !== 'none') u.buy = buy(g, b, o, u); return u;
}
/* constellations, weapons and new characters */
const SIG = { Varka: 'GestOfTheMightyWolf', Nicole: 'AngelosHeptades', Durin: 'AthameArtis', Anastasya: 'Silverdawn', Flins: 'BloodsoakedRuins', Ineffa: 'FracturedHalo', Columbina: 'NocturnesCurtainCall', Zibai: 'LightbearingMoonshard', Lauma: 'NightweaversLookingGlass', Nefer: 'ReliquaryOfTruth', Skirk: 'Azurelight', Escoffier: 'SymphonistOfScents', Mavuika: 'AThousandBlazingSuns', Mualani: 'SurfsUp', Varesa: 'VividNotions', Xilonen: 'PeakPatrolSong', Furina: 'SplendorOfTranquilWaters', Arlecchino: 'CrimsonMoonsSemblance', Clorinde: 'Absolution', Neuvillette: 'TomeOfTheEternalFlow', YumemizukiMizuki: 'SunnyMorningSleepIn', Xianyun: 'CranesEchoingCall', RaidenShogun: 'EngulfingLightning', YaeMiko: 'KagurasVerity', Nahida: 'AThousandFloatingDreams', Alhaitham: 'LightOfFoliarIncision', Wanderer: 'TulaytullahsRemembrance', Xiao: 'PrimordialJadeWingedSpear', KaedeharaKazuha: 'FreedomSworn', Odette: 'WhitelakeFrostfeather', Vesna: 'BeyondTheChrysalis', Mitya: 'StarsealedEdict', Sandrone: 'ATeaspoonOfTranscendence', Danica: 'TorrentsOfSpring', Lohen: 'DisasterAndRemorse', Linnea: 'GoldenFrostboundOath', Vodyanitsa: 'HymnOfTheMaelstrom', Citlali: 'StarcallersWatch', Venti: 'TheDaybreakChronicles', Chasca: 'AstralVulturesCrimsonPlumage', Kinich: 'FangOfTheMountainKing', Emilie: 'LumidouceElegy' };
const STD = ['Jean', 'Diluc', 'Qiqi', 'Mona', 'Keqing', 'Tighnari', 'Dehya', 'YumemizukiMizuki'], STW = /^(Skyward|AmosBow|LostPrayer|WolfsGravestone|AquilaFavonia|QuantumCatalyst|ExaiphanesBlade)/;   // nobody can choose to pull these
const RAISE = 4700;                              // resin to bring a new character to level 90 with two talents at 9
const quick = keys => keys[0] === 'Xiao' ? 1 : 0;
function match(g, T0, res, o) { if (!T0.lite) return 1; const F = build(g.keys, g.gear, { enemy: o.enemy }), sum = T => { const t = compile(T); setRes(t, res); wearAll(t, T); return t.total(); }; return F ? sum(F) / sum(T0) : 1; }
function shop(g, b, o) {                          // what can be bought for this team, and what it adds
  const SS = inSeason(o);
  const keys = g.keys, res = mainRes(b), en = { enemy: o.enemy, lite: quick(keys) }, M = D.meta, whale = o.pull === 'whale', cs = (o.ban || {}).c || [], ws = (o.ban || {}).w || [], gear = Object.fromEntries(keys.map(k => [k, { ...g.gear[k], over: { ...(g.gear[k].over || {}) } }]));
  const mk = () => build(keys, gear, en), val = T => { const t = compile(T); setRes(t, res); wearAll(t, T); return Math.log(t.total()); }, own = new Set(D.acc.weapons.map(w => w.key));
  const put = q => { const x = gear[q.who]; gear[q.who] = q.type === 'sig' ? { ...x, weapon: { id: 'new-' + q.weapon, key: q.weapon, level: 90, ascension: 6, refinement: 1 } } : { ...x, over: { ...x.over, constellation: q.to } }; return x; };
  const S = { gear, T: mk(), sum: 0, put, mk }; S.base = val(S.T); S.eff = o.eff * match({ keys, gear }, S.T, res, o);
  const cands = () => { const l = []; keys.forEach((k, i) => { const m = S.T.members[i];
      if (M.C[k].r === 5 && !k.startsWith('Traveler') && !STD.includes(k) && (whale || cs.includes(k))) for (let j = m.constellation + 1; j < 7; j++) l.push({ type: 'con', who: k, from: m.constellation, to: j, n: j - m.constellation });
      for (const w in M.W) if (M.W[w].r === 5 && M.W[w].w === M.C[k].w && !own.has(w) && !STW.test(w) && (!SS || SS.w(w)) && w !== m.weapon.key && !keys.some(z => gear[z].weapon.key === w) && (whale ? SIG[k] === w || i === 0 || g.share[i] > .15 : ws.includes(w))) l.push({ type: 'sig', who: k, weapon: w, n: 1 }); });
    return l; }, weigh = q => { const old = put(q); q.gain = val(mk()) - S.base; gear[q.who] = old; return q; }, memo = {}, idOf = q => q.who + (q.type === 'con' ? q.to : q.weapon);
  S.list = () => cands().map(weigh);
  // the best value for money; what looked weak last time is only weighed again when it could still win
  S.best = room => { const l = cands().filter(q => q.n <= room).map(q => [q, memo[idOf(q)] === undefined ? 99 : memo[idOf(q)] * 1.2 + .002]).sort((x, y) => y[1] - x[1]); let b = null; for (const [q, most] of l) { if (b && b.gain / b.n >= most) break; weigh(q); memo[idOf(q)] = q.gain / q.n; if (q.gain / q.n > .012 && (!b || q.gain / q.n > b.gain / b.n)) b = q; } return b; };
  S.take = q => { for (const k in memo) if (k.startsWith(q.who)) delete memo[k]; put(q); S.T = mk(); const v = val(S.T); q.gain = v - S.base; S.sum += q.gain; S.base = v; q.dps = Math.round(g.dps * Math.exp(S.sum)); q.t = fight(b, S.T, S.eff).t; };
  return S;
}
function buy(g, b, o, u0) {                       // one purchase at a time, best value first, then resin for whatever is left
  const S = shop(g, b, o), whale = o.pull === 'whale', nw = g.nw || [], items = nw.map(k => ({ type: 'char', who: k, n: 1, dps: g.dps, t: u0.t0 || fight(b, S.T, S.eff).t })), snaps = [], max = o.skin ? 24 : whale ? 14 : 7; let n = 0;
  if (nw.length) snaps.push({ k: items.length, after: { resin: u0.resin, steps: u0.steps, reached: u0.reached, t: u0.t, dps: u0.dps } });
  while (n < max) {
    const q = S.best(max + 1 - n); if (!q) break; S.take(q); n += q.n;
    const p = items[items.length - 1]; if (p && p.type === 'con' && q.type === 'con' && p.who === q.who) { p.to = q.to; p.n += q.n; p.gain += q.gain; p.dps = q.dps; p.t = q.t; } else items.push(q);
    const done = q.t <= o.limit + .05; if (done || snaps.length < (whale ? 1 : 3)) { const g2 = { ...g, nw: [], dps: q.dps, gear: Object.fromEntries(g.keys.map(k => [k, { ...S.gear[k] }])) }, r = done ? { resin: 0, steps: [], reached: true, t: q.t, dps: q.dps } : upgrade(g2, b, { ...o, pull: 'none' }); snaps.push({ k: items.length, items: items.map(z => ({ ...z })), after: { resin: r.resin || 0, steps: r.steps, reached: r.reached, t: r.t, dps: r.dps } }); }
    if (done) break;
  }
  if (items.length && (!snaps.length || !snaps[snaps.length - 1].after.reached) && items.length > nw.length) { const g2 = { ...g, nw: [], dps: items[items.length - 1].dps, gear: Object.fromEntries(g.keys.map(k => [k, { ...S.gear[k] }])) }, r = upgrade(g2, b, { ...o, pull: 'none' }); snaps.push({ k: items.length, items: items.map(z => ({ ...z })), after: { resin: r.resin || 0, steps: r.steps, reached: r.reached, t: r.t, dps: r.dps } }); }
  if (!snaps.length) return null; const W = whale ? 600 : 2500, worth = x => (x.items || items.slice(0, x.k)).reduce((a, z) => a + z.n, 0) * W + x.after.resin + (x.after.reached ? 0 : 1e5 + x.after.t * 100), z = snaps.sort((x, y) => worth(x) - worth(y))[0];
  return { items: z.items || items.slice(0, z.k), after: z.after };
}
function options(g, b, o) {                       // every single purchase on its own, strongest first
  const S = shop(g, b, o), l = S.list().filter(q => q.gain > .012), out = [], best = {}; for (const q of l) if (q.type === 'con') { const k = q.who, r = (best[k] ??= {}); if (q.n === 1) r.one = q; if (!r.jump || q.gain / q.n > r.jump.gain / r.jump.n) r.jump = q; if (q.to === 6) r.six = q; }
  for (const k in best) out.push(...new Set([best[k].one, best[k].jump, o.pull === 'whale' ? best[k].six : null].filter(Boolean))); const cnt = {}; for (const q of l.filter(x => x.type === 'sig').sort((x, y) => y.gain - x.gain)) if ((cnt[q.who] = (cnt[q.who] || 0) + 1) <= 2) out.push(q);
  return out.sort((x, y) => y.gain - x.gain).slice(0, o.pull === 'whale' ? 12 : 6).map(q => { const old = S.put(q), T = S.mk(); S.gear[q.who] = old; return { ...q, dps: Math.round(g.dps * Math.exp(q.gain)), t: fight(b, T, S.eff).t }; });
}

/* ---------- Dust of Enlightenment ---------- */
const TOP = Object.fromEntries(SUBW.map(x => [x[0], x[2]]));
function dealt(a) {                               // how many of the 8 or 9 rolls sit in each substat
  const V = a.substats.map(q => q.value / TOP[q.key]); let best = null; const go = (i, n, e) => { if (i === 4) { const s = n.reduce((x, y) => x + y, 0); if ((s === 8 || s === 9) && (!best || e < best.e)) best = { n: n.slice(), e }; return; } for (let k = 1; k <= 6; k++) { const q = V[i] / k; if (q < .67 || q > 1.03) continue; n.push(k); go(i + 1, n, e + (q - .85) ** 2 * k); n.pop(); } };
  go(0, [], 0); return best && best.n;
}
function reroll(o) {                              // o.base: the team on the page
  const T = fromPage(o.base), t = compile(T), out = [], N = 220; setRes(t, o.res); wearAll(t, T); const v0 = t.total();
  T.members.forEach((m, i) => { const er0 = t.v[t.er[i]] * 100, need = Math.min(er0, o.er && o.er[m.key] !== undefined ? o.er[m.key] : erOf(m.key, m.key === T.active));
    for (const a of m.artifacts) { if (a.rarity !== 5 || a.level < 20 || a.substats.length !== 4 || a.substats.some(q => !TOP[q.key])) continue; const n = dealt(a); if (!n) continue;
      wearAll(t, T); t.run(t.all); const F = t.focus(STAT.map(s => i + '.' + s)), slot = a.substats.map(q => t.name[i + '.' + q.key]), full = a.substats.map(q => t.x[t.name[i + '.' + q.key]] || 0), own = a.substats.map(q => dec(q.key, q.value)), first = own.map((v, k) => v / n[k]), one = a.substats.map(q => dec(q.key, TOP[q.key])), U = n.reduce((x, y) => x + y, 0) - 4; let best = null;
      if (slot.every(x => x === undefined)) continue;
      for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) { seed = 4242; let win = 0, up = 0; const top = [];
        for (let r = 0; r < N; r++) { const at = []; for (let z = 0; z < U; z++) at.push(Math.floor(rnd() * 4)); let c = at.filter(x => x === p || x === q).length; for (let z = U - 1; z >= 0 && c < 2; z--) if (at[z] !== p && at[z] !== q) { at[z] = rnd() < .5 ? p : q; c++; }
          const nu = first.slice(); for (const x of at) nu[x] += one[x] * (.7 + .1 * Math.floor(rnd() * 4)); for (let k = 0; k < 4; k++) if (slot[k] !== undefined) t.x[slot[k]] = full[k] - own[k] + nu[k];
          t.run(F.nodes); let v = t.sum(F); const e = t.v[t.er[i]] * 100; if (e < need - .5) v *= Math.max(.5, 1 - 1.2 * (need - e) / 100); if (v > v0 * 1.0005) { win++; up += v / v0 - 1; } top.push(v / v0 - 1); }
        if (!best || up / N > best.up) { top.sort((x, y) => y - x); best = { pair: [a.substats[p].key, a.substats[q].key], up: up / N, p: win / N, hi: Math.max(0, top[Math.floor(N * .1)]) }; } }
      for (let k = 0; k < 4; k++) if (slot[k] !== undefined) t.x[slot[k]] = full[k];
      const dust = ['flower', 'plume'].includes(a.slotKey) ? 1 : 2; out.push({ who: m.key, id: a.id, slot: a.slotKey, ...best, dust, rolls: U }); } });
  return out.sort((x, y) => y.up / y.dust - x.up / x.dust);
}
const enemyOf = o => ({ enemyLevel: o.level || 110, ...(o.beta ? {} : { live: 1 }) });
const pack = g => ({ keys: g.keys, ...(g.nw && g.nw.length ? { nw: g.nw } : {}), dps: g.dps, duration: g.duration, share: g.share, er: g.er, sustain: !!g.sustain, ...(g.t !== undefined ? { t: +g.t.toFixed(1), seg: g.seg, note: g.note } : {}), gear: Object.fromEntries(Object.entries(g.gear).map(([k, x]) => [k, { w: x.weapon, a: x.artifacts.map(a => a.id), ...(x.over ? { over: x.over } : {}) }])) });
const byId = i => D.acc.artifacts.find(a => a.id === i), unpack = g => Object.fromEntries(Object.entries(g.gear).map(([k, x]) => [k, { weapon: x.w, artifacts: x.a.map(byId).filter(Boolean), ...(x.over ? { over: x.over } : {}) }]));

root.Solver = { init(d) { D = { ...d, build: d.build || {} }; cache.clear(); farms.clear(); if (D.engine && D.engine.traveler) { D.engine.traveler(D.acc.tg); R.traveler(D.acc.tg); } return 1; }, get D() { return D; }, Tape, compile, build, refit, gearFor, gearTeam, measure, reach, options, reroll, SIG, RAISE, STD, wearAll, setRes, vec, STAT, SI, fight, gap, mainRes, bestBuild, choose, wearing, spend, front, homes, scan, times, split, gearPlan, upgrade, farm, DOMAIN, enemyOf, pack, unpack, wList, asW, erOf, ELE };
})(typeof window === 'undefined' ? globalThis : window);

(function (root) {                                // one door for the worker and for the page when workers are blocked
  const S = root.Solver;
  root.Jobs = (type, a, step) => {
    if (type === 'init') { if (root.Teams) root.Teams.own(a.mine); return S.init({ acc: a.acc, meta: a.meta, engine: root.GOEngine || GOEngine, build: a.build, live: a.live }); }
    if (type === 'build') return S.bestBuild(a.key, a.main, a.o);
    if (type === 'scan') return S.scan(a.main, a.o, step);
    if (type === 'times') return a.teams.map((k, i) => { let g = a.g ? a.g[i] : null; if (a.pick) { g = S.choose(k); if (g && !g.some(Boolean)) g = null; } const t = S.times(k, a.o, g); return t && { t, g: g || 0, c: S.spend(k, S.wearing(k, g)) }; });
    if (type === 'timesAll') return a.teams.map(k => a.list.map(o => S.times(k, o)));
    if (type === 'fight') { const T = S.build(a.keys, S.unpack({ gear: a.gear }), { enemy: S.enemyOf(a.o) }); return a.o.bosses.map(b => S.fight(b, T, a.o.eff).t); }
    if (type === 'gear') { const g = S.gearTeam(a.keys, a.o || {}); return g && S.pack(g); }
    if (type === 'split') return S.split(a.found, a.o);
    if (type === 'plan') { const P = S.gearPlan(a.teams, a.o); if (!P) return null; step && step(.5); const usedW = new Set(P.flatMap(g => g.keys.map(k => g.gear[k].weapon.id))); const over = P.filter(g => g.t > 60).length, spare = P.reduce((s, g) => s + Math.max(0, 60 - g.t), 0), lim = g => !a.o.skin ? a.o.aim || a.o.limit : g.t <= 60 ? 60 : 60 + spare / Math.max(1, over); const one = (i, limit) => S.upgrade(P[i], a.o.bosses[i], { ...a.o, limit, enemy: S.enemyOf(a.o), usedW }), fits = u => u.reached || (u.buy && u.buy.after.reached);
      // no room for a comfortable margin: the least that still clears
      const up = i => { const l = lim(P[i]), u = one(i, l); if (fits(u) || a.o.skin || l >= a.o.limit) return u; const v = one(i, a.o.limit); return fits(v) ? { ...v, tight: 1 } : v; }, U = P.map((g, i) => { step && step(.5 + i / 6); return up(i); });
      // two teams can't both raise the same spare weapon: the one that clears with it keeps it
      const wants = i => new Set([...(U[i].steps || []), ...(U[i].buy ? U[i].buy.after.steps : [])].filter(s => s.wid).map(s => s.wid)), order = [0, 1, 2].sort((x, y) => (U[y].reached - U[x].reached) || x - y);
      order.forEach((i, n) => { if (n && [...wants(i)].some(w => usedW.has(w))) U[i] = up(i); wants(i).forEach(w => usedW.add(w)); });
      return { P: P.map(S.pack), U }; }
    if (type === 'wish') { const g = { ...a.g, gear: S.unpack(a.g) }; return S.options(g, a.o.bosses[a.i], { ...a.o, enemy: S.enemyOf(a.o) }); }
    if (type === 'reroll') return S.reroll(a);
  };
})(typeof window === 'undefined' ? globalThis : window);
