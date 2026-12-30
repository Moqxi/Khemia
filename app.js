{
const $ = i => document.getElementById(i), C = window.Core, E = window.GOEngine, Roles = window.Roles, Solver = window.Solver, B = window.Bosses, P0 = window.PICS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const f = x => Math.round(x || 0).toLocaleString('en-US'), p1 = x => (100 * (x || 0)).toFixed(1) + '%';
const EC = { pyro: '#ff7a4d', hydro: '#4aa8ff', anemo: '#5fdcb4', electro: '#b98cff', dendro: '#9bd447', cryo: '#9fe3f5', geo: '#f0b93c' };
const SN = { hp: 'HP', hp_: 'HP%', atk: 'ATK', atk_: 'ATK%', def: 'DEF', def_: 'DEF%', eleMas: 'EM', enerRech_: 'Energy Recharge', critRate_: 'CRIT Rate', critDMG_: 'CRIT DMG', heal_: 'Healing', all_dmg_: 'All DMG', normal_dmg_: 'Normal DMG', charged_dmg_: 'Charged DMG', plunging_dmg_: 'Plunge DMG', skill_dmg_: 'Skill DMG', burst_dmg_: 'Burst DMG', plunging_dmgInc: 'Plunge flat DMG', all_dmgInc: 'Flat DMG', enemyDefRed_: 'Enemy DEF reduction' };
for (const e in EC) { const n = e[0].toUpperCase() + e.slice(1); SN[e + '_dmg_'] = n + ' DMG'; SN[e + '_enemyRes_'] = 'Enemy ' + n + ' RES'; }
SN.physical_dmg_ = 'Physical DMG';
const sn = k => SN[k] || k.replace(/_/g, ' ');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
let meta, acc, T, R, sel = 0, open = -1, hist = [], saved = store.get('gtc.saved'), presets = [], res = null, shipped = null, pool = null, busy = null, erNow = {}, skipped = [], boxed = !!window.claude || window !== window.top, pics = !boxed;
const ui = { who: {}, more: {}, inc: {}, b: 0, r: 0 }, nameOf = k => k === 'Pingmo' ? 'Pingmo' : meta.C[k] ? meta.C[k].n : k, short = k => nameOf(k).replace('Yumemizuki ', '').replace('Kaedehara ', '').replace('Raiden ', '').replace('Kuki ', '').replace('Traveler (', '').replace(/^(Cryo|Pyro|Anemo|Geo|Electro|Dendro|Hydro)\)$/, '$1 Traveler'), locOf = k => k.startsWith('Traveler') ? 'Traveler' : k;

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
  const set = v => { const was = pics; pics = v; document.body.classList.toggle('text', !v); $('tx').hidden = v; $('tx').firstElementChild.textContent = boxed ? 'This is the text-only view, because Claude blocks Genshin\'s pictures. Download khemia-v6.html and open it in your browser to see every portrait, weapon, artifact and boss.' : 'Genshin\'s pictures didn\'t load. Check your connection, then reload the page.'; if (was !== v && meta) { update(); drawAll(); } };
  set(pics); const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => set(true); i.onerror = () => { const j = new Image(); j.referrerPolicy = 'no-referrer'; j.onload = () => set(true); j.onerror = () => set(false); j.src = NK + 'UI_AvatarIcon_Xiao.png'; }; i.src = LU + 'avataricon/UI_AvatarIcon_Xiao.webp';
}

