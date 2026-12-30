{
const $ = i => document.getElementById(i), C = window.Core, E = window.GOEngine, Roles = window.Roles, Solver = window.Solver, B = window.Bosses, P0 = window.PICS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const f = x => Math.round(x || 0).toLocaleString('en-US'), p1 = x => (100 * (x || 0)).toFixed(1) + '%';
const EC = { pyro: '#ff7a4d', hydro: '#4aa8ff', anemo: '#5fdcb4', electro: '#b98cff', dendro: '#9bd447', cryo: '#9fe3f5', geo: '#f0b93c' };
const SN = { hp: 'HP', hp_: 'HP%', atk: 'ATK', atk_: 'ATK%', def: 'DEF', def_: 'DEF%', eleMas: 'EM', enerRech_: 'Energy Recharge', critRate_: 'CRIT Rate', critDMG_: 'CRIT DMG', heal_: 'Healing', physical_dmg_: 'Physical DMG', all_dmg_: 'All DMG', normal_dmg_: 'Normal DMG', charged_dmg_: 'Charged DMG', plunging_dmg_: 'Plunge DMG', skill_dmg_: 'Skill DMG', burst_dmg_: 'Burst DMG', plunging_dmgInc: 'Plunge flat DMG', all_dmgInc: 'Flat DMG', enemyDefRed_: 'Enemy DEF reduction' };
for (const e in EC) { const n = e[0].toUpperCase() + e.slice(1); SN[e + '_dmg_'] = n + ' DMG'; SN[e + '_enemyRes_'] = 'Enemy ' + n + ' RES'; }
SN.physical_dmg_ = 'Physical DMG';
const sn = k => SN[k] || k.replace(/_/g, ' ');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }, del(k) { try { localStorage.removeItem(k) } catch {} } };
let leaks = store.get('khemia.leaks') !== false, slots = [], on = '';                    // the loaded accounts, and which one is open
const my = { get: k => store.get(`khemia.${on}.${k}`), set: (k, v) => on && store.set(`khemia.${on}.${k}`, v) }, PARTS = ['acc', 'cur', 'saved', 'res', 'res0'], rk = () => leaks ? 'res' : 'res0', me = () => slots.find(s => s.id === on), keep = () => { store.set('khemia.slots', slots); store.set('khemia.on', on); };
let meta, acc, T, R, sel = 0, open = -1, hist = [], saved = [], presets = [], res = null, shipped = null, given = null, pool = null, busy = null, erNow = {}, skipped = [], boxed = !!window.claude || window !== window.top, pics = !boxed;
const ui = { who: {}, more: {}, inc: {}, b: 0, r: 0, h: 0, solo: !!store.get('khemia.solo') }, nameOf = k => k === 'Pingmo' ? 'Pingmo' : meta.C[k] ? meta.C[k].n : k, short = k => nameOf(k).replace('Yumemizuki ', '').replace('Kaedehara ', '').replace('Raiden ', '').replace('Kuki ', '').replace('Traveler (', '').replace(/^(Cryo|Pyro|Anemo|Geo|Electro|Dendro|Hydro)\)$/, '$1 Traveler'), locOf = k => k.startsWith('Traveler') ? 'Traveler' : k;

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
  const set = v => { const was = pics; pics = v; document.body.classList.toggle('text', !v); $('tx').hidden = v; $('tx').firstElementChild.textContent = boxed ? 'This is the text-only view, because Claude blocks Genshin\'s pictures. Download khemia-v10.html and open it in your browser to see every portrait, weapon, artifact and boss.' : 'Genshin\'s pictures didn\'t load. Check your connection, then reload the page.'; if (was !== v && meta) { update(); drawAll(); } };
  set(pics); const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => set(true); i.onerror = () => { const j = new Image(); j.referrerPolicy = 'no-referrer'; j.onload = () => set(true); j.onerror = () => set(false); j.src = NK + 'UI_AvatarIcon_Xiao.png'; }; i.src = LU + 'avataricon/UI_AvatarIcon_Xiao.webp';
}

