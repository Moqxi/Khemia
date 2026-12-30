{
const $ = i => document.getElementById(i), C = window.Core, E = window.GOEngine, Roles = window.Roles, Solver = window.Solver, B = window.Bosses, P0 = window.PICS, Teams = window.Teams, Banners = window.Banners;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const f = x => Math.round(x || 0).toLocaleString('en-US'), p1 = x => (100 * (x || 0)).toFixed(1) + '%';
const EC = { pyro: '#ff7a4d', hydro: '#4aa8ff', anemo: '#5fdcb4', electro: '#b98cff', dendro: '#9bd447', cryo: '#9fe3f5', geo: '#f0b93c' };
const SN = { hp: 'HP', hp_: 'HP%', atk: 'ATK', atk_: 'ATK%', def: 'DEF', def_: 'DEF%', eleMas: 'EM', enerRech_: 'Energy Recharge', critRate_: 'CRIT Rate', critDMG_: 'CRIT DMG', heal_: 'Healing', physical_dmg_: 'Physical DMG', all_dmg_: 'All DMG', normal_dmg_: 'Normal DMG', charged_dmg_: 'Charged DMG', plunging_dmg_: 'Plunge DMG', skill_dmg_: 'Skill DMG', burst_dmg_: 'Burst DMG', plunging_dmgInc: 'Plunge flat DMG', all_dmgInc: 'Flat DMG', enemyDefRed_: 'Enemy DEF reduction' };
for (const e in EC) { const n = e[0].toUpperCase() + e.slice(1); SN[e + '_dmg_'] = n + ' DMG'; SN[e + '_enemyRes_'] = 'Enemy ' + n + ' RES'; }
SN.physical_dmg_ = 'Physical DMG';
const sn = k => SN[k] || k.replace(/_/g, ' ');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }, del(k) { try { localStorage.removeItem(k) } catch {} } };
let leaks = store.get('khemia.leaks') !== false, slots = [], on = '';                    // the loaded accounts, and which one is open
const my = { get: k => store.get(`khemia.${on}.${k}`), set: (k, v) => on && store.set(`khemia.${on}.${k}`, v) }, PARTS = ['acc', 'cur', 'saved', 'res', 'res0', 'pfp', 'bn', 'clears'], rk = () => leaks ? 'res' : 'res0', me = () => slots.find(s => s.id === on), keep = () => { store.set('khemia.slots', slots); store.set('khemia.on', on); };
let meta, acc, T, R, sel = 0, open = -1, hist = [], saved = [], presets = [], res = null, shipped = null, given = null, pool = null, busy = null, erNow = {}, skipped = [], boxed = !!window.claude || window !== window.top, pics = !boxed;
const ui = { who: {}, more: {}, inc: {}, b: 0, r: 0, h: 0, d: 0, solo: !!store.get('khemia.solo') }, nameOf = k => k === 'Pingmo' ? 'Pingmo' : meta.C[k] ? meta.C[k].n : k, short = k => nameOf(k).replace('Yumemizuki ', '').replace('Kaedehara ', '').replace('Raiden ', '').replace('Kuki ', '').replace('Traveler (', '').replace(/^(Cryo|Pyro|Anemo|Geo|Electro|Dendro|Hydro)\)$/, '$1 Traveler'), locOf = k => k.startsWith('Traveler') ? 'Traveler' : k;

/* ---------- pictures: the game's own icons and art, linked from lunaris.moe with enka.network as backup ---------- */
const LU = 'https://api.lunaris.moe/data/assets/', NK = 'https://enka.network/ui/', col = k => EC[meta.C[k] ? meta.C[k].e : 'hydro'], rar = k => 'r' + (meta.C[k] ? meta.C[k].r : 5);
const im = (dir, file, cls = '') => `<img${cls && ` class="${cls}"`} src="${LU}${dir}/${file}.webp" data-alt="${NK}${file}.png" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
const none = '<i hidden></i>', elem = e => pics ? `<span class="el" style="--e:${EC[e]}" title="${e[0].toUpperCase() + e.slice(1)}">${im('icons', e)}</span>` : '';
const face = k => pics ? `<span class="face ${rar(k)}">${P0.c[k] ? im('avataricon', 'UI_AvatarIcon_' + P0.c[k]) : ''}</span>` : none;
const wico = k => pics ? `<span class="ico r${meta.W[k].r}">${P0.w[k] ? im('weaponicon', 'UI_EquipIcon_' + P0.w[k]) : ''}</span>` : none;
const SN2 = { flower: 4, plume: 2, sands: 5, goblet: 1, circlet: 3 }, aico = (s, sl, r = 5) => pics ? `<span class="ico r${r}">${P0.a[s] ? im('artifacts', 'UI_RelicIcon_' + P0.a[s] + '_' + SN2[sl]) : ''}</span>` : none;
const wish = k => pics ? `<span class="art ${rar(k)}">${!P0.c[k] ? '' : k.startsWith('Traveler') ? im('avataricon', 'UI_AvatarIcon_' + P0.c[k]) : im('gachaicon', 'UI_Gacha_AvatarIcon_' + P0.c[k])}${meta.C[k] ? elem(meta.C[k].e) : elem('hydro')}</span>` : '';
const splash = k => pics && P0.c[k] ? `<div class="spl" style="--e:${col(k)}">${im('gachaimg', 'UI_Gacha_AvatarImg_' + P0.c[k])}</div>` : '';
const NA = { sword: 'Skill_A_01', bow: 'Skill_A_02', polearm: 'Skill_A_03', claymore: 'Skill_A_04', catalyst: 'Skill_A_Catalyst_MD' }, tico = (k, t) => t === 'auto' ? NA[meta.C[k].w] : (P0.s[k] || [`Skill_S_${P0.c[k]}_01`, `Skill_E_${P0.c[k]}_01_HD`])[t === 'skill' ? 0 : 1];
const cico = (k, n) => P0.k[k] ? P0.k[k][n - 1] : 'UI_Talent_' + ['S_#_01', 'S_#_02', 'U_#_01', 'S_#_03', 'U_#_02', 'S_#_04'][n - 1].replace('#', P0.c[k]), disc = f => pics ? `<span class="dsc">${im('skills', f)}</span>` : none, cur = n => pics ? im('items', 'UI_ItemIcon_' + n, 'cur') : '', si = f => pics ? im('icons', f) : '';
document.addEventListener('error', e => { const t = e.target; if (t.tagName !== 'IMG') return; const u = t.dataset.alt; if (u) { delete t.dataset.alt; t.src = u; } else t.remove(); }, true);
function probe() {
  const set = v => { const was = pics; pics = v; document.body.classList.toggle('text', !v); $('tx').hidden = v; $('tx').firstElementChild.textContent = boxed ? 'This is the text-only view, because Claude blocks Genshin\'s pictures. Open moqxi.github.io/Khemia in your browser to see every portrait, weapon, artifact and boss.' : 'Genshin\'s pictures didn\'t load. Check your connection, then reload the page.'; if (was !== v && meta) { update(); drawAll(); } };
  set(pics); const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => set(true); i.onerror = () => { const j = new Image(); j.referrerPolicy = 'no-referrer'; j.onload = () => set(true); j.onerror = () => set(false); j.src = NK + 'UI_AvatarIcon_Xiao.png'; }; i.src = LU + 'avataricon/UI_AvatarIcon_Xiao.webp';
}

/* ---------- season and settings ---------- */
const today = new Date().toISOString().slice(0, 10), live = B.SEASONS.find(s => s.from <= today && today < s.to) || B.SEASONS[B.SEASONS.length - 1];
let clears = [];                             // your own logged clears: { m boss, v season, d difficulty, t seconds, keys }
let S = { v: live.v, diff: 'dire', eff: 90, sustain: false, pull: 'none', real: true, ...(store.get('khemia.set') || {}) }; if (!B.SEASONS.some(s => s.v === S.v)) S.v = live.v;
const seasons = () => leaks ? B.SEASONS : B.SEASONS.filter(s => s.from <= today); if (!seasons().some(s => s.v === S.v)) S.v = live.v;
// banners that run during the season on screen; a season that is still going only counts what you can still pull on
const bans = () => { const se = SE(), from = se.to > today ? today : se.from; return Banners.filter(b => b.from < se.to && b.to > from); }, banC = () => [...new Set(bans().flatMap(b => b.c))];
const canPull = () => { if (S.pull === 'none') return []; const own = new Set(acc.characters.map(c => c.key)), l = banC(); return [...new Set([...Object.keys(Roles.MAIN), ...Object.keys(Roles.SUP)])].filter(k => !own.has(k) && inSea(k) && meta.C[k].r === 5 && !k.startsWith('Traveler') && (S.pull === 'whale' ? !Solver.STD.includes(k) : l.includes(k))); };
const old = () => parseFloat(S.v) < parseFloat(live.v), skin = () => S.pull === 'whale' && S.diff === 'dire', inSea = k => !old() || Teams.out.char(k, S.v);   // past seasons only use what was out back then
const SE = () => B.SEASONS.find(s => s.v === S.v), hpOf = b => S.diff === 'dire' ? b.hp : b.hpF, args = () => ({ bosses: SE().bosses.map(b => ({ m: b.m, hp: hpOf(b), res: b.res })), eff: S.eff / 100, limit: 120, ver: old() ? S.v : '', fear: S.diff !== 'dire', skin: skin(), level: S.diff === 'dire' ? 110 : 105, beta: parseFloat(S.v) >= 7.4, sustain: S.sustain, keep: 12, real: S.real, pull: S.pull, nw: S.pull === 'whale' ? 4 : 15, ban: { c: banC(), w: banC().map(k => Solver.SIG[k]).filter(Boolean) } }), key = () => [S.v, S.diff, S.eff, S.sustain ? 1 : 0, S.pull, S.real ? 1 : 0, ...clears.map(c => [c.m, c.v, c.d, c.t, c.keys.join('/')].join())].join('|'), plan0 = () => res && res.st[key()];
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/* ---------- background work ---------- */
const sig = a => { let h = 7; const s = JSON.stringify([a.characters.map(c => [c.key, c.level, c.constellation, c.talent.auto, c.talent.skill, c.talent.burst]), a.weapons.map(w => [w.key, w.level, w.refinement, w.location]), a.artifacts.map(x => [x.id, x.level, x.location, x.substats.map(q => q.value)])]); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return h; };
const artOf = i => acc.artifacts.find(a => a.id === i), unpackB = b => b && Object.fromEntries(Object.entries(b).map(([k, x]) => [k, { weapon: x.w, artifacts: x.a.map(artOf).filter(Boolean), ...(x.alt ? { alt: x.alt.map(z => ({ weapon: z.w, artifacts: z.a.map(artOf).filter(Boolean) })) } : {}) }]));
const bdOf = r => r && unpackB({ ...r.build, ...(r.nb || {}) }), packB = b => ({ w: b.weapon, a: b.artifacts.map(z => z.id), ...(b.alt && b.alt.length ? { alt: b.alt.map(packB) } : {}) });
function makePool(build) {                 // damage runs in workers; if the browser blocks them it runs here, more slowly
  const n = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), W = [], wait = []; let id = 0, inited = false, BD = build; const cb = {};
  const pump = () => { while (wait.length) { const w = W.find(x => !x.job); if (!w) return; const j = wait.shift(); w.job = j; cb[j.id] = { j, w }; w.w.postMessage({ id: j.id, type: j.type, a: j.a }); } };
  const local = async () => { while (wait.length) { await new Promise(r => setTimeout(r, 20)); if (!inited) { window.Jobs('init', { acc, meta, build: BD, live: !leaks, mine: clears.map(c => c.keys) }); inited = true; } const j = wait.shift(); if (!j) return; try { j.ok(window.Jobs(j.type, j.a, j.step)); } catch (e) { j.no(e); } } };
  const spawn = () => { const x = { w: new Worker(window.KWORK || 'worker.js?v=12'), job: 1 }; x.w.onmessage = e => { const d = e.data; if (d.id === 0) { if (x.job === 1) x.job = null; return pump(); } const q = cb[d.id]; if (!q) return; if (d.p !== undefined) return q.j.step && q.j.step(d.p); delete cb[d.id]; x.job = null; d.err ? q.j.no(Error(d.err)) : q.j.ok(d.ok); pump(); }; x.w.onerror = () => { if (x.job === 1) { W.splice(W.indexOf(x), 1); if (!W.length) local(); } else if (x.job) { x.job.no(Error('worker')); x.job = null; pump(); } }; x.w.postMessage({ id: 0, type: 'init', a: { acc, meta, build: BD, live: !leaks, mine: clears.map(c => c.keys) } }); W.push(x); };
  try { for (let i = 0; i < n; i++) spawn(); } catch { }
  return { run: (type, a, step) => new Promise((ok, no) => { wait.push({ id: ++id, type, a, step, ok, no }); W.length ? pump() : local(); }), builds: b => { BD = b; inited = false; W.forEach(x => x.w.postMessage({ id: 0, type: 'init', a: { acc, meta, build: BD, live: !leaks, mine: clears.map(c => c.keys) } })); }, stop: () => { W.forEach(x => x.w.terminate()); wait.length = 0; } };
}
const say = (t, p) => { if (!busy) return; if (p !== undefined) busy.p = p; $('optt').textContent = t; $('optb').style.width = 100 * (busy.p || 0) + '%'; };
const long = v => document.querySelectorAll('[data-long]').forEach(b => b.disabled = v);
async function job(what, fn) {
  if (busy) return; busy = { what }; const me = busy; $('opts').hidden = false; $('st').hidden = true; $('msg').textContent = ''; long(true); say(what, 0); let good = false;
  try { pool ??= makePool(bdOf(res)); await fn(() => { if (busy !== me) throw Error('stop'); }); good = true; } catch (e) { if (busy === me) { console.error(e); $('msg').textContent = 'Something went wrong while calculating. Try again, and if it repeats, load your file again.'; } }
  if (busy === me) endJob(); return good;
}
function endJob() { busy = null; setTimeout(drawStale); $('opts').hidden = true; long(false); }
const each = async (l, fn, tell) => { let n = 0; const part = {}, up = () => tell((n + Object.values(part).reduce((a, b) => a + b, 0)) / l.length, n); return Promise.all(l.map((x, i) => fn(x, p => { part[i] = p; if (busy) up(); }).then(r => { delete part[i]; n++; if (busy) up(); return r; }))); };
// Only Xiao teams change with the beta, so switching reuses everything else
function flip() {
  const from = my.get(leaks ? 'res0' : 'res'); if (!from || from.sig !== sig(acc) || (me() || {}).stale) return analyze();
  return job('Starting', async ok => {
    const o = C.clone(from), BD = unpackB(o.build), M = Roles.mains(acc), x = []; o.st = Object.fromEntries(Object.entries(o.st).filter(([k]) => parseFloat(k) < 7.4)); 
    if (M.includes('Xiao')) {
      say('Updating Xiao', .05); pool.builds(BD); const b = await pool.run('build', { key: 'Xiao', main: true }); ok(); if (b) { BD.Xiao = b; pool.builds(BD); o.build.Xiao = { w: b.weapon, a: b.artifacts.map(z => z.id) }; }
      const s = await pool.run('scan', { main: 'Xiao', o: {} }, p => say('Scoring Xiao teams', .1 + .5 * p)); ok(); x.push(...(s.teams.length ? [s] : []));
    }
    o.found = [...o.found.filter(q => q.main !== 'Xiao'), ...x].sort((p, q) => q.teams[0].dps - p.teams[0].dps); o.count = o.found.reduce((n, q) => n + q.count, 0);
    res = { ...o, top: undefined, topR: undefined, solo: undefined, soloR: undefined }; await tops(ok, .6, [...(o.top || []), ...(o.topR || [])].filter(g => g.keys[0] !== 'Xiao'));
    if (!plan0()) await plan(ok, .7); if (ui.solo) await solo(ok); my.set(rk(), res); drawAll();
  });
}
function setLeaks(v) {
  leaks = v; store.set('khemia.leaks', v); if (busy) endJob(); if (pool) pool.stop(); pool = null; stc.clear(); ui.who = {}; ui.more = {}; if (!seasons().some(s => s.v === S.v)) S.v = live.v;
  res = null; useRes(my.get(rk())); if (leaks) useRes(shipped); push(); leakT(T); makePresets(); drawPicker(); update(); drawAll(); if (has0()) { if (!res) flip(); else if (!plan0()) replan(); } drawAll();
}
const seen = t => !S.real || Teams.level(t.keys) >= 2 || Teams.mine.has(t.keys.slice().sort().join()), V = n => n + (S.real ? 'R' : '');       // with the setting on, only line-ups other players use
async function tops(ok, from, old = []) {     // the five strongest teams, one per on-field character, with the gear shared out
  const p0 = res.found.map(x => x.teams.find(seen)).filter(Boolean), l = (p0.length ? p0 : res.found.map(x => x.teams[0])).sort((a, b) => b.dps - a.dps).slice(0, 8);
  res[V('top')] = (await each(l, t => { const g = old.find(g => g.keys.join() === t.keys.join()); return g ? Promise.resolve(g) : pool.run('gear', { keys: t.keys, o: { real: S.real } }); }, p => say('Sharing gear inside the best teams', from + .06 * p))).filter(Boolean).sort((a, b) => b.dps - a.dps).slice(0, 5); ok();
}
/* five teams that share no character: keep the best few hundred line-ups at every step */
function apart() {
  const id = {}; let n = 0; const mask = ks => ks.reduce((m, k) => m | 1n << BigInt(id[k] ??= n++), 0n), l = res.found.flatMap(x => x.teams).filter(seen).sort((a, b) => b.dps - a.dps).map(t => ({ t, m: mask(t.keys) })); let S1 = [{ m: 0n, v: 0, i: -1, p: [] }], best = S1[0];
  for (let k = 0; k < 5; k++) { const nx = []; for (const s of S1) { let c = 0; for (let i = s.i + 1; i < l.length && c < 60; i++) if (!(s.m & l[i].m)) { c++; nx.push({ m: s.m | l[i].m, v: s.v + l[i].t.dps, i, p: [...s.p, l[i].t] }); } } if (!nx.length) break; nx.sort((a, b) => b.v - a.v); S1 = nx.slice(0, 500); best = S1[0]; }
  return best.p;
}
async function solo(ok) { const l = apart(); res[V('solo')] = (await each(l, t => pool.run('gear', { keys: t.keys, o: { real: S.real } }), (p, n) => say(`Finding gear for five separate teams, ${n} of ${l.length}`, p))).filter(Boolean).sort((a, b) => b.dps - a.dps); ok(); }
const best5 = () => (res && (res[V('top')] || res.topR || res.top)) || [];
function analyze() {
  return job('Starting', async ok => {
    const M = Roles.mains(acc), U = Roles.sups(acc); if (!M.length) { $('msg').textContent = 'No built on-field character found. The search needs at least one at level 80 with their main talent at 6.'; return; }
    const bl = [...M.map(k => [k, true]), ...U.filter(k => !M.includes(k)).map(k => [k, false])], BD = {};
    (await each(bl, ([key, main], st) => pool.run('build', { key, main, o: { real: true } }, st), (p, n) => say(`Finding everyone's best gear, ${n} of ${bl.length}`, .14 * p))).forEach((b, i) => { if (b) BD[bl[i][0]] = b; }); ok(); pool.builds(BD);
    const found = (await each(M, (k, st) => pool.run('scan', { main: k, o: {} }, st), (p, n) => say(`Scoring every team, ${n} of ${M.length} characters done`, .14 + .5 * p))).filter(x => x.teams.length).sort((a, b) => b.teams[0].dps - a.teams[0].dps); ok();
    res = { v: 12, sig: sig(acc), when: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), count: found.reduce((s, x) => s + x.count, 0), build: Object.fromEntries(Object.entries(BD).map(([k, x]) => [k, packB(x)])), found, st: {} }; await tops(ok, .64);
    if (first && best5()[0]) { first = false; load(teamOf(best5()[0].keys, gearOf(best5()[0]))); } await plan(ok, .7); if (ui.solo) await solo(ok); my.set(rk(), res); if (me()) me().stale = false; face0(); keep(); drawAll();
  });
}
// what a route costs, in resin: buying is dear unless you asked for it
const limOf = u => u.lim || 120, worth = (b, lim = 120) => b.items.reduce((s, z) => s + z.n * (S.pull === 'whale' ? 600 : 2500) + (z.type === 'char' ? Solver.RAISE : 0), 0) + b.after.resin + (b.after.reached ? 0 : 3e4 + Math.max(0, b.after.t - lim) * 1500), free = u => u.reached ? u.resin || 0 : 3e4 + Math.max(0, u.t - limOf(u)) * 1500;
const buys = u => u.buy && (u.buy.items.some(z => z.type === 'char') || worth(u.buy, limOf(u)) < free(u)), price = u => buys(u) ? worth(u.buy, limOf(u)) : free(u), tms = {};
// your own logged clear with these four: a Dire clear also counts for Fearless, and another season's clear is scaled to this one's HP
const sameTeam = (a, b) => a.length === b.length && a.every(k => b.includes(k));
function mineT(keys, b, all) { let best = 0; for (const c of clears) { if (c.m !== b.m || !sameTeam(c.keys, keys) || (S.diff === 'dire' && c.d !== 'dire')) continue; const se = B.SEASONS.find(x => x.v === c.v), q = se && se.bosses.find(x => x.m === c.m); if (!q) continue; const t = (c.t || 110) * hpOf(b) / (c.d === 'dire' ? q.hp : q.hpF); if (!best || t < best) best = t; } return best; }
const popOf = (keys, b, cost) => Teams.score(keys, { boss: b.m, v: S.v, cost, fast: skin(), fear: S.diff !== 'dire' });
// gear for a past season: only sets and weapons that were out by then
async function seasonGear(ok, own, BD, ver, tell) {
  const fits = x => Teams.out.weapon(x.weapon.key, ver) && x.artifacts.every(a => Teams.out.set(a.setKey, ver)), out = { ...BD }, miss = []; res.vb ??= {}; const kept = res.vb[ver] ??= {};
  for (const k of new Set(own.flatMap(t => t.keys))) { const x = BD[k]; if (!x) continue; const l = [x, ...(x.alt || [])].filter(fits); if (fits(x)) out[k] = { ...x, alt: l.slice(1) }; else if (kept[k]) out[k] = unpackB({ [k]: kept[k] })[k]; else miss.push(k); }
  (await each(miss, (k, st) => pool.run('build', { key: k, main: !Roles.SUP[k], o: { real: true, ver } }, st), tell)).forEach((x, i) => { if (x) { kept[miss[i]] = packB(x); out[miss[i]] = x; } else delete out[miss[i]]; }); ok(); return out;
}
async function plan(ok, from = 0) {          // three teams, nothing shared, cheapest line-up to finish
  const se = SE(), o = args(), id = key(), F = o.fresh = canPull(), BD = bdOf(res), U = new Set(Roles.sups(acc)), M = Roles.mains(acc), every1 = res.found.flatMap(x => x.teams).filter(t => t.keys.every(inSea)), have = new Set(every1.map(t => t.keys.slice().sort().join())), nu = [], left = p => from + (1 - from) * p;
  if (F.length) {                            // characters you could pull, in the exact line-ups people clear with
    res.nb ??= {}; const miss = F.filter(k => !res.nb[k]); if (miss.length) { (await each(miss, (k, st) => pool.run('build', { key: k, main: !Roles.SUP[k], o: { real: true } }, st), (p, n) => say(`Trying characters you could pull, ${n} of ${miss.length}`, left(.1 * p)))).forEach((b, i) => { if (b) res.nb[miss[i]] = packB(b); }); ok(); }
    for (const t of Teams.LIST) { const n = t.keys.filter(k => F.includes(k)); if (n.length !== 1 || !t.keys.every(k => k === n[0] || (inSea(k) && (U.has(k) || M.includes(k))))) continue; for (const ks of Solver.front(t.keys, new Set([...M, n[0]]))) nu.push({ keys: ks, sus: Roles.sustain(ks) ? 1 : 0, nw: n }); }
  }
  for (const c of clears) if (!have.has(c.keys.slice().sort().join()) && c.keys.every(k => inSea(k) && acc.characters.some(x => x.key === k))) { const l = Solver.front(c.keys)[0]; if (l) { have.add(c.keys.slice().sort().join()); every1.push({ keys: l, sus: Roles.sustain(l) ? 1 : 0, pick: 1 }); } }
  const real = every1.filter(seen); let own = S.real && real.length ? real : every1, gear = { ...BD, ...unpackB(res.nb || {}) };
  if (o.ver) gear = await seasonGear(ok, [...own, ...nu], gear, o.ver, (p, n) => say(`Finding gear that was out in ${se.v}`, left(.1 + .12 * p)));
  pool.builds(gear);
  const tid = [S.v, S.diff, S.eff, leaks].join(); if (tms.id !== tid || tms.res !== res) Object.assign(tms, { id: tid, res, m: new Map() });
  const time = async (l, a, z) => { const todo = l.filter(t => !tms.m.has(t.keys.join())), part = []; for (let i = 0; i < todo.length; i += 16) part.push(todo.slice(i, i + 16)); if (part.length) (await each(part, p => pool.run('times', { teams: p.map(t => t.keys), g: p.map(t => t.g || 0), pick: !!o.ver || p.some(t => t.nw || t.pick), o }), p => say(`Timing every team against the ${se.v} bosses`, left(a + (z - a) * p)))).flat().forEach((t, i) => tms.m.set(todo[i].keys.join(), t)); ok(); };
  await time([...own, ...nu], .22, .45);
  const info = t => { const q = tms.m.get(t.keys.join()); if (!q) return null; const mine = se.bosses.map(b => mineT(t.keys, b)); return { keys: t.keys, sus: t.sus, nw: t.nw, t: q.t, mine, p: se.bosses.map((b, i) => mine[i] ? 99 : popOf(t.keys, b, q.c)), ch: se.bosses.map(b => Teams.stat(t.keys, { boss: b.m, v: S.v, cost: q.c, fear: o.fear }).cheap) }; };
  const L = [], add = async (l, x) => { const got = new Set(L.map(q => q.teams.join())); L.push(...(await pool.run('split', { found: [{ teams: l.map(info).filter(Boolean) }], o: { ...o, ...x } })).filter(q => !got.has(q.teams.join()))); ok(); };
  await add(own, { keep: nu.length ? 6 : 9 }); if (!L.length && own !== every1) { own = every1; await time(own, .45, .5); await add(own, { keep: 6 }); } if (nu.length) await add([...own, ...nu], { keep: 9 });
  const alt = [0, 1, 2].map(i => [...own, ...nu].map(info).filter(t => t && (!o.sustain || t.sus)).map(t => ({ t, s: Math.min(t.t[i], t.mine[i] || 999) })).map(x => ({ ...x, v: x.s * (1 + (S.real ? Teams.doubt(x.t.p[i]) : 0)) })).sort((a, b) => a.v - b.v).slice(0, 8).map(x => [x.t.keys, +x.s.toFixed(1)]));
  if (!L.length) { pool.builds(bdOf(res)); res.st[id] = { none: 1, alt }; return; }
  const all = (await each(L, (s, st) => pool.run('plan', { teams: s.teams, o }, st), (p, n) => say(`Comparing line-ups and upgrades, ${n} of ${L.length}`, left(.5 + .46 * p)))).filter(Boolean); ok(); if (!all.length) { pool.builds(bdOf(res)); res.st[id] = { none: 1, alt }; return; }
  const cost = (g, u, i) => { const m = mineT(g.keys, se.bosses[i]); if (m && m <= limOf(u)) return 0; return price(u) + (S.real ? Teams.doubt(popOf(g.keys, se.bosses[i], Solver.spend(g.keys, gearOf(g)))) * (o.skin ? 4000 : 9000) : 0); }, sum = a => a.P.reduce((q, g, i) => q + cost(g, a.U[i], i), 0), tt = a => a.P.reduce((s, g) => s + g.t, 0); for (const a of all) a.c = sum(a); all.sort((a, b) => a.c - b.c || tt(a) - tt(b)); const best = all[0];
  if (S.pull !== 'none') (await each(best.P, (g, st) => pool.run('wish', { g, i: best.P.indexOf(g), o }, st), () => say('Listing every pull that helps', left(.97)))).forEach((w, i) => best.U[i].wishes = w); ok(); pool.builds(bdOf(res));
  best.P.forEach((g, i) => { const m = mineT(g.keys, se.bosses[i]), u = best.U[i]; if (!m || m >= g.t) return; const r = m / g.t; g.seg = (g.seg || []).map(z => [z[0], +(z[1] * r).toFixed(1), +(z[2] * r).toFixed(1), z[3]]); g.t = m; g.note = ''; if (m <= limOf(u)) best.U[i] = { need: 1, lim: u.lim, steps: [], reached: true, resin: 0, t: m, dps0: u.dps0, dps: u.dps0, wishes: u.wishes }; });
  res.st[id] = { P: best.P, U: best.U, alt };
}
const replan = () => job('Planning', async ok => { await plan(ok); my.set(rk(), res); drawAll(); });
const seek = () => { Teams.own(clears.map(c => c.keys)); ui.who = {}; ui.more = {}; store.set('khemia.set', S); if (res && !plan0() && (!busy || busy.what === 'Planning')) { if (busy) { pool && pool.stop(); pool = null; endJob(); } (me() || {}).stale ? analyze() : replan(); } drawStyg(); };
function setReal(v) { S.real = v; store.set('khemia.set', S); ui.who = {}; ui.more = {}; for (const k in tms) delete tms[k]; if (!res) return drawAll(); if (busy) { if (pool) pool.stop(); pool = null; endJob(); } if ((me() || {}).stale) return void analyze(); job('Planning', async ok => { if (!res[V('top')]) await tops(ok, 0); if (ui.solo && !res[V('solo')]) await solo(ok); if (!plan0()) await plan(ok, .1); my.set(rk(), res); drawAll(); }); drawAll(); }