/* ---------- season and settings ---------- */
const today = new Date().toISOString().slice(0, 10), live = B.SEASONS.find(s => s.from <= today && today < s.to) || B.SEASONS[B.SEASONS.length - 1];
let S = { v: live.v, diff: 'dire', eff: 90, sustain: false, ...(store.get('khemia.set') || {}) }; if (!B.SEASONS.some(s => s.v === S.v)) S.v = live.v;
const SE = () => B.SEASONS.find(s => s.v === S.v), hpOf = b => S.diff === 'dire' ? b.hp : b.hpF, args = () => ({ bosses: SE().bosses.map(b => ({ m: b.m, hp: hpOf(b), res: b.res })), eff: S.eff / 100, limit: 120, level: S.diff === 'dire' ? 110 : 105, beta: parseFloat(S.v) >= 7.4, sustain: S.sustain, keep: 10 }), key = () => [S.v, S.diff, S.eff, S.sustain ? 1 : 0].join('|'), plan0 = () => res && res.st[key()];
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/* ---------- background work ---------- */
const sig = a => { let h = 7; const s = JSON.stringify([a.characters.map(c => [c.key, c.level, c.constellation, c.talent.auto, c.talent.skill, c.talent.burst]), a.weapons.map(w => [w.key, w.level, w.refinement, w.location]), a.artifacts.map(x => [x.id, x.level, x.location, x.substats.map(q => q.value)])]); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return h; };
const artOf = i => acc.artifacts.find(a => a.id === i), unpackB = b => b && Object.fromEntries(Object.entries(b).map(([k, x]) => [k, { weapon: x.w, artifacts: x.a.map(artOf).filter(Boolean) }]));
function makePool(build) {                 // damage runs in workers; if the browser blocks them it runs here, more slowly
  const n = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), W = [], wait = []; let id = 0, inited = false, BD = build; const cb = {};
  const pump = () => { while (wait.length) { const w = W.find(x => !x.job); if (!w) return; const j = wait.shift(); w.job = j; cb[j.id] = { j, w }; w.w.postMessage({ id: j.id, type: j.type, a: j.a }); } };
  const local = async () => { while (wait.length) { await new Promise(r => setTimeout(r, 20)); if (!inited) { window.Jobs('init', { acc, meta, build: BD }); inited = true; } const j = wait.shift(); if (!j) return; try { j.ok(window.Jobs(j.type, j.a, j.step)); } catch (e) { j.no(e); } } };
  const spawn = () => { const x = { w: new Worker(window.KWORK || 'worker.js'), job: 1 }; x.w.onmessage = e => { const d = e.data; if (d.id === 0) { if (x.job === 1) x.job = null; return pump(); } const q = cb[d.id]; if (!q) return; if (d.p !== undefined) return q.j.step && q.j.step(d.p); delete cb[d.id]; x.job = null; d.err ? q.j.no(Error(d.err)) : q.j.ok(d.ok); pump(); }; x.w.onerror = () => { if (x.job === 1) { W.splice(W.indexOf(x), 1); if (!W.length) local(); } else if (x.job) { x.job.no(Error('worker')); x.job = null; pump(); } }; x.w.postMessage({ id: 0, type: 'init', a: { acc, meta, build: BD } }); W.push(x); };
  try { for (let i = 0; i < n; i++) spawn(); } catch { }
  return { run: (type, a, step) => new Promise((ok, no) => { wait.push({ id: ++id, type, a, step, ok, no }); W.length ? pump() : local(); }), builds: b => { BD = b; inited = false; W.forEach(x => x.w.postMessage({ id: 0, type: 'init', a: { acc, meta, build: BD } })); }, stop: () => { W.forEach(x => x.w.terminate()); wait.length = 0; } };
}
const say = (t, p) => { if (!busy) return; if (p !== undefined) busy.p = p; $('optt').textContent = t; $('optb').style.width = 100 * (busy.p || 0) + '%'; };
const long = v => document.querySelectorAll('[data-long]').forEach(b => b.disabled = v);
async function job(what, fn) {
  if (busy) return; busy = { what }; const me = busy; $('opts').hidden = false; $('msg').textContent = ''; long(true); say(what, 0); let good = false;
  try { pool ??= makePool(res && unpackB(res.build)); await fn(() => { if (busy !== me) throw Error('stop'); }); good = true; } catch (e) { if (busy === me) { console.error(e); $('msg').textContent = 'Something went wrong while calculating. Try again, and if it repeats, load your file again.'; } }
  if (busy === me) endJob(); return good;
}
function endJob() { busy = null; $('opts').hidden = true; long(false); }
const each = async (l, fn, tell) => { let n = 0; const part = {}, up = () => tell((n + Object.values(part).reduce((a, b) => a + b, 0)) / l.length, n); return Promise.all(l.map((x, i) => fn(x, p => { part[i] = p; if (busy) up(); }).then(r => { delete part[i]; n++; if (busy) up(); return r; }))); };
function analyze() {
  return job('Starting', async ok => {
    const M = Roles.mains(acc), U = Roles.sups(acc); if (!M.length) { $('msg').textContent = 'No built on-field character found. The search needs at least one at level 80 with their main talent at 6.'; return; }
    const bl = [...M.map(k => [k, true]), ...U.filter(k => !M.includes(k)).map(k => [k, false])], BD = {};
    (await each(bl, ([key, main], st) => pool.run('build', { key, main }, st), (p, n) => say(`Finding everyone's best gear, ${n} of ${bl.length}`, .14 * p))).forEach((b, i) => { if (b) BD[bl[i][0]] = b; }); ok(); pool.builds(BD);
    const found = (await each(M, (k, st) => pool.run('scan', { main: k, o: {} }, st), (p, n) => say(`Scoring every team, ${n} of ${M.length} characters done`, .14 + .5 * p))).filter(x => x.teams.length).sort((a, b) => b.teams[0].dps - a.teams[0].dps); ok();
    const top = (await each(found.slice(0, 8), x => pool.run('gear', { keys: x.teams[0].keys }), p => say('Sharing gear inside the best teams', .64 + .06 * p))).map((g, i) => g && { ...g, src: found[i].src }).filter(Boolean).sort((a, b) => b.dps - a.dps).slice(0, 5); ok();
    res = { v: 4, sig: sig(acc), when: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), count: found.reduce((s, x) => s + x.count, 0), build: Object.fromEntries(Object.entries(BD).map(([k, x]) => [k, { w: x.weapon, a: x.artifacts.map(a => a.id) }])), found, top, st: {} };
    if (first) { first = false; load(teamOf(res.top[0].keys, gearOf(res.top[0]))); } await plan(ok, .7); store.set('khemia.res', res); drawAll();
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
const replan = () => job('Planning', async ok => { await plan(ok); store.set('khemia.res', res); drawAll(); });
const seek = () => { ui.who = {}; ui.more = {}; store.set('khemia.set', S); if (res && !plan0() && (!busy || busy.what === 'Planning')) { if (busy) { pool && pool.stop(); pool = null; endJob(); } replan(); } drawStyg(); };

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
const gearOf = g => Object.fromEntries(Object.entries(g.gear).map(([k, x]) => [k, { weapon: x.w, artifacts: x.a.map(artOf).filter(Boolean) }]));
const movesOf = (k, w, arts) => { const q = acc.weapons.find(x => x.id === w.id); return [q && q.location !== locOf(k) ? 1 : 0, ...arts.map(a => a.location !== locOf(k) ? 1 : 0)]; };
const stc = new Map(); function statsOf(g, k, en) { const id = g.keys.join() + k + (en || ''); if (!stc.has(id)) { try { const t = teamOf(g.keys, gearOf(g)); C.run(t, E).rows.forEach(r => stc.set(g.keys.join() + r.key + (en || ''), r.stats)); } catch (e) { stc.set(id, {}); } } return stc.get(id) || {}; }
const mainV = a => { const v = E.mainStat(a.mainStatKey, a.rarity, Math.min(a.level, a.rarity * 4)); return a.mainStatKey.endsWith('_') ? (100 * v).toFixed(1) + '%' : f(v); }, val = s => s.key.endsWith('_') ? s.value + '%' : s.value, SLN = { flower: 'Flower', plume: 'Feather', sands: 'Sands', goblet: 'Goblet', circlet: 'Circlet' };
const stat = (n, v, i) => `<div>${si(i)}<dt>${n}</dt><dd>${v}</dd></div>`, sts = s => `<dl class="sts">${stat('ATK', f(s.atk), 'atk_base')}${stat('CRIT Rate', p1(s.critRate_), 'critrate')}${stat('CRIT DMG', p1(s.critDMG_), 'critdmg')}${stat('Energy Recharge', p1(s.enerRech_), 'er')}${stat('Elemental Mastery', f(s.eleMas), 'em')}${stat('HP', f(s.hp), 'hp_base')}</dl>`;
const tal = (k, c) => pics ? `<div class="tal">${['auto', 'skill', 'burst'].map(t => `<span title="${{ auto: 'Normal Attack', skill: 'Skill', burst: 'Burst' }[t]}">${im('skills', tico(k, t))}<i>${c.talent[t]}</i></span>`).join('')}</div>` : `<span>Talents ${c.talent.auto} / ${c.talent.skill} / ${c.talent.burst}</span>`;
function pieces(k, w, arts, edit) {
  const tag = edit ? 'button' : 'div', at = (x) => edit ? ` data-pick="${x}"` : '', mv = l => !edit && l !== undefined && l !== locOf(k) ? `<span class="mv">${from(l)}</span>` : '', wo = acc.weapons.find(x => x.id === w.id);
  return `<div class="pcs"><${tag} class="pz"${at('w')}>${wico(w.key)}<span><b>${esc(meta.W[w.key].n)}</b><small>Lv. ${w.level}, R${w.refinement}</small>${wo ? mv(wo.location) : ''}</span></${tag}>${C.SLOTS.map(sl => { const a = arts.find(x => x.slotKey === sl); return a ? `<${tag} class="pz"${at(sl)}>${aico(a.setKey, sl, a.rarity)}<span><b>${mainV(a)}</b><small>${sn(a.mainStatKey)}</small><small>${esc(meta.A[a.setKey].n)}</small>${mv(a.location)}</span><ul>${a.substats.map(s => `<li class="${/crit/.test(s.key) ? 'hot' : ''}"><span>${sn(s.key).replace('Energy Recharge', 'ER')}</span><span>${val(s)}</span></li>`).join('')}</ul></${tag}>` : `<${tag} class="pz"${at(sl)}><small>No ${SLN[sl].toLowerCase()}</small></${tag}>`; }).join('')}</div>`;
}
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
  $('sea').innerHTML = B.SEASONS.map(s => { const now = s === live, fut = s.from > today, on = s.v === S.v; return `<button data-v="${s.v}" title="${esc(s.bosses.map(b => B.M[b.m].t).join(', '))}" aria-pressed="${on}" class="${now ? 'live' : fut ? 'fut' : ''}">${s.v}<i>${pics ? im('leyline', 'UI_Img_LeyLineChallenge_' + s.bosses[0].ic) : ''}</i>${on ? `<span>${now ? `Live until ${day(s.to)}` : fut ? `Starts ${day(s.from)}` : `${day(s.from)} to ${day(s.to)}`}</span>` : now ? '<span>Live</span>' : ''}</button>`; }).join('');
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
    <div class="more"><button data-more="${id}:gear" aria-expanded="${mo === 'gear'}">${mo === 'gear' ? 'Close team gear' : 'All four builds'}</button>${u.need > 1 ? `<button data-more="${id}:up" aria-expanded="${mo === 'up'}">All upgrades</button>` : ''}<button data-more="${id}:alt" aria-expanded="${mo === 'alt'}">Other teams</button><button data-use="${i}">Open in Builder</button>${m.slug ? `<a href="https://www.stygian.moe/clears?boss=${m.slug}&difficulty=Dire" target="_blank" rel="noopener">Real Dire clears</a>` : ''}</div>` : `<div class="dim" style="padding:30px 0">${busy ? 'Working on it…' : p && p.none ? 'No team here can break this shield.' : ''}</div>`}</div>
    ${g && mo === 'gear' ? `<div class="sheets" style="grid-column:1/-1">${g.keys.map(k => sheet(g, k)).join('')}</div>` : g && ui.who[id] ? sheet(g, ui.who[id]) : ''}${p && mo === 'alt' ? `<div class="opt"><div><h4>Other teams for this boss</h4>${p.alt[i].map(([ks, t]) => `<button class="ln" data-gt="${ks.join()}" data-long="1" style="width:100%;text-align:left">${four(ks)}<span style="padding-left:8px">${ks.map(k => esc(short(k))).join(', ')}</span><b class="${cls(t)}">${sec(t)}</b></button>`).join('')}</div></div>` : ''}${u && mo === 'up' ? `<div class="opt">${u.steps.length ? `<div><h4>With resin only: ${dayT(u.resin || 0)}, down to ${sec(u.t)}</h4>${u.steps.map(line).join('')}</div>` : ''}${u.wishes.length ? `<div><h4>With wishes</h4>${u.wishes.map(line).join('')}</div>` : ''}</div>` : ''}</div></article>`; }).join('');
  if (busy) long(true);
}