/* ---------- season and settings ---------- */
const today = new Date().toISOString().slice(0, 10), live = B.SEASONS.find(s => s.from <= today && today < s.to) || B.SEASONS[B.SEASONS.length - 1];
let S = { v: live.v, diff: 'dire', eff: 90, sustain: false, ...(store.get('khemia.set') || {}) }; if (!B.SEASONS.some(s => s.v === S.v)) S.v = live.v;
const seasons = () => leaks ? B.SEASONS : B.SEASONS.filter(s => s.from <= today); if (!seasons().some(s => s.v === S.v)) S.v = live.v;
const SE = () => B.SEASONS.find(s => s.v === S.v), hpOf = b => S.diff === 'dire' ? b.hp : b.hpF, args = () => ({ bosses: SE().bosses.map(b => ({ m: b.m, hp: hpOf(b), res: b.res })), eff: S.eff / 100, limit: 120, level: S.diff === 'dire' ? 110 : 105, beta: parseFloat(S.v) >= 7.4, sustain: S.sustain, keep: 10 }), key = () => [S.v, S.diff, S.eff, S.sustain ? 1 : 0].join('|'), plan0 = () => res && res.st[key()];
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/* ---------- background work ---------- */
const sig = a => { let h = 7; const s = JSON.stringify([a.characters.map(c => [c.key, c.level, c.constellation, c.talent.auto, c.talent.skill, c.talent.burst]), a.weapons.map(w => [w.key, w.level, w.refinement, w.location]), a.artifacts.map(x => [x.id, x.level, x.location, x.substats.map(q => q.value)])]); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return h; };
const artOf = i => acc.artifacts.find(a => a.id === i), unpackB = b => b && Object.fromEntries(Object.entries(b).map(([k, x]) => [k, { weapon: x.w, artifacts: x.a.map(artOf).filter(Boolean) }]));
function makePool(build) {                 // damage runs in workers; if the browser blocks them it runs here, more slowly
  const n = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), W = [], wait = []; let id = 0, inited = false, BD = build; const cb = {};
  const pump = () => { while (wait.length) { const w = W.find(x => !x.job); if (!w) return; const j = wait.shift(); w.job = j; cb[j.id] = { j, w }; w.w.postMessage({ id: j.id, type: j.type, a: j.a }); } };
  const local = async () => { while (wait.length) { await new Promise(r => setTimeout(r, 20)); if (!inited) { window.Jobs('init', { acc, meta, build: BD, live: !leaks }); inited = true; } const j = wait.shift(); if (!j) return; try { j.ok(window.Jobs(j.type, j.a, j.step)); } catch (e) { j.no(e); } } };
  const spawn = () => { const x = { w: new Worker(window.KWORK || 'worker.js'), job: 1 }; x.w.onmessage = e => { const d = e.data; if (d.id === 0) { if (x.job === 1) x.job = null; return pump(); } const q = cb[d.id]; if (!q) return; if (d.p !== undefined) return q.j.step && q.j.step(d.p); delete cb[d.id]; x.job = null; d.err ? q.j.no(Error(d.err)) : q.j.ok(d.ok); pump(); }; x.w.onerror = () => { if (x.job === 1) { W.splice(W.indexOf(x), 1); if (!W.length) local(); } else if (x.job) { x.job.no(Error('worker')); x.job = null; pump(); } }; x.w.postMessage({ id: 0, type: 'init', a: { acc, meta, build: BD, live: !leaks } }); W.push(x); };
  try { for (let i = 0; i < n; i++) spawn(); } catch { }
  return { run: (type, a, step) => new Promise((ok, no) => { wait.push({ id: ++id, type, a, step, ok, no }); W.length ? pump() : local(); }), builds: b => { BD = b; inited = false; W.forEach(x => x.w.postMessage({ id: 0, type: 'init', a: { acc, meta, build: BD, live: !leaks } })); }, stop: () => { W.forEach(x => x.w.terminate()); wait.length = 0; } };
}
const say = (t, p) => { if (!busy) return; if (p !== undefined) busy.p = p; $('optt').textContent = t; $('optb').style.width = 100 * (busy.p || 0) + '%'; };
const long = v => document.querySelectorAll('[data-long]').forEach(b => b.disabled = v);
async function job(what, fn) {
  if (busy) return; busy = { what }; const me = busy; $('opts').hidden = false; $('st').hidden = true; $('msg').textContent = ''; long(true); say(what, 0); let good = false;
  try { pool ??= makePool(res && unpackB(res.build)); await fn(() => { if (busy !== me) throw Error('stop'); }); good = true; } catch (e) { if (busy === me) { console.error(e); $('msg').textContent = 'Something went wrong while calculating. Try again, and if it repeats, load your file again.'; } }
  if (busy === me) endJob(); return good;
}
function endJob() { busy = null; setTimeout(drawStale); $('opts').hidden = true; long(false); }
const each = async (l, fn, tell) => { let n = 0; const part = {}, up = () => tell((n + Object.values(part).reduce((a, b) => a + b, 0)) / l.length, n); return Promise.all(l.map((x, i) => fn(x, p => { part[i] = p; if (busy) up(); }).then(r => { delete part[i]; n++; if (busy) up(); return r; }))); };
// Only Xiao teams change with the beta, so switching reuses everything else
function flip() {
  const from = my.get(leaks ? 'res0' : 'res'); if (!from || from.sig !== sig(acc) || (me() || {}).stale) return analyze();
  return job('Starting', async ok => {
    const o = C.clone(from), BD = unpackB(o.build), M = Roles.mains(acc), x = []; o.st = Object.fromEntries(Object.entries(o.st).filter(([k]) => parseFloat(k) < 7.4)); delete o.solo;
    if (M.includes('Xiao')) {
      say('Updating Xiao', .05); pool.builds(BD); const b = await pool.run('build', { key: 'Xiao', main: true }); ok(); if (b) { BD.Xiao = b; pool.builds(BD); o.build.Xiao = { w: b.weapon, a: b.artifacts.map(z => z.id) }; }
      const s = await pool.run('scan', { main: 'Xiao', o: {} }, p => say('Scoring Xiao teams', .1 + .5 * p)); ok(); x.push(...(s.teams.length ? [s] : []));
    }
    o.found = [...o.found.filter(q => q.main !== 'Xiao'), ...x].sort((p, q) => q.teams[0].dps - p.teams[0].dps); o.count = o.found.reduce((n, q) => n + q.count, 0);
    const old = o.top.filter(g => g.keys[0] !== 'Xiao'); o.top = (await each(o.found.slice(0, 6), async q => old.find(g => g.keys[0] === q.main) || pool.run('gear', { keys: q.teams[0].keys }), p => say('Sharing gear inside the best teams', .6 + .1 * p))).filter(Boolean).sort((p, q) => q.dps - p.dps).slice(0, 5); ok();
    res = o; if (!plan0()) await plan(ok, .7); if (ui.solo) await solo(ok); my.set(rk(), res); drawAll();
  });
}
function setLeaks(v) {
  leaks = v; store.set('khemia.leaks', v); if (busy) endJob(); if (pool) pool.stop(); pool = null; stc.clear(); ui.who = {}; ui.more = {}; if (!seasons().some(s => s.v === S.v)) S.v = live.v;
  res = null; useRes(my.get(rk())); if (leaks) useRes(shipped); push(); leakT(T); makePresets(); drawPicker(); update(); drawAll(); if (has0()) { if (!res) flip(); else if (!plan0()) replan(); } drawAll();
}
/* five teams that share no character: keep the best few hundred line-ups at every step */
function apart() {
  const id = {}; let n = 0; const mask = ks => ks.reduce((m, k) => m | 1n << BigInt(id[k] ??= n++), 0n), l = res.found.flatMap(x => x.teams).sort((a, b) => b.dps - a.dps).map(t => ({ t, m: mask(t.keys) })); let S1 = [{ m: 0n, v: 0, i: -1, p: [] }], best = S1[0];
  for (let k = 0; k < 5; k++) { const nx = []; for (const s of S1) { let c = 0; for (let i = s.i + 1; i < l.length && c < 60; i++) if (!(s.m & l[i].m)) { c++; nx.push({ m: s.m | l[i].m, v: s.v + l[i].t.dps, i, p: [...s.p, l[i].t] }); } } if (!nx.length) break; nx.sort((a, b) => b.v - a.v); S1 = nx.slice(0, 500); best = S1[0]; }
  return best.p;
}
async function solo(ok) { const l = apart(); res.solo = (await each(l, t => pool.run('gear', { keys: t.keys }), (p, n) => say(`Finding gear for five separate teams, ${n} of ${l.length}`, p))).filter(Boolean).sort((a, b) => b.dps - a.dps); ok(); }
function analyze() {
  return job('Starting', async ok => {
    const M = Roles.mains(acc), U = Roles.sups(acc); if (!M.length) { $('msg').textContent = 'No built on-field character found. The search needs at least one at level 80 with their main talent at 6.'; return; }
    const bl = [...M.map(k => [k, true]), ...U.filter(k => !M.includes(k)).map(k => [k, false])], BD = {};
    (await each(bl, ([key, main], st) => pool.run('build', { key, main }, st), (p, n) => say(`Finding everyone's best gear, ${n} of ${bl.length}`, .14 * p))).forEach((b, i) => { if (b) BD[bl[i][0]] = b; }); ok(); pool.builds(BD);
    const found = (await each(M, (k, st) => pool.run('scan', { main: k, o: {} }, st), (p, n) => say(`Scoring every team, ${n} of ${M.length} characters done`, .14 + .5 * p))).filter(x => x.teams.length).sort((a, b) => b.teams[0].dps - a.teams[0].dps); ok();
    const top = (await each(found.slice(0, 8), x => pool.run('gear', { keys: x.teams[0].keys }), p => say('Sharing gear inside the best teams', .64 + .06 * p))).map((g, i) => g && { ...g, src: found[i].src }).filter(Boolean).sort((a, b) => b.dps - a.dps).slice(0, 5); ok();
    res = { v: 10, sig: sig(acc), when: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), count: found.reduce((s, x) => s + x.count, 0), build: Object.fromEntries(Object.entries(BD).map(([k, x]) => [k, { w: x.weapon, a: x.artifacts.map(a => a.id) }])), found, top, st: {} };
    if (first) { first = false; load(teamOf(res.top[0].keys, gearOf(res.top[0]))); } await plan(ok, .7); if (ui.solo) await solo(ok); my.set(rk(), res); if (me()) me().stale = false; face0(); keep(); drawAll();
  });
}
const price = u => u.reached ? u.resin || 0 : Math.min(...(u.wishes || []).filter(w => w.after && w.after.reached).map(w => 9000 + w.after.resin), 30000 + Math.max(0, u.t - 120) * 1500);
async function plan(ok, from = 0) {          // three teams, nothing shared, cheapest line-up to finish
  const se = S.v, o = args(), id = key(), flat = res.found.flatMap(x => x.teams), part = []; for (let i = 0; i < flat.length; i += 40) part.push(flat.slice(i, i + 40));
  const tm = (await each(part, p => pool.run('times', { teams: p.map(t => t.keys), o }), p => say(`Timing every team against the ${se} bosses`, from + (1 - from) * .35 * p))).flat(); ok(); from += (1 - from) * .35;
  const L = await pool.run('split', { found: [{ teams: flat.map((t, i) => ({ keys: t.keys, sus: t.sus, t: tm[i] })) }], o }); ok(); const alt = [0, 1, 2].map(i => flat.map((t, j) => [t.keys, tm[j] ? tm[j][i] : 600, t.sus]).filter(x => !o.sustain || x[2]).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x.slice(0, 2)));
  if (!L.length) { res.st[id] = { none: 1, alt }; return; }
  const all = (await each(L, (s, st) => pool.run('plan', { teams: s.teams, o }, st), (p, n) => say(`Comparing line-ups and upgrades, ${n} of ${L.length}`, from + (1 - from) * p))).filter(Boolean); ok();
  const sum = a => a.U.reduce((s, u) => s + price(u), 0), tt = a => a.P.reduce((s, g) => s + g.t, 0); all.sort((a, b) => sum(a) - sum(b) || tt(a) - tt(b)); res.st[id] = { P: all[0].P, U: all[0].U, alt };
}
const replan = () => job('Planning', async ok => { await plan(ok); my.set(rk(), res); drawAll(); });
const seek = () => { ui.who = {}; ui.more = {}; store.set('khemia.set', S); if (res && !plan0() && (!busy || busy.what === 'Planning')) { if (busy) { pool && pool.stop(); pool = null; endJob(); } (me() || {}).stale ? analyze() : replan(); } drawStyg(); };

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
const routeOf = u => { if (u.need === 1) return { ok: 1, steps: [], resin: 0, t: u.t }; if (u.reached) return { ok: 1, steps: u.steps, resin: u.resin || 0, t: u.t }; const w = (u.wishes || []).filter(x => x.after && x.after.reached).sort((a, b) => a.after.resin - b.after.resin)[0]; return w ? { ok: 1, w, steps: w.after.steps, resin: w.after.resin, t: w.after.resin ? w.after.t : w.t } : { ok: 0, steps: u.steps, resin: u.resin || 0, t: u.t }; };
const TN = { auto: 'Normal Attack', skill: 'Skill', burst: 'Burst' }, days = r => Math.max(1, Math.round(r / 180)), dayT = r => `${days(r)} day${days(r) > 1 ? 's' : ''}`;
const what = s => s.type === 'con' ? `C${s.to} ${esc(short(s.who))}` : s.type === 'sig' ? `${esc(meta.W[s.weapon].n)}` : s.type === 'talent' ? `${esc(short(s.who))} ${TN[s.talent]} ${s.from} to ${s.to}` : s.type === 'level' ? `${esc(short(s.who))} to level ${s.to}` : s.type === 'weapon' ? `${esc(meta.W[s.weapon].n)} to level 90` : `Farm ${esc(meta.A[s.set].n)}`;
const cost = s => s.type === 'con' ? cur(223) + 'about 90 wishes' : s.type === 'sig' ? `${cur(223)}about 90 wishes, for ${esc(short(s.who))}` : `${cur(106)}${f(s.resin)} resin${s.crown ? ` and ${cur(104319)}a Crown` : ''}${s.type === 'weapon' && s.swap ? `, for ${esc(short(s.who))}` : ''}${s.type === 'farm' ? `, ${esc(s.dom)}` : ''}`;
const spic = s => ['weapon', 'sig'].includes(s.type) ? wico(s.weapon) : s.type === 'farm' ? aico(s.set, 'flower') : s.type === 'con' ? disc(cico(s.who, s.to)) : s.type === 'talent' ? disc(tico(s.who, s.talent)) : face(s.who);
const line = s => `<div class="ln">${spic(s)}<span>${what(s)}<small>${cost(s)}</small></span><b>+${pc1(s.gain)}</b></div>`;
function ribbon(g) { const W = Math.min(300, Math.max(150, g.t * 1.02)), q = x => 100 * Math.min(x, W) / W, NM = { shell: 'Hard', ward: 'Shield', norm: 'Fight', open: 'Open' }, px = (innerWidth > 1020 ? Math.min(1240, innerWidth * .94) - 344 : innerWidth - 32) / 100, fit = s => { const w = (q(s[2]) - q(s[1])) * px; return [s[3], NM[s[0]]].find(x => x && x.length * 7.7 + 14 < w) || ''; }; return `<div class="rib" role="img" aria-label="Fight timeline, ${sec(g.t)}">${(g.seg || []).filter(s => s[1] < W).map(s => `<div class="${s[0]}" style="left:${q(s[1])}%;width:${q(s[2]) - q(s[1])}%" title="${esc(s[3] || NM[s[0]])}, ${Math.round(s[2] - s[1])}s">${esc(fit(s))}</div>`).join('')}${W > 121 ? `<em style="left:${q(120)}%"></em>` : ''}<u style="left:${q(120)}%"></u></div>`; }
const WI = { cryo: 1, hydro: 1, pyro: 1, electro: 1, anemo: 1, geo: 1, dendro: 1 }, want = l => `<div class="want">${l.map(x => WI[x] ? `<span>${elem(x)}${x[0].toUpperCase() + x.slice(1)}</span>` : x === 'stellar' ? '<span>Stellar</span>' : `<span>${esc(x)}</span>`).join('')}</div>`;
function drawSea() {
  $('sea').innerHTML = seasons().map(s => { const now = s === live, fut = s.from > today, on = s.v === S.v; return `<button data-v="${s.v}" title="${esc(s.bosses.map(b => B.M[b.m].t).join(', '))}" aria-pressed="${on}" class="${now ? 'live' : fut ? 'fut' : ''}">${s.v}<i>${pics ? im('leyline', 'UI_Img_LeyLineChallenge_' + s.bosses[0].ic) : ''}</i>${on ? `<span>${now ? `Live until ${day(s.to)}` : fut ? `Starts ${day(s.from)}` : `${day(s.from)} to ${day(s.to)}`}</span>` : now ? '<span>Live</span>' : ''}</button>`; }).join('');
  const b = $('sea').querySelector('[aria-pressed=true]'); if (b) $('sea').scrollLeft = b.offsetLeft - $('sea').clientWidth / 2 + b.offsetWidth / 2;
}
function head() {
  const p = plan0(), se = SE(), d = S.diff === 'dire' ? 'Dire' : 'Fearless'; if (!res && busy) return ['Reading your account', `Trying every team your ${acc.characters.length} characters can make. This takes a minute or two.`]; if (!res && !has0()) return ['Find your three teams for Stygian Dire', 'Load your Genshin account and see who to use against each boss, in which gear, and the cheapest upgrades to clear.']; if (!res) return ['Calculate your teams', 'Khemia tries every team your characters can make, then plans three for any season.'];
  if (!p) return [busy ? 'Planning your three teams' : `Plan your ${se.v} teams`, 'Three teams, one per boss, that share no character, weapon or artifact.'];
  if (p.none) return ['No three teams can beat these shields yet', S.sustain ? 'Try it without a healer or shield in every team.' : 'One of these bosses needs an element your built characters are missing.'];
  const n = p.P.filter(g => g.t <= 120).length, r = p.U.map(routeOf), ws = r.filter(x => x.w).map(x => x.w), rs = r.reduce((s, x) => s + x.resin, 0), all = r.every(x => x.ok), buy = [...ws.map(w => w.type === 'con' ? `C${w.to} ${short(w.who)}` : meta.W[w.weapon].n), ...(rs ? [`${dayT(rs)} of resin`] : [])], past = se.to <= today;
  const h = n === 3 ? `Your account ${past ? 'would have cleared' : 'clears'} ${se.v} ${d}` : all ? `${new Intl.ListFormat('en').format(buy)} ${past ? 'would have cleared' : buy.length > 1 || rs ? 'clear' : 'clears'} ${se.v} ${d}` : n ? `You ${past ? 'would have cleared' : 'clear'} ${n} of 3 bosses in ${se.v} ${d}` : `${se.v} ${d} is out of reach for now`, stuck = p.P.map((g, i) => [B.M[se.bosses[i].m].t, p.U[i].need, r[i].ok]).filter(x => !x[2]);
  const beta = parseFloat(se.v) >= 7.4 ? ' This is beta data, so it may change.' : '';
  return [h, (n === 3 ? 'All three bosses fit the 120s limit on paper.' : all ? `${n || 'None'} of the 3 bosses already ${n === 1 ? 'fits' : 'fit'} the 120s limit on paper.` : `${stuck.map(x => `${x[0]} still needs ${x[1].toFixed(1)} times the damage`).join(', and ')}.`) + beta];
}
const foe = (b, x = '') => { const m = B.M[b.m], res9 = Object.entries(b.res).filter(([e, v]) => v > 10 && EC[e]); return `<div class="foe">${pics ? `<div class="pic">${im('leyline', 'UI_Img_LeyLineChallenge_' + b.ic)}</div>` : ''}<h3>${esc(m.t)}</h3><p>${esc(m.d)}</p><p>${(hpOf(b) / 1e6).toFixed(1)}M HP${res9.length ? ', resists ' + res9.map(([e]) => e[0].toUpperCase() + e.slice(1)).join(' and ') : ''}</p>${want(m.want)}${x}</div>`; };
function drawStyg() {
  drawSea(); const p = plan0(), [h, sub] = head(), se = SE();
  $('stop').innerHTML = `<h2>${esc(h)}</h2><p class="dim">${esc(sub)}</p><div class="set"><div class="seg" role="group" aria-label="Difficulty"><button data-diff="dire" aria-pressed="${S.diff === 'dire'}">Dire</button><button data-diff="fearless" aria-pressed="${S.diff === 'fearless'}">Fearless</button></div><label title="How much of your best damage you land in a real fight">Execution ${S.eff}%<input type="range" id="eff" min="60" max="100" step="5" value="${S.eff}"></label><label><input type="checkbox" id="sus"${S.sustain ? ' checked' : ''}>Healer or shield in every team</label>${!res && !busy ? has0() ? '<button class="b go" data-an="1">Calculate my teams</button>' : '<a class="b go" href="#account" style="text-decoration:none">Load your account</a>' : res && !p && !busy ? '<button class="b go" id="replan">Plan teams</button>' : ''}</div>`;
  if (!(p && p.P)) { $('fights').innerHTML = `<div class="bt"><div class="gal">${se.bosses.map(b => foe(b, B.M[b.m].slug ? `<div class="more"><a href="https://www.stygian.moe/clears?boss=${B.M[b.m].slug}&difficulty=Dire" target="_blank" rel="noopener">Real Dire clears</a></div>` : '')).join('')}</div></div>`; if (busy) long(true); return; }
  $('fights').innerHTML = se.bosses.map((b, i) => { const m = B.M[b.m], g = p && p.P && p.P[i], u = g && p.U[i], r = u && routeOf(u), id = 'f' + i, mo = ui.more[id];
    return `<article class="bt"><div class="w">${foe(b)}
    <div>${g ? `<div class="clk"><b class="${cls(g.t)}">${sec(g.t)}</b><span>${g.t <= 105 ? 'Clears' : g.t <= 120 ? 'Clears, but it is tight' : g.note ? esc(g.note) : 'Too slow for now'}</span></div>${ribbon(g)}${party(g, id)}
    ${g.t <= 120 ? '' : `<ol class="path" aria-label="Cheapest upgrades"><li><span class="end no" style="color:var(--red)">${sec(g.t)}</span></li>${r.w ? `<li>${spic(r.w)}<span><strong>${what(r.w)}</strong><small>${cost(r.w)}</small></span></li>` : ''}${r.steps.slice(0, r.ok ? 5 : 3).map(s => `<li>${spic(s)}<span><strong>${what(s)}</strong><small>${cost(s)}</small></span></li>`).join('')}<li><span class="end" style="color:var(--${r.ok ? 'jade' : 'red'})">${sec(r.t)}</span></li></ol>`}
    <div class="more"><button data-more="${id}:gear" aria-expanded="${mo === 'gear'}">${mo === 'gear' ? 'Close team gear' : 'All four builds'}</button>${u.need > 1 ? `<button data-more="${id}:up" aria-expanded="${mo === 'up'}">All upgrades</button>` : ''}<button data-more="${id}:alt" aria-expanded="${mo === 'alt'}">Other teams</button><button data-more="${id}:kq" aria-expanded="${mo === 'kq'}">Rotations</button><button data-use="${i}">Open in Builder</button>${m.slug ? `<a href="https://www.stygian.moe/clears?boss=${m.slug}&difficulty=Dire" target="_blank" rel="noopener">Real Dire clears</a>` : ''}</div>` : `<div class="dim" style="padding:30px 0">${busy ? 'Working on it…' : p && p.none ? 'No team here can break this shield.' : ''}</div>`}</div>
    ${g && mo === 'gear' ? `<div class="sheets" style="grid-column:1/-1">${g.keys.map(k => sheet(g, k)).join('')}</div>` : g && ui.who[id] ? sheet(g, ui.who[id]) : ''}${p && mo === 'alt' ? `<div class="opt"><div><h4>Other teams for this boss</h4>${p.alt[i].map(([ks, t]) => `<button class="ln" data-gt="${ks.join()}" data-long="1" style="width:100%;text-align:left">${four(ks)}<span style="padding-left:8px">${ks.map(k => esc(short(k))).join(', ')}</span><b class="${cls(t)}">${sec(t)}</b></button>`).join('')}</div></div>` : ''}${g && mo === 'kq' ? `<div class="kq" style="grid-column:1/-1" data-kqk="${g.keys.join()}"></div>` : ''}${u && mo === 'up' ? `<div class="opt">${u.steps.length ? `<div><h4>With resin only: ${dayT(u.resin || 0)}, down to ${sec(u.t)}</h4>${u.steps.map(line).join('')}</div>` : ''}${u.wishes.length ? `<div><h4>With wishes</h4>${u.wishes.map(line).join('')}</div>` : ''}</div>` : ''}</div></article>`; }).join('');
  $('fights').querySelectorAll('[data-kqk]').forEach(e => kqInto(e, e.dataset.kqk.split(',')));
  if (busy) long(true);
}

