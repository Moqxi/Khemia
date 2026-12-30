// Team logic shared by the page: presets, buff defaults, the Xiao timeline and the Pingmo guest.
(function (root) {
const SLOTS = ['flower', 'plume', 'sands', 'goblet', 'circlet'];
const DEF_WEAPON = { sword: 'DullBlade', claymore: 'WasterGreatsword', polearm: 'BeginnersProtector', bow: 'HuntersBow', catalyst: 'ApprenticesNotes' };
const clone = o => JSON.parse(JSON.stringify(o));
// buffs that "All on" leaves alone: low-HP states, off-field-only states, and states that exclude a better one
const SKIP = /(RecklessCinnabar|c4BelowHP|underHP|Xiao\.offField|BelowHP|c6Pneuma)/;

const setCount = arts => arts.reduce((o, a) => (o[a.setKey] = (o[a.setKey] || 0) + 1, o), {});
function buffsFor(m, meta) {           // toggles that belong to this member's kit, weapon and sets
  const out = [], c = meta.C[m.key];
  for (const x of c.c) {
    const k = /^constellation(\d)/.exec(x.f);
    if (k && +k[1] > m.constellation) continue;
    if (/^C(\d):/.test(x.n) && +/^C(\d)/.exec(x.n)[1] > m.constellation) continue;
    out.push({ ...x, g: 'kit' });
  }
  for (const x of (meta.W[m.weapon.key] || { c: [] }).c) out.push({ ...x, g: 'weapon' });
  const n = setCount(m.artifacts);
  for (const k in n) for (const x of meta.A[k].c) if (n[k] >= x.s) out.push({ ...x, g: 'set' });
  return out;
}
const getC = (m, p) => { const [a, b] = p.split('.'); return (m.conditional[a] || {})[b]; };
function setC(m, p, v) { const [a, b] = p.split('.'); (m.conditional[a] ??= {}); if (v === undefined || v === '') delete m.conditional[a][b]; else m.conditional[a][b] = v; }
function allOn(m, meta, onlyEmpty) {
  const el = meta.C[m.key].e;
  for (const x of buffsFor(m, meta)) {
    if (SKIP.test(x.p) || (onlyEmpty && getC(m, x.p) !== undefined)) continue;
    if (x.p === 'Xianyun.v74shred') continue;
    const o = x.o.map(q => q[0]);
    setC(m, x.p, o[o.length - 1]);
  }
}
function member(key, acc, meta, over = {}) {
  const c = acc.characters.find(x => x.key === key) || { key, level: 90, ascension: 6, constellation: 0, talent: { auto: 9, skill: 9, burst: 9 } };
  const loc = key.startsWith('Traveler') ? 'Traveler' : key;
  const w = acc.weapons.find(x => x.location === loc && meta.W[x.key] && meta.W[x.key].w === meta.C[key].w);
  const arts = acc.artifacts.filter(a => a.location === loc);
  return { key, level: c.level, ascension: c.ascension, constellation: c.constellation, talent: { ...c.talent },
    weapon: w ? { id: w.id, key: w.key, level: w.level, ascension: w.ascension, refinement: w.refinement } : { key: DEF_WEAPON[meta.C[key].w], level: 70, ascension: 4, refinement: 1 },
    artifacts: clone(arts), conditional: {}, bonusStats: {}, rotation: [], ...over };
}
const hit = (path, weight, x = {}) => ({ path: path.split('.'), weight, bonusStats: {}, ...x });

// Xiao: 2E Q 10 high plunges on the public clip's timing (1.185 s per plunge)
function xiaoRotation(o = {}) {
  const N = o.plunges ?? 10, coll = o.collision ?? 0.5, R = [], X = p => 'Xiao:Xiao.' + p;
  const fan = v => 'Furina:Furina.burstFanfare=' + (v + (o.fan || 0));   // Fanfare builds up; without C1 it starts 100 lower
  const pre = [fan(250), X('inBurst'), X('a1BurstStack'), X('v74c2'), 'Xianyun:Xianyun.v74shred'];
  R.push(hit('skill.press', 1, { note: 'E 1', off: [...pre, X('a4SkillStack')] }));
  R.push(hit('skill.press', 1, { note: 'E 2', off: [...pre, X('a4SkillStack') + '=1', 'Faruzan:Faruzan.a4Active'] }));
  const lno = [2, 3, 4, 3, 4], a1 = [0, 3], c2 = [1, 2];
  for (let i = 0; i < N; i++) {
    const t = 9.6 + 1.185 * i, off = [];
    if (i < 4) off.push(fan([300, 300, 350, 350][i]));
    if (i < 5) off.push('Xiao:LongNightsOath.stacks=' + lno[i]);
    if (i < 2) off.push(X('a1BurstStack') + '=' + a1[i], X('v74c2') + '=' + c2[i]);
    if (i === 0) off.push('Xianyun:Xianyun.v74shred');
    if (t > 17.6) off.push(X('v74c1'));
    if (t > 18.95) off.push('Xianyun:Xianyun.c2AfterSkill');
    if (i >= 8) off.push('Xianyun:Xianyun.a4HasStacks');
    if (coll) R.push(hit('plunging.dmg', coll, { note: 'Plunge ' + (i + 1) + ' falling hit', off: [...off, 'Faruzan:Faruzan.a4Active'] }));
    R.push(hit('plunging.high', 1, { note: 'Plunge ' + (i + 1), off }));
    if (i < 3) R.push(hit('passive3.feather', 1, { note: 'Plunge ' + (i + 1) + ' Feathered Fight', off: [...off, 'Faruzan:Faruzan.a4Active'] }));
  }
  if (o.stellar) R.push(hit('reaction.stellarswirl', 10, { note: 'Stellar Swirl triggers' }), hit('reaction.stellarswirl_vortex1', 2.5, { note: 'Vortex Lv. 1' }), hit('reaction.stellarswirl_vortex2', 2.5, { note: 'Vortex Lv. 2' }));
  return R;
}
const SUPPORT = {
  Faruzan: [['burst.dmg', 1], ['skill.vortexDmg', 6]],
  Furina: [['skill.bubbleDmg', 1], ['burst.skillDmg', 1], ['skill.usherDmg', 6], ['skill.chevalDmg', 12], ['skill.crabDmg', 4]],
  Xianyun: [['skill.trailDmg', 1], ['skill.firstLeapDmg', 1], ['burst.instantDmg', 1], ['burst.coordinatedDmg', 8]],
  Odette: [['skill.skillDmg', 1], ['skill.codaDotDmg', 4], ['skill.codaStellarswirlDmg', 1], ['constellation1.stellarswirl_dmg', 1], ['skill.plumeDmg', 5], ['skill.plumeStellarswirlDmg', 5], ['skill.wingDmg', 5], ['skill.wingStellarswirlDmg', 5]],
};
function starter(m, meta) {            // a first rotation when none is saved
  if (SUPPORT[m.key]) return SUPPORT[m.key].filter(([p]) => !p.startsWith('constellation1') || m.constellation >= 1).map(([p, w]) => hit(p, w));
  const f = meta.C[m.key].f, a = f.find(x => x[0] === 'skill'), b = f.find(x => x[0] === 'burst');
  return [a, b].filter(Boolean).map(x => hit(x[0] + '.' + x[1], 1));
}
// hits that were renamed in newer Genshin Optimizer versions
const RENAMED = { 'skill.crownStellarconductDmg': 'skill.crownScDmg', 'burst.crownBurstStellarconductDmg': 'burst.crownAddlScDmg', 'burst.triumphStellarconductDmg': 'burst.triumphScDmg', 'burst.loveDmg': 'burst.newWorldDmg', 'burst.evernightStellarconductDmg': 'burst.evernightScDmg',
  'skill.spear0StellarconductDmg': 'skill.spearSc0', 'skill.spear1Dmg': 'skill.spear1', 'skill.spear1StellarconductDmg': 'skill.spearSc1', 'skill.spear2StellarconductDmg': 'skill.spearSc2', 'burst.doom1Dmg': 'burst.doomDmg', 'burst.doom1StellarconductDmg': 'burst.doomSc0', 'burst.doom2StellarconductDmg': 'burst.doomSc1' };
const rename = p => (RENAMED[p.join('.')] || p.join('.')).split('.');
function fromTargets(mt) {
  return mt.targets.filter(t => t.path[0] !== 'custom').map(t => ({ path: rename(t.path), weight: t.weight, bonusStats: t.bonusStats || {}, reaction: t.reaction, infusionAura: t.infusionAura, note: (t.description || '').replace(/\s*\n\s*/g, ', ').slice(0, 80) }));
}
function savedTeam(t, acc, meta) {
  const tcs = t.ids.map(i => acc.teamchars.find(x => x.id === i)).filter(x => x && meta.C[x.key]);
  const members = tcs.map((tc, i) => {
    const m = member(tc.key, acc, meta, { conditional: clone(tc.conditional || {}), bonusStats: { ...(tc.bonusStats || {}) }, reaction: tc.reaction, infusionAura: tc.infusionAura });
    const had = Object.keys(m.conditional).length;
    const mts = (tc.customMultiTargets || []).filter(x => x.targets.length);
    m.rotations = mts.map(x => ({ name: x.name.split('\n')[0].slice(0, 70), hits: fromTargets(x) }));
    m.rotation = clone(m.rotations.length ? ((i > 0 && m.rotations.find(x => /sub/i.test(x.name))) || m.rotations[m.rotations.length - 1]).hits : starter(m, meta));
    m.offField = i > 0;
    if (!had) allOn(m, meta, true);
    return m;
  });
  return { name: t.name, duration: 20, active: members[0].key, enemy: clone(t.enemy), conditional: clone(t.conditional || {}), members };
}
function xiaoTeam(name, mates, acc, meta, o = {}) {
  const T = { name, duration: o.duration ?? 20.57, active: 'Xiao', enemy: { enemyLevel: 100 }, conditional: {}, members: [] };
  const free = acc.artifacts.find(a => a.mainStatKey === 'anemo_dmg_' && a.setKey === 'LongNightsOath' && a.location === 'Traveler');
  for (const k of ['Xiao', ...mates.filter(x => x !== 'Pingmo')]) {
    const m = member(k, acc, meta);
    m.offField = k !== 'Xiao';
    if (k === 'Xiao') { m.constellation = o.con ?? m.constellation; if (free) m.artifacts = m.artifacts.filter(a => a.slotKey !== 'goblet').concat(clone(free)); m.rotation = xiaoRotation({ ...o, stellar: mates.includes('Odette') }); }
    else m.rotation = starter(m, meta);
    allOn(m, meta);
    if (k === 'Xiao') m.conditional.Xiao.v74 = mates.includes('Xianyun') || mates.includes('Pingmo') ? 'on' : '';
    if (k === 'Xianyun') { m.conditional.Xianyun.v74shred = 'anemo'; m.conditional.Xianyun.a1Stacks = '2'; }
    if (k === 'Furina') m.conditional.Furina.burstFanfare = m.constellation ? '400' : '300';
    if (k === 'Odette') { m.conditional.Odette.a0StellarRadiance = 'ss'; }
    if (k === 'Iansan') m.conditional.Iansan.burstNs = '42';
    T.members.push(m);
  }
  const E = { Faruzan: 'Q', Furina: 'E Q', Iansan: 'E Q', Nicole: 'E', Odette: 'E E', Pingmo: 'E Q', Bennett: 'Q', Durin: 'E Q', Xianyun: 'E Q' };
  const nm = meta.C, order = ['Faruzan', ...mates.filter(x => x !== 'Faruzan' && x !== 'Xianyun'), 'Xianyun'].filter(x => mates.includes(x));
  T.note = order.map(k => (nm[k] ? nm[k].n : k) + ' ' + (E[k] || 'E Q')).join(' > ') + ' > Xiao 2E Q, 10 high plunges';
  if (mates.includes('Pingmo')) T.guest = { key: 'Pingmo', on: true, atk: 2824, cr: 55, cd: 150, set: 'NoblesseOblige' };
  return T;
}
// Pingmo is not in Genshin Optimizer yet, so she joins as buffs plus an estimate of her own damage
function guestStats(g) {
  const cap = Math.min(g.atk, 2500), all = Math.min(40, 1.6 * g.atk / 100) + (g.set === 'EmpyreanSojourn' ? 30 : 0);
  const ele = Object.fromEntries(['anemo', 'geo', 'electro', 'hydro', 'pyro', 'cryo', 'dendro'].map(e => [e + '_dmg_', all]));
  const dmg = (45.9 * g.atk + 18 * .876 * cap) * (1 + Math.min(.4, .00016 * g.atk) + (g.set === 'EmpyreanSojourn' ? .55 : .1)) * (1 + Math.min(1, g.cr / 100) * g.cd / 100) * (190 / 390) * .9 * 1.3;
  return { ele, enlightened: { atk_: 30 + (g.set === 'NoblesseOblige' ? 8 : 0), plunging_dmgInc: 1.313 * cap, normal_dmgInc: 1.313 * cap, charged_dmgInc: 1.313 * cap }, dmg };
}
const add = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
function withGuest(T, g = T.guest && T.guest.on ? guestStats(T.guest) : null) { return { ...T, members: T.members.map(m => {
    if (!g) return m;
    let b = add(m.bonusStats, g.ele);
    if (['Xiao', 'Xianyun'].includes(m.key)) b = add(b, g.enlightened);
    return { ...m, bonusStats: b };
  }) }; }
function run(T, engine) {
  const g = T.guest && T.guest.on ? guestStats(T.guest) : null, team = withGuest(T, g);
  const res = engine.calc(team), d = Math.max(1, +T.duration || 20);
  const rows = res.map(r => ({ ...r, dps: r.total / d }));
  if (g) rows.push({ key: 'Pingmo', guest: true, total: g.dmg, dps: g.dmg / d, hits: [], stats: {} });
  const total = rows.reduce((s, r) => s + r.total, 0);
  rows.forEach(r => r.share = total ? r.total / total : 0);
  return { rows, total, dps: total / d, duration: d };
}
root.Core = { withGuest, fromTargets, SLOTS, clone, buffsFor, getC, setC, allOn, member, hit, xiaoRotation, starter, savedTeam, xiaoTeam, guestStats, run, setCount, DEF_WEAPON };
})(typeof window === 'undefined' ? globalThis : window);