/* ---------- Teams ---------- */
function drawTeams() {
  const v = $('v-teams'); if (!res) { v.innerHTML = '<h2>Teams</h2><p style="margin-bottom:16px">Load your account first and your best teams show up here.</p><a class="b go" href="#account" style="text-decoration:none">Load your account</a>'; return; }
  const all = res.found.flatMap(x => x.teams), n = {}; all.forEach(t => t.keys.forEach(k => n[k] = (n[k] || 0) + 1)); const ks = Object.keys(n).sort((a, b) => n[b] - n[a]), yes = Object.keys(ui.inc).filter(k => ui.inc[k] > 0), no = Object.keys(ui.inc).filter(k => ui.inc[k] < 0);
  const l = all.filter(t => yes.every(k => t.keys.includes(k)) && !no.some(k => t.keys.includes(k))).sort((a, b) => b.dps - a.dps).slice(0, 12);
  v.innerHTML = `<h2>Your five strongest teams</h2><p class="dim">Picked from ${f(res.count)} teams on your account.</p>${res.top.map((g, i) => `<article class="tm"><div class="tmh"><b>${f(g.dps)}</b><span>team DPS${g.keys[0] === 'Xiao' ? ', with his 7.4 buffs' : ''}</span><button class="b" data-top="${i}">Open in Builder</button></div>${party(g, 't' + i)}${ui.who['t' + i] ? sheet(g, ui.who['t' + i]) : ''}</article>`).join('')}
  <h3>Find a team</h3><p class="dim">Tap someone to include them, tap again to leave them out.</p><div class="wall">${ks.map(k => `<button data-inc="${k}" class="${ui.inc[k] > 0 ? 'yes' : ui.inc[k] < 0 ? 'nah' : ''}" title="${esc(nameOf(k))}" aria-label="${esc(nameOf(k))}${ui.inc[k] > 0 ? ', included' : ui.inc[k] < 0 ? ', left out' : ''}">${pics ? face(k) : esc(short(k))}</button>`).join('')}</div>
  ${l.map(t => `<button class="ln" data-gt="${t.keys.join()}" data-long="1" style="width:100%;text-align:left">${four(t.keys)}<span style="padding-left:8px">${t.keys.map(k => esc(short(k))).join(', ')}</span><b>${f(t.dps)}</b></button>`).join('') || '<p>No team fits those picks.</p>'}`;
  if (busy) long(true);
}