/* ---------- shared pieces ---------- */
const opts = (l, v) => l.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
const nums = (id, lab, v, a, b, s = 1) => `<label>${lab}<input type="number" id="${id}" value="${esc(v)}" min="${a}" max="${b}" step="${s}"></label>`;
const artTxt = a => { const g = k => (a.substats.find(s => s.key === k) || {}).value; return `${meta.A[a.setKey].n}, ${sn(a.mainStatKey)}${g('critRate_') ? ', CR ' + g('critRate_') : ''}${g('critDMG_') ? ', CD ' + g('critDMG_') : ''}${g('atk_') ? ', ATK ' + g('atk_') + '%' : ''}${g('eleMas') ? ', EM ' + g('eleMas') : ''}${g('enerRech_') ? ', ER ' + g('enerRech_') : ''}${a.location ? ' (' + (meta.C[a.location] ? meta.C[a.location].n : a.location) + ')' : ''}`; };
const cv = a => { const g = k => (a.substats.find(s => s.key === k) || { value: 0 }).value; return 2 * g('critRate_') + g('critDMG_'); };
const charList = () => { const own = new Set(acc.characters.map(c => c.key)); return Object.keys(meta.C).map(k => [k, meta.C[k].n + (own.has(k) ? '' : ' (not owned)'), own.has(k)]).sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1])); };
const STATS = () => Object.keys(SN).filter(k => k !== 'heal_').map(k => [k, SN[k]]);
const setOf = arts => Object.entries(C.setCount(arts)).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, n >= 4 ? 4 : 2]), from = l => l ? 'from ' + (meta.C[l] ? short(l) : l) : 'from your bag';
const charOf = k => acc.characters.find(c => c.key === k) || { level: 90, constellation: 0, talent: { auto: 1, skill: 1, burst: 1 } };
const kit = (w, arts) => pics ? `<span class="kit">${wico(w.key)}${setOf(arts).map(([k]) => aico(k, 'flower')).join('')}</span>` : `<small>${esc(meta.W[w.key].n)}${setOf(arts).map(([k, n]) => '<br>' + esc(meta.A[k].n) + ' ' + n).join('')}</small>`;
function card(k, o) { const c = o.m || charOf(k), n = o.moves; return `<button class="pc" style="--e:${col(k)}" ${o.attr} aria-expanded="${!!o.on}">${wish(k)}<strong>${esc(short(k))}</strong><small>Lv. ${c.level}, C${c.constellation}</small>${kit(o.w, o.arts)}${n ? `<span class="new">${n} to move</span>` : ''}${o.extra || ''}</button>`; }
const freshW = w => { const q = acc.weapons.find(x => x.id === w.id); return q ? { id: q.id, key: q.key, level: q.level, ascension: q.ascension, refinement: q.refinement } : w; }, gearOf = g => Object.fromEntries(Object.entries(g.gear).map(([k, x]) => [k, { weapon: freshW(x.w), artifacts: x.a.map(artOf).filter(Boolean) }]));
const movesOf = (k, w, arts) => { const q = acc.weapons.find(x => x.id === w.id); return [q && q.location !== locOf(k) ? 1 : 0, ...arts.map(a => a.location !== locOf(k) ? 1 : 0)]; };
const stc = new Map(); function statsOf(g, k, en) { const id = g.keys.join() + k + (en || ''); if (!stc.has(id)) { try { const t = teamOf(g.keys, gearOf(g)); C.run(t, E).rows.forEach(r => stc.set(g.keys.join() + r.key + (en || ''), r.stats)); } catch (e) { stc.set(id, {}); } } return stc.get(id) || {}; }
const mainV = a => { const v = E.mainStat(a.mainStatKey, a.rarity, Math.min(a.level, a.rarity * 4)); return a.mainStatKey.endsWith('_') ? (100 * v).toFixed(1) + '%' : f(v); }, val = s => s.key.endsWith('_') ? s.value + '%' : s.value, SLN = { flower: 'Flower', plume: 'Feather', sands: 'Sands', goblet: 'Goblet', circlet: 'Circlet' };
const stat = (n, v, i) => `<div>${si(i)}<dt>${n}</dt><dd>${v}</dd></div>`, sts = s => `<dl class="sts">${stat('ATK', f(s.atk), 'atk_base')}${stat('CRIT Rate', p1(s.critRate_), 'critrate')}${stat('CRIT DMG', p1(s.critDMG_), 'critdmg')}${stat('Energy Recharge', p1(s.enerRech_), 'er')}${stat('Elemental Mastery', f(s.eleMas), 'em')}${stat('HP', f(s.hp), 'hp_base')}</dl>`;
const tal = (k, c) => pics ? `<div class="tal">${['auto', 'skill', 'burst'].map(t => `<span title="${{ auto: 'Normal Attack', skill: 'Skill', burst: 'Burst' }[t]}">${im('skills', tico(k, t))}<i>${c.talent[t]}</i></span>`).join('')}</div>` : `<span>Talents ${c.talent.auto} / ${c.talent.skill} / ${c.talent.burst}</span>`;
function pieces(k, w, arts, edit) {            // edit: 1 in the Builder (tap swaps), 2 on a character (tap changes the piece), nothing on a plan
  const wo = acc.weapons.find(x => x.id === w.id), mv = l => !edit && l !== undefined && l !== locOf(k) ? `<span class="mv">${from(l)}</span>` : '', S1 = wstat(w);
  const wrap = (at, own, kind, body) => { const e = own ? `data-ed="${kind}:${esc(own.id)}"` : '', s = `data-${edit === 2 ? 'eq' : 'pick'}="${at}"`, main = edit === 1 || !own ? s : e; return edit || own ? `<div class="pw"><button class="pz" ${edit || own ? main : ''}>${body}</button>${edit && own ? `<button class="pe" ${edit === 1 ? e : s}>${edit === 1 ? 'Edit' : 'Swap'}</button>` : ''}</div>` : `<div class="pw"><div class="pz">${body}</div></div>`; };
  return `<div class="pcs">${wrap('w', wo, 'w', `${wico(w.key)}<span><b class="wn">${esc(meta.W[w.key].n)}</b><small>Lv. ${w.level}, R${w.refinement}</small>${wo ? mv(wo.location) : ''}</span>${S1 ? `<ul><li><span>ATK</span><span>${f(S1[0])}</span></li>${S1[1] ? `<li class="${/crit/.test(S1[1]) ? 'hot' : ''}"><span>${sn(S1[1]).replace('Energy Recharge', 'ER')}</span><span>${S1[2]}</span></li>` : ''}</ul>` : ''}`)}${C.SLOTS.map(sl => { const a = arts.find(x => x.slotKey === sl); return wrap(sl, a && artOf(a.id), 'a', a ? `${aico(a.setKey, sl, a.rarity)}<span><b>${mainV(a)}</b><small>${sn(a.mainStatKey)}</small><small>${esc(meta.A[a.setKey].n)}</small>${mv(a.location)}</span><ul>${subs(a)}</ul>` : `${pics ? `<span class="ico none">${im('artifacts', 'UI_RelicIcon_' + P0.a.GladiatorsFinale + '_' + SN2[sl])}</span>` : ''}<span><small>${edit ? 'Choose a' : 'No'} ${SLN[sl].toLowerCase()}</small></span>`); }).join('')}</div>`;
}
const subs = a => a.substats.map(s => `<li class="${/crit/.test(s.key) ? 'hot' : ''}"><span>${sn(s.key).replace('Energy Recharge', 'ER')}</span><span>${val(s)}</span></li>`).join('');
function wstat(w) { const s = meta.W[w.key] && meta.W[w.key].s, L = Math.min(100, Math.max(1, w.level)); if (!s) return null; const at = (b, c) => b * (meta.WC[c][L] || meta.WC[c][90]), v = s[3] ? at(s[4], s[5]) : 0; return [at(s[0], s[1]) + (s[2][w.ascension ?? asc(w.level)] || 0), s[3], s[3] ? s[3].endsWith('_') ? (100 * v).toFixed(1) + '%' : f(v) : '']; }
const shell = (k, sub, c, s, rest) => `<div class="sheet">${splash(k)}<div class="in"><div class="sh"><div><h4>${esc(nameOf(k))}</h4><span>${sub}</span></div>${tal(k, c)}</div>${sts(s)}${rest}</div></div>`;
function sheet(g, k) { const c = charOf(k), x = gearOf(g)[k], st = setOf(x.artifacts); return shell(k, `Lv. ${c.level}, C${c.constellation}${st.length ? ', ' + st.map(([q, n]) => `${esc(meta.A[q].n)} ${n}`).join(' and ') : ''}`, c, statsOf(g, k), pieces(k, x.weapon, x.artifacts)); }
const party = (g, id) => { const G = gearOf(g); return `<div class="pty">${g.keys.map(k => card(k, { w: G[k].weapon, arts: G[k].artifacts, attr: `data-who="${id}:${k}"`, on: ui.who[id] === k, moves: movesOf(k, G[k].weapon, G[k].artifacts).reduce((a, b) => a + b, 0) })).join('')}</div>`; }, four = ks => pics ? `<span class="four">${ks.map(face).join('')}</span>` : none;