/* ---------- Teams ---------- */
function drawTeams() {
  const v = $('v-teams'); if (!res) { v.innerHTML = '<h2>Teams</h2><p style="margin-bottom:16px">Load your account first and your best teams show up here.</p><a class="b go" href="#account" style="text-decoration:none">Load your account</a>'; return; }
  const all = res.found.flatMap(x => x.teams), n = {}; all.forEach(t => t.keys.forEach(k => n[k] = (n[k] || 0) + 1)); const ks = Object.keys(n).sort((a, b) => n[b] - n[a]), yes = Object.keys(ui.inc).filter(k => ui.inc[k] > 0), no = Object.keys(ui.inc).filter(k => ui.inc[k] < 0);
  const l = all.filter(t => yes.every(k => t.keys.includes(k)) && !no.some(k => t.keys.includes(k))).sort((a, b) => b.dps - a.dps).slice(0, 12);
  const tops = ui.solo && res.solo || res.top; v.innerHTML = `<div class="ih"><h2>Your five strongest teams</h2><button class="sw" role="switch" aria-checked="${!!ui.solo}" data-solo="1" data-long="1"><i></i>No repeated characters</button></div><p class="dim">Picked from ${f(res.count)} teams on your account.${ui.solo && res.solo ? ` ${res.solo.length < 5 ? `Only ${res.solo.length} teams fit without sharing anyone. ` : ''}Weapons and artifacts can still repeat between teams.` : ''}</p>${tops.map((g, i) => `<article class="tm"><div class="tmh"><b>${f(g.dps)}</b><span>team DPS${g.keys[0] === 'Xiao' && leaks ? ', with his 7.4 beta buffs' : ''}</span><span class="tb"><button class="b" data-tkq="${i}" aria-expanded="${ui.tkq === i}">Rotations</button><button class="b" data-top="${i}">Open in Builder</button></span></div>${party(g, 't' + i)}${ui.tkq === i ? `<div class="kq" data-kqk="${g.keys.join()}"></div>` : ''}${ui.who['t' + i] ? sheet(g, ui.who['t' + i]) : ''}</article>`).join('')}
  <h3>Find a team</h3><p class="dim">Tap someone to include them, tap again to leave them out.</p><div class="wall">${ks.map(k => `<button data-inc="${k}" class="${ui.inc[k] > 0 ? 'yes' : ui.inc[k] < 0 ? 'nah' : ''}" title="${esc(nameOf(k))}" aria-label="${esc(nameOf(k))}${ui.inc[k] > 0 ? ', included' : ui.inc[k] < 0 ? ', left out' : ''}">${pics ? face(k) : esc(short(k))}</button>`).join('')}</div>
  ${l.map(t => `<button class="ln" data-gt="${t.keys.join()}" data-long="1" style="width:100%;text-align:left">${four(t.keys)}<span style="padding-left:8px">${t.keys.map(k => esc(short(k))).join(', ')}</span><b>${f(t.dps)}</b></button>`).join('') || '<p>No team fits those picks.</p>'}`; v.querySelectorAll('[data-kqk]').forEach(e => kqInto(e, e.dataset.kqk.split(',')));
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
function load(t) { if (T) push(); t.rv = 10; T = t; sel = 0; open = -1; erNow = {}; update(); drawPicker(); }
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
  if (!t || t.rv === 10 || !t.members) return t; const ks = [t.active, ...t.members.map(m => m.key).filter(k => k !== t.active)].filter(k => meta.C[k]);
  for (const m of t.members) if ((m.conditional.Iansan || {}).burstNs === '54') m.conditional.Iansan.burstNs = '42';
  if (!/^(Built-in|Akelarre's|KQM guide|Generic) rotation/.test(t.note || '') || (t.guest && t.guest.on)) { t.rv = 10; return t; }
  try { const n = teamOf(ks, Object.fromEntries(t.members.map(m => [m.key, { weapon: m.weapon, artifacts: m.artifacts }]))); if (/in the gear Khemia chose/.test(t.note)) n.note += ', in the gear Khemia chose'; n.name = t.name; n.enemy = t.enemy; n.rv = 10; return n; } catch (e) { return t; }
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
  my.set('cur', T); idle(); if (busy) long(true);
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
async function kqInto(el, keys) {
  el.innerHTML = '<p class="dim">Asking KQM…</p>'; try { const { d, near } = await kqGet(keys); if (!el.isConnected) return; const m = short(keys[0]);
    el.innerHTML = d.length ? `<p class="dim">${near ? `Nobody has shared these exact four yet, so these are the closest ${esc(m)} teams.` : 'Shared by players in KQM\'s simulation database.'}</p>${d.map(kcard).join('')}` : `<p class="dim">Nobody has shared a ${esc(m)} team like this yet.</p>`;
  } catch (e) { if (el.isConnected) el.innerHTML = `<p class="dim">KQM's database didn't answer. <a href="${KQ}/database" target="_blank" rel="noopener">Open it yourself</a></p>`; }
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
const buffRow = (x, v, t) => { const id = t + ':' + x.p; const no = t === 'b' && Roles.YY.test(x.p) && !Roles.accord(inTeam()); return `<label class="bf"><span>${esc(x.n)}${x.h && x.h !== x.n ? `<small>${esc(x.h)}</small>` : ''}${no ? '<small class="idl">Needs a Radiant Yang and a Profound Yin character</small>' : ''}</span>${x.o.length === 1 ? `<input type="checkbox" id="${esc(id)}" data-on="${esc(x.o[0][0])}"${v ? ' checked' : ''}${no ? ' disabled' : ''}>` : `<select id="${esc(id)}"${no ? ' disabled' : ''}><option value="">Off</option>${opts(x.o.map(([k, n]) => [k, n || k]), v)}</select>`}</label>`; };
const M = () => T.members[sel];
function toBuilder(g, en) { const t = teamOf(g.keys, gearOf(g), en); t.note += ', in the gear Khemia chose'; delete t.sustain; load(t); location.hash = '#builder'; scrollTo(0, 0); }
const openKeys = keys => job('Sharing the gear out', async ok => { const g = await pool.run('gear', { keys }); ok(); if (g) toBuilder(g); });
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
function pick(kind, x) { pk = { kind, x, el: '' }; $('pks').value = ''; $('pks').parentNode.querySelector('.els').hidden = !['char', 'nc'].includes(kind); $('pks').placeholder = kind === 'a' ? 'Set or stat' : 'Name'; $('pkh').textContent = kind === 'char' ? 'Choose a character' : kind === 'w' || kind === 'wk' ? 'Choose a weapon' : kind === 'set' ? 'Choose a set' : kind === 'nc' ? 'Add a character' : kind === 'eq' ? (x === 'w' ? 'Choose a weapon' : 'Choose a ' + SLN[x].toLowerCase()) : 'Choose a ' + SLN[x].toLowerCase(); drawPk(); if (!$('pk').open) $('pk').showModal(); if (matchMedia('(pointer:fine)').matches) $('pks').focus(); $('pkl').scrollTop = 0; }
function drawPk() {
  const q = $('pks').value.trim().toLowerCase(), L = $('pkl'), m = M(); L.className = ['char', 'nc', 'set', 'wk'].includes(pk.kind) ? '' : 'wide';
  $('pke').innerHTML = EL.map(e => `<button data-el="${e}" aria-pressed="${pk.el === e}" aria-label="${e}">${elem(e) || e[0].toUpperCase() + e.slice(1)}</button>`).join('');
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
const dayOf = t => t ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '', MAX = 8;
function acct(s) {
  const now = s.id === on, k = s.top[0], sure = ui.rm === s.id, b = (d, t, x = '') => `<button class="b ${x}" data-${d}="${s.id}">${t}</button>`;
  return `<article class="ac${now ? ' now' : ''}" data-acc="${s.id}" style="--e:${col(k)}"><div class="at">${banner(k)}${face(k)}<div><input data-nm="${s.id}" value="${esc(s.name)}" maxlength="24" aria-label="Account name"><span>${now ? 'In use' : 'Loaded ' + dayOf(s.when)}</span></div></div>
  <div class="ab"><div class="tl">${s.top.slice(1, 7).map(face).join('')}</div><p>${s.n[0]} characters, ${s.n[1]} weapons, ${s.n[2]} artifacts${now && s.when ? `<br><span class="dim">Loaded ${dayOf(s.when)}</span>` : ''}</p>
  <div class="acts">${sure ? `<strong>Delete ${esc(s.name)}?</strong>${b('rm2', 'Delete', 'go')}<button class="b" data-rmno="1">Keep it</button>` : `${now ? '' : b('sw', 'Switch to this', 'go')}<label class="b">Load newer file<input type="file" class="fi" data-into="${s.id}" accept=".json,.txt,application/json,text/plain"></label>${boxed ? '' : b('dl', 'Download')}${b('rm', 'Delete')}`}</div></div></article>`;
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
  v.innerHTML = `<div class="ih"><h2>Characters</h2><button class="b go" data-nc="1">Add a character</button></div><p class="dim">Tap anyone to change their level, constellations, talents or gear. This only changes Khemia, not your game.</p>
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
  $('v-account').innerHTML = `<h2>${any ? 'Your accounts' : 'Load your account'}</h2><p class="dim">${any ? 'Everything stays in this browser. Your teams, builds and results are kept apart for each account.' : 'You only need one file. It stays in this browser and is never uploaded.'}</p>
  ${any ? `<div class="acs">${slots.map(acct).join('')}</div>` : ''}
  ${full ? `<p>You have ${MAX} accounts, which is the most Khemia keeps. Delete one to add another.</p>` : `<div class="drop${any ? ' sm' : ''}" id="dz"><h3 style="margin:0">${any ? 'Add another account' : 'Drop your file here'}</h3><p>${any ? 'Drop its file here. You can choose several files at once.' : 'It ends in .json. If you have several accounts, choose all their files at once.'}</p><label class="b go">Choose ${any ? 'files' : 'your file'}<input type="file" class="fi" id="imp" multiple accept=".json,.txt,application/json,text/plain"></label></div>`}
  <p id="impt" role="status"></p>${skipped.length ? `<p class="bad" style="margin-top:12px">Too new for this version, so left out of ${esc(me() ? me().name : 'this account')}: ${esc(skipped.join(', '))}.</p>` : ''}
  <details class="how"${any ? '' : ' open'}><summary>Where to find your file</summary>${howto()}</details>
${any ? `<div class="acts"><button class="b" data-an="1" data-long="1">${res ? 'Calculate again' : 'Calculate my teams'}</button><a class="b" href="#characters">See ${esc(me() ? me().name : 'your')}${me() ? '\'s' : ''} characters</a></div>` : ''}`;
}
function drawCredits() {
  const it = n => pics ? `<span class="ci">${im('items', 'UI_ItemIcon_' + n)}</span>` : '', li = (u, t, d) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a><span>${d}</span></li>`, lm = 'https://lunaris.moe/leyline';
  $('cred').innerHTML = `<h2>Credits and links</h2><p class="dim">Khemia is built on work these people share for free. Go support them.</p><div class="cg">
  <div>${it(104003)}<h3>Damage and rotations</h3><ul>${li('https://frzyc.github.io/genshin-optimizer/', 'Genshin Optimizer', 'by frzyc, every damage formula')}${li('https://akelarre-library.akelarretc.workers.dev/en/', 'Akelarre Library', 'by @AkelaTC, team rotations')}${li('https://db.kqm.gg/', 'KQM Sim Database', 'real rotations and hit counts')}${li('https://keqingmains.com', 'KQM', 'character guides')}${li('https://x.com/LunnoaTC', 'LunnoaTC', 'Xiao 7.4 calculations')}</ul></div>
  <div>${it(106)}<h3>Stygian bosses</h3><ul>${li(lm, 'Lunaris', 'every season, HP and mechanics')}${li('https://www.stygian.moe/', 'stygian.moe', 'shield values and real clears')}</ul></div>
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
  <h3>Where to find your account file</h3><p class="dim">Khemia reads one file with your characters, weapons and artifacts. It stays in your browser and is never uploaded.</p>${howto()}</div>`;
}
function drawStale() { const s = me(); $('st').hidden = !(s && s.stale && !busy); }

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
  v.innerHTML = `<div class="ih"><h2>Inventory</h2><div class="seg" role="group" aria-label="Show"><button data-it="a" aria-pressed="${art}">Artifacts, ${acc.artifacts.length}</button><button data-it="w" aria-pressed="${!art}">Weapons, ${acc.weapons.length}</button></div><button class="b go" data-ed="${iv.tab}:">Add ${art ? 'an artifact' : 'a weapon'}</button></div>
  <p class="dim">Tap anything to change or remove it. This only changes Khemia, not your game. Loading a newer file replaces what you change here.</p>
  <div class="if">${art ? `<div class="sl" role="group" aria-label="Piece">${C.SLOTS.map(s => `<button data-is="${s}" aria-pressed="${iv.slot === s}" title="${SLN[s]}" aria-label="${SLN[s]}">${pics ? im('artifacts', 'UI_RelicIcon_' + P0.a.GladiatorsFinale + '_' + SN2[s]) : SLN[s]}<small>${acc.artifacts.filter(x => x.slotKey === s).length}</small></button>`).join('')}</div>${SEL('ivset', 'Set', [['', 'Any set'], ...sets], iv.set)}${SEL('ivmain', 'Main stat', [['', 'Any'], ...mains], iv.main)}${SEL('ivsub', 'Has substat', [['', 'Any'], ...Object.keys(ROLL).map(k => [k, sn(k)])], iv.sub)}` : `<div class="sl" role="group" aria-label="Type">${Object.keys(WT).map(s => `<button data-iy="${s}" aria-pressed="${iv.type === s}" title="${WT[s]}" aria-label="${WT[s]}">${pics ? im('icons', s) : WT[s]}<small>${acc.weapons.filter(x => meta.W[x.key].w === s).length}</small></button>`).join('')}</div><label>Name<input id="ivq" value="${esc(iv.q)}"></label>${SEL('ivstar', 'Stars', [['', 'Any'], ['5', '5★'], ['4', '4★'], ['3', '3★'], ['1', '1★']], iv.star)}`}${SEL('ivwho', 'Worn by', [['', 'Anyone'], ['-', 'In your bag'], ...who.map(k => [k, locName(k)])], iv.who)}${art ? SEL('ivsort', 'Sort by', [['cv', 'Most CRIT'], ['rv', 'Roll value'], ['lv', 'Level'], ['set', 'Set'], ['new', 'Newest first']], iv.sort) : ''}</div>
  <div class="ig">${l.slice(0, iv.n).map(x => art ? `<button class="pz" data-ed="a:${esc(x.id)}">${aico(x.setKey, x.slotKey, x.rarity)}<span><b>${mainV(x)}</b><small>${sn(x.mainStatKey)}, +${x.level}</small><small>${esc(meta.A[x.setKey].n)}</small></span><ul>${subs(x)}<li class="rvl"><span>Roll value</span><span>${rv(x)}%</span></li></ul>${wear(x.location)}</button>` : `<button class="pz" data-ed="w:${esc(x.id)}">${wico(x.key)}<span><b class="wn">${esc(meta.W[x.key].n)}</b><small>Lv. ${x.level}, R${x.refinement}</small></span>${(z => z ? `<ul><li><span>ATK</span><span>${f(z[0])}</span></li>${z[1] ? `<li class="${/crit/.test(z[1]) ? 'hot' : ''}"><span>${sn(z[1])}</span><span>${z[2]}</span></li>` : ''}</ul>` : '')(wstat(x))}${wear(x.location)}</button>`).join('') || '<p>Nothing matches those filters.</p>'}</div>
  ${l.length > iv.n ? `<button class="b" data-im="1" style="margin-top:18px">Show more, ${l.length - iv.n} left</button>` : ''}`;
}
function openEd(kind, id) {
  const x = id && (kind === 'a' ? acc.artifacts : acc.weapons).find(q => q.id === id); if (id && !x) return;
  ed = { kind, id: id || '', err: '', v: x ? C.clone(x) : kind === 'a' ? { setKey: iv.set || 'GladiatorsFinale', slotKey: iv.slot || 'flower', rarity: 5, level: 20, mainStatKey: MAINS[iv.slot || 'flower'][0], location: '', substats: [] } : { key: Object.keys(meta.W).find(k => meta.W[k].w === (iv.type || 'sword') && meta.W[k].r === 5), level: 90, refinement: 1, location: '' } }; if (kind === 'a') while (ed.v.substats.length < 4) ed.v.substats.push({ key: '', value: '' });
  drawForm(); if (!$('ed').open) $('ed').showModal();
}
function drawForm() {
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
  $('ed').close(); changed(nu ? 'Added.' : 'Saved.');
}
const snap = () => past = JSON.stringify([acc.artifacts, acc.weapons, acc.characters]);
function place(art, x, to) {                 // whoever wore something in that slot takes the old piece, as in the game
  const l = art ? acc.artifacts : acc.weapons, was = x.location; if (to && to !== was) { const o = l.find(q => q !== x && q.location === to && (!art || q.slotKey === x.slotKey)); if (o) o.location = was || ''; } x.location = to;
}
function changed(t) {                        // keep the old teams on screen, but say they may be out of date
  if (busy) endJob(); if (pool) pool.stop(); pool = null; stc.clear(); const s = me(), y = scrollY; if (!my.set('acc', acc)) t = 'This browser is out of space, so that change will be lost when you close the page.';
  if (res) { res.sig = sig(acc); delete res.solo; my.set(rk(), res); } my.del(leaks ? 'res0' : 'res'); if (s) { s.n = [acc.characters.length, acc.weapons.length, acc.artifacts.length]; s.stale = true; keep(); }
  for (const m of T.members) { const c = acc.characters.find(q => q.key === m.key); if (c && (c.constellation !== m.constellation || c.level !== m.level || JSON.stringify(c.talent) !== JSON.stringify(m.talent))) gain(m, () => { m.level = c.level; m.ascension = c.ascension; m.constellation = c.constellation; m.talent = { ...c.talent }; }); const w = acc.weapons.find(q => q.id === m.weapon.id); if (w) m.weapon = { id: w.id, key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement }; m.artifacts = m.artifacts.map(q => { const n = artOf(q.id); return n && n.slotKey === q.slotKey ? C.clone(n) : null; }).filter(Boolean); }
  if (!leaks) leakT(T); update(); drawAll(); if ($('cx').open) drawCx(); scrollTo(0, y); toast(t, past);
}
function toast(t, undo) { clearTimeout(tt); $('toast').innerHTML = `<span>${esc(t)}</span>${undo ? '<button data-iu="1">Undo</button>' : ''}`; $('toast').hidden = false; tt = setTimeout(() => $('toast').hidden = true, 9000); }

const VIEW = ['home', 'stygian', 'teams', 'builder', 'characters', 'inventory', 'account'], DRAW = { home: () => { drawHome(); drawCredits(); }, stygian: () => drawStyg(), teams: () => drawTeams(), builder: () => 0, characters: () => drawChars(), inventory: () => drawInv(), account: () => drawAccount() }, dirty = new Set(VIEW); let page = 'home';
function show() { const h = { dire: 'stygian', upgrades: 'stygian', best: 'teams', team: 'builder' }[location.hash.slice(1)] || location.hash.slice(1), v = VIEW.includes(h) ? h : 'home'; for (const x of VIEW) $('v-' + x).hidden = x !== v; $('cw').hidden = v !== 'home'; page = v; if (meta && acc && dirty.delete(v)) { DRAW[v](); if (busy) long(true); } document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (v === 'stygian' && meta) drawSea(); }
const drawAll = () => { if (!meta) return; VIEW.forEach(v => dirty.add(v)); dirty.delete(page); DRAW[page](); drawBar(); drawStale(); if (busy) long(true); };
function drawBar() { const w = $('who'); w.hidden = slots.length < 2; w.innerHTML = slots.map(s => `<option value="${s.id}"${s.id === on ? ' selected' : ''}>${esc(s.name)}</option>`).join(''); $('lk').setAttribute('aria-checked', leaks); }

// a new constellation or set bonus starts switched on
const gain = (m, fn) => { const was = new Set(C.buffsFor(m, meta).map(x => x.p)), keep = C.clone(m.conditional); fn(); C.allOn(m, meta, true); for (const x of C.buffsFor(m, meta)) if (was.has(x.p)) C.setC(m, x.p, (keep[x.p.split('.')[0]] || {})[x.p.split('.')[1]]); };
const clamp = (v, a, b, d) => Number.isFinite(v = parseFloat(v)) ? Math.min(b, Math.max(a, v)) : d;
const asc = l => l > 80 ? 6 : l > 70 ? 5 : l > 60 ? 4 : l > 50 ? 3 : l > 40 ? 2 : l > 20 ? 1 : 0;
const fresh = k => { const m = C.member(k, acc, meta); m.rotation = C.starter(m, meta); C.allOn(m, meta); m.offField = T.active !== k; return m; };
const b0 = v => document.querySelector(`[data-who="${v}"],[data-more="${v}"]`);
function look(b) { if (!b) return; b.focus({ preventScroll: true }); if (b.getAttribute('aria-expanded') !== 'true') return; const s = b.closest('article').querySelector('.sheet,.opt'), t = s && s.getBoundingClientRect().top; if (s && t > innerHeight * .6) scrollBy({ top: t - innerHeight * .35, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
const refocus = id => { if (id && $(id)) $(id).focus({ preventScroll: true }); };
document.addEventListener('toggle', e => { const i = e.target.id; if (i === 'dt-k' && e.target.open && !$('kqm').innerHTML) kqFill(); if (i === 'dt-b' && e.target.open) setTimeout(idle, 0); if (i === 'dt-b') ui.b = e.target.open; else if (i === 'dt-r') ui.r = e.target.open; else if (i === 'dt-h' && ui.h !== e.target.open) { ui.h = e.target.open; if (ui.h) { const y = scrollY; update(); scrollTo(0, y); } } }, true);
const dropAt = e => $('v-account').hidden ? null : e.target.closest && (e.target.closest('.ac') || $('dz')), lit = x => document.querySelectorAll('.drop,.ac').forEach(d => d.classList.toggle('on', d === x));
document.addEventListener('dragover', e => { e.preventDefault(); lit(dropAt(e)); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) lit(null); });
document.addEventListener('drop', e => { e.preventDefault(); const at = dropAt(e); lit(null); if (e.dataTransfer.files.length) take(e.dataTransfer.files, at && at.dataset.acc); });
document.addEventListener('input', e => { if (e.target.id === 'pks') drawPk(); if (e.target.id === 'cq') { cf.q = e.target.value; cf.n = 24; drawCharList(); } if (e.target.id === 'ivq') { iv.q = e.target.value; iv.n = 48; drawInv(); const q = $('ivq'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } if (e.target.id === 'eff') e.target.parentNode.firstChild.textContent = `Execution ${e.target.value}%`; });
document.addEventListener('change', e => {
  const t = e.target, id = t.id, v = t.value; if (!T) return;
  if (t.type === 'file') { const l = [...t.files]; t.value = ''; return void take(l, t.dataset.into); }
  if (/^iv(set|main|sub|who|sort|star)$/.test(id)) { iv[id.slice(2)] = v; iv.n = 48; drawInv(); refocus(id); return; }
  if (id === 'cq' || id === 'ivq') return; if (id === 'cs') { cf.sort = v; return drawCharList(); } if (id === 'cxl') return tweak(c => { c.level = Math.round(clamp(v, 1, 100, 90)); c.ascension = asc(c.level); });
  if ($('ed').contains(t)) { const e2 = ed.v, n = +id.slice(2); if (id === 'emain') e2.mainStatKey = v; else if (id === 'elv') e2.level = Math.round(clamp(v, ed.kind === 'a' ? 0 : 1, ed.kind === 'a' ? e2.rarity * 4 : 90, 0)); else if (id === 'erar') { e2.rarity = +v; e2.level = Math.min(e2.level, e2.rarity * 4); } else if (id === 'eref') e2.refinement = +v; else if (id === 'eloc') e2.location = v; else if (id.startsWith('ek')) e2.substats[n].key = v; else if (id.startsWith('ev')) { e2.substats[n].value = v; return; } ed.err = ''; drawForm(); refocus(id); return; }
  if (id === 'who') return swap(v); if (t.dataset.nm) { const s = slots.find(x => x.id === t.dataset.nm); if (s) { s.name = v.trim().slice(0, 24) || s.name; keep(); drawAccount(); drawBar(); } return; }
  if (id === 'eff') { S.eff = +v; return seek(); } if (id === 'sus') { S.sustain = t.checked; return seek(); }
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
  if (e.target === $('pk')) return $('pk').close(); if (e.target === $('ed')) return $('ed').close(); if (e.target === $('cx')) return $('cx').close(); const go = e.target.closest('[data-go]'); if (go) { S.v = go.dataset.go; S.diff = 'dire'; store.set('khemia.set', S); drawStyg(); return; }
  const b = e.target.closest('button'); if (!b || !T) return; const d = b.dataset, y = scrollY, stay = () => scrollTo(0, y);
  if (b.id === 'pkx') return $('pk').close();
  if (b.id === 'lk') return setLeaks(!leaks);
  if (d.solo) { ui.solo = !ui.solo; store.set('khemia.solo', ui.solo); for (const k in ui.who) if (k[0] === 't') delete ui.who[k]; if (ui.solo && !res.solo && !busy) { if ((me() || {}).stale) analyze(); else job('Finding five separate teams', async ok => { await solo(ok); my.set(rk(), res); drawAll(); }); } drawTeams(); return stay(); }
  if (d.cx) return openCx(d.cx); if (d.cc) return $('cx').close(); if (d.nc) return pick('nc'); if (d.cm) { cf.n += 48; drawCharList(); return stay(); }
  if (d.cf) { const [k, v] = d.cf.split(':'); cf[k] = cf[k] === v ? '' : v; cf.n = 24; drawChars(); return stay(); }
  if (d.cn) return tweak(c => { const n = +d.cn; c.constellation = c.constellation === n ? n - 1 : n; }); if (d.tl) { const [t, n] = d.tl.split(':'); return tweak(c => { c.talent[t] = clamp(c.talent[t] + +n, 1, 10, 1); }); }
  if (d.cd) { const k = cx; snap(); const l = locOf(k); acc.characters = acc.characters.filter(c => c.key !== k); if (!acc.characters.some(c => locOf(c.key) === l)) for (const z of [...acc.weapons, ...acc.artifacts]) if (z.location === l) z.location = ''; $('cx').close(); changed(`${short(k)} removed.`); return; }
  if (d.nk) { $('pk').close(); snap(); acc.characters.push({ key: d.nk, level: 90, ascension: 6, constellation: 0, talent: { auto: 9, skill: 9, burst: 9 } }); changed(`${short(d.nk)} added.`); return openCx(d.nk); }
  if (d.eq) return pick('eq', d.eq); if (d.q !== undefined) { $('pk').close(); const w = pk.x === 'w', l = w ? acc.weapons : acc.artifacts, to = locOf(cx); snap(); if (d.q) place(!w, l.find(z => z.id === d.q), to); else { const o = l.find(z => z.location === to && z.slotKey === pk.x); if (o) o.location = ''; } return changed('Saved.'); }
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
  if (d.v) { S.v = d.v; seek(); return; } if (d.sx) { const l = seasons(), i = l.findIndex(s => s.v === S.v) + +d.sx; if (l[i]) { S.v = l[i].v; seek(); } return; } if (d.diff) { S.diff = d.diff; return seek(); }
  if (d.who) { const [i, k] = d.who.split(':'); ui.who[i] = ui.who[i] === k ? '' : k; if (ui.more[i] === 'gear') ui.more[i] = ''; i[0] === 'f' ? drawStyg() : drawTeams(); stay(); return look(b0(d.who)); }
  if (d.more) { const [i, k] = d.more.split(':'); ui.more[i] = ui.more[i] === k ? '' : k; drawStyg(); stay(); return look(b0(d.more)); }
  if (d.inc) { const c = ui.inc[d.inc] || 0; ui.inc[d.inc] = c === 0 ? 1 : c === 1 ? -1 : 0; drawTeams(); return stay(); }
  if (d.sw) { swap(d.sw); location.hash = '#stygian'; return; } if (d.dl) return send(d.dl); if (d.rm || d.rmno) { ui.rm = d.rm || ''; drawAccount(); return stay(); } if (d.rm2) { drop(d.rm2); return stay(); }
  if (d.an) return void analyze(); if (b.id === 'replan') { replan(); return drawStyg(); }
  if (b.id === 'optc') { if (pool) pool.stop(); pool = null; endJob(); $('msg').textContent = 'Stopped.'; return drawAll(); }
  if (d.gt) return void openKeys(d.gt.split(',')); if (d.tkq) { ui.tkq = ui.tkq === +d.tkq ? -1 : +d.tkq; return drawTeams(); } if (d.top) return toBuilder((ui.solo && res.solo || res.top)[+d.top]);
  if (d.use) { const q = SE().bosses[+d.use]; return toBuilder(plan0().P[+d.use], { enemyLevel: args().level, ...(args().beta ? {} : { live: 1 }), ...Object.fromEntries(Object.entries(q.res).map(([x, v]) => [x + '_enemyRes_', v])) }); }
  if (d.slot) return pick('char', +d.slot); if (d.pick) return pick(d.pick === 'w' ? 'w' : 'a', d.pick); if (d.sel) { sel = +d.sel; open = -1; update(); return stay(); }
  if (d.optm) return void optimizeNow([M().key]); if (b.id === 'optall') return void optimizeNow();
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
$('sname').addEventListener('keydown', e => { if (e.key === 'Enter') $('sok').click(); });

/* ---------- account file ---------- */
const num = (x, d) => Number.isFinite(+x) ? +x : d;
function compact(d) {                      // Inventory Kamera and Genshin Optimizer both write the GOOD format
  const L = k => Array.isArray(d[k]) ? d[k] : []; if (!L('characters').length || !L('artifacts').length || !L('weapons').length) throw new Error(!L('characters').length && (L('artifacts').length || L('weapons').length) ? 'chars' : 'no data');
  const miss = new Set(), key = k => meta.C[k] ? k : k === 'Traveler' ? 'TravelerAnemo' : k, loc = l => { l = l || ''; return l.startsWith('Traveler') ? 'Traveler' : l; }, ids = {}, id = (x, p, i) => { let q = p + (x.id === undefined || x.id === null || x.id === 0 ? 'n' + i : x.id); if (typeof x.id === 'string' && x.id) q = x.id; while (ids[q]) q += 'b'; ids[q] = 1; return q; };
  const chars = L('characters').map(c => ({ ...c, key: key(c.key) })).filter(c => meta.C[c.key] || (miss.add(c.key), false)), seen = new Set();
  const out = { characters: chars.filter(c => !seen.has(c.key) && seen.add(c.key)).map(c => { const t = c.talent || {}, level = num(c.level, 1); return { key: c.key, level, ascension: num(c.ascension, asc(level)), constellation: num(c.constellation, 0), talent: { auto: Math.min(10, num(t.auto, 1)), skill: Math.min(10, num(t.skill, 1)), burst: Math.min(10, num(t.burst, 1)) } }; }),
    weapons: L('weapons').filter(w => meta.W[w.key] || (miss.add(w.key), false)).map((w, i) => ({ id: id(w, 'w', i), key: w.key, level: num(w.level, 1), ascension: num(w.ascension, asc(num(w.level, 1))), refinement: num(w.refinement, 1), location: loc(w.location) })),
    artifacts: L('artifacts').filter(a => meta.A[a.setKey] || (miss.add(a.setKey), false)).filter(a => a.mainStatKey && C.SLOTS.includes(a.slotKey)).map((a, i) => ({ id: id(a, 'a', i), setKey: a.setKey, rarity: num(a.rarity, 5), level: num(a.level, 0), slotKey: a.slotKey, mainStatKey: a.mainStatKey, location: loc(a.location), substats: (a.substats || []).filter(s => s && s.key && num(s.value, 0) > 0).map(s => ({ key: s.key, value: +s.value })) })),
    teamchars: L('teamchars').map(t => ({ id: t.id, key: t.key, conditional: t.conditional, bonusStats: t.bonusStats, reaction: t.reaction, infusionAura: t.infusionAura, customMultiTargets: t.customMultiTargets })),
    teams: L('teams').map(t => ({ name: t.name, enemy: t.enemyOverride || {}, conditional: t.conditional || {}, ids: (t.loadoutData || []).map(l => l ? l.teamCharId : null) })) };
  if (!out.characters.length) throw new Error('no data'); return { out, miss: [...miss].filter(Boolean) };
}
const useRes = r => { if (r && r.v === 10 && r.sig === sig(acc)) { if (!res) res = C.clone(r); else for (const k in r.st) res.st[k] ??= r.st[k]; } };
my.del = k => store.del(`khemia.${on}.${k}`);
const has0 = () => acc.characters.length > 0, best1 = () => Roles.mains(acc)[0] || (acc.characters[0] || { key: 'Xiao' }).key, GET = 'https://github.com/Andrewthe13th/Inventory_Kamera/releases/latest';
const EMPTY = () => ({ characters: [], weapons: [], artifacts: [], teams: [], teamchars: [] });
const sum = a => ({ n: [a.characters.length, a.weapons.length, a.artifacts.length], top: [...Roles.mains(a), ...a.characters.slice().sort((x, y) => y.level - x.level).map(c => c.key)].filter((k, i, l) => l.indexOf(k) === i).slice(0, 7) });
function face0() { const s = me(); if (s && res && res.found.length) { s.top = [...res.found.map(x => x.main), ...s.top].filter((k, i, l) => l.indexOf(k) === i).slice(0, 7); keep(); } }   // the card shows their strongest characters
const guess = n => { const m = n.replace(/\.(json|txt)$/i, '').replace(/ ?\(\d+\)$/, '').match(/^(.+?)_\d{4}-\d\d-\d\d_/); return m ? m[1].trim().slice(0, 24) : ''; };
function swap(id) {                          // open one account and put the other away
  if (pool) pool.stop(); pool = null; if (busy) endJob(); res = null; stc.clear(); hist = []; erNow = {}; Object.assign(ui, { who: {}, more: {}, inc: {}, rm: '' }); first = false; sel = 0; open = -1; $('msg').textContent = '';
  on = id; keep(); acc = my.get('acc') || EMPTY(); skipped = (me() || {}).miss || []; saved = (my.get('saved') || []).map(s => { if (!s.team || s.team.rv === 10) return s; const team = renew(s.team); try { return { ...s, team, dps: C.run(team, E).dps }; } catch (e) { return { ...s, team }; } }); useRes(my.get(rk())); if (leaks) useRes(shipped); if (res) face0();
  const t = renew(my.get('cur')), own = l => (l || []).filter(k => acc.characters.some(c => c.key === k)); first = !t && !res;
  T = t && t.members && t.members.length && t.members.every(m => meta.C[m.key]) ? t : res && !t ? teamOf(res.top[0].keys, gearOf(res.top[0])) : teamOf(t && own(t.ks).length ? own(t.ks) : [best1()]);
  makePresets(); drawPicker(); update(); drawAll(); show(); if (has0()) { if (!res) analyze(); else if (!plan0()) me().stale ? analyze() : replan(); } drawStyg(); drawHome();
}
async function take(list, into) {            // one file or several, each into its own account
  const L = [...list], bad = [], got = [];
  for (const f of L) {
    let d, x; try { d = JSON.parse((await f.text()).replace(/^\uFEFF/, '')); x = compact(d); } catch (e) { bad.push(`${f.name}: ${e.message === 'chars' ? 'it has no characters. In Inventory Kamera, turn on characters, weapons and artifacts, then scan again.' : 'this isn\'t an account file. See "Where to find your file" below.'}`); continue; }
    const nm = (d.khemia && String(d.khemia.name || '').slice(0, 24)) || guess(f.name); let s = into && L.length === 1 ? slots.find(q => q.id === into) : nm && slots.find(q => q.name.toLowerCase() === nm.toLowerCase()), neu = !s;
    if (neu) { if (slots.length >= MAX) { bad.push(`${f.name}: you already have ${MAX} accounts. Delete one first.`); continue; } let n = slots.length + 1; while (slots.some(q => q.name === 'Account ' + n)) n++; s = { id: 'a' + Date.now().toString(36) + slots.length, name: nm || 'Account ' + n }; }
    if (!store.set(`khemia.${s.id}.acc`, x.out)) { store.del(neu ? `khemia.${s.id}.acc` : ''); bad.push(`${f.name}: this browser is out of space. Delete an account you don't use.`); continue; }
    Object.assign(s, sum(x.out), { when: Date.now(), miss: x.miss, stale: false }); if (neu) slots.push(s);
    const c = store.get(`khemia.${s.id}.cur`); if (c && c.members) store.set(`khemia.${s.id}.cur`, { ks: [c.active, ...c.members.map(m => m.key).filter(k => k !== c.active)] });
    if (d.khemia && Array.isArray(d.khemia.saved) && !store.get(`khemia.${s.id}.saved`)) store.set(`khemia.${s.id}.saved`, d.khemia.saved.filter(q => q && q.team && Array.isArray(q.team.members) && q.team.members.length && q.team.members.every(m => m && meta.C[m.key] && m.weapon && meta.W[m.weapon.key] && Array.isArray(m.artifacts) && m.artifacts.every(z => meta.A[z.setKey]))).map(q => ({ name: String(q.name), dps: +q.dps || 0, team: q.team })));
    got.push(s);
  }
  if (got.length) swap(got[0].id);
  location.hash = bad.length || got.length > 1 ? '#account' : '#stygian'; show(); const m = $('impt'); m.className = bad.length ? 'bad' : ''; m.textContent = [got.length > 1 ? `${got.length} accounts loaded.` : '', ...bad].filter(Boolean).join(' '); if (bad.length || got.length > 1) m.scrollIntoView({ block: 'center' });
}
function drop(id) { for (const p of PARTS) store.del(`khemia.${id}.${p}`); slots = slots.filter(s => s.id !== id); ui.rm = ''; if (id === on) swap(slots[0] ? slots[0].id : ''); else { keep(); drawAccount(); } }
function send(id) {                          // a file Khemia and other GOOD tools can read
  const s = slots.find(q => q.id === id), a = store.get(`khemia.${id}.acc`); if (!a) return; const d = new Date(), z = n => String(n).padStart(2, '0');
  const o = { format: 'GOOD', version: 2, source: 'Khemia', characters: a.characters, weapons: a.weapons.map(w => ({ ...w, lock: false })), artifacts: a.artifacts.map(x => ({ ...x, lock: false })), teamchars: a.teamchars, teams: a.teams.map(t => ({ name: t.name, enemyOverride: t.enemy, conditional: t.conditional, loadoutData: t.ids.map(i => i ? { teamCharId: i } : null) })), khemia: { name: s.name, saved: store.get(`khemia.${id}.saved`) || [] } };
  const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); l.download = `${s.name.replace(/[^\p{L}\p{N} _-]/gu, '') || 'account'}_${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}.json`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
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
addEventListener('hashchange', () => { for (const q of ['pk', 'ed', 'cx']) if ($(q).open) $(q).close(); $('msg').textContent = ''; show(); scrollTo(0, 0); }); show();
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ T, sel }));
hot && hot.ready ? hot.ready(start) : start((hot && hot.data) || {});
}