/* ---------- Builder ---------- */
function makePresets() {
  const x = (n, m, o) => [n, () => C.xiaoTeam(n, m, acc, meta, o)], has = k => acc.characters.some(c => c.key === k);
  const X = [];
  if (has('Xiao')) for (const con of [1, 2]) for (const [n, m] of [['Furina, Faruzan', ['Xianyun', 'Furina', 'Faruzan']], ['Pingmo, Faruzan', ['Xianyun', 'Faruzan', 'Pingmo']], ['Iansan, Faruzan', ['Xianyun', 'Faruzan', 'Iansan']], ['Odette, Faruzan', ['Xianyun', 'Odette', 'Faruzan']]]) X.push(x(`C${con} Xiao, Xianyun, ${n}`, m, { con }));
  const S = acc.teams.filter(t => t.ids.some(Boolean)).map(t => { const ks = t.ids.map(i => acc.teamchars.find(c => c.id === i)).filter(c => c && meta.C[c.key]).map(c => nameOf(c.key)); return [ks.join(', '), () => { const q = C.savedTeam(t, acc, meta); q.name = ks.join(', '); return q; }]; }).filter(s => s[0]);
  presets = [['Xiao on the 7.4 beta', X], ['Your saved teams', S]];
}
function drawPicker() { $('team').innerHTML = `<option value="">Load a team</option>` + (saved.length ? `<optgroup label="Saved here">${saved.map((s, i) => `<option value="s${i}">${esc(s.name)}</option>`).join('')}</optgroup>` : '') + presets.map(([g, l], a) => l.length ? `<optgroup label="${g}">${l.map(([n], b) => `<option value="p${a}.${b}">${esc(n)}</option>`).join('')}</optgroup>` : '').join(''); }
const push = () => { hist.push(JSON.stringify(T)); if (hist.length > 60) hist.shift(); };
function edit(fn) { push(); fn(); update(); }
function load(t) { if (T) push(); T = t; sel = 0; open = -1; erNow = {}; update(); drawPicker(); }
function teamOf(keys, gear, enemy) {         // tested rotation when there is one, otherwise a simple start
  let t = keys.length && Roles.build(keys, acc, meta, enemy, gear, { loose: 1 });
  if (t) { t.note = Roles.SRC[Roles.MAIN[keys[0]].src] + (keys.length === 4 && !Roles.ok(keys, meta) ? ". These four don't set off the reactions this rotation counts on" : ''); return t; }
  t = { name: keys.map(nameOf).join(', '), duration: 20, active: keys[0], enemy: enemy || { enemyLevel: 100 }, conditional: {}, members: [], note: 'No tested rotation for this team yet, so set the hits under Rotation' };
  t.members = keys.map((k, i) => { const m = C.member(k, acc, meta); if (gear && gear[k]) Object.assign(m, gear[k]); m.rotation = C.starter(m, meta); C.allOn(m, meta); m.offField = i > 0; return m; }); return t;
}
const order = () => [T.active, ...T.members.map(m => m.key).filter(k => k !== T.active)];
function update() {
  try { R = C.run(T, E); } catch (e) { console.error(e); R = null; } if (sel >= T.members.length) sel = 0;
  $('dps').textContent = R ? f(R.dps) : 'Error'; const rr = Object.entries(T.enemy).filter(([k, v]) => k.endsWith('Res_') && v !== 10); $('dl').innerHTML = R ? `team DPS over a ${R.duration}s rotation, against a level ${T.enemy.enemyLevel ?? 100} enemy with ${rr.length ? rr[0][1] + '% ' + rr[0][0][0].toUpperCase() + rr[0][0].slice(1).split('_')[0] : '10%'} RES.<br><span class="dim">${esc(T.note || 'Your own rotation')}.</span>` : 'Press Undo to go back.';
  const ks = order(); $('slots').innerHTML = [0, 1, 2, 3].map(i => { const g = T.guest && T.guest.on && !ks[i] && i === ks.length; if (g) { const q = R && R.rows[R.rows.length - 1]; return `<div class="slot"><div class="pc" style="--e:${EC.hydro}"><strong>Pingmo</strong><small>7.4 beta, estimated</small><span class="sh2"><span>${f(q && q.dps)}</span></span></div></div>`; } if (!ks[i]) return `<button class="empty" data-slot="${i}">Add a character</button>`;
    const j = T.members.findIndex(m => m.key === ks[i]), m = T.members[j], q = R && R.rows.find(r => r.key === ks[i]); return `<div class="slot"><button class="chg" data-slot="${i}">Swap</button>${card(ks[i], { m, w: m.weapon, arts: m.artifacts, attr: `data-sel="${j}"`, on: j === sel, extra: `<span class="sh2"><span>${f(q && q.dps)}</span><span>${q ? Math.round(100 * q.share) : 0}%</span></span><span class="bar"><i style="width:${q ? 100 * q.share : 0}%"></i></span>` })}</div>`; }).join('');
  $('panel').innerHTML = memPanel(T.members[sel], R && R.rows.find(r => r.key === T.members[sel].key)); $('tpan').innerHTML = teamPanel();
  $('cl').innerHTML = saved.length ? `<h3>Saved teams</h3>${saved.map((s, i) => `<div class="ln">${four(s.team.members.map(m => m.key))}<button data-load="${i}" style="text-align:left;padding-left:8px;min-height:44px;font-weight:700">${esc(s.name)}</button><span style="display:flex;gap:14px;align-items:center"><b>${f(s.dps)}</b><button data-del="${i}" style="min-height:44px;text-decoration:underline">Remove</button></span></div>`).join('')}` : '';
  store.set('gtc.cur', T); if (busy) long(true);
}
function memPanel(m, r) {
  const c = meta.C[m.key], s = r ? r.stats : {}, BF = C.buffsFor(m, meta), hits = c.f.map(x => [x[0] + '.' + x[1], (({ skill: 'Skill: ', burst: 'Burst: ', reaction: 'Reaction: ' })[x[0]] || (/^const/.test(x[0]) ? 'C' + x[0].slice(-1) + ': ' : '')) + x[2]]), fold = ui;
  return shell(m.key, 'Tap a piece to swap it', m, s, `${pieces(m.key, m.weapon, m.artifacts, 1)}
  <div class="acts" style="align-items:end"><div class="nb" style="flex:1 1 420px">${nums('lv', 'Level', m.level, 1, 100)}${nums('con', 'Constellation', m.constellation, 0, 6)}${nums('ta', 'Normal', m.talent.auto, 1, 10)}${nums('ts', 'Skill', m.talent.skill, 1, 10)}${nums('tb', 'Burst', m.talent.burst, 1, 10)}${nums('rf', 'Refinement', m.weapon.refinement, 1, 5)}</div>${nums('oer', 'Least ER %', erNow[m.key] ?? Solver.erOf(m.key, m.key === T.active), 0, 400).replace('<label>', '<label style="width:104px">')}<button class="b go" data-optm="1" data-long="1">Best gear for ${esc(short(m.key))}</button></div>
  <details id="dt-b"${fold.b ? ' open' : ''}><summary>Buffs, ${BF.filter(x => C.getC(m, x.p)).length} of ${BF.length} on</summary><div class="two"><div><div class="acts"><button class="b" data-allon="1">All on</button><button class="b" data-alloff="1">All off</button></div>${BF.map(x => buffRow(x, C.getC(m, x.p), 'b')).join('')}</div><div><p>Extra stats, for food or buffs that aren't listed.</p>${Object.entries(m.bonusStats).map(([k, v]) => `<div class="bf"><span>${esc(sn(k))} ${v}${k.endsWith('_') ? '%' : ''}</span><button data-bx="${esc(k)}" style="text-decoration:underline;min-height:44px">Remove</button></div>`).join('')}<div class="acts"><select id="bk" style="flex:1 1 160px;width:auto" aria-label="Stat">${opts(STATS())}</select><input id="bv" type="number" style="width:100px" aria-label="Amount"><button class="b" data-badd="1">Add</button></div></div></div></details>
  <details id="dt-r"${fold.r ? ' open' : ''}><summary>Rotation, ${m.rotation.length} kinds of hit</summary><p>How many times each hit lands in one rotation. Damage is the average with CRIT.</p>
  <div class="acts">${(m.rotations || []).length ? `<select id="rots" style="flex:1 1 240px;width:auto" aria-label="Load a rotation"><option value="">Load one of your rotations…</option>${opts(m.rotations.map((x, i) => [i, x.name]))}</select>` : ''}${m.key === 'Xiao' ? '<button class="b" data-x74=".5">7.4 rotation, half the falling hits</button><button class="b" data-x74="1">7.4 rotation, every falling hit</button>' : ''}<button class="b" data-start="1">Starter hits</button><button class="b" data-clr="1">Clear</button></div>
  ${m.rotation.map((h, i) => { const q = r && r.hits[i], id = h.path.join('.'), nm = (hits.find(x => x[0] === id) || [])[1]; return `<div class="h"><span>${esc(h.note || nm || id)}${h.note && nm ? `<small>${esc(nm)}</small>` : ''}${q && q.bad ? '<small class="bad">Not in this engine version. Choose another hit.</small>' : ''}${h.reaction ? ` <span class="tag">${esc(h.reaction)}</span>` : ''}${h.off && h.off.length ? ' <span class="tag">timed buffs</span>' : ''}</span><input type="number" id="w${i}" value="${+(+h.weight).toFixed(3)}" min="0" step="any" aria-label="Times"><i>${f(q && q.v)}</i><b>${f(q && q.v * h.weight)}</b><button data-op="${i}" aria-expanded="${open === i}" aria-label="Edit hit">…</button><button data-dh="${i}" aria-label="Remove hit">×</button>
  ${open === i ? `<div class="x"><label>Hit<select id="hp">${opts(hits, id)}</select></label><label>Reaction<select id="hr">${opts([['', 'None'], ['vaporize', 'Vaporize'], ['melt', 'Melt'], ['spread', 'Spread'], ['aggravate', 'Aggravate']], h.reaction || '')}</select></label><label>Buff on this hit only<select id="hk">${opts(STATS())}</select></label><label>Amount<input type="number" id="hv"></label><button data-hadd="${i}">Add buff</button>${Object.entries(h.bonusStats || {}).map(([k, v]) => `<button data-hx="${esc(k)}">${esc(sn(k))} ${v}${k.endsWith('_') ? '%' : ''} ×</button>`).join('')}</div>` : ''}</div>`; }).join('') || '<p class="dim">No hits yet, so this character adds only buffs.</p>'}
  <div class="acts"><select id="nh" style="flex:1 1 260px;width:auto" aria-label="Hit to add">${opts(hits)}</select><button class="b" data-addh="1">Add hit</button></div></details>`);
}
function teamPanel() {
  const g = T.guest || {}, canG = g.on || T.members.length < 4;
  return `<div class="two"><div><h4 style="margin:0 0 8px">Fight</h4><div class="g">${nums('dur', 'Rotation length (s)', T.duration, 1, 200, .01)}${nums('elv', 'Enemy level', T.enemy.enemyLevel ?? 100, 1, 200)}${nums('res', 'Enemy RES %', T.enemy.anemo_enemyRes_ ?? 10, -100, 90)}</div>
    <h4>Rotation note on the card</h4><input id="note" value="${esc(T.note || '')}" style="width:100%" aria-label="Rotation note">
  <h4>Resonance buffs</h4>${meta.R.map(x => buffRow(x, ((T.conditional.resonance || {})[x.p.split('.')[1]]), 'r')).join('')}</div>
  <div><h4 style="margin:0 0 8px">Pingmo (7.4 beta)</h4><p class="dim">She isn't in Genshin Optimizer yet, so she joins as buffs plus an estimate of her own damage. Her 30% ATK and flat damage reach Xiao and Xianyun only.</p>${canG ? '' : '<p class="bad">Remove one character first to make room.</p>'}
  <label class="bf">Use Pingmo as a teammate<input type="checkbox" id="gon"${g.on ? ' checked' : ''}${canG ? '' : ' disabled'}></label>
  ${g.on ? `<div class="g" style="margin-top:12px">${nums('gatk', 'ATK in combat', g.atk, 500, 6000)}${nums('gcr', 'CRIT Rate %', g.cr, 0, 100)}${nums('gcd', 'CRIT DMG %', g.cd, 50, 400)}</div><h4>Artifact set</h4><select id="gset" aria-label="Pingmo artifact set">${opts([['NoblesseOblige', 'Noblesse Oblige 4'], ['EmpyreanSojourn', 'Empyrean Sojourn 4 (30% elemental DMG)']], g.set)}</select>` : ''}</div></div>`;
}
const buffRow = (x, v, t) => { const id = t + ':' + x.p; return `<label class="bf"><span>${esc(x.n)}${x.h && x.h !== x.n ? `<small>${esc(x.h)}</small>` : ''}</span>${x.o.length === 1 ? `<input type="checkbox" id="${esc(id)}" data-on="${esc(x.o[0][0])}"${v ? ' checked' : ''}>` : `<select id="${esc(id)}"><option value="">Off</option>${opts(x.o.map(([k, n]) => [k, n || k]), v)}</select>`}</label>`; };
const M = () => T.members[sel];
function toBuilder(g, en) { const t = teamOf(g.keys, gearOf(g), en); t.note += ', in the gear Khemia chose'; delete t.sustain; load(t); location.hash = '#builder'; scrollTo(0, 0); }
const openKeys = keys => job('Sharing the gear out', async ok => { const g = await pool.run('gear', { keys }); ok(); if (g) toBuilder(g); });
function optimizeNow(list) {
  if (!acc.artifacts.length) { $('msg').textContent = 'Load your account first, so Khemia knows which artifacts and weapons you have.'; scrollTo(0, 0); return; }
  return job('Trying your weapons and artifacts', async ok => {
    const before = R.dps, keys = T.members.map(m => m.key), BT = C.withGuest(T), gear = Object.fromEntries(T.members.map(m => [m.key, { weapon: m.weapon, artifacts: m.artifacts }])), part = list && list.length < keys.length;
    const g = await pool.run('gear', { keys, o: { base: C.clone({ ...BT, guest: null }), gear, only: part ? list : undefined, er: erNow, passes: part ? 1 : 2 } }); ok(); if (!g) return;
    push(); const c = Roles.ctx([T.active, ...keys.filter(k => k !== T.active)], meta);
    for (const m of T.members) { const x = g.gear[m.key], keep = C.buffsFor(m, meta).filter(q => q.g === 'kit').map(q => [q.p, C.getC(m, q.p)]); m.weapon = x.w; m.artifacts = x.a.map(artOf).filter(Boolean); Roles.condition(m, { ...c, live: T.live }, meta, null); for (const [p, v] of keep) C.setC(m, p, v); }
    update(); if (!R || R.dps < before * 1.0005) { const er = R && R.dps < before; T = JSON.parse(hist.pop()); update(); $('msg').textContent = er ? 'What they wear now deals more, but someone is under their Energy Recharge target. Lower "Least ER" to accept that.' : 'They already wear the best gear I can find on your account.'; } else $('msg').textContent = `Team DPS went from ${f(before)} to ${f(R.dps)}. Undo puts the old gear back.`;
  });
}