/* ---------- Stygian Optimizer ---------- */
const cls = t => t <= 105 ? 'ok' : t <= 120 ? 'mid' : 'no', sec = t => t >= 595 ? 'Never' : Math.round(t) + 's', pct = g => Math.max(.1, 100 * (Math.exp(g) - 1)), pc1 = g => (pct(g) < 10 ? pct(g).toFixed(1) : Math.round(pct(g))) + '%';
const routeOf = u => { if (!buys(u)) return { ok: u.reached ? 1 : 0, items: [], steps: u.steps, resin: u.resin || 0, t: u.t, dps: u.dps }; const { items, after } = u.buy; return { ok: after.reached ? 1 : 0, items, steps: after.steps, resin: after.resin + items.filter(z => z.type === 'char').length * Solver.RAISE, t: after.t, dps: after.dps }; };
const TN = { auto: 'Normal Attack', skill: 'Skill', burst: 'Burst' }, days = r => Math.max(1, Math.round(r / 180)), dayT = r => `${days(r)} day${days(r) > 1 ? 's' : ''}`;
const what = s => s.type === 'char' ? `Pull ${esc(short(s.who))}` : s.type === 'con' ? `C${s.to} ${esc(short(s.who))}` : s.type === 'sig' ? `${esc(meta.W[s.weapon].n)}` : s.type === 'talent' ? `${esc(short(s.who))} ${TN[s.talent]} ${s.from} to ${s.to}` : s.type === 'level' ? `${esc(short(s.who))} to level ${s.to}` : s.type === 'weapon' ? `${esc(meta.W[s.weapon].n)} to level 90` : `Farm ${esc(meta.A[s.set].n)}`;
const cost = s => s.type === 'char' ? `${cur(223)}about 90 wishes, then ${dayT(Solver.RAISE)} of resin to raise them` : s.type === 'con' ? `${cur(223)}about ${90 * (s.n || 1)} wishes` : s.type === 'sig' ? `${cur(223)}about 90 wishes, for ${esc(short(s.who))}` : `${cur(106)}${f(s.resin)} resin${s.crown ? ` and ${cur(104319)}a Crown` : ''}${s.type === 'weapon' && s.swap ? `, for ${esc(short(s.who))}` : ''}${s.type === 'farm' ? `, ${esc(s.dom)}` : ''}`;
const spic = s => ['weapon', 'sig'].includes(s.type) ? wico(s.weapon) : s.type === 'farm' ? aico(s.set, 'flower') : s.type === 'con' ? disc(cico(s.who, s.to)) : s.type === 'talent' ? disc(tico(s.who, s.talent)) : face(s.who);
const after = s => s.dps ? `<small class="dp">${f(s.dps)} team DPS${s.t !== undefined ? `, ${sec(s.t)}` : ''}</small>` : '', line = s => `<div class="ln">${spic(s)}<span>${what(s)}<small>${cost(s)}</small>${after(s)}</span><b>${s.gain === undefined ? '' : '+' + pc1(s.gain)}</b></div>`;
function ribbon(g) { const W = Math.min(300, Math.max(150, g.t * 1.02)), q = x => 100 * Math.min(x, W) / W, NM = { shell: 'Hard', ward: 'Shield', norm: 'Fight', open: 'Open' }, px = (innerWidth > 1020 ? Math.min(1240, innerWidth * .94) - 344 : innerWidth - 32) / 100, fit = s => { const w = (q(s[2]) - q(s[1])) * px; return [s[3], NM[s[0]]].find(x => x && x.length * 7.7 + 14 < w) || ''; }; return `<div class="rib" role="img" aria-label="Fight timeline, ${sec(g.t)}">${(g.seg || []).filter(s => s[1] < W).map(s => `<div class="${s[0]}" style="left:${q(s[1])}%;width:${q(s[2]) - q(s[1])}%" title="${esc(s[3] || NM[s[0]])}, ${Math.round(s[2] - s[1])}s">${esc(fit(s))}</div>`).join('')}${W > 121 ? `<em style="left:${q(120)}%"></em>` : ''}<u style="left:${q(120)}%"></u></div>`; }
const slugU = b => b && B.M[b.m].slug ? `https://www.stygian.moe/clears?boss=${B.M[b.m].slug}&difficulty=Dire` : 'https://www.stygian.moe/clears?difficulty=Dire';
const clearsOf = (keys, b, cost) => Teams.stat(keys, { boss: b ? b.m : '', v: b ? S.v : 99, fear: b ? S.diff !== 'dire' : 0, cost }), costOf = g => Solver.spend(g.keys, gearOf(g));
function proof(keys, b, g) {
  const x = clearsOf(keys, b, g ? costOf(g) : undefined), k = !b || S.diff === 'dire' ? 'Dire clear' : 'clear', a = t => `<a href="${slugU(b)}" target="_blank" rel="noopener">${t}</a>`, m = b && mineT(keys, b), any = !x.all && clearsOf(keys, null).all === 0 && Teams.get(keys);
  const [c, h] = m ? ['yes', `You logged a clear with this team${b && clears.some(q => q.m === b.m && q.v === S.v && sameTeam(q.keys, keys)) ? '' : ', scaled here to this boss\'s HP'}`] : x.boss ? ['yes', `${a(plural(x.boss, k))} of this boss logged with these exact four${x.cheap ? ', some of them with your investment or less' : ''}`] : x.all ? ['yes', `${a(plural(x.all, k))} logged with these exact four${b ? ', on other bosses' : ''}`] : any && any.f ? ['kqm', `${plural(any.f, 'Fearless clear')} logged with these exact four, none in Dire yet`] : any && any.kqm ? ['kqm', 'Players share this team on KQM, but nobody has logged a Dire clear with it'] : old() && b && Teams.get(keys) ? ['kqm', `Logged only in seasons after ${S.v}`] : Teams.level(keys) ? ['none', 'Nobody has logged these exact four. Three of them have been used together'] : ['none', 'Nobody has logged a team like this, so it may not work in practice'];
  return `<p class="prf ${c}">${h}</p>`;
}
const tag = (keys, b) => { if (b && mineT(keys, b)) return 'Your own clear'; const x = clearsOf(keys, b), t = Teams.get(keys); return x.boss ? `${plural(x.boss, 'clear')} of this boss` : x.all ? `${plural(x.all, b && S.diff !== 'dire' ? 'clear' : 'Dire clear')}${b ? ' elsewhere' : ''}` : t && t.f ? plural(t.f, 'Fearless clear') : t && t.kqm ? 'Shared on KQM' : 'No clears logged'; };
// the words beside the clock
const verdict = (g, b) => skin() ? g.t <= 60 ? 'Fast enough for the 180s skin' : g.t <= 120 ? 'Clears, but the skin needs about 60s a boss' : g.note ? esc(g.note) : 'Too slow for now' : g.t <= 105 ? 'Clears' : g.t <= 120 ? 'Clears, but it is tight' : g.t <= 165 && clearsOf(g.keys, b, costOf(g)).cheap ? 'Within reach. People clear this with your investment or less' : g.note ? esc(g.note) : 'Too slow for now';
const WI = { cryo: 1, hydro: 1, pyro: 1, electro: 1, anemo: 1, geo: 1, dendro: 1 }, want = l => `<div class="want">${l.map(x => WI[x] ? `<span>${elem(x)}${x[0].toUpperCase() + x.slice(1)}</span>` : x === 'stellar' ? '<span>Stellar</span>' : `<span>${esc(x)}</span>`).join('')}</div>`;
function drawSea() {
  $('sea').innerHTML = seasons().map(s => { const now = s === live, fut = s.from > today, on = s.v === S.v; return `<button data-v="${s.v}" title="${esc(s.bosses.map(b => B.M[b.m].t).join(', '))}" aria-pressed="${on}" class="${now ? 'live' : fut ? 'fut' : ''}">${s.v}<i>${pics ? im('leyline', 'UI_Img_LeyLineChallenge_' + s.bosses[0].ic) : ''}</i>${on ? `<span>${now ? `Live until ${day(s.to)}` : fut ? `Starts ${day(s.from)}` : `${day(s.from)} to ${day(s.to)}`}</span>` : now ? '<span>Live</span>' : ''}</button>`; }).join('');
  const b = $('sea').querySelector('[aria-pressed=true]'); if (b) $('sea').scrollLeft = b.offsetLeft - $('sea').clientWidth / 2 + b.offsetWidth / 2;
}
function head() {
  const p = plan0(), se = SE(), d = S.diff === 'dire' ? 'Dire' : 'Fearless'; if (!res && busy) return ['Reading your account', `Trying every team your ${acc.characters.length} characters can make. This takes a minute or two.`]; if (!res && !has0()) return ['Find your three teams for Stygian Dire', 'Load your Genshin account and see who to use against each boss, in which gear, and the cheapest upgrades to clear.']; if (!res) return ['Calculate your teams', 'Khemia tries every team your characters can make, then plans three for any season.'];
  if (!p) return [busy ? 'Planning your three teams' : `Plan your ${se.v} teams`, 'Three teams, one per boss, that share no character, weapon or artifact.'];
  if (p.none) return ['No three teams can beat these shields yet', S.sustain ? 'Try it without a healer or shield in every team.' : 'One of these bosses needs an element your built characters are missing.'];
  const r = p.U.map(routeOf), n = p.P.filter((g, i) => g.t <= 120 && !(r[i].items.length && !skin())).length, ws = r.flatMap(x => x.items).filter((w, i, l) => w.type !== 'char' || !l.some(z => z.type === 'con' && z.who === w.who)).map(w => w.type === 'char' ? short(w.who) : w.type === 'con' ? `C${w.to} ${short(w.who)}` : meta.W[w.weapon].n), rs = r.reduce((s, x) => s + x.resin, 0), all = r.every(x => x.ok), buy = [...(ws.length > 3 ? [...ws.slice(0, 2), `${ws.length - 2} more five-stars`] : ws), ...(rs ? [`${dayT(rs)} of resin`] : [])], past = se.to <= today, names3 = names(buy);
  const beta = parseFloat(se.v) >= 7.4 ? ' This is beta data, so it may change.' : '', then = old() ? ` Only characters, weapons and artifacts that were out in ${se.v} are used.` : '';
  if (skin()) {                              // the upgraded weapon skin wants all three Dire bosses in 180 seconds together
    const now = p.P.reduce((q, g) => q + g.t, 0), end = r.reduce((q, x) => q + x.t, 0), won = now <= 180.5 && n === 3, will = end <= 180.5 && r.every(x => x.t <= 120), k = `The upgraded Dire weapon skin needs all three bosses in 180s together, so about 60s each.`;
    return [won ? `Your account ${past ? 'would have earned' : 'earns'} the 180s skin in ${se.v}` : will ? `${names3} ${past ? 'would have earned' : buy.length > 1 || rs ? 'earn' : 'earns'} the 180s skin in ${se.v}` : `The 180s skin is out of reach for now in ${se.v}`, `${k} Yours take ${now >= 1190 ? 'far too long' : Math.round(now) + 's'} now${won ? '' : ` and ${Math.round(end)}s after everything below`}.${beta}${then}`];
  }
  const h = n === 3 ? `Your account ${past ? 'would have cleared' : 'clears'} ${se.v} ${d}` : all ? `${names3} ${past ? 'would have cleared' : buy.length > 1 || rs ? 'clear' : 'clears'} ${se.v} ${d}` : n ? `You ${past ? 'would have cleared' : 'clear'} ${n} of 3 bosses in ${se.v} ${d}` : `${se.v} ${d} is out of reach for now`, stuck = p.P.map((g, i) => [B.M[se.bosses[i].m].t, p.U[i].need, r[i].ok, r[i].t]).filter(x => !x[2]);
  return [h, (n === 3 ? 'All three bosses fit the 120s limit.' : all ? `${n || 'None'} of the 3 bosses already ${n === 1 ? 'fits' : 'fit'} the 120s limit.` : `${stuck.map(x => `${x[0]} still takes ${sec(x[3])} after every upgrade here`).join(', and ')}.${S.pull === 'none' ? ' Choose Current banners to see which pulls would close the gap.' : S.pull === 'banner' ? ' Choose Full whale to see every pull that helps.' : ''}`) + ' Times are checked against logged clears.' + beta + then];
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const foe = (b, x = '') => { const m = B.M[b.m], res9 = Object.entries(b.res).filter(([e, v]) => v > 10 && EC[e]); return `<div class="foe">${pics ? `<div class="pic">${im('leyline', 'UI_Img_LeyLineChallenge_' + b.ic)}</div>` : ''}<h3>${esc(m.t)}</h3><p>${esc(m.d)}</p><p>${(hpOf(b) / 1e6).toFixed(1)}M HP${res9.length ? ', resists ' + res9.map(([e]) => e[0].toUpperCase() + e.slice(1)).join(' and ') : ''}</p>${want(m.want)}${x}</div>`; };
const bnr = () => { const l = bans(), v = parseFloat(S.v); return `<div class="bnr">${l.length ? l.map(b => `<div>${pics ? b.c.map(face).join('') : ''}<span>${b.c.map(k => esc(short(k))).join(', ')}<small>${b.from <= today && today < b.to ? 'Until ' + day(b.to) : `${day(b.from)} to ${day(b.to)}`}</small></span></div>`).join('') : ''}${v >= 7.4 || !l.length ? `<p class="dim">${l.length ? 'The 7.4 banners aren\'t announced yet, so this counts what you can pull before then.' : 'No banner is known for this season.'}</p>` : ''}</div>`; };
function drawStyg() {
  drawSea(); const p = plan0(), [h, sub] = head(), se = SE();
  $('stop').innerHTML = `<h2>${esc(h)}</h2><p class="dim">${esc(sub)}</p><div class="set"><div class="seg" role="group" aria-label="Difficulty"><button data-diff="dire" aria-pressed="${S.diff === 'dire'}">Dire</button><button data-diff="fearless" aria-pressed="${S.diff === 'fearless'}">Fearless</button></div><div class="seg" role="group" aria-label="Upgrades to suggest">${[['none', 'No pulls'], ['banner', 'Current banners'], ['whale', 'Full whale']].map(([k, n]) => `<button data-pull="${k}" aria-pressed="${S.pull === k}">${n}</button>`).join('')}</div><label title="Uses line-ups people have logged Stygian clears with" ><input type="checkbox" id="real"${S.real ? ' checked' : ''}>Only teams people really use</label><label title="How much of your best damage you land in a real fight">Execution ${S.eff}%<input type="range" id="eff" min="60" max="100" step="5" value="${S.eff}"></label><label><input type="checkbox" id="sus"${S.sustain ? ' checked' : ''}>Healer or shield in every team</label>${!res && !busy ? has0() ? '<button class="b go" data-an="1">Calculate my teams</button>' : '<a class="b go" href="#account" style="text-decoration:none">Load your account</a>' : res && !p && !busy ? '<button class="b go" id="replan">Plan teams</button>' : ''}</div>${S.pull === 'banner' ? bnr() : ''}`;
  if (!(p && p.P)) { $('fights').innerHTML = `<div class="bt"><div class="gal">${se.bosses.map(b => foe(b, B.M[b.m].slug ? `<div class="more"><a href="https://www.stygian.moe/clears?boss=${B.M[b.m].slug}&difficulty=Dire" target="_blank" rel="noopener">Real Dire clears</a></div>` : '')).join('')}</div></div>`; drawMine(); if (busy) long(true); return; }
  $('fights').innerHTML = se.bosses.map((b, i) => { const m = B.M[b.m], g = p && p.P && p.P[i], u = g && p.U[i], r = u && routeOf(u), id = 'f' + i, mo = ui.more[id];
    return `<article class="bt"><div class="w">${foe(b)}
    <div>${g ? `<div class="clk"><b class="${cls(g.t)}">${sec(g.t)}</b><span>${verdict(g, b)}</span><span class="td"><b>${f(u.dps0 || g.dps)}</b> team DPS</span></div>${(g.nw || []).length ? `<p class="prf kqm">You don't have ${g.nw.map(k => esc(short(k))).join(' or ')} yet. Shown at level 90 in gear you own.</p>` : ''}${proof(g.keys, b, g)}${ribbon(g)}${party(g, id)}
    ${g.t <= (u.lim || 120) + .5 && !r.items.length ? '' : `<ol class="path" aria-label="What to upgrade"><li><span><span class="end" style="color:var(--${g.t <= (u.lim || 120) + .5 ? 'jade' : g.t <= 120 ? 'gold' : 'red'})">${sec(g.t)}</span><small>${f(u.dps0 || g.dps)} DPS</small></span></li>${[...r.items, ...r.steps].slice(0, 6).map(s => `<li>${spic(s)}<span><strong>${what(s)}</strong><small>${cost(s)}</small>${s.type === 'char' ? '' : `<small class="dp">${f(s.dps)} DPS, ${sec(s.t)}</small>`}</span></li>`).join('')}${r.items.length + r.steps.length > 6 ? `<li><span class="dim">and ${r.items.length + r.steps.length - 6} more</span></li>` : ''}<li><span><span class="end" style="color:var(--${r.ok ? 'jade' : r.t <= 120 ? 'gold' : 'red'})">${sec(r.t)}</span><small>${f(r.dps)} DPS</small></span></li></ol>`}
    <div class="more"><button data-more="${id}:gear" aria-expanded="${mo === 'gear'}">${mo === 'gear' ? 'Close team gear' : 'All four builds'}</button> ${u.need > 1 || (u.wishes || []).length ? `<button data-more="${id}:up" aria-expanded="${mo === 'up'}">All upgrades</button>` : ''}<button data-more="${id}:alt" aria-expanded="${mo === 'alt'}">Other teams</button><button data-more="${id}:kq" aria-expanded="${mo === 'kq'}">Rotations and clears</button><button data-use="${i}">Open in Builder</button>${m.slug ? `<a href="https://www.stygian.moe/clears?boss=${m.slug}&difficulty=Dire" target="_blank" rel="noopener">Real Dire clears</a>` : ''}</div>` : `<div class="dim" style="padding:30px 0">${busy ? 'Working on it…' : p && p.none ? 'No team here can break this shield.' : ''}</div>`}</div>
    ${g && mo === 'gear' ? `<div class="sheets" style="grid-column:1/-1">${g.keys.map(k => sheet(g, k)).join('')}</div>` : g && ui.who[id] ? sheet(g, ui.who[id]) : ''}${p && mo === 'alt' ? `<div class="opt"><div><h4>Other teams for this boss</h4>${p.alt[i].map(([ks, t]) => `<button class="ln" data-gt="${ks.join()}" data-long="1" style="width:100%;text-align:left">${four(ks)}<span style="padding-left:8px">${ks.map(k => esc(short(k))).join(', ')}<small>${tag(ks, b)}</small></span><b class="${cls(t)}">${sec(t)}</b></button>`).join('')}</div></div>` : ''}${g && mo === 'kq' ? `<div class="kq" style="grid-column:1/-1" data-kqk="${g.keys.join()}" data-kqb="${b.m}"></div>` : ''}${u && mo === 'up' ? `<div class="opt">${r.items.length ? `<div><h4>The plan: ${sec(r.t)} after about ${90 * r.items.reduce((q, z) => q + (z.n || 1), 0)} wishes${r.resin ? ` and ${dayT(r.resin)} of resin` : ''}</h4>${[...r.items, ...r.steps].map(line).join('')}</div>` : ''}${u.steps.length ? `<div><h4>${(g.nw || []).length ? `With ${g.nw.map(k => esc(short(k))).join(' and ')} at C0, then resin` : 'With resin only'}: ${dayT(u.resin || 0)}, down to ${sec(u.t)}</h4>${u.steps.map(line).join('')}</div>` : ''}${(u.wishes || []).length ? `<div><h4>${S.pull === 'whale' ? 'Every pull that helps this team' : 'What the current banners add'}, each on its own</h4>${u.wishes.map(line).join('')}</div>` : S.pull === 'banner' ? '<div><h4>Current banners</h4><p class="dim">Nothing on the current banners helps this team.</p></div>' : ''}</div>` : ''}</div></article>`; }).join('');
  $('fights').querySelectorAll('[data-kqk]').forEach(e => kqInto(e, e.dataset.kqk.split(',')));
  drawMine(); if (busy) long(true);
}

/* ---------- your own clears ---------- */
const mcId = m => [S.v, S.diff, m].join('|'), mcGot = m => clears.find(c => c.m === m && c.v === S.v && c.d === S.diff), mcRow = m => { const d = ui.mc[mcId(m)]; if (d) return d; const c = mcGot(m); return c ? { keys: [...c.keys], t: c.t || '' } : { keys: ['', '', '', ''], t: '' }; };
function drawMine() {
  let e = $('mine'); if (!e) { e = document.createElement('section'); e.id = 'mine'; $('fights').after(e); } const se = SE(), d = S.diff === 'dire' ? 'Dire' : 'Fearless'; if (!has0() || se.from > today) { e.innerHTML = ''; return; }
  e.innerHTML = `<div class="w"><h3>Cleared ${se.v} ${d} yourself?</h3><p class="dim">Add the teams you used. Khemia trusts them over its own numbers and plans the other bosses around them.</p><div class="mcs">${se.bosses.map(b => { const r = mcRow(b.m), c = mcGot(b.m), dirty = !!ui.mc[mcId(b.m)], full = r.keys.every(Boolean);
    return `<div class="mc"><b>${pics ? `<i class="bt0">${im('leyline', 'UI_Img_LeyLineChallenge_' + b.ic)}</i>` : ''}${esc(B.M[b.m].t)}</b><div class="mcf">${r.keys.map((k, i) => `<button data-mcp="${b.m}:${i}" title="${k ? esc(nameOf(k)) : 'Choose a character'}" aria-label="${k ? esc(nameOf(k)) + ', change' : 'Choose a character'}">${k ? pics ? face(k) : esc(short(k)) : '<span class="face add">+</span>'}</button>`).join('')}</div><label>Seconds<input data-mct="${b.m}" type="number" inputmode="numeric" min="1" max="120" value="${esc(r.t)}" placeholder="87"></label><div class="acts">${dirty || !c ? `<button class="b go" data-mok2="${b.m}"${full ? '' : ' disabled'}>Save</button>` : '<span class="dim">Saved</span>'}${c ? `<button class="b" data-mrm="${b.m}">Remove</button>` : ''}</div></div>`; }).join('')}</div></div>`;
}
function mcSave(m) { const r = mcRow(m); if (!r.keys.every(Boolean)) return; const t = Math.round(parseFloat(r.t)), c = { m, v: S.v, d: S.diff, t: t > 0 ? Math.min(120, t) : 0, keys: [...r.keys] }; clears = [...clears.filter(q => !(q.m === m && q.v === S.v && q.d === S.diff)), c]; delete ui.mc[mcId(m)]; mcDone('Clear saved.'); }
function mcDrop(m) { clears = clears.filter(q => !(q.m === m && q.v === S.v && q.d === S.diff)); delete ui.mc[mcId(m)]; mcDone('Clear removed.'); }
function mcDone(t) { my.set('clears', clears); if (pool) { if (busy) { pool.stop(); pool = null; endJob(); } else if (res) pool.builds(bdOf(res)); } toast(t); seek(); }

/* ---------- Teams ---------- */
function drawTeams() {
  const v = $('v-teams'); if (!res) { v.innerHTML = '<h2>Teams</h2><p style="margin-bottom:16px">Load your account first and your best teams show up here.</p><a class="b go" href="#account" style="text-decoration:none">Load your account</a>'; return; }
  const all = res.found.flatMap(x => x.teams), n = {}; all.forEach(t => t.keys.forEach(k => n[k] = (n[k] || 0) + 1)); const ks = Object.keys(n).sort((a, b) => n[b] - n[a]), yes = Object.keys(ui.inc).filter(k => ui.inc[k] > 0), no = Object.keys(ui.inc).filter(k => ui.inc[k] < 0);
  const l = all.filter(seen).filter(t => yes.every(k => t.keys.includes(k)) && !no.some(k => t.keys.includes(k))).sort((a, b) => b.dps - a.dps).slice(0, 12);
  const so = ui.solo && res[V('solo')], tops = so || best5(); v.innerHTML = `<div class="ih"><h2>Your five strongest teams</h2><button class="sw" role="switch" aria-checked="${!!ui.solo}" data-solo="1" data-long="1"><i></i>No repeated characters</button><button class="sw" role="switch" aria-checked="${!!S.real}" data-real="1" data-long="1"><i></i>Only teams people really use</button></div><p class="dim">Picked from ${f(res.count)} teams on your account.${so ? ` ${so.length < 5 ? `Only ${so.length} teams fit without sharing anyone. ` : ''}Weapons and artifacts can still repeat between teams.` : ''}</p>${tops.map((g, i) => `<article class="tm"><div class="tmh"><b>${f(g.dps)}</b><span>team DPS${g.keys[0] === 'Xiao' && leaks ? ', with his 7.4 beta buffs' : ''}</span><span class="tb"><button class="b" data-tkq="${i}" aria-expanded="${ui.tkq === i}">Rotations</button><button class="b" data-top="${i}">Open in Builder</button></span></div>${proof(g.keys)}${party(g, 't' + i)}${ui.tkq === i ? `<div class="kq" data-kqk="${g.keys.join()}"></div>` : ''}${ui.who['t' + i] ? sheet(g, ui.who['t' + i]) : ''}</article>`).join('')}
  <h3>Find a team</h3><p class="dim">Tap someone to include them, tap again to leave them out.</p><div class="wall">${ks.map(k => `<button data-inc="${k}" class="${ui.inc[k] > 0 ? 'yes' : ui.inc[k] < 0 ? 'nah' : ''}" title="${esc(nameOf(k))}" aria-label="${esc(nameOf(k))}${ui.inc[k] > 0 ? ', included' : ui.inc[k] < 0 ? ', left out' : ''}">${pics ? face(k) : esc(short(k))}</button>`).join('')}</div>
  ${l.map(t => `<button class="ln" data-gt="${t.keys.join()}" data-long="1" style="width:100%;text-align:left">${four(t.keys)}<span style="padding-left:8px">${t.keys.map(k => esc(short(k))).join(', ')}<small>${tag(t.keys)}</small></span><b>${f(t.dps)}</b></button>`).join('') || '<p>No team fits those picks.</p>'}`; v.querySelectorAll('[data-kqk]').forEach(e => kqInto(e, e.dataset.kqk.split(',')));
  if (busy) long(true);
}

/* ---------- Builder ---------- */
function makePresets() {
  const x = (n, m, o) => [n, () => C.xiaoTeam(n, m, acc, meta, o)], has = k => acc.characters.some(c => c.key === k);
  const X = [];
  if (has('Xiao')) for (const con of [1, 2]) for (const [n, m] of [['Furina, Faruzan', ['Xianyun', 'Furina', 'Faruzan']], ['Pingmo, Faruzan', ['Xianyun', 'Faruzan', 'Pingmo']], ['Iansan, Faruzan', ['Xianyun', 'Faruzan', 'Iansan']], ['Odette, Faruzan', ['Xianyun', 'Odette', 'Faruzan']]]) X.push(x(`C${con} Xiao, Xianyun, ${n}`, m, { con }));
  const S = acc.teams.filter(t => t.ids.some(Boolean)).map(t => { const ks = t.ids.map(i => acc.teamchars.find(c => c.id === i)).filter(c => c && meta.C[c.key]).map(c => nameOf(c.key)); return [ks.join(', '), () => { const q = C.savedTeam(t, acc, meta); q.name = ks.join(', '); return q; }]; }).filter(s => s[0]);
  presets = [['Xiao on the 7.4 beta', leaks ? X : []], ['Your saved teams', S]];
}
function drawPicker() { $('team').innerHTML = `<option value="">Load a team</option>` + (saved.length ? `<optgroup label="Saved here">${saved.map((s, i) => `<option value="s${i}">${esc(s.name)}</option>`).join('')}</optgroup>` : '') + presets.map(([g, l], a) => l.length ? `<optgroup label="${g}">${l.map(([n], b) => `<option value="p${a}.${b}">${esc(n)}</option>`).join('')}</optgroup>` : '').join(''); }
const push = () => { hist.push(JSON.stringify(T)); if (hist.length > 60) hist.shift(); };
function edit(fn) { push(); fn(); update(); }
function load(t) { if (T) push(); t.rv = 12; T = t; sel = 0; open = -1; erNow = {}; update(); drawPicker(); }
const v74 = x => /\.v74/.test(x.p), kitBuffs = m => C.buffsFor(m, meta).filter(x => leaks || !v74(x));
const inTeam = (t = T) => [t.active, ...t.members.map(m => m.key).filter(k => k !== t.active), ...(t.guest && t.guest.on ? ['Pingmo'] : [])];
function leakT(t) { t.live = leaks ? undefined : 1; if (!leaks && t.guest) t.guest.on = false; const yy = Roles.accord(inTeam(t)), el = (meta.C[t.active] || {}).e; for (const m of t.members) for (const x of C.buffsFor(m, meta)) if (v74(x)) C.setC(m, x.p, !leaks || (Roles.YY.test(x.p) && !yy) ? '' : x.p === 'Xianyun.v74shred' ? el : x.o[x.o.length - 1][0]); }
function teamOf(keys, gear, enemy) {         // tested rotation when there is one, otherwise a simple start
  if (!leaks) enemy = { enemyLevel: 100, ...enemy, live: 1 };
  let t = keys.length && Roles.build(keys, acc, meta, enemy, gear, { loose: 1 });
  if (t) { t.note = Roles.SRC[Roles.MAIN[keys[0]].src] + (keys.length === 4 && !Roles.ok(keys, meta) ? ". These four don't set off the reactions this rotation counts on" : ''); return t; }
  t = { name: keys.map(nameOf).join(', '), duration: 20, active: keys[0], enemy: { enemyLevel: 100, ...enemy, live: undefined }, live: leaks ? undefined : 1, conditional: {}, members: [], note: 'No tested rotation for this team yet, so set the hits under Rotation' };
  t.members = keys.map((k, i) => { const m = C.member(k, acc, meta); if (gear && gear[k]) Object.assign(m, gear[k]); m.rotation = C.starter(m, meta); C.allOn(m, meta); m.offField = i > 0; return m; }); if (!leaks) leakT(t); return t;
}
// teams kept from an older Khemia get the new hit counts and rules; anything the player set up by hand stays as it was
function renew(t) {
  if (!t || t.rv === 12 || !t.members) return t; const ks = [t.active, ...t.members.map(m => m.key).filter(k => k !== t.active)].filter(k => meta.C[k]);
  for (const m of t.members) if ((m.conditional.Iansan || {}).burstNs === '54') m.conditional.Iansan.burstNs = '42';
  if (!/^((Built-in|Akelarre's|KQM guide|Generic) rotation|Rotation from KQM)/.test(t.note || '') || (t.guest && t.guest.on)) { t.rv = 12; return t; }
  try { const n = teamOf(ks, Object.fromEntries(t.members.map(m => [m.key, { weapon: m.weapon, artifacts: m.artifacts }]))); if (/in the gear Khemia chose/.test(t.note)) n.note += ', in the gear Khemia chose'; n.name = t.name; n.enemy = t.enemy; n.rv = 11; return n; } catch (e) { return t; }
}
const order = () => [T.active, ...T.members.map(m => m.key).filter(k => k !== T.active)];
function update() {
  try { R = C.run(T, E); } catch (e) { console.error(e); R = null; } if (sel >= T.members.length) sel = 0;
  $('dps').textContent = R ? f(R.dps) : 'Error'; const rr = Object.entries(T.enemy).filter(([k, v]) => k.endsWith('Res_') && v !== 10); $('dl').innerHTML = R ? `team DPS over a ${R.duration}s rotation, against a level ${T.enemy.enemyLevel ?? 100} enemy with ${rr.length ? rr[0][1] + '% ' + rr[0][0][0].toUpperCase() + rr[0][0].slice(1).split('_')[0] : '10%'} RES.<br><span class="dim">${esc(T.note || 'Your own rotation')}.</span>` : 'Press Undo to go back.';
  const ks = order(); $('slots').innerHTML = [0, 1, 2, 3].map(i => { const g = T.guest && T.guest.on && !ks[i] && i === ks.length; if (g) { const q = R && R.rows[R.rows.length - 1]; return `<div class="slot"><div class="pc" style="--e:${EC.hydro}"><strong>Pingmo</strong><small>7.4 beta, estimated</small><span class="sh2"><span>${f(q && q.dps)}</span></span></div></div>`; } if (!ks[i]) return `<button class="empty" data-slot="${i}">Add a character</button>`;
    const j = T.members.findIndex(m => m.key === ks[i]), m = T.members[j], q = R && R.rows.find(r => r.key === ks[i]); return `<div class="slot"><button class="chg" data-slot="${i}">Swap</button>${card(ks[i], { m, w: m.weapon, arts: m.artifacts, attr: `data-sel="${j}"`, on: j === sel, extra: `<span class="sh2"><span>${f(q && q.dps)}</span><span>${q ? Math.round(100 * q.share) : 0}%</span></span><span class="bar"><i style="width:${q ? 100 * q.share : 0}%"></i></span>` })}</div>`; }).join('');
  $('fx').innerHTML = Roles.effects(ks.filter(Boolean).concat(T.guest && T.guest.on ? ['Pingmo'] : []).filter(k => meta.C[k] || k === 'Pingmo'), metaP(), T.members).filter(x => leaks || !x.beta).map(x => `<div class="${x.on ? 'on' : 'off'}">${pics ? x.who.filter(k => meta.C[k]).map(face).join('') : ''}<span><b>${esc(x.n)}</b><small>${x.on ? 'Active' : 'Needs ' + esc(x.need)}</small></span></div>`).join('');
  if ($('kqm').dataset.kq !== ks.join()) { $('kqm').dataset.kq = ks.join(); $('kqm').innerHTML = ''; if ($('dt-k').open) kqFill(); }
  $('panel').innerHTML = memPanel(T.members[sel], R && R.rows.find(r => r.key === T.members[sel].key)); $('tpan').innerHTML = teamPanel();
  $('cl').innerHTML = saved.length ? `<h3>Saved teams</h3>${saved.map((s, i) => `<div class="ln">${four(s.team.members.map(m => m.key))}<button data-load="${i}" style="text-align:left;padding-left:8px;min-height:44px;font-weight:700">${esc(s.name)}</button><span style="display:flex;gap:14px;align-items:center"><b>${f(s.dps)}</b><button data-del="${i}" style="min-height:44px;text-decoration:underline">Remove</button></span></div>`).join('')}` : '';
  my.set('cur', T); idle(); rrDraw(); if (busy) long(true);
}
const metaP = () => meta.C.Pingmo ? meta : { ...meta, C: { ...meta.C, Pingmo: { e: 'hydro' } } };
/* a buff that is on but adds nothing gets a note saying why */
let idl = 0;
function whyNot(x, m) {
  const [a, b] = x.p.split('.'), ks = inTeam(), c = Roles.ctx(ks, metaP(), T.members), q = /^(?:lock)?[cC](\d)(?![0-9])/.exec(b), n = l => ks.filter(k => l.includes(k)).length;
  if (x.g === 'kit' && q && m.constellation < +q[1]) return `Needs C${q[1]}`;
  if (Roles.YY.test(x.p) && !c.accord) return 'Needs a Radiant Yang and a Profound Yin character';
  if (['CelestialGift', 'ADayCarvedFromRisingWinds', 'AthameArtis', 'TheDaybreakChronicles'].includes(a) || (Roles.HEX.includes(a) && /^lock/.test(b))) { if (n(Roles.HEX) < 2) return 'Needs two Hexerei characters in the team'; }
  if (/moonsign/i.test(b) && n(Roles.MOON) < 2) return 'Needs two Moonsign characters in the team';
  if ((/stellar|adiance|polestar/i.test(b) || ['HeartOfTheFurnace', 'ScarletProof', 'DisenchantmentInDeepShadow'].includes(a)) && !c.stellar) return 'Needs a team that triggers Stellar reactions';
  if (['ObsidianCodex'].includes(a) && !Roles.NATLAN.includes(m.key)) return 'Only works on Natlan characters';
  if (a === 'Chevreuse' && !(c.els.size === 2 && c.els.has('pyro') && c.els.has('electro'))) return 'Needs a team of only Pyro and Electro';
  const el = /(anemo|geo|electro|hydro|pyro|cryo|dendro)$/i.exec(b); if (el && !c.els.has(el[1].toLowerCase())) return `Nobody here uses ${el[1][0].toUpperCase() + el[1].slice(1).toLowerCase()}`;
  return 'Adds nothing to this rotation';
}
function idle() {
  const run = ++idl; if (!ui.b || !R || !T) return; const m = M(), l = kitBuffs(m).filter(x => C.getC(m, x.p)); let i = 0;
  const step = () => { if (run !== idl || i >= l.length) return; const x = l[i++], el = document.getElementById('b:' + x.p); if (el) { const t = C.clone(T); C.setC(t.members[sel], x.p, ''); let same = false; try { same = Math.abs(C.run(t, E).dps - R.dps) <= 1e-7 * R.dps; } catch (e) { } if (same) el.closest('.bf').firstElementChild.insertAdjacentHTML('beforeend', `<small class="idl">${esc(whyNot(x, m))}</small>`); } setTimeout(step, 0); }; setTimeout(step, 60);
}
/* real rotations: KQM's simulation database, asked only when someone opens the list */
const KQ = 'https://db.kqm.gg', kqs = new Map(), kn = k => k.startsWith('Traveler') ? ['aether', 'lumine'].map(x => x + k.slice(8).toLowerCase()) : [k.toLowerCase()];
const kf = k => { const n = kn(k).map(x => ({ 'summary.char_names': x })); return n.length > 1 ? { $or: n } : n[0]; };
async function kqAsk(q) { const r = await fetch(`${KQ}/api/db?q=${encodeURIComponent(JSON.stringify({ query: { $and: [{ accepted_tags: { $nin: [9] } }, ...q] }, limit: 5, skip: 0, sort: { create_date: -1 } }))}`, { referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); const d = (await r.json()).data; return Array.isArray(d) ? d.filter(x => x && x.summary && x.summary.char_names) : []; }
function kqGet(keys) {
  const id = keys.join(); if (!kqs.has(id)) kqs.set(id, (async () => {
    const [m, ...o] = keys; let d = await kqAsk(keys.map(kf)), near = 0; if (!d.length && o.length > 1) { near = 1; const p = []; o.forEach((a, i) => o.slice(i + 1).forEach(b => p.push({ $and: [kf(a), kf(b)] }))); d = await kqAsk([kf(m), { $or: p }]); }
    return { d, near };
  })().catch(e => { kqs.delete(id); throw e; })); return kqs.get(id);
}
const back = {}; const goodOf = n => { if (!back.n) { back.n = 1; for (const k in meta.C) for (const x of kn(k)) back[x] = k; } return back[n]; };
const kcard = d => {
  const s = d.summary, t = s.team || [], cfg = String(d.config || ''), i = cfg.search(/^\s*active\s+\w+\s*;/m), rot = (i < 0 ? '' : cfg.slice(i).replace(/^\s*active\s+\w+\s*;/, '')).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 4000), id = encodeURIComponent(d._id);
  return `<article class="kc"><div class="kh">${pics ? `<span class="four">${s.char_names.map(n => goodOf(n) ? face(goodOf(n)) : '').join('')}</span>` : ''}<b>${f(s.mean_dps_per_target)}</b><span>DPS in their gear<small>${t.map(c => esc((goodOf(c.name) ? short(goodOf(c.name)) : c.name) + ' C' + (c.cons || 0))).join(', ')}</small></span></div>
  ${d.description ? `<p>${esc(String(d.description).slice(0, 600))}</p>` : ''}${rot ? `<details><summary>Rotation script</summary><pre>${esc(rot)}</pre></details>` : ''}
  <p class="dim">By ${esc(d.submitter || 'a KQM member')}, ${d.create_date ? new Date(d.create_date * 1000).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : ''}. <a href="${KQ}/db/${id}" target="_blank" rel="noopener">Open on KQM</a></p></article>`;
};
const dire = (keys, b) => { const l = Teams.near(keys, b, 6, b ? S.v : 99).filter(t => t.n), q = b && SE().bosses.find(x => x.m === b); return l.length ? `<div class="kc"><h4>${q ? `Dire clears of ${esc(B.M[b].t)}` : 'Dire clears'} with ${esc(short(keys[0]))}</h4>${l.map(t => { const ks = [keys[0], ...t.keys.filter(k => k !== keys[0])]; return `<button class="ln" data-gt="${ks.join()}" data-long="1" style="width:100%;text-align:left">${four(ks)}<span style="padding-left:8px">${ks.map(k => esc(short(k))).join(', ')}</span><b>${Teams.stat(t.keys, { boss: b, v: b ? S.v : 99 })[b ? 'boss' : 'all']}</b></button>`; }).join('')}<p class="dim">Logged on <a href="${slugU(q)}" target="_blank" rel="noopener">stygian.moe</a>, counted on ${day(Teams.date)}. Tap one to open it in the Builder with your gear.</p></div>` : ''; };
async function kqInto(el, keys) {
  el.innerHTML = '<p class="dim">Asking KQM…</p>'; try { const { d, near } = await kqGet(keys); if (!el.isConnected) return; const m = short(keys[0]);
    el.innerHTML = d.length ? `<p class="dim">${near ? `Nobody has shared these exact four yet, so these are the closest ${esc(m)} teams.` : 'Shared by players in KQM\'s simulation database.'}</p>${d.map(kcard).join('')}${dire(keys, el.dataset.kqb)}` : `<p class="dim">KQM has no rotation for a ${esc(m)} team like this.</p>${dire(keys, el.dataset.kqb)}`;
  } catch (e) { if (el.isConnected) el.innerHTML = `<p class="dim">KQM's database didn't answer. <a href="${KQ}/database" target="_blank" rel="noopener">Open it yourself</a></p>${dire(keys, el.dataset.kqb)}`; }
}
function kqFill() { const el = $('kqm'), k = (el.dataset.kq || '').split(',').filter(x => meta.C[x]); if (k.length > 1) kqInto(el, k); else el.innerHTML = '<p class="dim">Add a teammate first.</p>'; }
function everyHit(m) {                        // one of each hit, with the buffs that are switched on
  const c = meta.C[m.key], t = C.clone(T), q = t.members.find(x => x.key === m.key); q.rotation = c.f.map(x => ({ path: [x[0], x[1]], weight: 1 })); let h; try { h = C.run(t, E).rows.find(r => r.key === m.key).hits; } catch (e) { return ''; }
  const G = {}; c.f.forEach((x, i) => { const v = h[i]; if (!v || v.bad || !(v.v > 0)) return; const g = /^(normal|charged|plunging)$/.test(x[0]) ? 'Normal, charged and plunge' : x[0] === 'skill' ? 'Skill' : x[0] === 'burst' ? 'Burst' : /^const/.test(x[0]) ? 'Constellations' : x[0] === 'reaction' ? 'Reactions' : 'Passives'; (G[g] ??= []).push([x[2], v.v]); });
  const ic = { 'Normal, charged and plunge': 'auto', Skill: 'skill', Burst: 'burst' }; return `<p>Average damage with CRIT, with this team's buffs.</p><div class="eh">${Object.entries(G).map(([g, l]) => `<div><h4>${ic[g] ? disc(tico(m.key, ic[g])) : ''}${g}</h4><ul>${l.map(([n, v]) => `<li><span>${esc(n)}</span><b>${f(v)}</b></li>`).join('')}</ul></div>`).join('')}</div>`;
}
function memPanel(m, r) {
  const c = meta.C[m.key], s = r ? r.stats : {}, BF = kitBuffs(m), hits = c.f.map(x => [x[0] + '.' + x[1], (({ skill: 'Skill: ', burst: 'Burst: ', reaction: 'Reaction: ' })[x[0]] || (/^const/.test(x[0]) ? 'C' + x[0].slice(-1) + ': ' : '')) + x[2]]), fold = ui;
  return shell(m.key, 'Tap a piece to swap it, or Edit to change its stats', m, s, `${pieces(m.key, m.weapon, m.artifacts, 1)}
  <div class="acts" style="align-items:end"><div class="nb" style="flex:1 1 420px">${nums('lv', 'Level', m.level, 1, 100)}${nums('con', 'Constellation', m.constellation, 0, 6)}${nums('ta', 'Normal', m.talent.auto, 1, 10)}${nums('ts', 'Skill', m.talent.skill, 1, 10)}${nums('tb', 'Burst', m.talent.burst, 1, 10)}${nums('rf', 'Refinement', m.weapon.refinement, 1, 5)}</div>${nums('oer', 'Least ER %', erNow[m.key] ?? Solver.erOf(m.key, m.key === T.active), 0, 400).replace('<label>', '<label style="width:104px">')}<button class="b go" data-optm="1" data-long="1">Best gear for ${esc(short(m.key))}</button></div>
  <details id="dt-b"${fold.b ? ' open' : ''}><summary>Buffs, ${BF.filter(x => C.getC(m, x.p)).length} of ${BF.length} on</summary><div class="two"><div><div class="acts"><button class="b" data-allon="1">All on</button><button class="b" data-alloff="1">All off</button></div>${BF.map(x => buffRow(x, C.getC(m, x.p), 'b')).join('')}</div><div><p>Extra stats, for food or buffs that aren't listed.</p>${Object.entries(m.bonusStats).map(([k, v]) => `<div class="bf"><span>${esc(sn(k))} ${v}${k.endsWith('_') ? '%' : ''}</span><button data-bx="${esc(k)}" style="text-decoration:underline;min-height:44px">Remove</button></div>`).join('')}<div class="acts"><select id="bk" style="flex:1 1 160px;width:auto" aria-label="Stat">${opts(STATS())}</select><input id="bv" type="number" style="width:100px" aria-label="Amount"><button class="b" data-badd="1">Add</button></div></div></div></details>
  <details id="dt-h"${fold.h ? ' open' : ''}><summary>Damage of every hit</summary>${fold.h ? everyHit(m) : ''}</details>
  <details id="dt-d"${fold.d ? ' open' : ''}><summary>Reroll priority</summary><div id="rr"></div></details>
  <details id="dt-r"${fold.r ? ' open' : ''}><summary>Rotation, ${m.rotation.length} kinds of hit</summary><p>How many times each hit lands in one rotation. Damage is the average with CRIT.</p>
  <div class="acts">${(m.rotations || []).length ? `<select id="rots" style="flex:1 1 240px;width:auto" aria-label="Load a rotation"><option value="">Load one of your rotations…</option>${opts(m.rotations.map((x, i) => [i, x.name]))}</select>` : ''}${m.key === 'Xiao' && leaks ? '<button class="b" data-x74=".5">7.4 rotation, half the falling hits</button><button class="b" data-x74="1">7.4 rotation, every falling hit</button>' : ''}<button class="b" data-start="1">Starter hits</button><button class="b" data-clr="1">Clear</button></div>
  ${m.rotation.map((h, i) => { const q = r && r.hits[i], id = h.path.join('.'), nm = (hits.find(x => x[0] === id) || [])[1]; return `<div class="h"><span>${esc(h.note || nm || id)}${h.note && nm ? `<small>${esc(nm)}</small>` : ''}${q && q.bad ? '<small class="bad">Not in this engine version. Choose another hit.</small>' : ''}${h.reaction ? ` <span class="tag">${esc(h.reaction)}</span>` : ''}${h.off && h.off.length ? ' <span class="tag">timed buffs</span>' : ''}</span><input type="number" id="w${i}" value="${+(+h.weight).toFixed(3)}" min="0" step="any" aria-label="Times"><i>${f(q && q.v)}</i><b>${f(q && q.v * h.weight)}</b><button data-op="${i}" aria-expanded="${open === i}" aria-label="Edit hit">…</button><button data-dh="${i}" aria-label="Remove hit">×</button>
  ${open === i ? `<div class="x"><label>Hit<select id="hp">${opts(hits, id)}</select></label><label>Reaction<select id="hr">${opts([['', 'None'], ['vaporize', 'Vaporize'], ['melt', 'Melt'], ['spread', 'Spread'], ['aggravate', 'Aggravate']], h.reaction || '')}</select></label><label>Buff on this hit only<select id="hk">${opts(STATS())}</select></label><label>Amount<input type="number" id="hv"></label><button data-hadd="${i}">Add buff</button>${Object.entries(h.bonusStats || {}).map(([k, v]) => `<button data-hx="${esc(k)}">${esc(sn(k))} ${v}${k.endsWith('_') ? '%' : ''} ×</button>`).join('')}</div>` : ''}</div>`; }).join('') || '<p class="dim">No hits yet, so this character adds only buffs.</p>'}
  <div class="acts"><select id="nh" style="flex:1 1 260px;width:auto" aria-label="Hit to add">${opts(hits)}</select><button class="b" data-addh="1">Add hit</button></div></details>`);
}
function teamPanel() {
  const g = T.guest || {}, canG = g.on || T.members.length < 4;
  return `<div class="two"><div><h4 style="margin:0 0 8px">Fight</h4><div class="g">${nums('dur', 'Rotation length (s)', T.duration, 1, 200, .01)}${nums('elv', 'Enemy level', T.enemy.enemyLevel ?? 100, 1, 200)}${nums('res', 'Enemy RES %', T.enemy.anemo_enemyRes_ ?? 10, -100, 90)}</div>
    <h4>Rotation note on the card</h4><input id="note" value="${esc(T.note || '')}" style="width:100%" aria-label="Rotation note">
  <h4>Resonance buffs</h4>${meta.R.map(x => buffRow(x, ((T.conditional.resonance || {})[x.p.split('.')[1]]), 'r')).join('')}</div>
  <div${leaks ? '' : ' hidden'}><h4 style="margin:0 0 8px">Pingmo (7.4 beta)</h4><p class="dim">She isn't in Genshin Optimizer yet, so she joins as buffs plus an estimate of her own damage. Her 30% ATK and flat damage reach Xiao and Xianyun only.</p>${canG ? '' : '<p class="bad">Remove one character first to make room.</p>'}
  <label class="bf">Use Pingmo as a teammate<input type="checkbox" id="gon"${g.on ? ' checked' : ''}${canG ? '' : ' disabled'}></label>
  ${g.on ? `<div class="g" style="margin-top:12px">${nums('gatk', 'ATK in combat', g.atk, 500, 6000)}${nums('gcr', 'CRIT Rate %', g.cr, 0, 100)}${nums('gcd', 'CRIT DMG %', g.cd, 50, 400)}</div><h4>Artifact set</h4><select id="gset" aria-label="Pingmo artifact set">${opts([['NoblesseOblige', 'Noblesse Oblige 4'], ['EmpyreanSojourn', 'Empyrean Sojourn 4 (30% elemental DMG)']], g.set)}</select>` : ''}</div></div>`;
}
/* Dust of Enlightenment: which +20 pieces gain the most from a new set of rolls */
let rr = { id: '', l: null }, rrn = 0;
async function rrDraw() {
  const el = $('rr'); if (!el || !ui.d || !T) return; const id = JSON.stringify([T.active, T.enemy, erNow, T.members.map(m => [m.key, m.level, m.constellation, m.talent, m.weapon, m.artifacts.map(a => [a.id, a.level, a.substats]), m.conditional, m.rotation])]);
  if (rr.id !== id) { rr = { id, l: null }; const n = ++rrn; el.innerHTML = '<p>Rolling every piece a few hundred times…</p>'; await new Promise(r => setTimeout(r, 350)); if (n !== rrn) return; let l; try { pool ??= makePool(bdOf(res)); l = await pool.run('reroll', { base: C.clone({ ...C.withGuest(T), guest: null }), er: erNow, res: Object.fromEntries([...Object.keys(EC), 'physical'].map(e => [e, T.enemy[e + '_enemyRes_'] ?? 10])) }); } catch (e) { l = []; } if (n !== rrn) return; rr.l = l; }
  const at = $('rr'); if (!at || !rr.l) return; const k = M().key, l = rr.l.filter(x => ui.rall || x.who === k);
  at.innerHTML = `<div class="acts"><button class="sw" role="switch" aria-checked="${!!ui.rall}" data-rall="1"><i></i>Whole team</button></div>${l.length ? l.slice(0, 10).map((x, i) => { const m = T.members.find(q => q.key === x.who), a = m && m.artifacts.find(q => q.id === x.id); if (!a) return ''; const no = x.up < .003;
    return `<div class="rrw${no ? ' no' : ''}"><b>${i + 1}</b>${aico(a.setKey, a.slotKey, a.rarity)}<span><strong>${SLN[a.slotKey]}${ui.rall ? `, ${esc(short(x.who))}` : ''}</strong><small>${mainV(a)} ${sn(a.mainStatKey).replace('%', '')}, ${esc(meta.A[a.setKey].n)}</small><small>${a.substats.map(s => `${sn(s.key).replace('Energy Recharge', 'ER').replace('%', '')} ${val(s)}`).join(', ')}</small></span><span>${no ? 'Leave it, it has little left to gain' : `Pick <b>${sn(x.pair[0])}</b> and <b>${sn(x.pair[1])}</b>`}<small>${no ? '' : `${x.p > .99 ? 'Over 99' : Math.round(100 * x.p)}% chance to come out better, up to +${(100 * x.hi).toFixed(1)}% team damage on a lucky one`}</small></span><span class="rg"><b>+${(100 * x.up).toFixed(1)}%</b><small>average, ${x.dust} Dust</small></span></div>`; }).join('') : `<p>${ui.rall ? 'Nobody here' : esc(short(k))} wears a +20 five-star artifact that can be rerolled.</p>`}
  <p class="dim">Ranked by team damage gained per Dust of Enlightenment. A reroll keeps the four stats and deals the upgrades again, with at least two of them on the pair you pick. You can keep the old version if the new one is worse, but the Dust is gone either way.</p>`;
}
const buffRow = (x, v, t) => { const id = t + ':' + x.p; const no = t === 'b' && Roles.YY.test(x.p) && !Roles.accord(inTeam()); return `<label class="bf"><span>${esc(x.n)}${x.h && x.h !== x.n ? `<small>${esc(x.h)}</small>` : ''}${no ? '<small class="idl">Needs a Radiant Yang and a Profound Yin character</small>' : ''}</span>${x.o.length === 1 ? `<input type="checkbox" id="${esc(id)}" data-on="${esc(x.o[0][0])}"${v ? ' checked' : ''}${no ? ' disabled' : ''}>` : `<select id="${esc(id)}"${no ? ' disabled' : ''}><option value="">Off</option>${opts(x.o.map(([k, n]) => [k, n || k]), v)}</select>`}</label>`; };
const M = () => T.members[sel];
function toBuilder(g, en) { const t = teamOf(g.keys, gearOf(g), en); t.note += ', in the gear Khemia chose'; delete t.sustain; load(t); location.hash = '#builder'; scrollTo(0, 0); }
const openKeys = keys => job('Sharing the gear out', async ok => { const g = await pool.run('gear', { keys, o: { real: S.real } }); ok(); if (g) toBuilder(g); });
function optimizeNow(list) {
  if (!acc.artifacts.length) { $('msg').textContent = 'Load your account first, so Khemia knows which artifacts and weapons you have.'; scrollTo(0, 0); return; }
  return job('Trying your weapons and artifacts', async ok => {
    const before = R.dps, keys = T.members.map(m => m.key), BT = C.withGuest(T), gear = Object.fromEntries(T.members.map(m => [m.key, { weapon: m.weapon, artifacts: m.artifacts }])), part = list && list.length < keys.length;
    const g = await pool.run('gear', { keys, o: { base: C.clone({ ...BT, guest: null }), gear, only: part ? list : undefined, er: erNow, passes: part ? 1 : 2 } }); ok(); if (!g) return;
    push(); const c = Roles.ctx([T.active, ...keys.filter(k => k !== T.active)], meta, T.members);
    for (const m of T.members) { const x = g.gear[m.key], keep = C.buffsFor(m, meta).filter(q => q.g === 'kit').map(q => [q.p, C.getC(m, q.p)]); m.weapon = x.w; m.artifacts = x.a.map(artOf).filter(Boolean); Roles.condition(m, { ...c, live: T.live }, meta, null); for (const [p, v] of keep) C.setC(m, p, v); }
    update(); if (!R || R.dps < before * 1.0005) { const er = R && R.dps < before; T = JSON.parse(hist.pop()); update(); $('msg').textContent = er ? 'What they wear now deals more, but someone is under their Energy Recharge target. Lower "Least ER" to accept that.' : 'They already wear the best gear I can find on your account.'; } else $('msg').textContent = `Team DPS went from ${f(before)} to ${f(R.dps)}. Undo puts the old gear back.`;
  });
}

/* ---------- pick lists ---------- */
let pk = null, first = false; const EL = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo'];
function pick(kind, x) { pk = { kind, x, el: '' }; $('pks').value = ''; $('pks').parentNode.querySelector('.els').hidden = !['char', 'nc', 'mc'].includes(kind); $('pks').placeholder = kind === 'a' ? 'Set or stat' : 'Name'; $('pkh').textContent = kind === 'char' || kind === 'mc' ? 'Choose a character' : kind === 'w' || kind === 'wk' ? 'Choose a weapon' : kind === 'set' ? 'Choose a set' : kind === 'nc' ? 'Add a character' : kind === 'eq' ? (x === 'w' ? 'Choose a weapon' : 'Choose a ' + SLN[x].toLowerCase()) : 'Choose a ' + SLN[x].toLowerCase(); drawPk(); if (!$('pk').open) $('pk').showModal(); if (matchMedia('(pointer:fine)').matches) $('pks').focus(); $('pkl').scrollTop = 0; }
function drawPk() {
  const q = $('pks').value.trim().toLowerCase(), L = $('pkl'), m = M(); L.className = ['char', 'nc', 'mc', 'set', 'wk'].includes(pk.kind) ? '' : 'wide';
  $('pke').innerHTML = EL.map(e => `<button data-el="${e}" aria-pressed="${pk.el === e}" aria-label="${e}">${elem(e) || e[0].toUpperCase() + e.slice(1)}</button>`).join('');
  if (pk.kind === 'mc') { const r = mcRow(pk.x.split(':')[0]), at = +pk.x.split(':')[1], lv = c => c.level; L.innerHTML = `<button class="po" data-mcs="">${pics ? '<span class="face"></span>' : ''}Empty</button>` + acc.characters.filter(c => (!pk.el || meta.C[c.key].e === pk.el) && nameOf(c.key).toLowerCase().includes(q) && !r.keys.some((k, i) => i !== at && k === c.key)).sort((a, b) => lv(b) - lv(a) || nameOf(a.key).localeCompare(nameOf(b.key))).map(c => `<button class="po" data-mcs="${c.key}">${face(c.key)}${esc(short(c.key))}</button>`).join(''); return; }
  if (pk.kind === 'nc') { const own = new Set(acc.characters.map(c => c.key)); L.innerHTML = Object.keys(meta.C).filter(k => !own.has(k) && (!pk.el || meta.C[k].e === pk.el) && nameOf(k).toLowerCase().includes(q)).sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(k => `<button class="po" data-nk="${k}">${face(k)}${esc(short(k))}</button>`).join('') || '<p>You already have everyone who matches.</p>'; return; }
  if (pk.kind === 'set') { L.innerHTML = Object.keys(meta.A).filter(k => meta.A[k].n.toLowerCase().includes(q)).sort((a, b) => meta.A[a].n.localeCompare(meta.A[b].n)).map(k => `<button class="po" data-sk="${k}">${aico(k, ed.v.slotKey)}${esc(meta.A[k].n)}</button>`).join(''); return; }
  if (pk.kind === 'wk') { L.innerHTML = Object.keys(meta.W).filter(k => meta.W[k].n.toLowerCase().includes(q) || WT[meta.W[k].w].toLowerCase().includes(q)).sort((a, b) => (meta.W[b].w === iv.type) - (meta.W[a].w === iv.type) || meta.W[b].r - meta.W[a].r || meta.W[a].n.localeCompare(meta.W[b].n)).map(k => `<button class="po" data-wk="${k}">${wico(k)}${esc(meta.W[k].n)}</button>`).join(''); return; }
  if (pk.kind === 'char') { const own = new Set(acc.characters.map(c => c.key)), lv = k => (acc.characters.find(c => c.key === k) || { level: 0 }).level; L.innerHTML = (pk.x ? `<button class="po" data-ch="">${pics ? '<span class="face"></span>' : ''}Empty</button>` : '') + Object.keys(meta.C).filter(k => (!pk.el || meta.C[k].e === pk.el) && nameOf(k).toLowerCase().includes(q)).sort((a, b) => lv(b) - lv(a) || nameOf(a).localeCompare(nameOf(b))).map(k => `<button class="po ${own.has(k) ? '' : 'no'}" data-ch="${k}">${face(k)}${esc(short(k))}</button>`).join(''); return; }
  const tile = (at, ic, b, sm, li, loc) => `<button class="ln" ${at} style="text-align:left;border-top:0">${ic}<span>${b}<small>${sm}</small>${li ? `<small style="color:var(--cream)">${li}</small>` : ''}${loc !== undefined ? `<small>${loc ? 'On ' + esc(meta.C[loc] ? short(loc) : loc) : 'In your bag'}</small>` : ''}</span><b></b></button>`;
  if (pk.kind === 'eq') { const w = pk.x === 'w', me1 = locOf(cx), l = w ? acc.weapons.filter(z => meta.W[z.key].w === meta.C[cx].w && meta.W[z.key].n.toLowerCase().includes(q)).sort((a, b) => b.level - a.level || meta.W[b.key].r - meta.W[a.key].r) : acc.artifacts.filter(z => z.slotKey === pk.x && (meta.A[z.setKey].n + ' ' + sn(z.mainStatKey)).toLowerCase().includes(q)).sort((a, b) => cv(b) - cv(a));
    L.innerHTML = (w ? '' : tile('data-q=""', none, 'Nothing', 'Leave this slot empty', '')) + l.filter(z => z.location !== me1).map(z => w ? tile(`data-q="${esc(z.id)}"`, wico(z.key), esc(meta.W[z.key].n), `Lv. ${z.level}, R${z.refinement}`, '', z.location) : tile(`data-q="${esc(z.id)}"`, aico(z.setKey, z.slotKey, z.rarity), `${mainV(z)} ${sn(z.mainStatKey)}`, `${esc(meta.A[z.setKey].n)}, +${z.level}`, z.substats.map(s => `${sn(s.key).replace('Energy Recharge', 'ER').replace('CRIT Rate', 'CR').replace('CRIT DMG', 'CD')}\u00a0${val(s)}`).join(', '), z.location)).join(''); return; }
  if (pk.kind === 'w') { const ty = meta.C[m.key].w, own = acc.weapons.filter(w => meta.W[w.key].w === ty && meta.W[w.key].n.toLowerCase().includes(q)).sort((a, b) => b.level - a.level || meta.W[b.key].r - meta.W[a.key].r), have = new Set(own.map(w => w.key)); L.innerHTML = own.map(w => tile(`data-w="${w.id}"`, wico(w.key), esc(meta.W[w.key].n), `Lv. ${w.level}, R${w.refinement}`, '', w.location)).join('') + Object.keys(meta.W).filter(k => meta.W[k].w === ty && meta.W[k].r > 3 && !have.has(k) && meta.W[k].n.toLowerCase().includes(q)).sort((a, b) => meta.W[b].r - meta.W[a].r || meta.W[a].n.localeCompare(meta.W[b].n)).map(k => tile(`data-wt="${k}"`, wico(k), esc(meta.W[k].n), 'Not owned, try it at Lv. 90')).join(''); return; }
  L.innerHTML = acc.artifacts.filter(a => a.slotKey === pk.x && (meta.A[a.setKey].n + ' ' + sn(a.mainStatKey)).toLowerCase().includes(q)).sort((a, b) => (b.setKey === (m.artifacts[0] || {}).setKey) - (a.setKey === (m.artifacts[0] || {}).setKey) || cv(b) - cv(a)).map(a => tile(`data-a="${a.id}"`, aico(a.setKey, a.slotKey, a.rarity), `${mainV(a)} ${sn(a.mainStatKey)}`, esc(meta.A[a.setKey].n), a.substats.map(s => `${sn(s.key).replace('Energy Recharge', 'ER').replace('CRIT Rate', 'CR').replace('CRIT DMG', 'CD')}\u00a0${val(s)}`).join(', '), a.location)).join('') || '<p>No piece matches.</p>';
}

/* ---------- Account ---------- */
const banner = k => pics && P0.c[k] && !k.startsWith('Traveler') ? `<img class="bn" src="${NK}UI_NameCardPic_${({ YaeMiko: 'Yae1', Kirara: 'Kirara' })[k] || P0.c[k]}_P.png" alt="" loading="lazy" referrerpolicy="no-referrer">` : '';
const dayOf = t => t ? new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '', MAX = 8;
// profile picture and banner: a character, or a picture of your own that stays in this browser
const safeImg = x => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) ? x : '', mine = (s, p) => safeImg(store.get(`khemia.${s.id}.${p}`)), mainOf = s => meta.C[s.pfp] ? s.pfp : s.top[0] || 'Xiao';
const pfpOf = s => { const u = s.pfp === '*' && mine(s, 'pfp'); return u ? `<span class="face own"><img src="${u}" alt=""></span>` : face(mainOf(s)); };
const bnOf = s => { const u = s.bn === '*' && mine(s, 'bn'); return u ? `<img class="bn" src="${u}" alt="">` : banner(meta.C[s.bn] ? s.bn : mainOf(s)); };
function acct(s) {
  const now = s.id === on, sure = ui.rm === s.id, b = (d, t, x = '') => `<button class="b ${x}" data-${d}="${s.id}">${t}</button>`; if (!s.n || s.n.length < 6) { const a = store.get(`khemia.${s.id}.acc`); if (a) s.n = cnt(a); }
  const n = s.n || [], row = [['Characters', n[0]], ['Weapons', n[1]], ['Artifacts', n[2]], ['Teams', (n[3] || 0) + (store.get(`khemia.${s.id}.saved`) || []).length], ['Loadouts', n[4]], ['Builds', n[5]]];
  return `<article class="ac${now ? ' now' : ''}" data-acc="${s.id}" style="--e:${col(mainOf(s))}"><div class="at">${bnOf(s)}<button class="pfb" data-pf="${s.id}" title="Change picture and banner" aria-label="Change picture and banner">${pfpOf(s)}</button><div><input data-nm="${s.id}" value="${esc(s.name)}" maxlength="24" aria-label="Account name"><span>${now ? 'In use' : 'Not in use'}</span></div></div>
  <div class="ab"><div class="tl">${s.top.slice(0, 7).map(face).join('')}</div><dl class="cnt">${row.map(([k, v]) => `<div><dt>${k}</dt><dd>${f(v)}</dd></div>`).join('')}</dl><p class="dim">Updated ${dayOf(s.when)}</p>
  <div class="acts">${sure ? `<strong>Delete ${esc(s.name)}?</strong>${b('rm2', 'Delete', 'go')}<button class="b" data-rmno="1">Keep it</button>` : `${now ? '' : b('sw', 'Switch to this', 'go')}${b('upl', 'Upload', now ? 'go' : '')}${b('clip', 'Clipboard')}${boxed ? '' : b('dl', 'Download')}${b('pf', 'Customize')}${b('rm', 'Delete')}`}</div></div></article>`;
}
let pr = { id: '', tab: 'pfp', q: '', err: '' };
function openPr(id) { pr = { id, tab: 'pfp', q: '', err: '' }; drawPr(); if (!$('pr').open) $('pr').showModal(); }
function drawPr() {
  const s = slots.find(q => q.id === pr.id), P = pr.tab === 'pfp'; if (!s) return;
  $('pr').innerHTML = `<div class="dh"><h3 tabindex="-1" autofocus style="outline:0">Customize ${esc(s.name)}</h3><button class="b" data-prx="1">Done</button></div>
  <div class="at pv" style="--e:${col(mainOf(s))}">${bnOf(s)}${pfpOf(s)}<div><b>${esc(s.name)}</b></div></div>
  <div class="acts" style="margin:0"><div class="seg" role="group" aria-label="Change"><button data-prt="pfp" aria-pressed="${P}">Picture</button><button data-prt="bn" aria-pressed="${!P}">Banner</button></div><label class="b">Use my own image<input type="file" class="fi" data-img="${pr.tab}" accept="image/*"></label><button class="b" data-prk="">${P ? 'Use my strongest character' : 'Match my picture'}</button><input id="prq" placeholder="Character" aria-label="Search characters" value="${esc(pr.q)}"></div>
  <p id="pre" class="bad" role="alert">${esc(pr.err)}</p><div id="prl" class="${P ? '' : 'cards'}"></div>`; prList();
}
function prList() {
  const s = slots.find(q => q.id === pr.id), P = pr.tab === 'pfp', cur = P ? s.pfp : s.bn, own = new Set(((s.id === on ? acc : store.get(`khemia.${s.id}.acc`)) || EMPTY()).characters.map(c => c.key)), q = pr.q.trim().toLowerCase();
  $('prl').innerHTML = Object.keys(meta.C).filter(k => nameOf(k).toLowerCase().includes(q) && (P || !k.startsWith('Traveler'))).sort((a, b) => own.has(b) - own.has(a) || meta.C[b].r - meta.C[a].r || nameOf(a).localeCompare(nameOf(b))).map(k => `<button class="po" data-prk="${k}" aria-pressed="${cur === k}">${P ? face(k) : pics ? `<span class="bc" style="--e:${col(k)}">${banner(k)}</span>` : ''}${esc(short(k))}</button>`).join('') || '<p>Nobody matches.</p>';
}
function setPr(tab, v) {
  const s = slots.find(q => q.id === pr.id); if (!s) return; if (v) s[tab] = v; else delete s[tab]; if (v !== '*') store.del(`khemia.${s.id}.${tab}`); keep(); pr.err = ''; const y = $('prl').scrollTop; drawPr(); $('prl').scrollTop = y; drawBar(); if (page === 'account') drawAccount();
}
async function setImg(tab, file) {            // cropped to fit and shrunk, so it takes almost no space
  const s = slots.find(q => q.id === pr.id), [w, h] = tab === 'pfp' ? [256, 256] : [840, 400]; if (!s || !file) return; let u;
  try { const url = URL.createObjectURL(file), i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = url; }); const c = document.createElement('canvas'), x = c.getContext('2d'), k = Math.max(w / i.naturalWidth, h / i.naturalHeight), iw = i.naturalWidth * k, ih = i.naturalHeight * k; c.width = w; c.height = h; x.fillStyle = '#2b142b'; x.fillRect(0, 0, w, h); x.drawImage(i, (w - iw) / 2, (h - ih) / 2, iw, ih); URL.revokeObjectURL(url); u = safeImg(c.toDataURL('image/jpeg', .87)); } catch (e) { u = ''; }
  if (!u || !store.set(`khemia.${s.id}.${tab}`, u)) { pr.err = u ? 'This browser is out of space for that image.' : 'That file isn\'t an image your browser can open. Try a JPG or PNG.'; return drawPr(); } setPr(tab, '*');
}
/* ---------- Characters ---------- */
const cf = { w: '', e: '', r: '', q: '', sort: 'lv', n: 24 }; let cx = '';
const worn = k => { const l = locOf(k); return [acc.weapons.find(w => w.location === l), ...C.SLOTS.map(s => acc.artifacts.find(a => a.location === l && a.slotKey === s))]; };
const slotPic = (x, i) => pics ? `<span class="gt">${x ? i ? aico(x.setKey, x.slotKey, x.rarity) : wico(x.key) : `<span class="ico none">${i ? im('artifacts', 'UI_RelicIcon_' + P0.a.GladiatorsFinale + '_' + SN2[C.SLOTS[i - 1]]) : ''}</span>`}${x ? `<em>${i ? '+' + x.level : x.level}</em>${i ? '' : `<em class="rf">R${x.refinement}</em>`}` : ''}</span>` : '';
const pill = (n, v, cur, pic, name, c) => `<button data-cf="${n}:${v}" aria-pressed="${cur === v}" title="${name}" aria-label="${name}, ${c}">${pic}<small>${c}</small></button>`;
function charRow(c) { const k = c.key, g = worn(k); return `<button class="cc" data-cx="${k}" style="--e:${col(k)}"><span class="ct">${banner(k)}${pics ? `<span class="cp ${rar(k)}">${P0.c[k] ? im('avataricon', 'UI_AvatarIcon_' + P0.c[k]) : ''}</span>` : ''}<span class="cn"><strong>${esc(short(k))}</strong><span>Lv. ${c.level}<b>C${c.constellation}</b></span><span class="ctl">${c.talent.auto}<i></i>${c.talent.skill}<i></i>${c.talent.burst}</span></span>${elem(meta.C[k].e)}</span>${pics ? `<span class="cg6">${g.map(slotPic).join('')}</span>` : `<small>${g[0] ? esc(meta.W[g[0].key].n) : 'No weapon'}, ${g.slice(1).filter(Boolean).length} of 5 artifacts</small>`}</button>`; }
function charList2() {
  const q = cf.q.toLowerCase(), L = acc.characters.filter(c => (!cf.w || meta.C[c.key].w === cf.w) && (!cf.e || meta.C[c.key].e === cf.e) && (!cf.r || meta.C[c.key].r === +cf.r) && nameOf(c.key).toLowerCase().includes(q)), nm = (a, b) => nameOf(a.key).localeCompare(nameOf(b.key));
  return L.sort((a, b) => cf.sort === 'nm' ? nm(a, b) : cf.sort === 'cn' ? b.constellation - a.constellation || b.level - a.level || nm(a, b) : cf.sort === 'tl' ? Object.values(b.talent).reduce((x, y) => x + y, 0) - Object.values(a.talent).reduce((x, y) => x + y, 0) || nm(a, b) : b.level - a.level || meta.C[b.key].r - meta.C[a.key].r || nm(a, b));
}
function drawCharList() { const l = charList2(); $('cl2').innerHTML = `<p class="dim">Showing ${Math.min(cf.n, l.length)} of ${l.length}</p><div class="cgr">${l.slice(0, cf.n).map(charRow).join('')}</div>${l.length > cf.n ? `<button class="b" data-cm="1" style="margin-top:18px">Show more, ${l.length - cf.n} left</button>` : ''}`; }
function drawChars() {
  const v = $('v-characters'); if (!has0()) { v.innerHTML = '<h2>Characters</h2><p style="margin-bottom:16px">Load your account first. Then you can change levels, constellations, talents and gear here.</p><a class="b go" href="#account">Load your account</a>'; return; }
  const n = f0 => acc.characters.filter(f0).length, cap1 = s => s[0].toUpperCase() + s.slice(1);
  v.innerHTML = `<div class="ih"><h2>Characters</h2><button class="b go" data-nc="1">Add a character</button></div><p class="dim">Tap anyone to change their level, constellations, talents or gear. This only changes Khemia, not your game.</p>${acc.characters.length > 20 && !acc.characters.some(c => c.key.startsWith('Traveler')) ? '<p style="margin-top:6px">Your Traveler isn\'t here, which is common with scans. Add each element you use with the button above.</p>' : ''}
  <div class="cfs"><div class="pl">${Object.keys(WT).map(w => pill('w', w, cf.w, pics ? im('icons', w) : WT[w], WT[w], n(c => meta.C[c.key].w === w))).join('')}</div><div class="pl">${EL.map(e => pill('e', e, cf.e, elem(e) || cap1(e), cap1(e), n(c => meta.C[c.key].e === e))).join('')}</div><div class="pl">${['5', '4'].map(r => pill('r', r, cf.r, r + '★', r + ' stars', n(c => meta.C[c.key].r === +r))).join('')}</div><input id="cq" placeholder="Name" aria-label="Search by name" value="${esc(cf.q)}">${SEL('cs', 'Sort by', [['lv', 'Level'], ['cn', 'Constellation'], ['tl', 'Talents'], ['nm', 'Name']], cf.sort)}</div><div id="cl2"></div>`; drawCharList();
}
function drawCx() {                          // one character, everything editable
  const c = acc.characters.find(x => x.key === cx), D = $('cx'); if (!c) { if (D.open) D.close(); return; }
  const [w, ...ar] = worn(cx), arts = ar.filter(Boolean), g = { keys: [cx], gear: {} }; let s = {}; try { const t = teamOf([cx], { [cx]: { weapon: w ? freshW(w) : C.member(cx, acc, meta).weapon, artifacts: arts } }); s = C.run(t, E).rows[0].stats; } catch (e) { }
  const st = setOf(arts), T3 = ['auto', 'skill', 'burst'], y = D.scrollTop, wp = w ? freshW(w) : { key: C.member(cx, acc, meta).weapon.key, level: 1, refinement: 1 };
  D.innerHTML = `<div class="sheet">${splash(cx)}<div class="in"><div class="sh"><div><h4 tabindex="-1" autofocus style="outline:0">${esc(nameOf(cx))}</h4><span>${st.length ? st.map(([q, n]) => `${esc(meta.A[q].n)} ${n}`).join(' and ') : 'No set bonus'}</span></div><div class="acts" style="margin:0"><button class="b" data-cd="1">Remove</button><button class="b go" data-cc="1">Done</button></div></div>
  <div class="ce"><label>Level<input type="number" id="cxl" min="1" max="100" value="${c.level}"></label><div><span class="lb">Constellations</span><div class="cs6">${[1, 2, 3, 4, 5, 6].map(n => `<button data-cn="${n}" aria-pressed="${c.constellation >= n}" title="C${n}" aria-label="Constellation ${n}">${pics ? im('skills', cico(cx, n)) : 'C' + n}</button>`).join('')}</div></div>
  <div><span class="lb">Talents</span><div class="t3">${T3.map(t => `<div title="${TN[t]}">${pics ? `<span class="dsc">${im('skills', tico(cx, t))}</span>` : `<span>${TN[t]}</span>`}<button data-tl="${t}:-1" aria-label="${TN[t]} down"${c.talent[t] <= 1 ? ' disabled' : ''}>−</button><b>${c.talent[t]}</b><button data-tl="${t}:1" aria-label="${TN[t]} up"${c.talent[t] >= 10 ? ' disabled' : ''}>+</button></div>`).join('')}</div></div></div>
  ${sts(s)}${pieces(cx, wp, arts, 2)}</div></div>`; D.scrollTop = y;
}
function openCx(k) { cx = k; drawCx(); if (!$('cx').open) $('cx').showModal(); }
function tweak(fn, t = 'Saved.') { snap(); const c = acc.characters.find(x => x.key === cx); if (c) fn(c); changed(t); }
const howto = () => `<div class="hw"><div><h3>If you use Genshin Optimizer</h3><ol><li>Open <a href="https://frzyc.github.io/genshin-optimizer/#/setting" target="_blank" rel="noopener">its Settings page</a> and find the <b>Database</b> box.</li><li>Press <span class="chip">Download</span> on your account. Each account has its own button.</li><li>The file is now in your <b>Downloads</b> folder, with a name like this:</li></ol><code>MyAccount_2026-12-29_20-35-08.json</code></div>
  <div><h3>If you use Inventory Kamera</h3><ol><li>On your PC, download <a href="${GET}" target="_blank" rel="noopener">Inventory Kamera</a>, unzip it and open it.</li><li>With Genshin open, turn on weapons, artifacts and characters under Scan Items, then press <span class="chip gr">Scan Genshin</span></li><li>When it finishes, open the <b>GenshinData</b> folder inside the Inventory Kamera folder. The file looks like this:</li></ol><code>genshinData_GOOD_2026_12_29_20_35.json</code></div></div>`;
function drawAccount() {
  const any = slots.length, full = any >= MAX;
  $('v-account').innerHTML = `<h2>${any ? 'Your accounts' : 'Load your account'}</h2><p class="dim">${any ? 'Everything stays in this browser. Your teams, builds and results are kept apart for each account.' : 'One file with everything, or separate files for characters, weapons and artifacts. They stay in this browser and are never uploaded.'}</p>
  ${any ? `<div class="acs">${slots.map(acct).join('')}</div>` : ''}
  ${full ? `<p>You have ${MAX} accounts, which is the most Khemia keeps. Delete one to add another.</p>` : `<div class="drop${any ? ' sm' : ''}" id="dz"><h3 style="margin:0">${any ? 'Add another account' : 'Drop your file here'}</h3><p>${any ? 'Drop its files here, or files with only weapons, artifacts or characters to update an account you have.' : 'They end in .json. You can choose several at once.'}</p><div class="acts" style="margin:0"><label class="b go">Choose ${any ? 'files' : 'your file'}<input type="file" class="fi" id="imp" multiple accept=".json,.txt,application/json,text/plain"></label><button class="b" data-upl="">Paste it instead</button></div></div>`}
  <p id="impt" role="status"></p>${skipped.length ? `<p class="bad" style="margin-top:12px">Too new for this version, so left out of ${esc(me() ? me().name : 'this account')}: ${esc(skipped.join(', '))}.</p>` : ''}
  <details class="how"${any ? '' : ' open'}><summary>Where to find your file</summary>${howto()}</details>
${any ? `<div class="acts"><button class="b" data-an="1" data-long="1">${res ? 'Calculate again' : 'Calculate my teams'}</button><a class="b" href="#characters">See ${esc(me() ? me().name : 'your')}${me() ? '\'s' : ''} characters</a></div>` : ''}`;
}
function drawCredits() {
  const it = n => pics ? `<span class="ci">${im('items', 'UI_ItemIcon_' + n)}</span>` : '', li = (u, t, d) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a><span>${d}</span></li>`, lm = 'https://lunaris.moe/leyline';
  $('cred').innerHTML = `<h2>Credits and links</h2><p class="dim">Khemia is built on work these people share for free. Go support them.</p><div class="cg">
  <div>${it(104003)}<h3>Damage and rotations</h3><ul>${li('https://frzyc.github.io/genshin-optimizer/', 'Genshin Optimizer', 'by frzyc, every damage formula')}${li('https://akelarre-library.akelarretc.workers.dev/en/', 'Akelarre Library', 'by @AkelaTC, team rotations')}${li('https://db.kqm.gg/', 'KQM Sim Database', 'real rotations and hit counts')}${li('https://keqingmains.com', 'KQM', 'character guides')}${li('https://x.com/LunnoaTC', 'LunnoaTC', 'Xiao 7.4 calculations')}</ul></div>
  <div>${it(106)}<h3>Stygian bosses</h3><ul>${li(lm, 'Lunaris', 'every season, HP and mechanics')}${li('https://www.stygian.moe/', 'stygian.moe', 'shield values and every logged clear, which Khemia\'s teams and fight times are checked against')}</ul></div>
  <div>${it(223)}<h3>Pictures</h3><ul>${li('https://lunaris.moe/', 'Lunaris', 'most icons and art')}${li('https://enka.network/', 'Enka.Network', 'name cards and backup icons')}${li('https://genshin.hoyoverse.com/', 'HoYoverse', 'owns all Genshin art')}</ul></div>
  <div>${it(201)}<h3>Get your account file</h3><ul>${li('https://frzyc.github.io/genshin-optimizer/#/setting', 'Genshin Optimizer', 'Settings, Database, Download')}${li(GET, 'Inventory Kamera', 'scans the game on PC')}</ul></div>
  <div>${it(104319)}<h3>Khemia</h3><ul>${li('https://github.com/Moqxi/Khemia', 'Code on GitHub', 'by Moqxi')}${li('https://github.com/Moqxi/Khemia/issues', 'Report a problem', 'or ask for a feature')}</ul></div></div>`;
}
/* ---------- Home ---------- */
function drawHome() {
  const S0 = S; S = { ...S, v: live.v, diff: 'dire' }; const p = plan0(), [h, sub] = head(); S = S0; const s = me(), nx = seasons().find(x => x.from > today), left = Math.ceil((new Date(live.to + 'T12:00') - Date.now()) / 864e5), bs = live.bosses, big = i => im('leyline', 'UI_Img_LeyLineChallenge_' + bs[i].ic, 'b' + i), top = s && s.top[0] ? s.top[0] : 'Xiao';
  const nc = (to, art, t, d) => `<a class="pc nc" href="#${to}">${pics ? `<span class="art ${art[0]}">${art[1]}</span>` : ''}<strong>${t}</strong><small>${d}</small></a>`, wa = k => P0.c[k] && !k.startsWith('Traveler') ? im('gachaicon', 'UI_Gacha_AvatarIcon_' + P0.c[k]) : '';
  $('v-home').innerHTML = `<div class="hero"><div class="w"><div class="hc"><h2>${s ? esc(p ? h : `${s.name} is loaded`) : 'Know which teams to bring to Stygian Onslaught'}</h2>
  <p>${s ? esc(p ? sub : 'Open the Stygian Optimizer to plan three teams for any season.') : 'Load your Genshin account. Khemia tries every team your characters can make, then shows who to use against each boss, in which gear, and the cheapest upgrades to clear.'}</p>
  <div class="acts">${s ? '<a class="b go" href="#stygian">See your teams</a><a class="b" href="#account">Accounts</a>' : `<a class="b go" href="#account">Load your account</a><a class="b" href="#stygian">See the ${live.v} bosses</a>`}</div>
  <p class="lv"><b>${live.v} is live.</b> It ends ${day(live.to)}${left > 0 ? `, in ${left} day${left > 1 ? 's' : ''}` : ''}.${nx ? ` You can already plan ${nx.v}, which starts ${day(nx.from)}.` : ''}</p></div>
  ${pics ? `<div class="ha">${big(1)}${big(2)}${big(0)}</div>` : ''}</div></div>
  ${s && p && p.P ? `<div class="hp"><div class="w"><h3>${esc(s.name)} on ${live.v} Dire</h3><div class="h3">${p.P.map((g, i) => `<a href="#stygian" data-go="${live.v}">${pics ? `<i class="bt0">${im('leyline', 'UI_Img_LeyLineChallenge_' + bs[i].ic)}</i>` : ''}<span><b>${esc(B.M[bs[i].m].t)}</b>${pics ? four(g.keys) : `<small>${g.keys.map(k => esc(short(k))).join(', ')}</small>`}</span><strong class="${cls(g.t)}">${sec(g.t)}</strong></a>`).join('')}</div></div></div>` : ''}
  <div class="w hs"><h3>What you can do here</h3><div class="ncs">${nc('stygian', ['ley', pics ? im('leyline', 'UI_Img_LeyLineChallenge_' + (nx || live).bosses[0].ic) : ''], 'Stygian Optimizer', 'Three teams for any season, past or coming')}${nc('teams', [rar(top), wa(top)], 'Teams', 'Your strongest teams, or search by character')}${nc('builder', ['r5', wa('Albedo')], 'Builder', 'Make a team, swap gear and see its damage')}${nc('characters', ['r5', wa('Furina')], 'Characters', 'Change levels, constellations, talents and gear')}${nc('inventory', ['r5 inv', wico('StaffOfHoma') + aico('LongNightsOath', 'flower') + aico('EmblemOfSeveredFate', 'sands') + wico('MistsplitterReforged')], 'Inventory', 'Add, change or remove artifacts and weapons')}${nc('account', ['r4', pics ? `<img src="${NK}UI_Gacha_AvatarImg_PlayerGirl.png" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''], 'Accounts', 'Keep up to ' + MAX + ' accounts and switch between them')}</div>
  <h3>Where to find your account file</h3><p class="dim">Khemia reads a file with your characters, weapons and artifacts, or a separate file for each. It stays in your browser and is never uploaded.</p>${howto()}</div>`;
}
function drawStale() { const s = me(), l = s ? lackOf(acc) : [], e = $('nw'); $('st').hidden = !(s && s.stale && !busy && !l.length); e.hidden = !l.length; if (l.length) e.innerHTML = `<div class="w"><span>${esc(s.name)} has no ${names(l).replace(' and ', ' or ')} loaded${l.includes('characters') ? '. Add them to see your teams.' : ', so every team here looks far weaker than yours really are.'}</span><button data-upl="${s.id}">Add ${l.length > 1 ? 'them' : 'your ' + l[0]}</button></div>`; }

/* ---------- Inventory ---------- */
const iv = { tab: 'a', slot: '', set: '', main: '', sub: '', who: '', type: '', star: '', q: '', sort: 'cv', n: 48 }; let ed = null, past = null, tt = 0;
const MAINS = { flower: ['hp'], plume: ['atk'], sands: ['atk_', 'hp_', 'def_', 'enerRech_', 'eleMas'], goblet: [...EL.map(e => e + '_dmg_'), 'physical_dmg_', 'atk_', 'hp_', 'def_', 'eleMas'], circlet: ['critRate_', 'critDMG_', 'atk_', 'hp_', 'def_', 'eleMas', 'heal_'] };
const ROLL = { critRate_: 3.89, critDMG_: 7.77, atk_: 5.83, hp_: 5.83, def_: 7.29, enerRech_: 6.48, eleMas: 23.31, atk: 19.45, hp: 298.75, def: 23.15 }, rv = a => Math.round(a.substats.reduce((s, x) => s + (ROLL[x.key] ? 100 * x.value / ROLL[x.key] / (a.rarity > 4 ? 1 : .8) : 0), 0) / 10) * 10, cap = (k, r) => ROLL[k] * (r > 4 ? 6 : r > 3 ? 4 : 2.4) * 1.01;   // the most one line can reach
const WT = { sword: 'Sword', claymore: 'Claymore', polearm: 'Polearm', bow: 'Bow', catalyst: 'Catalyst' }, locName = l => meta.C[l] ? short(l) : l, locFace = l => { const k = l === 'Traveler' ? (acc.characters.find(c => c.key.startsWith('Traveler')) || {}).key : l; return k ? face(k) : ''; };
const wear = l => `<span class="wr">${l ? locFace(l) + esc(locName(l)) : 'In your bag'}</span>`, SEL = (id, lab, l, v) => `<label>${lab}<select id="${id}">${opts(l, v)}</select></label>`;
function drawInv() {
  const v = $('v-inventory'); if (!has0()) { v.innerHTML = '<h2>Inventory</h2><p style="margin-bottom:16px">Load your account first. Then you can add, change or remove artifacts and weapons here.</p><a class="b go" href="#account">Load your account</a>'; return; }
  const art = iv.tab === 'a', all = art ? acc.artifacts : acc.weapons, who = [...new Set(all.map(x => x.location).filter(Boolean))].sort((a, b) => locName(a).localeCompare(locName(b))), at = l => !iv.who || (iv.who === '-' ? !l : l === iv.who);
  let l = art ? all.filter(x => (!iv.slot || x.slotKey === iv.slot) && (!iv.set || x.setKey === iv.set) && (!iv.main || x.mainStatKey === iv.main) && (!iv.sub || x.substats.some(s => s.key === iv.sub)) && at(x.location)) : all.filter(x => (!iv.type || meta.W[x.key].w === iv.type) && (!iv.star || meta.W[x.key].r === +iv.star) && meta.W[x.key].n.toLowerCase().includes(iv.q.toLowerCase()) && at(x.location));
  if (art) { if (iv.sort === 'cv') l = l.slice().sort((a, b) => cv(b) - cv(a)); if (iv.sort === 'rv') l = l.slice().sort((a, b) => rv(b) - rv(a)); if (iv.sort === 'lv') l = l.slice().sort((a, b) => b.level - a.level || b.rarity - a.rarity); if (iv.sort === 'set') l = l.slice().sort((a, b) => meta.A[a.setKey].n.localeCompare(meta.A[b.setKey].n) || C.SLOTS.indexOf(a.slotKey) - C.SLOTS.indexOf(b.slotKey)); } else l = l.slice().sort((a, b) => b.level - a.level || meta.W[b.key].r - meta.W[a.key].r || meta.W[a.key].n.localeCompare(meta.W[b.key].n));
  const sets = [...new Set(acc.artifacts.map(x => x.setKey))].map(k => [k, meta.A[k].n]).sort((a, b) => a[1].localeCompare(b[1])), mains = [...new Set(acc.artifacts.filter(x => !iv.slot || x.slotKey === iv.slot).map(x => x.mainStatKey))].map(k => [k, sn(k)]).sort((a, b) => a[1].localeCompare(b[1]));
  v.innerHTML = `<div class="ih"><h2>Inventory</h2><div class="seg" role="group" aria-label="Show"><button data-it="a" aria-pressed="${art}">Artifacts, ${acc.artifacts.length}</button><button data-it="w" aria-pressed="${!art}">Weapons, ${acc.weapons.length}</button></div><span class="acts" style="margin:0 0 0 auto">${art ? '<button class="b" data-ma="1">Add several</button>' : ''}<button class="b go" data-ed="${iv.tab}:">Add ${art ? 'an artifact' : 'a weapon'}</button></span></div>
  <p class="dim">Tap anything to change or remove it. This only changes Khemia, not your game. Loading a newer file replaces what you change here.</p>
  <div class="if">${art ? `<div class="sl" role="group" aria-label="Piece">${C.SLOTS.map(s => `<button data-is="${s}" aria-pressed="${iv.slot === s}" title="${SLN[s]}" aria-label="${SLN[s]}">${pics ? im('artifacts', 'UI_RelicIcon_' + P0.a.GladiatorsFinale + '_' + SN2[s]) : SLN[s]}<small>${acc.artifacts.filter(x => x.slotKey === s).length}</small></button>`).join('')}</div>${SEL('ivset', 'Set', [['', 'Any set'], ...sets], iv.set)}${SEL('ivmain', 'Main stat', [['', 'Any'], ...mains], iv.main)}${SEL('ivsub', 'Has substat', [['', 'Any'], ...Object.keys(ROLL).map(k => [k, sn(k)])], iv.sub)}` : `<div class="sl" role="group" aria-label="Type">${Object.keys(WT).map(s => `<button data-iy="${s}" aria-pressed="${iv.type === s}" title="${WT[s]}" aria-label="${WT[s]}">${pics ? im('icons', s) : WT[s]}<small>${acc.weapons.filter(x => meta.W[x.key].w === s).length}</small></button>`).join('')}</div><label>Name<input id="ivq" value="${esc(iv.q)}"></label>${SEL('ivstar', 'Stars', [['', 'Any'], ['5', '5★'], ['4', '4★'], ['3', '3★'], ['1', '1★']], iv.star)}`}${SEL('ivwho', 'Worn by', [['', 'Anyone'], ['-', 'In your bag'], ...who.map(k => [k, locName(k)])], iv.who)}${art ? SEL('ivsort', 'Sort by', [['cv', 'Most CRIT'], ['rv', 'Roll value'], ['lv', 'Level'], ['set', 'Set'], ['new', 'Newest first']], iv.sort) : ''}</div>
  <div class="ig">${l.slice(0, iv.n).map(x => art ? `<button class="pz" data-ed="a:${esc(x.id)}">${aico(x.setKey, x.slotKey, x.rarity)}<span><b>${mainV(x)}</b><small>${sn(x.mainStatKey)}, +${x.level}</small><small>${esc(meta.A[x.setKey].n)}</small></span><ul>${subs(x)}<li class="rvl"><span>Roll value</span><span>${rv(x)}%</span></li></ul>${wear(x.location)}</button>` : `<button class="pz" data-ed="w:${esc(x.id)}">${wico(x.key)}<span><b class="wn">${esc(meta.W[x.key].n)}</b><small>Lv. ${x.level}, R${x.refinement}</small></span>${(z => z ? `<ul><li><span>ATK</span><span>${f(z[0])}</span></li>${z[1] ? `<li class="${/crit/.test(z[1]) ? 'hot' : ''}"><span>${sn(z[1])}</span><span>${z[2]}</span></li>` : ''}</ul>` : '')(wstat(x))}${wear(x.location)}</button>`).join('') || '<p>Nothing matches those filters.</p>'}</div>
  ${l.length > iv.n ? `<button class="b" data-im="1" style="margin-top:18px">Show more, ${l.length - iv.n} left</button>` : ''}`;
}
const lastSet = () => { const k = store.get('khemia.lastset'); return meta.A[k] ? k : iv.set || 'GladiatorsFinale'; };          // the set you added last is ready for the next piece
const blank = (setKey, slotKey) => ({ setKey, slotKey, rarity: 5, level: 20, mainStatKey: MAINS[slotKey][0], substats: [0, 1, 2, 3].map(() => ({ key: '', value: '' })) });
function openMany() { ed = { kind: 'm', id: '', err: '', rows: C.SLOTS.slice(0, 3).map(s => blank(lastSet(), s)), v: { slotKey: 'flower' } }; drawMany(); if (!$('ed').open) $('ed').showModal(); }
function drawMany() {
  const sets = Object.keys(meta.A).map(k => [k, meta.A[k].n]).sort((a, b) => a[1].localeCompare(b[1])); $('ed').className = 'big1';
  $('ed').innerHTML = `<div class="dh"><h3 tabindex="-1" autofocus style="outline:0">Add several artifacts</h3><button class="b" data-ex="1">Close</button></div><p class="dim">Fill in as many rows as you need. Empty rows are skipped, and each new row starts with the set above it.</p>
  <div class="mr">${ed.rows.map((v, i) => `<div class="mrw" role="group" aria-label="Artifact ${i + 1}">${aico(v.setKey, v.slotKey, v.rarity)}<div class="mf"><select id="m${i}-set" aria-label="Set">${opts(sets, v.setKey)}</select><select id="m${i}-slot" aria-label="Piece">${opts(C.SLOTS.map(s => [s, SLN[s]]), v.slotKey)}</select><select id="m${i}-main" aria-label="Main stat">${opts(MAINS[v.slotKey].map(k => [k, sn(k)]), v.mainStatKey)}</select><select id="m${i}-rar" aria-label="Stars">${opts([[5, '5★'], [4, '4★']], v.rarity)}</select><input id="m${i}-lv" type="number" min="0" max="${v.rarity * 4}" value="${esc(v.level)}" aria-label="Level"></div>
  <div class="ms">${v.substats.map((s, j) => `<span><select id="m${i}-k${j}" aria-label="Substat ${j + 1}">${opts([['', 'Substat'], ...Object.keys(ROLL).map(k => [k, sn(k)])], s.key)}</select><input id="m${i}-v${j}" type="number" min="0" step="any" inputmode="decimal" value="${esc(s.value)}" aria-label="Amount ${j + 1}"></span>`).join('')}</div>${ed.rows.length > 1 ? `<button class="mx" data-mx="${i}" aria-label="Remove row ${i + 1}">×</button>` : ''}</div>`).join('')}</div>
  <p id="eerr" class="bad" role="alert">${esc(ed.err)}</p><div class="acts"><button class="b" data-mn="1">Add a row</button><button class="b go" data-mok="1">Add to inventory</button></div>`;
}
function moreRow() { const p = ed.rows[ed.rows.length - 1], i = C.SLOTS.indexOf(p.slotKey); ed.rows.push(blank(p.setKey, C.SLOTS[(i + 1) % 5])); drawMany(); const e = $(`m${ed.rows.length - 1}-set`); e.focus(); e.scrollIntoView({ block: 'nearest' }); }
function manyInput(id, v) {
  const [, i, k] = /^m(\d+)-(.+)$/.exec(id) || []; if (!k) return; const r = ed.rows[+i], n = +k.slice(1); ed.err = '';
  if (/^v\d$/.test(k)) { r.substats[n].value = v; return; } if (/^k\d$/.test(k)) { r.substats[n].key = v; return; } if (k === 'lv') { r.level = Math.round(clamp(v, 0, r.rarity * 4, 20)); return; }
  if (k === 'set') { ed.rows.slice(+i + 1).forEach(q => { if (q.setKey === r.setKey && !q.substats.some(s => s.key || s.value !== '')) q.setKey = v; }); r.setKey = v; } if (k === 'main') r.mainStatKey = v; if (k === 'rar') { r.rarity = +v; r.level = Math.min(r.level, v * 4); } if (k === 'slot') { r.slotKey = v; if (!MAINS[v].includes(r.mainStatKey)) r.mainStatKey = MAINS[v][0]; }
  drawMany(); refocus(id);
}
function saveMany() {
  const l = ed.rows.map((v, i) => [v, i]).filter(([v]) => v.substats.some(s => s.key || s.value !== '')); let e = l.length ? '' : 'Fill in the substats of at least one artifact.'; for (const [v, i] of l) { const q = check(v); if (q) { e = `Row ${i + 1}: ${q}`; break; } }
  if (e) { ed.err = e; $('eerr').textContent = e; return; } snap(); const t = Date.now().toString(36);
  acc.artifacts.unshift(...l.map(([v], i) => ({ id: 'k' + t + i, location: '', setKey: v.setKey, slotKey: v.slotKey, rarity: +v.rarity, level: +v.level, mainStatKey: v.mainStatKey, substats: v.substats.filter(s => s.key && +s.value > 0).map(s => ({ key: s.key, value: +s.value })) }))); store.set('khemia.lastset', l[l.length - 1][0].setKey); $('ed').close(); changed(`${plural(l.length, 'artifact')} added.`);
}
function openEd(kind, id) {
  const x = id && (kind === 'a' ? acc.artifacts : acc.weapons).find(q => q.id === id); if (id && !x) return;
  ed = { kind, id: id || '', err: '', v: x ? C.clone(x) : kind === 'a' ? { setKey: lastSet(), slotKey: iv.slot || 'flower', rarity: 5, level: 20, mainStatKey: MAINS[iv.slot || 'flower'][0], location: '', substats: [] } : { key: Object.keys(meta.W).find(k => meta.W[k].w === (iv.type || 'sword') && meta.W[k].r === 5), level: 90, refinement: 1, location: '' } }; if (kind === 'a') while (ed.v.substats.length < 4) ed.v.substats.push({ key: '', value: '' });
  drawForm(); if (!$('ed').open) $('ed').showModal();
}
function drawForm() {
  $('ed').className = '';
  const { kind, id, v, err } = ed, art = kind === 'a', ch = acc.characters.filter(c => art || meta.C[c.key].w === meta.W[v.key].w).map(c => locOf(c.key)), locs = [['', 'In your bag'], ...[...new Set(ch)].map(k => [k, locName(k)]).sort((a, b) => a[1].localeCompare(b[1]))];
  $('ed').innerHTML = `<div class="dh"><h3 tabindex="-1" autofocus style="outline:0">${id ? 'Change' : 'Add'} ${art ? 'artifact' : 'weapon'}</h3><button class="b" data-ex="1">Close</button></div>
  <button class="eb" data-eg="1">${art ? aico(v.setKey, v.slotKey, v.rarity) : wico(v.key)}<span><b>${esc(art ? meta.A[v.setKey].n : meta.W[v.key].n)}</b><small>${art ? `${mainV(v)} ${sn(v.mainStatKey)}` : `${WT[meta.W[v.key].w]}, ${meta.W[v.key].r}★`}</small></span><u>Change ${art ? 'set' : 'weapon'}</u></button>
  ${art ? `<div class="sl" role="group" aria-label="Piece">${C.SLOTS.map(s => `<button data-es="${s}" aria-pressed="${v.slotKey === s}" title="${SLN[s]}" aria-label="${SLN[s]}">${pics ? im('artifacts', 'UI_RelicIcon_' + P0.a[v.setKey] + '_' + SN2[s]) : SLN[s]}</button>`).join('')}</div>
  <div class="ef">${SEL('emain', 'Main stat', MAINS[v.slotKey].map(k => [k, sn(k)]), v.mainStatKey)}<label>Level<input type="number" id="elv" value="${esc(v.level)}" min="0" max="${v.rarity * 4}"></label>${SEL('erar', 'Stars', [[5, '5★'], [4, '4★'], [3, '3★']], v.rarity)}</div>
  <div class="es"><span class="dim">Substats</span>${v.substats.map((s, i) => `<div><select id="ek${i}" aria-label="Substat ${i + 1}">${opts([['', 'None'], ...Object.keys(ROLL).map(k => [k, sn(k)])], s.key)}</select><input type="number" id="ev${i}" value="${esc(s.value)}" min="0" step="any" inputmode="decimal" aria-label="Amount ${i + 1}"></div>`).join('')}</div>` : `<div class="ef">${nums('elv', 'Level', v.level, 1, 90)}${SEL('eref', 'Refinement', [1, 2, 3, 4, 5].map(n => [n, 'R' + n]), v.refinement)}</div>`}
  ${SEL('eloc', 'Worn by', locs, v.location)}<p id="eerr" class="bad" role="alert">${esc(err)}</p>
  <div class="acts"><button class="b go" data-ok="1">${id ? 'Save' : 'Add to inventory'}</button>${id ? '<button class="b" data-ed0="1">Remove</button>' : ''}</div>`;
}
function check(v) {                          // catches typing slips such as 311 for 31.1
  if (ed.kind === 'w') return ''; const u = v.substats.filter(s => s.key || s.value !== ''); 
  for (const s of u) { if (!s.key) return 'Choose which stat each number belongs to.'; if (!(+s.value > 0)) return `Type the amount of ${sn(s.key)}.`; if (s.key === v.mainStatKey) return `${sn(s.key)} is already the main stat.`; if (+s.value > cap(s.key, v.rarity)) return `${s.value}${s.key.endsWith('_') ? '%' : ''} ${sn(s.key)} is more than a ${v.rarity}★ artifact can have.`; }
  return new Set(u.map(s => s.key)).size < u.length ? 'Two substats are the same.' : '';
}
function commit() {
  const v = ed.v, art = ed.kind === 'a'; ed.err = check(v); if (ed.err) { $('eerr').textContent = ed.err; return; } snap();
  const l = art ? acc.artifacts : acc.weapons; let x = l.find(q => q.id === ed.id); const nu = !x; if (nu) { x = { id: 'k' + Date.now().toString(36), location: '' }; l.unshift(x); }
  else if (art ? x.slotKey !== v.slotKey : meta.W[x.key].w !== meta.W[v.key].w) x.location = '';
  Object.assign(x, art ? { setKey: v.setKey, slotKey: v.slotKey, rarity: +v.rarity, level: +v.level, mainStatKey: v.mainStatKey, substats: v.substats.filter(s => s.key && +s.value > 0).map(s => ({ key: s.key, value: +s.value })) } : { key: v.key, level: +v.level, ascension: asc(+v.level), refinement: +v.refinement }); place(art, x, v.location);
  if (art && nu) store.set('khemia.lastset', x.setKey); $('ed').close(); changed(nu ? 'Added.' : 'Saved.');
}
const snap = () => past = JSON.stringify([acc.artifacts, acc.weapons, acc.characters]);
function place(art, x, to) {                 // whoever wore something in that slot takes the old piece, as in the game
  const l = art ? acc.artifacts : acc.weapons, was = x.location; if (to && to !== was) { const o = l.find(q => q !== x && q.location === to && (!art || q.slotKey === x.slotKey)); if (o) o.location = was || ''; } x.location = to;
}
function changed(t) {                        // keep the old teams on screen, but say they may be out of date
  if (busy) endJob(); if (pool) pool.stop(); pool = null; stc.clear(); const s = me(), y = scrollY; if (!my.set('acc', acc)) t = 'This browser is out of space, so that change will be lost when you close the page.';
  if (res) { res.sig = sig(acc); delete res.solo; delete res.soloR; delete res.nb; my.set(rk(), res); } my.del(leaks ? 'res0' : 'res'); if (s) { s.n = cnt(acc); s.stale = true; keep(); }
  for (const m of T.members) { const c = acc.characters.find(q => q.key === m.key); if (c && (c.constellation !== m.constellation || c.level !== m.level || JSON.stringify(c.talent) !== JSON.stringify(m.talent))) gain(m, () => { m.level = c.level; m.ascension = c.ascension; m.constellation = c.constellation; m.talent = { ...c.talent }; }); const w = acc.weapons.find(q => q.id === m.weapon.id); if (w) m.weapon = { id: w.id, key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement }; m.artifacts = m.artifacts.map(q => { const n = artOf(q.id); return n && n.slotKey === q.slotKey ? C.clone(n) : null; }).filter(Boolean); }
  if (!leaks) leakT(T); update(); drawAll(); if ($('cx').open) drawCx(); scrollTo(0, y); toast(t, past);
}
function toast(t, undo) { clearTimeout(tt); $('toast').innerHTML = `<span>${esc(t)}</span>${undo ? '<button data-iu="1">Undo</button>' : ''}`; $('toast').hidden = false; tt = setTimeout(() => $('toast').hidden = true, 9000); }

const VIEW = ['home', 'stygian', 'teams', 'builder', 'characters', 'inventory', 'account'], DRAW = { home: () => { drawHome(); drawCredits(); }, stygian: () => drawStyg(), teams: () => drawTeams(), builder: () => 0, characters: () => drawChars(), inventory: () => drawInv(), account: () => drawAccount() }, dirty = new Set(VIEW); let page = 'home';
function show() { const h = { dire: 'stygian', upgrades: 'stygian', best: 'teams', team: 'builder' }[location.hash.slice(1)] || location.hash.slice(1), v = VIEW.includes(h) ? h : 'home'; for (const x of VIEW) $('v-' + x).hidden = x !== v; $('cw').hidden = v !== 'home'; page = v; if (meta && acc && dirty.delete(v)) { DRAW[v](); if (busy) long(true); } document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (v === 'stygian' && meta) drawSea(); }
const drawAll = () => { if (!meta) return; VIEW.forEach(v => dirty.add(v)); dirty.delete(page); DRAW[page](); drawBar(); drawStale(); if (busy) long(true); };
function drawBar() { const q = me(); $('av').hidden = !q; $('av').innerHTML = q ? pfpOf(q) : ''; $('av').title = q ? q.name : ''; const w = $('who'); w.hidden = slots.length < 2; w.innerHTML = slots.map(s => `<option value="${s.id}"${s.id === on ? ' selected' : ''}>${esc(s.name)}</option>`).join(''); $('lk').setAttribute('aria-checked', leaks); }

// a new constellation or set bonus starts switched on
const gain = (m, fn) => { const was = new Set(C.buffsFor(m, meta).map(x => x.p)), keep = C.clone(m.conditional); fn(); C.allOn(m, meta, true); for (const x of C.buffsFor(m, meta)) if (was.has(x.p)) C.setC(m, x.p, (keep[x.p.split('.')[0]] || {})[x.p.split('.')[1]]); };
const clamp = (v, a, b, d) => Number.isFinite(v = parseFloat(v)) ? Math.min(b, Math.max(a, v)) : d;
const asc = l => l > 80 ? 6 : l > 70 ? 5 : l > 60 ? 4 : l > 50 ? 3 : l > 40 ? 2 : l > 20 ? 1 : 0;
const fresh = k => { const m = C.member(k, acc, meta); m.rotation = C.starter(m, meta); C.allOn(m, meta); m.offField = T.active !== k; return m; };
const b0 = v => document.querySelector(`[data-who="${v}"],[data-more="${v}"]`);
function look(b) { if (!b) return; b.focus({ preventScroll: true }); if (b.getAttribute('aria-expanded') !== 'true') return; const s = b.closest('article').querySelector('.sheet,.opt'), t = s && s.getBoundingClientRect().top; if (s && t > innerHeight * .6) scrollBy({ top: t - innerHeight * .35, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
const refocus = id => { if (id && $(id)) $(id).focus({ preventScroll: true }); };
document.addEventListener('toggle', e => { const i = e.target.id; if (i === 'dt-k' && e.target.open && !$('kqm').innerHTML) kqFill(); if (i === 'dt-b' && e.target.open) setTimeout(idle, 0); if (i === 'dt-b') ui.b = e.target.open; else if (i === 'dt-r') ui.r = e.target.open; else if (i === 'dt-d') { ui.d = e.target.open; rrDraw(); } else if (i === 'dt-h' && ui.h !== e.target.open) { ui.h = e.target.open; if (ui.h) { const y = scrollY; update(); scrollTo(0, y); } } }, true);
const dropAt = e => $('v-account').hidden ? null : e.target.closest && (e.target.closest('.ac') || $('dz')), lit = x => document.querySelectorAll('.drop,.ac').forEach(d => d.classList.toggle('on', d === x));
document.addEventListener('dragover', e => { e.preventDefault(); lit(dropAt(e)); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) lit(null); });
document.addEventListener('drop', e => { e.preventDefault(); const at = dropAt(e); lit(null); if (e.dataTransfer.files.length) take(e.dataTransfer.files, at && at.dataset.acc); });
document.addEventListener('input', e => { if (e.target.id === 'uptx') { clearTimeout(up.tm); up.tm = setTimeout(() => readUp(e.target.value), 250); return; } if (e.target.id === 'prq') { pr.q = e.target.value; return prList(); } if (e.target.id === 'pks') drawPk(); if (e.target.id === 'cq') { cf.q = e.target.value; cf.n = 24; drawCharList(); } if (e.target.id === 'ivq') { iv.q = e.target.value; iv.n = 48; drawInv(); const q = $('ivq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } if (e.target.id === 'eff') e.target.parentNode.firstChild.textContent = `Execution ${e.target.value}%`; });
document.addEventListener('change', e => {
  const t = e.target, id = t.id, v = t.value; if (!T) return;
  if (t.type === 'file' && t.dataset.img) { const q = t.files[0]; t.value = ''; return void setImg(t.dataset.img, q); }
  if (t.id === 'upf') { const l = [...t.files], q = l[0]; t.value = ''; if (l.length > 1) { const to = up.id; $('up').close(); return void take(l, to); } if (q) q.text().then(x => { up.name = guess(q.name) || up.name; readUp(x, 1); }); return; }
  if ($('up').contains(t) && id !== 'upw') { if (t.type === 'checkbox') { up[t.dataset.o] = t.checked; readUp(); } if (id === 'upn') up.name = v; return; }
  if (t.type === 'file') { const l = [...t.files]; t.value = ''; return void take(l, t.dataset.into); }
  if (/^iv(set|main|sub|who|sort|star)$/.test(id)) { iv[id.slice(2)] = v; iv.n = 48; drawInv(); refocus(id); return; }
  if (id === 'cq' || id === 'ivq') return; if (id === 'cs') { cf.sort = v; return drawCharList(); } if (id === 'cxl') return tweak(c => { c.level = Math.round(clamp(v, 1, 100, 90)); c.ascension = asc(c.level); });
  if ($('ed').contains(t) && ed.kind === 'm') return manyInput(id, v);
  if ($('ed').contains(t)) { const e2 = ed.v, n = +id.slice(2); if (id === 'emain') e2.mainStatKey = v; else if (id === 'elv') e2.level = Math.round(clamp(v, ed.kind === 'a' ? 0 : 1, ed.kind === 'a' ? e2.rarity * 4 : 90, 0)); else if (id === 'erar') { e2.rarity = +v; e2.level = Math.min(e2.level, e2.rarity * 4); } else if (id === 'eref') e2.refinement = +v; else if (id === 'eloc') e2.location = v; else if (id.startsWith('ek')) e2.substats[n].key = v; else if (id.startsWith('ev')) { e2.substats[n].value = v; return; } ed.err = ''; drawForm(); refocus(id); return; }
  if (t.dataset.mct) { const m = t.dataset.mct, r = mcRow(m); r.t = v; ui.mc[mcId(m)] = r; return; }
  if (id === 'upw') return upFor(v);
  if (id === 'who') return swap(v); if (t.dataset.nm) { const s = slots.find(x => x.id === t.dataset.nm); if (s) { s.name = v.trim().slice(0, 24) || s.name; keep(); drawAccount(); drawBar(); } return; }
  if (id === 'eff') { S.eff = +v; return seek(); } if (id === 'sus') { S.sustain = t.checked; return seek(); } if (id === 'real') return setReal(t.checked);
  if (id === 'team') { if (!v) return; if (v[0] === 's') load(C.clone(saved[+v.slice(1)].team)); else { const [a, b] = v.slice(1).split('.'); load(presets[a][1][b][1]()); } return; }
  if (id === 'oer') { erNow[M().key] = clamp(v, 0, 400, 100); return; }
  if (!($('panel').contains(t) || $('tpan').contains(t)) || ['bk', 'bv', 'hk', 'hv', 'nh'].includes(id)) return;
  edit(() => {
    const m = M();
    if (id === 'dur') T.duration = clamp(v, 1, 200, 20); else if (id === 'elv') T.enemy.enemyLevel = clamp(v, 1, 200, 100);
    else if (id === 'res') for (const x of [...Object.keys(EC), 'physical']) T.enemy[x + '_enemyRes_'] = clamp(v, -100, 90, 10);
    else if (id === 'act') { T.active = v; T.members.forEach(x => x.offField = x.key !== v); } else if (id === 'note') T.note = v;
    else if (id === 'gon') T.guest = t.checked ? { atk: 2824, cr: 55, cd: 150, set: 'NoblesseOblige', ...T.guest, on: true } : { ...T.guest, on: false };
    else if (id === 'gatk') T.guest.atk = clamp(v, 500, 6000, 2824); else if (id === 'gcr') T.guest.cr = clamp(v, 0, 100, 55); else if (id === 'gcd') T.guest.cd = clamp(v, 50, 400, 150); else if (id === 'gset') T.guest.set = v;
    else if (id.startsWith('r:')) { const k = id.slice(12); (T.conditional.resonance ??= {}); const x = t.type === 'checkbox' ? (t.checked ? t.dataset.on : '') : v; if (x) T.conditional.resonance[k] = x; else delete T.conditional.resonance[k]; }
    else if (id.startsWith('b:')) C.setC(m, id.slice(2), t.type === 'checkbox' ? (t.checked ? t.dataset.on : '') : v);
    else if (id === 'ch') { if (T.members.some(x => x.key === v)) return; if (T.active === m.key) T.active = v; T.members[tab] = fresh(v); T.name = T.members.map(x => nameOf(x.key)).join(', '); open = -1; }
    else if (id === 'lv') { m.level = clamp(v, 1, 100, 90); m.ascension = asc(m.level); } else if (id === 'con') gain(m, () => { m.constellation = Math.round(clamp(v, 0, 6, 0)); });
    else if (id === 'ta') m.talent.auto = Math.round(clamp(v, 1, 10, 1)); else if (id === 'ts') m.talent.skill = Math.round(clamp(v, 1, 10, 1)); else if (id === 'tb') m.talent.burst = Math.round(clamp(v, 1, 10, 1));
    else if (id === 'wp') { if (v[0] === 'o') { const w = acc.weapons.find(x => x.id === v.slice(1)); m.weapon = { key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement, id: w.id }; } else if (v) m.weapon = { key: v.slice(1), level: 90, ascension: 6, refinement: 1 }; for (const x of C.buffsFor(m, meta)) if (x.g === 'weapon' && C.getC(m, x.p) === undefined) C.setC(m, x.p, x.p.includes('RecklessCinnabar') ? '' : x.o[x.o.length - 1][0]); }
    else if (id === 'rf') m.weapon.refinement = +v;
    else if (id.startsWith('a-')) gain(m, () => { const sl = id.slice(2); m.artifacts = m.artifacts.filter(a => a.slotKey !== sl); const a = acc.artifacts.find(x => x.id === v); if (a) m.artifacts.push(C.clone(a)); });
    else if (id === 'rots') { if (v !== '') m.rotation = C.clone(m.rotations[v].hits); open = -1; }
    else if (/^w\d+$/.test(id)) m.rotation[+id.slice(1)].weight = clamp(v, 0, 9999, 0);
    else if (id === 'hp') { const h = m.rotation[open]; h.path = v.split('.'); delete h.note; } else if (id === 'hr') m.rotation[open].reaction = v || undefined;
  });
  refocus(id);
});
document.addEventListener('click', e => {
  if (e.target === $('pk')) return $('pk').close(); if (e.target === $('ed')) return $('ed').close(); if (e.target === $('cx')) return $('cx').close(); if (e.target === $('pr')) return $('pr').close(); if (e.target === $('up')) return $('up').close(); const go = e.target.closest('[data-go]'); if (go) { S.v = go.dataset.go; S.diff = 'dire'; store.set('khemia.set', S); drawStyg(); return; }
  const b = e.target.closest('button'); if (!b || !T) return; const d = b.dataset, y = scrollY, stay = () => scrollTo(0, y);
  if (b.id === 'pkx') return $('pk').close();
  if (b.id === 'lk') return setLeaks(!leaks);
  if (d.real) { setReal(!S.real); return stay(); }
  if (d.pull) { S.pull = d.pull; seek(); return stay(); }
  if (d.solo) { ui.solo = !ui.solo; store.set('khemia.solo', ui.solo); for (const k in ui.who) if (k[0] === 't') delete ui.who[k]; if (ui.solo && !res[V('solo')] && !busy) { if ((me() || {}).stale) analyze(); else job('Finding five separate teams', async ok => { await solo(ok); my.set(rk(), res); drawAll(); }); } drawTeams(); return stay(); }
  if (d.cx) return openCx(d.cx); if (d.cc) return $('cx').close(); if (d.nc) return pick('nc'); if (d.cm) { cf.n += 48; drawCharList(); return stay(); }
  if (d.cf) { const [k, v] = d.cf.split(':'); cf[k] = cf[k] === v ? '' : v; cf.n = 24; drawChars(); return stay(); }
  if (d.cn) return tweak(c => { const n = +d.cn; c.constellation = c.constellation === n ? n - 1 : n; }); if (d.tl) { const [t, n] = d.tl.split(':'); return tweak(c => { c.talent[t] = clamp(c.talent[t] + +n, 1, 10, 1); }); }
  if (d.cd) { const k = cx; snap(); const l = locOf(k); acc.characters = acc.characters.filter(c => c.key !== k); if (!acc.characters.some(c => locOf(c.key) === l)) for (const z of [...acc.weapons, ...acc.artifacts]) if (z.location === l) z.location = ''; $('cx').close(); changed(`${short(k)} removed.`); return; }
  if (d.nk) { $('pk').close(); snap(); acc.characters.push({ key: d.nk, level: 90, ascension: 6, constellation: 0, talent: { auto: 9, skill: 9, burst: 9 } }); changed(`${short(d.nk)} added.`); return openCx(d.nk); }
  if (d.eq) return pick('eq', d.eq); if (d.q !== undefined) { $('pk').close(); const w = pk.x === 'w', l = w ? acc.weapons : acc.artifacts, to = locOf(cx); snap(); if (d.q) place(!w, l.find(z => z.id === d.q), to); else { const o = l.find(z => z.location === to && z.slotKey === pk.x); if (o) o.location = ''; } return changed('Saved.'); }
  if (d.ma) return openMany(); if (d.mn) return moreRow(); if (d.mok) return saveMany(); if (d.mx) { ed.rows.splice(+d.mx, 1); return drawMany(); }
  if (d.ex) return $('ed').close(); if (d.ok) return commit(); if (d.eg) return pick(ed.kind === 'a' ? 'set' : 'wk');
  if (d.sk || d.wk) { $('pk').close(); if (d.sk) ed.v.setKey = d.sk; else { if (meta.W[d.wk].w !== meta.W[ed.v.key].w) ed.v.location = ''; ed.v.key = d.wk; } drawForm(); return; }
  if (d.es) { ed.v.slotKey = d.es; if (!MAINS[d.es].includes(ed.v.mainStatKey)) ed.v.mainStatKey = MAINS[d.es][0]; drawForm(); return; }
  if (d.ed0) { snap(); const k = ed.kind === 'a' ? 'artifacts' : 'weapons'; acc[k] = acc[k].filter(q => q.id !== ed.id); $('ed').close(); changed('Removed.'); return; }
  if (d.iu) { if (past) { [acc.artifacts, acc.weapons, acc.characters] = JSON.parse(past); past = null; changed('Undone.'); } return; }
  if (d.ed) { const [k, ...i] = d.ed.split(':'); return openEd(k, i.join(':')); }
  if (d.it) { iv.tab = d.it; iv.who = ''; iv.n = 48; drawInv(); return; } if (d.is) { iv.slot = iv.slot === d.is ? '' : d.is; if (iv.slot && iv.main && !MAINS[iv.slot].includes(iv.main)) iv.main = ''; iv.n = 48; drawInv(); return stay(); } if (d.iy) { iv.type = iv.type === d.iy ? '' : d.iy; iv.n = 48; drawInv(); return stay(); } if (d.im) { iv.n += 96; drawInv(); return stay(); }
  if (d.el) { pk.el = pk.el === d.el ? '' : d.el; return drawPk(); }
  if (d.ch !== undefined) { $('pk').close(); const ks = order(), i = pk.x, j = ks.indexOf(d.ch); if (d.ch && j >= 0 && j !== i) ks[j] = ks[i]; ks[i] = d.ch; return load(teamOf([...new Set(ks.filter(Boolean))])); }
  if (d.w || d.wt || d.a) { $('pk').close(); const m = M(); edit(() => { if (d.a) gain(m, () => { const a = artOf(d.a); m.artifacts = m.artifacts.filter(x => x.slotKey !== a.slotKey).concat(C.clone(a)); }); else { const w = d.w && acc.weapons.find(x => x.id === d.w); gain(m, () => { m.weapon = w ? { id: w.id, key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement } : { key: d.wt, level: 90, ascension: 6, refinement: 1 }; }); if (C.getC(m, 'StaffOfHoma.RecklessCinnabar')) C.setC(m, 'StaffOfHoma.RecklessCinnabar', ''); } }); return stay(); }
  if (d.mcp) return pick('mc', d.mcp); if (d.mcs !== undefined) { $('pk').close(); const [m, i] = pk.x.split(':'), r = mcRow(m); r.keys[+i] = d.mcs; ui.mc[mcId(m)] = r; drawMine(); return; } if (d.mok2) return mcSave(d.mok2); if (d.mrm) return mcDrop(d.mrm);
  if (d.v) { S.v = d.v; seek(); return; } if (d.sx) { const l = seasons(), i = l.findIndex(s => s.v === S.v) + +d.sx; if (l[i]) { S.v = l[i].v; seek(); } return; } if (d.diff) { S.diff = d.diff; return seek(); }
  if (d.who) { const [i, k] = d.who.split(':'); ui.who[i] = ui.who[i] === k ? '' : k; if (ui.more[i] === 'gear') ui.more[i] = ''; i[0] === 'f' ? drawStyg() : drawTeams(); stay(); return look(b0(d.who)); }
  if (d.more) { const [i, k] = d.more.split(':'); ui.more[i] = ui.more[i] === k ? '' : k; drawStyg(); stay(); return look(b0(d.more)); }
  if (d.inc) { const c = ui.inc[d.inc] || 0; ui.inc[d.inc] = c === 0 ? 1 : c === 1 ? -1 : 0; drawTeams(); return stay(); }
  if (d.pf) return openPr(d.pf); if (d.prx) return $('pr').close(); if (d.prt) { pr.tab = d.prt; pr.q = ''; return drawPr(); } if (d.prk !== undefined) return setPr(pr.tab, d.prk);
  if (d.upl !== undefined) return openUp(d.upl); if (d.upx) return $('up').close(); if (d.upok) return upSave(); if (d.upp) return void navigator.clipboard.readText().then(x => readUp(x, 1)).catch(() => { $('upm').className = 'bad'; $('upm').textContent = 'Your browser didn\'t allow that. Click the box and press Ctrl+V.'; $('uptx').focus(); });
  if (d.clip) return clip(d.clip);
  if (d.sw) { swap(d.sw); location.hash = '#stygian'; return; } if (d.dl) return send(d.dl); if (d.rm || d.rmno) { ui.rm = d.rm || ''; drawAccount(); return stay(); } if (d.rm2) { drop(d.rm2); return stay(); }
  if (d.an) return void analyze(); if (b.id === 'replan') { replan(); return drawStyg(); }
  if (b.id === 'optc') { if (pool) pool.stop(); pool = null; endJob(); $('msg').textContent = 'Stopped.'; return drawAll(); }
  if (d.gt) return void openKeys(d.gt.split(',')); if (d.tkq) { ui.tkq = ui.tkq === +d.tkq ? -1 : +d.tkq; return drawTeams(); } if (d.top) return toBuilder((ui.solo && res[V('solo')] || best5())[+d.top]);
  if (d.use) { const q = SE().bosses[+d.use]; return toBuilder(plan0().P[+d.use], { enemyLevel: args().level, ...(args().beta ? {} : { live: 1 }), ...Object.fromEntries(Object.entries(q.res).map(([x, v]) => [x + '_enemyRes_', v])) }); }
  if (d.slot) return pick('char', +d.slot); if (d.pick) return pick(d.pick === 'w' ? 'w' : 'a', d.pick); if (d.sel) { sel = +d.sel; open = -1; update(); return stay(); }
  if (d.rall) { ui.rall = !ui.rall; rrDraw(); return; } if (d.optm) return void optimizeNow([M().key]); if (b.id === 'optall') return void optimizeNow();
  if (b.id === 'undo') { if (hist.length) { T = JSON.parse(hist.pop()); update(); } return; }
  if (b.id === 'save') { $('nm').hidden = false; $('sname').value = T.name; $('sname').focus(); $('sname').select(); return; } if (b.id === 'sno') { $('nm').hidden = true; return; }
  if (b.id === 'sok') { const n = $('sname').value.trim() || T.name; T.name = n; const s = { name: n, dps: R ? R.dps : 0, team: C.clone(T) }, i = saved.findIndex(x => x.name === n); i < 0 ? saved.push(s) : saved[i] = s; my.set('saved', saved); $('nm').hidden = true; update(); drawPicker(); return; }
  if (d.load) return load(C.clone(saved[d.load].team)); if (d.del) { saved.splice(+d.del, 1); my.set('saved', saved); update(); drawPicker(); return; }
  if (d.op) { open = open === +d.op ? -1 : +d.op; update(); return stay(); }
  const m = M();
  if (d.addm) return edit(() => { if (T.guest && T.guest.on && T.members.length >= 3) T.guest.on = false; const k = charList().find(x => !T.members.some(q => q.key === x[0]))[0]; T.members.push(fresh(k)); sel = T.members.length - 1; });
  if (d.rmm) return edit(() => { T.members.splice(sel, 1); if (T.active === m.key) { T.active = T.members[0].key; T.members.forEach(x => x.offField = x.key !== T.active); } sel = 0; });
  if (d.allon) return edit(() => { C.allOn(m, meta); });
  if (d.alloff) return edit(() => { m.conditional = {}; });
  if (d.badd) { const k = $('bk').value, v = parseFloat($('bv').value); if (v) edit(() => m.bonusStats[k] = v); return; }
  if (d.bx) return edit(() => delete m.bonusStats[d.bx]);
  if (d.start) return edit(() => { m.rotation = C.starter(m, meta); }); if (d.clr) return edit(() => { m.rotation = []; open = -1; });
  if (d.x74) return edit(() => { m.rotation = C.xiaoRotation({ collision: +d.x74, stellar: T.members.some(x => x.key === 'Odette') }); C.allOn(m, meta); T.duration = 20.57; const y = T.members.find(x => x.key === 'Xianyun'); if (y) { C.setC(y, 'Xianyun.v74', 'on'); C.setC(y, 'Xianyun.v74shred', 'anemo'); C.setC(y, 'Xianyun.c2AfterSkill', 'on'); C.setC(y, 'Xianyun.a4HasStacks', 'on'); if (!C.getC(y, 'Xianyun.a1Stacks')) C.setC(y, 'Xianyun.a1Stacks', '2'); } });
  if (d.dh) return edit(() => { m.rotation.splice(+d.dh, 1); open = -1; });
  if (d.addh) { const v = $('nh').value; return edit(() => m.rotation.push(C.hit(v, 1))); }
  if (d.hadd) { const k = $('hk').value, v = parseFloat($('hv').value); if (v) edit(() => (m.rotation[open].bonusStats ??= {})[k] = v); return; }
  if (d.hx) return edit(() => delete m.rotation[open].bonusStats[d.hx]);
});
$('ed').addEventListener('keydown', e => { if (e.key === 'Enter' && ed && ed.kind === 'm' && /-v\d$/.test(e.target.id)) { e.preventDefault(); manyInput(e.target.id, e.target.value); moreRow(); } });
$('sname').addEventListener('keydown', e => { if (e.key === 'Enter') $('sok').click(); });

/* ---------- account file ---------- */
const num = (x, d) => Number.isFinite(+x) ? +x : d;
// Inventory Kamera gives everyone a level 1 starter weapon when it scans characters or artifacts without weapons: those aren't yours, so they are left out
const KINDS = ['characters', 'weapons', 'artifacts'], bare = d => { if (d && Array.isArray(d.weapons) && d.weapons.length && d.weapons.every(w => w && (meta.W[w.key] || { r: 1 }).r < 3 && num(w.level, 1) <= 1)) { d.weapons = []; d.starters = true; } return d; };
const names = l => new Intl.ListFormat('en').format(l), lackOf = a => { const n = { characters: a.characters.length, weapons: a.weapons.filter(w => (meta.W[w.key] || { r: 1 }).r > 2 && w.level > 20).length, artifacts: a.artifacts.length }, need = { characters: 1, weapons: 2, artifacts: 5 }; return KINDS.filter(k => n[k] < need[k]); };
function compact(d, part) {                      // Inventory Kamera and Genshin Optimizer both write the GOOD format
  bare(d); const L = k => Array.isArray(d[k]) ? d[k] : []; if (!KINDS.some(k => L(k).length)) throw new Error(d.starters ? 'starters' : 'no data');
  const miss = new Set(), key = k => meta.C[k] ? k : k === 'Traveler' ? 'TravelerAnemo' : k, loc = l => { l = l || ''; return l.startsWith('Traveler') ? 'Traveler' : l; }, ids = {}, id = (x, p, i) => { let q = p + (x.id === undefined || x.id === null || x.id === 0 ? 'n' + i : x.id); if (typeof x.id === 'string' && x.id) q = x.id; while (ids[q]) q += 'b'; ids[q] = 1; return q; };
  const chars = L('characters').map(c => ({ ...c, key: key(c.key) })).filter(c => meta.C[c.key] || (miss.add(c.key), false)), seen = new Set();
  const out = { characters: chars.filter(c => !seen.has(c.key) && seen.add(c.key)).map(c => { const t = c.talent || {}, level = num(c.level, 1); return { key: c.key, level, ascension: num(c.ascension, asc(level)), constellation: num(c.constellation, 0), talent: { auto: Math.min(10, num(t.auto, 1)), skill: Math.min(10, num(t.skill, 1)), burst: Math.min(10, num(t.burst, 1)) } }; }),
    weapons: L('weapons').filter(w => meta.W[w.key] || (miss.add(w.key), false)).map((w, i) => ({ id: id(w, 'w', i), key: w.key, level: num(w.level, 1), ascension: num(w.ascension, asc(num(w.level, 1))), refinement: num(w.refinement, 1), location: loc(w.location) })),
    artifacts: L('artifacts').filter(a => meta.A[a.setKey] || (miss.add(a.setKey), false)).filter(a => a.mainStatKey && C.SLOTS.includes(a.slotKey)).map((a, i) => ({ id: id(a, 'a', i), setKey: a.setKey, rarity: num(a.rarity, 5), level: num(a.level, 0), slotKey: a.slotKey, mainStatKey: a.mainStatKey, location: loc(a.location), substats: (a.substats || []).filter(s => s && s.key && num(s.value, 0) > 0).map(s => ({ key: s.key, value: +s.value })) })),
    teamchars: L('teamchars').map(t => ({ id: t.id, key: t.key, conditional: t.conditional, bonusStats: t.bonusStats, reaction: t.reaction, infusionAura: t.infusionAura, customMultiTargets: t.customMultiTargets })),
    teams: L('teams').map(t => ({ name: t.name, enemy: t.enemyOverride || {}, conditional: t.conditional || {}, ids: (t.loadoutData || []).map(l => l ? l.teamCharId : null) })) };
  out.builds = L('builds').filter(b => b && typeof b === 'object').slice(0, 3000);
  return { out, miss: [...miss].filter(Boolean), lack: KINDS.filter(k => !out[k].length), starters: !!d.starters };
}
const useRes = r => { if (r && r.v === 12 && r.sig === sig(acc)) { if (!res) res = C.clone(r); else for (const k in r.st) res.st[k] ??= r.st[k]; } };
my.del = k => store.del(`khemia.${on}.${k}`);
const has0 = () => acc.characters.length > 0, best1 = () => Roles.mains(acc)[0] || (acc.characters[0] || { key: 'Xiao' }).key, GET = 'https://github.com/Andrewthe13th/Inventory_Kamera/releases/latest';
const EMPTY = () => ({ characters: [], weapons: [], artifacts: [], teams: [], teamchars: [], builds: [] }), cnt = a => [a.characters.length, a.weapons.length, a.artifacts.length, (a.teams || []).length, (a.teamchars || []).length, (a.builds || []).length];
const sum = a => ({ n: cnt(a), top: [...Roles.mains(a), ...a.characters.slice().sort((x, y) => y.level - x.level).map(c => c.key)].filter((k, i, l) => l.indexOf(k) === i).slice(0, 7) });
function face0() { const s = me(); if (s && res && res.found.length) { s.top = [...res.found.map(x => x.main), ...s.top].filter((k, i, l) => l.indexOf(k) === i).slice(0, 7); keep(); } }   // the card shows their strongest characters
const guess = n => { const m = n.replace(/\.(json|txt)$/i, '').replace(/ ?\(\d+\)$/, '').match(/^(.+?)_\d{4}-\d\d-\d\d_/); return m ? m[1].trim().slice(0, 24) : ''; };
function swap(id) {                          // open one account and put the other away
  if (pool) pool.stop(); pool = null; if (busy) endJob(); res = null; stc.clear(); hist = []; erNow = {}; Object.assign(ui, { who: {}, more: {}, inc: {}, rm: '' }); first = false; sel = 0; open = -1; $('msg').textContent = '';
  on = id; keep(); acc = my.get('acc') || EMPTY(); Solver.init({ acc, meta, engine: E, build: {} }); skipped = (me() || {}).miss || []; clears = my.get('clears') || []; ui.mc = {}; Teams.own(clears.map(c => c.keys)); saved = (my.get('saved') || []).map(s => { if (!s.team || s.team.rv === 12) return s; const team = renew(s.team); try { return { ...s, team, dps: C.run(team, E).dps }; } catch (e) { return { ...s, team }; } }); useRes(my.get(rk())); if (leaks) useRes(shipped); if (res) face0();
  const t = renew(my.get('cur')), own = l => (l || []).filter(k => acc.characters.some(c => c.key === k)); first = !t && !res;
  T = t && t.members && t.members.length && t.members.every(m => meta.C[m.key]) ? t : res && !t && best5()[0] ? teamOf(best5()[0].keys, gearOf(best5()[0])) : teamOf(t && own(t.ks).length ? own(t.ks) : [best1()]);
  makePresets(); drawPicker(); update(); drawAll(); show(); if (has0() && !lackOf(acc).length) { if (!res) analyze(); else if (!plan0()) me().stale ? analyze() : replan(); } drawStyg(); drawHome();
}
const DAMP = .11, sameSub = (a, b) => a.substats.length === b.substats.length && a.substats.every(x => b.substats.some(y => y.key === x.key && Math.abs(y.value - x.value) < DAMP)), growSub = (a, b) => a.substats.every(x => b.substats.some(y => y.key === x.key && y.value >= x.value - DAMP));
// joins a new scan with what is already there, the way Genshin Optimizer does
function merge(old, inc, o) {
  const st = { nu: 0, up: 0, same: 0, gone: 0, chars: 0 }, out = { ...old }, worn = [...inc.artifacts, ...inc.weapons].some(x => x.location), ids = new Set();
  const uid = q => { while (ids.has(q)) q += 'b'; ids.add(q); return q; };
  for (const [k, dup, grow] of [['artifacts', (a, b) => a.setKey === b.setKey && a.slotKey === b.slotKey && a.rarity === b.rarity && a.mainStatKey === b.mainStatKey && a.level === b.level && sameSub(a, b), (a, b) => a.setKey === b.setKey && a.slotKey === b.slotKey && a.rarity === b.rarity && a.mainStatKey === b.mainStatKey && a.level < b.level && growSub(a, b)], ['weapons', (a, b) => a.key === b.key && a.level === b.level && a.refinement === b.refinement, (a, b) => a.key === b.key && a.level <= b.level && a.refinement <= b.refinement]]) {
    if (!inc[k].length) { old[k].forEach(x => ids.add(x.id)); continue; } const left = old[k].slice(), res0 = [], wait = [];
    const hit = (x, t) => { const l = left.filter(q => t(q, x)); return l.length ? l.find(q => q.location === x.location) || l[0] : null; }, put = (x, w, kind) => { left.splice(left.indexOf(w), 1); st[kind]++; ids.add(w.id); res0.push([x, { ...x, id: w.id, location: worn ? x.location : w.location }]); };
    for (const x of inc[k]) { const w = o.dup && hit(x, dup); w ? put(x, w, 'same') : wait.push(x); } const rest = []; for (const x of wait) { const w = o.dup && hit(x, grow); w ? put(x, w, 'up') : rest.push(x); }
    if (!o.del) left.forEach(x => ids.add(x.id)); st.nu += rest.length; rest.forEach(x => res0.push([x, { ...x, id: uid(x.id) }])); const at = new Map(res0); out[k] = inc[k].map(x => at.get(x)); if (o.del) { const gone5 = k === 'weapons' ? left.filter(w => meta.W[w.key].r === 5 && !inc.weapons.some(x => x.key === w.key && x.refinement > w.refinement)) : [], keep = o.keep5 ? gone5 : []; keep.forEach(x => ids.add(x.id)); st.kept = [...(st.kept || []), ...keep]; if (k === 'weapons') st.lost5 = gone5.length; out[k].push(...keep.map(x => ({ ...x, location: '' }))); st.gone += left.length - keep.length; } else out[k].push(...left);
    const seenAt = new Set(); for (const x of out[k]) if (x.location) { const q = x.location + (x.slotKey || ''); if (seenAt.has(q)) x.location = ''; else seenAt.add(q); }
  }
  if (inc.characters.length) { const have = new Set(inc.characters.map(c => c.key)); st.chars = inc.characters.filter(c => !old.characters.some(q => q.key === c.key)).length; out.characters = [...inc.characters, ...(o.delc ? [] : old.characters.filter(c => !have.has(c.key)))]; }
  if (inc.teams.length) { out.teams = inc.teams; out.teamchars = inc.teamchars; } if (inc.builds.length) out.builds = inc.builds; return { out, st };
}
const adopt = s => { const c = store.get(`khemia.${s.id}.cur`); if (c && c.members) store.set(`khemia.${s.id}.cur`, { ks: [c.active, ...c.members.map(m => m.key).filter(k => k !== c.active)] }); };
function extras(s, d) {                       // what a Khemia file carries besides the account
  const x = d.khemia; if (!x) return; if (Array.isArray(x.saved) && !store.get(`khemia.${s.id}.saved`)) store.set(`khemia.${s.id}.saved`, x.saved.filter(q => q && q.team && Array.isArray(q.team.members) && q.team.members.length && q.team.members.every(m => m && meta.C[m.key] && m.weapon && meta.W[m.weapon.key] && Array.isArray(m.artifacts) && m.artifacts.every(z => meta.A[z.setKey]))).map(q => ({ name: String(q.name), dps: +q.dps || 0, team: q.team })));
  if (Array.isArray(x.clears) && !store.get(`khemia.${s.id}.clears`)) store.set(`khemia.${s.id}.clears`, x.clears.filter(c => c && B.M[c.m] && Array.isArray(c.keys) && c.keys.length === 4 && c.keys.every(k => meta.C[k])).map(c => ({ m: c.m, v: String(c.v), d: c.d === 'dire' ? 'dire' : 'fearless', t: Math.min(120, Math.max(0, +c.t || 0)), keys: c.keys })));
  for (const p of ['pfp', 'bn']) if (!s[p]) { if (meta.C[x[p]]) s[p] = x[p]; else if (safeImg(x[p]) && store.set(`khemia.${s.id}.${p}`, x[p])) s[p] = '*'; }
}
function newSlot(nm) { let n = slots.length + 1; while (slots.some(q => q.name === 'Account ' + n)) n++; return { id: 'a' + Date.now().toString(36) + slots.length, name: nm || 'Account ' + n }; }
// files dropped on the page: a full scan becomes an account, and lists scanned one at a time are joined or added to an account you have
async function take(list, into) {
  const L = [...list], bad = [], got = [], read = []; const why = e => e.message === 'starters' ? 'it only has level 1 starter weapons, which Inventory Kamera adds when weapons aren\'t scanned.' : 'this isn\'t an account file. See "Where to find your file" below.';
  for (const x0 of L) { try { const d = bare(JSON.parse((await x0.text()).replace(/^\uFEFF/, ''))), x = compact(d); read.push({ d, x, name: (d.khemia && String(d.khemia.name || '').slice(0, 24)) || guess(x0.name), file: x0.name }); } catch (e) { bad.push(`${x0.name}: ${why(e)}`); } }
  const kinds = read.flatMap(r => KINDS.filter(k => !r.x.lack.includes(k))), apart = read.length > 1 && read.some(r => r.x.lack.length) && new Set(kinds).size === kinds.length;
  if (apart) { const d = Object.assign({}, ...read.map(r => r.d), Object.fromEntries(KINDS.map(k => [k, (read.find(r => !r.x.lack.includes(k)) || { d: {} }).d[k] || []]))); delete d.starters; read.splice(0, read.length, { d, x: compact(d), name: read.map(r => r.name).find(Boolean) || '', file: read.map(r => r.file).join(' and ') }); }
  const solo = read.length === 1 && read[0], known = solo && solo.name && slots.find(q => q.name.toLowerCase() === solo.name.toLowerCase());
  if (solo && !bad.length && (into || (slots.length && (solo.x.lack.length || !known)))) { openUp(into || (known ? known.id : solo.x.lack.length || slots.length >= MAX ? on : ''), !into); up.name = solo.name; return readUp(JSON.stringify(solo.d), 1); }
  for (const { d, x, name: nm, file } of read) {
    let s = nm && slots.find(q => q.name.toLowerCase() === nm.toLowerCase()); const neu = !s; let out = x.out;
    if (neu) { if (slots.length >= MAX) { bad.push(`${file}: you already have ${MAX} accounts. Delete one first.`); continue; } s = newSlot(nm); } else if (x.lack.length) out = merge(store.get(`khemia.${s.id}.acc`) || EMPTY(), x.out, { dup: true, del: true, keep5: true }).out;
    if (!store.set(`khemia.${s.id}.acc`, out)) { store.del(neu ? `khemia.${s.id}.acc` : ''); bad.push(`${file}: this browser is out of space. Delete an account you don't use.`); continue; }
    Object.assign(s, sum(out), { when: Date.now(), miss: x.miss, stale: false }); if (neu) slots.push(s); adopt(s); extras(s, d); got.push(s);
  }
  if (got.length) swap(got[0].id);
  location.hash = bad.length || got.length > 1 || lackOf(acc).length ? '#account' : '#stygian'; show(); const m = $('impt'), l = got.length === 1 ? lackOf(acc) : []; m.className = bad.length ? 'bad' : ''; m.textContent = [got.length > 1 ? `${got.length} accounts loaded.` : l.length ? `Loaded. This account still needs its ${names(l)}. Drop that file here next.` : '', ...bad].filter(Boolean).join(' '); if (m.textContent) m.scrollIntoView({ block: 'center' });
}
/* upload box: open a file or paste its text, choose the account, then what happens to the rest */
let up = { id: '' };
function openUp(id, choose) {
  const s = slots.find(q => q.id === id); if (!s && slots.length >= MAX) return; const was = choose === 2 ? up : {}; up = { id: s ? id : '', name: was.name || '', dup: true, del: true, delc: false, keep5: true, d: was.d || null, x: was.x || null, choose: !!choose };
  const box = (k, t, d) => `<label class="ck" data-ck="${k}"><input type="checkbox" data-o="${k}"${up[k] ? ' checked' : ''}><span>${t}<small>${d}</small></span></label>`;
  $('up').innerHTML = `<div class="dh"><h3 tabindex="-1" autofocus style="outline:0">${choose ? 'Load your file' : s ? 'Update ' + esc(s.name) : 'Add an account'}</h3><button class="b" data-upx="1">Close</button></div>${choose ? `<label>Which account is it for?<select id="upw">${slots.map(q => `<option value="${q.id}"${q.id === up.id ? ' selected' : ''}>${esc(q.name)}</option>`).join('')}${slots.length < MAX ? `<option value=""${up.id ? '' : ' selected'}>A new account</option>` : ''}</select></label>` : ''}<p class="dim">Open the file or paste its text. It can have everything, or only your weapons, artifacts or characters.</p>
  <div class="acts" style="margin:0"><label class="b">Open file<input type="file" class="fi" id="upf" multiple accept=".json,.txt,application/json,text/plain"></label><button class="b" data-upp="1">Paste</button></div>
  <textarea id="uptx" rows="${choose ? 3 : 6}" spellcheck="false" aria-label="Account text" placeholder='{"format":"GOOD","source":"Inventory_Kamera", …'></textarea>
  ${s ? `<div>${box('dup', 'Detect updates and duplicates', 'Pieces you already have keep their place, and levelled ones are updated')}${box('del', 'Delete weapons and artifacts not in the import', 'For when you used something as fodder. A list the file doesn\'t have is never touched')}${box('keep5', 'Keep five-star weapons the scan missed', '')}${box('delc', 'Delete characters not in the import', 'Leave this off if your scan skipped some')}</div>` : '<label>Name<input id="upn" maxlength="24" placeholder="Account name"></label>'}
  <p id="upm" role="status"></p><div class="acts" style="margin:0"><button class="b go" data-upok="1" id="upgo" disabled>${s ? 'Update' : 'Add account'}</button></div>`; $('up').querySelectorAll('[data-ck=keep5]').forEach(e => e.hidden = true); if (!$('up').open) $('up').showModal();
}
function upFor(id) { const t = $('uptx').value; openUp(id, 2); readUp(t, 1); }
function readUp(text, fill) {                 // reads the text again, or only counts again when a box changed
  const m = $('upm'); if (!m) return; if (text !== undefined) { up.d = up.x = null; if (fill) $('uptx').value = text; if (!text.trim()) { m.textContent = ''; $('upgo').disabled = true; return; }
    try { up.d = JSON.parse(text.trim().replace(/^\uFEFF/, '')); up.x = compact(up.d, !!up.id); } catch (e) { m.className = 'bad'; m.textContent = e.message === 'starters' ? 'It only has level 1 starter weapons, which Inventory Kamera adds when weapons aren\'t scanned. Turn on weapons and scan again.' : up.d ? 'This isn\'t account data from Inventory Kamera or Genshin Optimizer.' : 'The text is cut off or isn\'t account data. Copy all of it, from the first { to the last }.'; $('upgo').disabled = true; return; }
    const n = $('upn'), nm = (up.d.khemia && String(up.d.khemia.name || '').slice(0, 24)) || up.name; if (n && nm && !n.value) n.value = up.name = nm; }
  if (!up.x) return; const o = up.x.out, bits = [[o.characters.length, 'character'], [o.weapons.length, 'weapon'], [o.artifacts.length, 'artifact']].filter(x => x[0]).map(x => plural(...x)); let t = `Found ${names(bits)}.`; const no = up.x.lack.filter(k => k !== 'weapons' || !up.x.starters);
  if (up.x.starters) t += ' Its weapons are only level 1 starters, which Inventory Kamera adds when weapons aren\'t scanned, so they are left out.';
  if (up.id) { up.r = merge(up.id === on ? acc : store.get(`khemia.${up.id}.acc`) || EMPTY(), o, up); const s = up.r.st, l = [s.nu && `${s.nu} new`, s.up && `${s.up} levelled`, s.same && `${s.same} unchanged`, s.gone && `${s.gone} removed`].filter(Boolean); if (l.length) t += ` ${o.weapons.length && o.artifacts.length ? 'Weapons and artifacts' : o.weapons.length ? 'Weapons' : 'Artifacts'}: ${l.join(', ')}.`; if (s.chars) t += ` ${plural(s.chars, 'new character')}.`; if (s.kept && s.kept.length) t += ` Not in this scan, but kept: ${names([...new Set(s.kept.map(w => meta.W[w.key].n))].slice(0, 5))}.`; if (up.x.lack.length) t += ` Your ${names(up.x.lack)} stay as they are.`; const c = $('up').querySelector('[data-ck=keep5]'); if (c) { c.hidden = !(up.del && s.lost5); c.querySelector('small').textContent = s.lost5 ? `This scan is missing ${plural(s.lost5, 'five-star weapon')} your account has` : ''; } }
  else if (up.x.lack.length) t += ` It has no ${names(no.length ? no : up.x.lack).replace(' and ', ' or ')}, so add that file to this account next.`;
  if (o.characters.length > 20 && !o.characters.some(c => c.key.startsWith('Traveler')) && !(up.r && up.id && up.r.out.characters.some(c => c.key.startsWith('Traveler')))) t += ' Your Traveler isn\'t in it, which is common with scans. You can add them under Characters.';
  if (up.x.miss.length) t += ` Too new for this version, so skipped: ${up.x.miss.slice(0, 6).join(', ')}.`; m.className = ''; m.textContent = t; $('upgo').disabled = false;
}
function upSave() {
  if (!up.x) return; let s = slots.find(q => q.id === up.id); const neu = !s, out = neu ? up.x.out : up.r.out; if (neu) s = newSlot((up.name || '').trim().slice(0, 24));
  if (!store.set(`khemia.${s.id}.acc`, out)) { if (neu) store.del(`khemia.${s.id}.acc`); $('upm').className = 'bad'; $('upm').textContent = 'This browser is out of space. Delete an account you don\'t use.'; return; }
  Object.assign(s, sum(out), { when: Date.now(), miss: up.x.miss, stale: false }); if (neu) slots.push(s); adopt(s); extras(s, up.d); keep(); $('up').close(); if (neu || s.id === on) swap(s.id); else drawAccount(); if (neu && !lackOf(out).length) { location.hash = '#stygian'; show(); } toast(neu ? `${s.name} added.` : `${s.name} updated.`);
}
function drop(id) { for (const p of PARTS) store.del(`khemia.${id}.${p}`); slots = slots.filter(s => s.id !== id); ui.rm = ''; if (id === on) swap(slots[0] ? slots[0].id : ''); else { keep(); drawAccount(); } }
function dump(id) {                          // text that Khemia and other GOOD tools can read
  const s = slots.find(q => q.id === id), a = store.get(`khemia.${id}.acc`); if (!a) return '';
  return JSON.stringify({ format: 'GOOD', version: 2, source: 'Khemia', characters: a.characters, weapons: a.weapons.map(w => ({ ...w, lock: false })), artifacts: a.artifacts.map(x => ({ ...x, lock: false })), teamchars: a.teamchars, teams: a.teams.map(t => ({ name: t.name, enemyOverride: t.enemy, conditional: t.conditional, loadoutData: t.ids.map(i => i ? { teamCharId: i } : null) })), ...(a.builds && a.builds.length ? { builds: a.builds } : {}), khemia: { name: s.name, saved: store.get(`khemia.${id}.saved`) || [], clears: store.get(`khemia.${id}.clears`) || [], pfp: s.pfp === '*' ? mine(s, 'pfp') : s.pfp, bn: s.bn === '*' ? mine(s, 'bn') : s.bn } });
}
function clip(id) { const t = dump(id); if (t) navigator.clipboard.writeText(t).then(() => toast('Copied. Paste it into Khemia or Genshin Optimizer.')).catch(() => toast('Your browser blocked copying. Use Download instead.')); }
function send(id) {
  const s = slots.find(q => q.id === id), t = dump(id); if (!t) return; const d = new Date(), z = n => String(n).padStart(2, '0');
  const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); l.download = `${s.name.replace(/[^\p{L}\p{N} _-]/gu, '') || 'account'}_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}.json`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
}
async function start(st) {
  try {
    const j = async u => { if (window.KDATA) return window.KDATA[u]; const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); };
    if (!E) throw new Error('engine');
    [meta, given, shipped] = await Promise.all([j('meta.json'), j('account.json'), j('result.json').catch(() => null)]); if (location.hostname === 'localhost') window.__get = () => res;
    slots = store.get('khemia.slots'); on = store.get('khemia.on') || '';
    if (!slots) {
      const old = store.get('gtc.acc') || given; slots = []; on = '';
      if (old) { on = 'a1'; slots = [{ id: on, name: 'Account 1', when: Date.now(), ...sum(old) }]; const v = { acc: old, cur: store.get('gtc.cur'), saved: store.get('gtc.saved'), res: store.get('khemia.res') }; for (const k of ['gtc.acc', 'gtc.cur', 'gtc.saved', 'khemia.res', 'khemia.any']) store.del(k); for (const k of PARTS) if (v[k]) my.set(k, v[k]); }
    }
    if (!me()) on = slots[0] ? slots[0].id : '';
    if (st && st.T && on) my.set('cur', st.T); swap(on); probe();
  } catch (e) { console.error(e); $('stop').innerHTML = '<h2>Khemia could not load. Reload the page to try again.</h2>'; }
}
addEventListener('hashchange', () => { for (const q of ['pk', 'ed', 'cx', 'pr', 'up']) if ($(q).open) $(q).close(); $('msg').textContent = ''; show(); scrollTo(0, 0); }); show();
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ T, sel }));
hot && hot.ready ? hot.ready(start) : start((hot && hot.data) || {});
}