/* ---------- pick lists ---------- */
let pk = null, first = false; const EL = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo'];
function pick(kind, x) { pk = { kind, x, el: '' }; $('pks').value = ''; $('pks').parentNode.querySelector('.els').hidden = kind !== 'char'; $('pks').placeholder = kind === 'a' ? 'Set or stat' : 'Name'; $('pkh').textContent = kind === 'char' ? 'Choose a character' : kind === 'w' ? 'Choose a weapon' : 'Choose a ' + SLN[x].toLowerCase(); drawPk(); if (!$('pk').open) $('pk').showModal(); if (matchMedia('(pointer:fine)').matches) $('pks').focus(); $('pkl').scrollTop = 0; }
function drawPk() {
  const q = $('pks').value.trim().toLowerCase(), L = $('pkl'), m = M(); L.className = pk.kind === 'char' ? '' : 'wide';
  $('pke').innerHTML = EL.map(e => `<button data-el="${e}" aria-pressed="${pk.el === e}" aria-label="${e}">${elem(e) || e[0].toUpperCase() + e.slice(1)}</button>`).join('');
  if (pk.kind === 'char') { const own = new Set(acc.characters.map(c => c.key)), lv = k => (acc.characters.find(c => c.key === k) || { level: 0 }).level; L.innerHTML = (pk.x ? `<button class="po" data-ch="">${pics ? '<span class="face"></span>' : ''}Empty</button>` : '') + Object.keys(meta.C).filter(k => (!pk.el || meta.C[k].e === pk.el) && nameOf(k).toLowerCase().includes(q)).sort((a, b) => lv(b) - lv(a) || nameOf(a).localeCompare(nameOf(b))).map(k => `<button class="po ${own.has(k) ? '' : 'no'}" data-ch="${k}">${face(k)}${esc(short(k))}</button>`).join(''); return; }
  const tile = (at, ic, b, sm, li, loc) => `<button class="ln" ${at} style="text-align:left;border-top:0">${ic}<span>${b}<small>${sm}</small>${li ? `<small style="color:var(--cream)">${li}</small>` : ''}${loc !== undefined ? `<small>${loc ? 'On ' + esc(meta.C[loc] ? short(loc) : loc) : 'In your bag'}</small>` : ''}</span><b></b></button>`;
  if (pk.kind === 'w') { const ty = meta.C[m.key].w, own = acc.weapons.filter(w => meta.W[w.key].w === ty && meta.W[w.key].n.toLowerCase().includes(q)).sort((a, b) => b.level - a.level || meta.W[b.key].r - meta.W[a.key].r), have = new Set(own.map(w => w.key)); L.innerHTML = own.map(w => tile(`data-w="${w.id}"`, wico(w.key), esc(meta.W[w.key].n), `Lv. ${w.level}, R${w.refinement}`, '', w.location)).join('') + Object.keys(meta.W).filter(k => meta.W[k].w === ty && meta.W[k].r > 3 && !have.has(k) && meta.W[k].n.toLowerCase().includes(q)).sort((a, b) => meta.W[b].r - meta.W[a].r || meta.W[a].n.localeCompare(meta.W[b].n)).map(k => tile(`data-wt="${k}"`, wico(k), esc(meta.W[k].n), 'Not owned, try it at Lv. 90')).join(''); return; }
  L.innerHTML = acc.artifacts.filter(a => a.slotKey === pk.x && (meta.A[a.setKey].n + ' ' + sn(a.mainStatKey)).toLowerCase().includes(q)).sort((a, b) => (b.setKey === (m.artifacts[0] || {}).setKey) - (a.setKey === (m.artifacts[0] || {}).setKey) || cv(b) - cv(a)).map(a => tile(`data-a="${a.id}"`, aico(a.setKey, a.slotKey, a.rarity), `${mainV(a)} ${sn(a.mainStatKey)}`, esc(meta.A[a.setKey].n), a.substats.map(s => `${sn(s.key).replace('Energy Recharge', 'ER').replace('CRIT Rate', 'CR').replace('CRIT DMG', 'CD')}\u00a0${val(s)}`).join(', '), a.location)).join('') || '<p>No piece matches.</p>';
}

/* ---------- Account ---------- */
function drawAccount() {
  const M1 = Roles.mains(acc), U = Roles.sups(acc), use = new Set([...M1, ...U]);
  $('v-account').innerHTML = `<h2>${has0() ? 'Your account' : 'Load your account'}</h2><p class="dim">${!has0() ? 'You only do this once. Load a new file when your artifacts or characters change.' : `${acc.characters.length} characters, ${acc.weapons.length} weapons and ${acc.artifacts.length} artifacts.${res ? ` Last calculated ${esc(res.when)}.` : ''}`}</p>
  <div class="drop" id="dz"><h3 style="margin:0">Drop your Inventory Kamera file here</h3><p>Genshin Optimizer exports work too. The file stays in this browser, and everything recalculates by itself.</p><label class="b go" style="display:inline-flex;color:var(--slate);font-size:17px;cursor:pointer">Choose a file<input type="file" id="imp" accept=".json,.txt,application/json,text/plain" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0;padding:0"></label><p id="impt" role="status"></p></div>
  <details${has0() ? '' : ' open'}><summary>How to get the file</summary><ol style="max-width:62ch;margin:0 0 18px;padding-left:22px"><li>On your PC, download <a href="${GET}" target="_blank" rel="noopener">Inventory Kamera</a> and unzip it.</li><li>Open Genshin, then run Inventory Kamera with Characters, Weapons and Artifacts turned on.</li><li>When the scan ends, open its export folder and drop the .json file here.</li></ol></details>
  <div${has0() ? '' : ' hidden'}><button class="b" data-an="1" data-long="1">${res ? 'Calculate again' : 'Calculate my teams'}</button>${skipped.length ? `<p class="bad" style="margin-top:12px">Too new for this version, so left out: ${esc(skipped.join(', '))}.</p>` : ''}
  <h3>Your characters</h3><p class="dim">Faded ones are below level 70 or have no tested rotation yet, so the team search skips them.</p><div class="ros">${acc.characters.slice().sort((a, b) => use.has(b.key) - use.has(a.key) || b.level - a.level || nameOf(a.key).localeCompare(nameOf(b.key))).map(c => `<div style="${use.has(c.key) ? '' : 'opacity:.42'}">${face(c.key)}<span>${esc(short(c.key))}</span><span class="dim">${c.level}, C${c.constellation}</span></div>`).join('')}</div></div>`;
}
const VIEW = ['stygian', 'teams', 'builder', 'account'];
function show() { const h = { dire: 'stygian', upgrades: 'stygian', best: 'teams', team: 'builder' }[location.hash.slice(1)] || location.hash.slice(1), v = VIEW.includes(h) ? h : 'stygian'; for (const x of VIEW) $('v-' + x).hidden = x !== v; document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (v === 'stygian' && meta) drawSea(); }
const drawAll = () => { if (!meta) return; drawStyg(); drawTeams(); drawAccount(); if (busy) long(true); };

// a new constellation or set bonus starts switched on
const gain = (m, fn) => { const was = new Set(C.buffsFor(m, meta).map(x => x.p)), keep = C.clone(m.conditional); fn(); C.allOn(m, meta, true); for (const x of C.buffsFor(m, meta)) if (was.has(x.p)) C.setC(m, x.p, (keep[x.p.split('.')[0]] || {})[x.p.split('.')[1]]); };
const clamp = (v, a, b, d) => Number.isFinite(v = parseFloat(v)) ? Math.min(b, Math.max(a, v)) : d;
const asc = l => l > 80 ? 6 : l > 70 ? 5 : l > 60 ? 4 : l > 50 ? 3 : l > 40 ? 2 : l > 20 ? 1 : 0;
const fresh = k => { const m = C.member(k, acc, meta); m.rotation = C.starter(m, meta); C.allOn(m, meta); m.offField = T.active !== k; return m; };
const b0 = v => document.querySelector(`[data-who="${v}"],[data-more="${v}"]`);
function look(b) { if (!b) return; b.focus({ preventScroll: true }); if (b.getAttribute('aria-expanded') !== 'true') return; const s = b.closest('article').querySelector('.sheet,.opt'), t = s && s.getBoundingClientRect().top; if (s && t > innerHeight * .6) scrollBy({ top: t - innerHeight * .35, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
const refocus = id => { if (id && $(id)) $(id).focus({ preventScroll: true }); };
document.addEventListener('toggle', e => { const i = e.target.id; if (i === 'dt-b') ui.b = e.target.open; else if (i === 'dt-r') ui.r = e.target.open; }, true);
document.addEventListener('dragover', e => { if ($('dz')) { e.preventDefault(); $('dz').classList.add('on'); } });
document.addEventListener('dragleave', e => { if ($('dz') && !e.relatedTarget) $('dz').classList.remove('on'); });
document.addEventListener('drop', e => { e.preventDefault(); if ($('dz')) $('dz').classList.remove('on'); if (e.dataTransfer.files[0]) importFile(e.dataTransfer.files[0]); });
document.addEventListener('input', e => { if (e.target.id === 'pks') drawPk(); if (e.target.id === 'eff') e.target.parentNode.firstChild.textContent = `Execution ${e.target.value}%`; });
document.addEventListener('change', e => {
  const t = e.target, id = t.id, v = t.value; if (!T) return;
  if (id === 'imp') return importFile(t.files[0]);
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
  if (e.target === $('pk')) return $('pk').close();
  const b = e.target.closest('button'); if (!b || !T) return; const d = b.dataset, y = scrollY, stay = () => scrollTo(0, y);
  if (b.id === 'pkx') return $('pk').close();
  if (d.el) { pk.el = pk.el === d.el ? '' : d.el; return drawPk(); }
  if (d.ch !== undefined) { $('pk').close(); const ks = order(), i = pk.x, j = ks.indexOf(d.ch); if (d.ch && j >= 0 && j !== i) ks[j] = ks[i]; ks[i] = d.ch; return load(teamOf([...new Set(ks.filter(Boolean))])); }
  if (d.w || d.wt || d.a) { $('pk').close(); const m = M(); edit(() => { if (d.a) gain(m, () => { const a = artOf(d.a); m.artifacts = m.artifacts.filter(x => x.slotKey !== a.slotKey).concat(C.clone(a)); }); else { const w = d.w && acc.weapons.find(x => x.id === d.w); gain(m, () => { m.weapon = w ? { id: w.id, key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement } : { key: d.wt, level: 90, ascension: 6, refinement: 1 }; }); if (C.getC(m, 'StaffOfHoma.RecklessCinnabar')) C.setC(m, 'StaffOfHoma.RecklessCinnabar', ''); } }); return stay(); }
  if (d.v) { S.v = d.v; seek(); return; } if (d.sx) { const i = B.SEASONS.findIndex(s => s.v === S.v) + +d.sx; if (B.SEASONS[i]) { S.v = B.SEASONS[i].v; seek(); } return; } if (d.diff) { S.diff = d.diff; return seek(); }
  if (d.who) { const [i, k] = d.who.split(':'); ui.who[i] = ui.who[i] === k ? '' : k; if (ui.more[i] === 'gear') ui.more[i] = ''; i[0] === 'f' ? drawStyg() : drawTeams(); stay(); return look(b0(d.who)); }
  if (d.more) { const [i, k] = d.more.split(':'); ui.more[i] = ui.more[i] === k ? '' : k; drawStyg(); stay(); return look(b0(d.more)); }
  if (d.inc) { const c = ui.inc[d.inc] || 0; ui.inc[d.inc] = c === 0 ? 1 : c === 1 ? -1 : 0; drawTeams(); return stay(); }
  if (d.an) return void analyze(); if (b.id === 'replan') { replan(); return drawStyg(); }
  if (b.id === 'optc') { if (pool) pool.stop(); pool = null; endJob(); $('msg').textContent = 'Stopped.'; return drawAll(); }
  if (d.gt) return void openKeys(d.gt.split(',')); if (d.top) return toBuilder(res.top[+d.top]);
  if (d.use) { const q = SE().bosses[+d.use]; return toBuilder(plan0().P[+d.use], { enemyLevel: args().level, ...(args().beta ? {} : { live: 1 }), ...Object.fromEntries(Object.entries(q.res).map(([x, v]) => [x + '_enemyRes_', v])) }); }
  if (d.slot) return pick('char', +d.slot); if (d.pick) return pick(d.pick === 'w' ? 'w' : 'a', d.pick); if (d.sel) { sel = +d.sel; open = -1; update(); return stay(); }
  if (d.optm) return void optimizeNow([M().key]); if (b.id === 'optall') return void optimizeNow();
  if (b.id === 'undo') { if (hist.length) { T = JSON.parse(hist.pop()); update(); } return; }
  if (b.id === 'save') { $('nm').hidden = false; $('sname').value = T.name; $('sname').focus(); $('sname').select(); return; } if (b.id === 'sno') { $('nm').hidden = true; return; }
  if (b.id === 'sok') { const n = $('sname').value.trim() || T.name; T.name = n; const s = { name: n, dps: R ? R.dps : 0, team: C.clone(T) }, i = saved.findIndex(x => x.name === n); i < 0 ? saved.push(s) : saved[i] = s; store.set('gtc.saved', saved); $('nm').hidden = true; update(); drawPicker(); return; }
  if (d.load) return load(C.clone(saved[d.load].team)); if (d.del) { saved.splice(+d.del, 1); store.set('gtc.saved', saved); update(); drawPicker(); return; }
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
const useRes = r => { if (r && r.v === 4 && r.sig === sig(acc)) { if (!res) res = C.clone(r); else for (const k in r.st) res.st[k] ??= r.st[k]; } };
const has0 = () => acc.characters.length > 0, best1 = () => Roles.mains(acc)[0] || (acc.characters[0] || { key: 'Xiao' }).key, GET = 'https://github.com/Andrewthe13th/Inventory_Kamera/releases/latest';
async function importFile(file) {
  if (!file) return; const say2 = t => { location.hash = '#account'; show(); $('impt').textContent = t; $('impt').className = 'bad'; };
  let x; try { x = compact(JSON.parse((await file.text()).replace(/^\uFEFF/, ''))); } catch (e) { return say2(e.message === 'chars' ? 'This file has no characters. In Inventory Kamera, turn on Characters, Weapons and Artifacts, scan again, then load the new file.' : 'This file is not an account export. Choose the .json file from Inventory Kamera or Genshin Optimizer.'); }
  acc = x.out; skipped = x.miss; store.set('gtc.acc', acc); if (pool) pool.stop(); pool = null; if (busy) endJob(); res = null; stc.clear(); ui.who = {}; ui.more = {}; ui.inc = {}; useRes(store.get('khemia.res')); useRes(shipped); makePresets(); drawPicker(); { const ks = order().filter(k => acc.characters.some(c => c.key === k)), fresh = !ks.length || !store.get('khemia.any'); store.set('khemia.any', 1); load(teamOf(ks.length ? ks : [best1()])); if (fresh && !res) first = true; } drawAll(); location.hash = '#stygian'; if (!res) analyze(); else if (!plan0()) replan(); drawStyg();
}
async function start(st) {
  try {
    const j = async u => { if (window.KDATA) return window.KDATA[u]; const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); };
    if (!E) throw new Error('engine');
    [meta, acc, shipped] = await Promise.all([j('meta.json'), j('account.json'), j('result.json').catch(() => null)]); acc = store.get('gtc.acc') || acc || { characters: [], weapons: [], artifacts: [], teams: [], teamchars: [] }; useRes(store.get('khemia.res')); useRes(shipped); if (location.hostname === 'localhost') window.__get = () => res;
    if (!saved) saved = []; makePresets(); const t = (st && st.T) || store.get('gtc.cur'); sel = (st && st.sel) || 0;
    T = t && t.members && t.members.length && t.members.every(m => meta.C[m.key]) ? t : teamOf(res ? res.found[0].teams[0].keys : [best1()]);
    update(); drawPicker(); drawAll(); show(); probe();
  } catch (e) { console.error(e); $('stop').innerHTML = '<h2>Khemia could not load. Reload the page to try again.</h2>'; }
}
addEventListener('hashchange', () => { show(); scrollTo(0, 0); }); show();
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ T, sel }));
hot && hot.ready ? hot.ready(start) : start((hot && hot.data) || {});
}
