// Who can do what: rotations, field time and the conditions under which each buff really applies.
(function (root) {
const C = root.Core, h = C.hit;
const PHEC = ['pyro', 'hydro', 'electro', 'cryo'];
const NATLAN = ['Mavuika', 'Mualani', 'Varesa', 'Iansan', 'Xilonen', 'Ororon', 'Kachina', 'Ifa', 'Citlali', 'Chasca', 'Kinich'];
const BOTH = ['Odette', 'Sandrone', 'Anastasya', 'TravelerCryo'], SCON = [...BOTH, 'Mitya', 'Danica'], SSON = [...BOTH, 'Vesna'];   // who turns Superconduct into Stellar-Conduct, and Cryo Swirl into Stellar Swirl
const QUIET = ['Nicole', 'Vodyanitsa'];   // Nicole lands one Pyro hit per rotation, and Vodyanitsa keeps Stellar Swirl going herself, so neither breaks the reaction
const HEX = ['Albedo', 'Durin', 'Fischl', 'Klee', 'Lohen', 'Mona', 'Nicole', 'Prune', 'Razor', 'Sucrose', 'Varka', 'Venti'];
const MOON = ['Aino', 'Columbina', 'Flins', 'Illuga', 'Ineffa', 'Jahoda', 'Lauma', 'Linnea', 'Nefer', 'Zibai'];
const YANG = ['Chongyun', 'Xiao', 'Ganyu', 'Yanfei', 'Keqing', 'HuTao', 'Zhongli', 'Pingmo'], YIN = ['Yelan', 'Shenhe', 'Xianyun', 'Qingping', 'Zhongli', 'Pingmo'];
const ALLHEAL = ['Xianyun', 'Jean', 'Baizhu', 'Escoffier', 'Ifa', 'Linnea', 'Barbara'];   // heal the whole team, not only the one on the field
const YY = /^(Xiao\.v74|Xiao\.v74c1|Xianyun\.v74shred)$/;   // the 7.4 effects that only work under Accord
const accord = keys => keys.some(a => YANG.includes(a) && keys.some(b => b !== a && YIN.includes(b)));
const NAS = ['Arlecchino', 'Alhaitham', 'Wanderer', 'Varka', 'Flins', 'Zibai', 'YumemizukiMizuki', 'Clorinde', 'Skirk'];
const LUNAR = { lc: ['Flins', 'Ineffa', 'Columbina'], lcr: ['Zibai', 'Linnea', 'Columbina'], lb: ['Lauma', 'Nefer', 'Columbina'] };
const HEAL = ['Xianyun', 'Bennett', 'Jean', 'Qiqi', 'Diona', 'Baizhu', 'KukiShinobu', 'Escoffier', 'Chevreuse', 'Alyosha', 'Barbara', 'Iansan', 'Xilonen', 'Linnea', 'Ifa', 'Vodyanitsa'];
const SHIELD = ['Nicole', 'Ineffa', 'Layla', 'Diona', 'Baizhu', 'Kirara', 'Noelle', 'Citlali', 'Danica'];
const L = (s) => s.split(' ').map(x => { const [p, w] = x.split('*'); return h(p, +(w || 1)); });

function ctx(keys, meta, who) {
  const e = keys.map(k => meta.C[k].e), els = new Set(e), n = x => e.filter(y => y === x).length, has = (...a) => a.some(k => keys.includes(k));
  // Stellar reactions only run cleanly when nobody brings Pyro, Hydro or Dendro
  const loud = new Set(keys.filter(k => !QUIET.includes(k)).map(k => meta.C[k].e)), clean = !['pyro', 'hydro', 'dendro'].some(x => loud.has(x)), sc = clean && has(...SCON) && els.has('cryo') && els.has('electro'), ss = clean && !sc && has(...SSON) && els.has('cryo') && els.has('anemo');
  // Radiance: Stellar Glimmer only needs the reaction to happen, whatever else the team does
  const rad = [...(els.has('cryo') && els.has('electro') ? SCON : []), ...(els.has('cryo') && els.has('anemo') ? SSON : [])].filter((k, i, l) => keys.includes(k) && l.indexOf(k) === i);
  return { keys, els, n, has, sc, ss, rad, con: k => { const x = who && who.find(y => y.key === k); return x ? x.constellation : 0; }, natlan: keys.filter(k => NATLAN.includes(k)).length, stellar: sc || ss, lc: has(...LUNAR.lc) && els.has('electro') && els.has('hydro'), lcr: has(...LUNAR.lcr) && els.has('geo') && els.has('hydro'), lb: has(...LUNAR.lb) && els.has('dendro') && els.has('hydro'), heal: has(...HEAL), allheal: has(...ALLHEAL), accord: accord(keys), loud, pyroApp: has('Mavuika', 'Xiangling', 'Durin', 'Bennett', 'Arlecchino'), electroApp: keys.some(k => meta.C[k].e === 'electro' && !['Iansan', 'RaidenShogun'].includes(k)), main: keys[0], mainEl: meta.C[keys[0]].e, phec: PHEC.filter(x => els.has(x)) };
}
// stellar hits come in a Stellar-Conduct and a Stellar Swirl version
const ST = (hits, c) => hits.map(x => { const p = x.path.join('.'); if (!/Sc(\d|Dmg)|Stellar/.test(p)) return x; if (!c.stellar) return null;
  return c.ss ? { ...x, path: p.replace(/Sc(\d)$/, 'Ss$1').replace(/ScDmg/, 'SsDmg').replace(/stellarconduct/i, m => m[0] === 'S' ? 'Stellarswirl' : 'stellarswirl').replace(/(beam|prism|ray)StellarDmg/, '$1SsDmg').split('.') } : x; }).filter(Boolean);
const amp = (hits, re, f, kind) => hits.flatMap(x => re.test(x.path.join('.')) ? [{ ...x, weight: x.weight * (1 - f), reaction: undefined }, { ...x, weight: x.weight * f, reaction: kind }] : [x]);
// Reactions the whole team feeds. Lunar-Charged, Lunar-Crystallize and Stellar Swirl hit for 60% of the strongest contributor, 30% of the second and 5% of the others.
const JOINT = ['lunarcharged', 'lunarcrystallize', 'stellarswirl', 'stellarswirl_vortex1', 'stellarswirl_vortex2'], PART = [.6, .3, .05, .05];
const RANK = ['Flins', 'Zibai', 'Vesna', 'Varka', 'Xiao', 'Wanderer', 'YumemizukiMizuki', 'Ineffa', 'Columbina', 'Linnea', 'Clorinde', 'Varesa', 'Anastasya', 'Sandrone', 'Odette', 'TravelerCryo', 'Lohen', 'YaeMiko', 'Neuvillette', 'Mualani', 'Fischl', 'Furina', 'Illuga', 'Ifa', 'KaedeharaKazuha', 'Sucrose', 'Prune', 'Faruzan'];
const ANEMO = { Xiao: 10, Varka: 9, Wanderer: 10, YumemizukiMizuki: 14, Vesna: 4, Prune: 10, Sucrose: 6, KaedeharaKazuha: 6, Ifa: 6, Faruzan: 7, Xianyun: 4, Jean: 3 };   // Cryo Swirls per 20 s
function together(members, c, dur, meta) {
  const el = m => meta.C[m.key].e, k20 = dur / 20, get = k => members.find(m => m.key === k), rank = l => l.slice().sort((a, b) => (RANK.indexOf(a.key) + 99) % 99 - (RANK.indexOf(b.key) + 99) % 99);
  const share = (r, n, who) => n > 0 && rank(who).slice(0, c.lite ? 2 : 4).forEach((m, i, l) => m.rotation.push(h('reaction.' + r, +(n * PART[i] / PART.slice(0, l.length).reduce((x, y) => x + y) * (l.length > 1 ? 1 : .6)).toFixed(3))));
  for (const m of members) m.rotation = m.rotation.filter(x => !(x.path[0] === 'reaction' && JOINT.includes(x.path[1])));
  const E = e => c.els.has(e), quick = E('dendro') && E('hydro') && E('electro');
  if (c.lc) share('lunarcharged', (E('dendro') ? 7 : 10) * k20, members.filter(m => ['electro', 'hydro'].includes(el(m))));
  if (c.lcr) share('lunarcrystallize', 19 * k20, members.filter(m => ['geo', 'hydro'].includes(el(m))));
  if (c.stellar && E('anemo')) {
    const n = Math.min(c.n('cryo') > 1 ? 19 : 12, members.reduce((s, m) => s + (ANEMO[m.key] || 0), 0)) * k20, who = members.filter(m => ANEMO[m.key] || el(m) === 'cryo');
    share('stellarswirl', n, who); share('stellarswirl_vortex2', n * .3, who);
  }
  const bloom = get('KukiShinobu') || get('RaidenShogun') || get('Ineffa');
  if (quick && bloom) bloom.rotation.push(h('reaction.hyperbloom', 16 * k20));
  if (!c.lc && !c.stellar && !E('dendro') && E('hydro') && E('electro')) { const m = members.find(m => el(m) === 'electro'); m.rotation.push(h('reaction.electrocharged', 9 * k20)); }
  if (E('pyro') && E('electro') && !E('dendro')) {
    const n = c.main === 'Arlecchino' ? 9 : 2, d = get('Durin'), f = get('Fischl');
    if (['pyro', 'electro'].includes(c.mainEl)) get(c.main).rotation.push(h('reaction.overloaded', n * k20));
    if (d) d.rotation.push(h('reaction.overloaded', (c.lc ? 9 : 5) * k20)); if (f) f.rotation.push(h('reaction.overloaded', 4 * k20));
  }
  if (get('Nicole') && c.main !== 'Xiao') { get(c.main).rotation.push(h('nicole.burstArcaneProjectionDmg', 3)); if (get('Durin')) get('Durin').rotation.push(h('nicole.burstArcaneProjectionDmg', .9)); }
}
function chorus(members) {
  const V = members.find(m => m.key === 'Vodyanitsa'); if (!V) return; const el = x => x.path[0] !== 'reaction', l = members.filter(m => m.offField && ['cryo', 'hydro'].includes(root.Roles.el(m.key))), n = l.reduce((s, m) => s + m.rotation.filter(el).reduce((a, x) => a + x.weight, 0), 0), k = 12 / n;
  if (n > 13) for (const m of l) m.rotation = m.rotation.flatMap(x => el(x) ? [{ ...x, weight: x.weight * k }, { ...x, weight: x.weight * (1 - k), off: [...(x.off || []), 'Vodyanitsa:Vodyanitsa.a4Chorus'] }] : [x]);
}
const saved = (acc, k) => (root.ROT[k] || []).map(([p, w, x]) => h(p, w, x || {}));
const swirls = c => c.stellar ? [] : (c.phec[0] ? [h('reaction.' + (c.phec.includes(c.mainEl) ? c.mainEl : c.phec[0]) + 'Swirl', 6)] : []);

// src: S = rotation saved in the account, A = Akelarre's published rotation, G = common community rotation
const MAIN = {
  Xiao: { src: 'A', field: 13.93, k: 0.892, t: 17.48, hits: c => C.xiaoRotation({ stellar: c.ss, fan: c.con('Furina') ? 0 : -100 }), lite: c => [...L('plunging.high*8 plunging.dmg*5 passive3.feather*3'), h('plunging.high', 2, { off: ['Xianyun:Xianyun.a4HasStacks'] }), h('skill.press', 2, { off: ['Xiao:Xiao.inBurst'] }), ...(c.ss ? L('reaction.stellarswirl*10 reaction.stellarswirl_vortex2*4') : [])], need: ['Xianyun'], heavy: 1 },
  Neuvillette: { src: 'K', field: 13.50, k: 0.883, t: 17.00, hits: () => L('charged.judgmentDmg*24 skill.skillDmg*1.4 burst.skillDmg*.8 burst.waterfallDmg*1.6'), set: c => ({ 'Neuvillette.a1Stacks': c.els.size > 1 ? String(Math.min(3, c.els.size - 1)) : '', 'Neuvillette.a4Hp': '50' }) },
  Skirk: { src: 'K', field: 14.13, k: 0.906, t: 17.85, ok: c => [...c.els].every(e => e === 'cryo' || e === 'hydro') && c.els.has('hydro'), hits: () => [[.3], [.7, 'Skirk:Skirk.burstVoidAbsorb']].flatMap(([k, ...off]) => [6.6, 6.6, 8.4, 7.6, 3.8].map((n, i) => h('skill.' + i, +(n * k).toFixed(2), off.length ? { off } : {}))).concat(L('skill.chargedDmg*3 burst.skillDmg*.8')), set: () => ({ 'Skirk.burstSerpentOver': '12', 'Skirk.a4DeathStacks': '3' }) },
  Arlecchino: { src: 'K', field: 12.70, k: 0.988, t: 16.15, hits: c => amp(L('skill.spikeDmg skill.finalDmg skill.sigilDmg charged.dmg normal.0*8 normal.1*7.4 normal.2*6.6'), /normal|charged/, c.has('Xingqiu', 'Furina', 'Columbina') ? .4 : c.has('Citlali') ? .35 : 0, c.els.has('hydro') ? 'vaporize' : 'melt'), set: () => ({ 'Arlecchino.bondPercent': '90' }) },
  Clorinde: { src: 'K', field: 10.72, k: 1.044, t: 16.15, hits: () => L('skill.piercingDmg*19 skill.thrust3Dmg*20 skill.bladeDmg burst.skillDmg*3.5'), set: () => ({ 'Clorinde.a1Reactions': '3', 'Clorinde.a4BondChanges': '2' }), ok: c => c.els.size > 1 },
  Alhaitham: { src: 'K', field: 13.69, k: 0.856, t: 17.00, ok: c => c.els.has('electro'), hits: () => amp(amp(L('skill.rushDmg skill.mirrorDmg1*16.5 burst.instanceDmg*4 normal.0*6.5 normal.1*6 normal.2*11'), /mirror|instance/, .45, 'spread'), /normal/, .25, 'spread'), set: () => ({ 'Alhaitham.mirrorsConsumed': '3' }) },
  Mavuika: { src: 'K', field: 12.23, k: 1.080, t: 15.72, hits: c => { const l = L('burst.skillDmg skill.chargedCyclicDmg*13.5 skill.sprintDmg*6 skill.chargedFinalDmg skill.skillDmg*.5'); return c.has('Citlali') && !c.els.has('hydro') ? amp(amp(l, /burst|Final/, 1, 'melt'), /Cyclic/, .4, 'melt') : amp(l, /burst|Cyclic|Final/, c.has('Furina', 'Mona', 'Xingqiu', 'Columbina', 'Aino') ? .4 : 0, 'vaporize'); }, set: c => ({ 'Mavuika.burstSpirit': c.has('Iansan', 'Xilonen') ? '180' : '150', 'Mavuika.a4TimeSinceBurst': '4' }) },
  Mualani: { src: 'K', field: 11.47, k: 0.853, t: 15.30, set: c => ({ 'Mualani.a4Stacks': String(Math.min(3, c.natlan)) }), hits: c => L(c.con('Mualani') ? 'constellation1.surgingDmg*1.8 burst.dmg*.9' : 'skill.surgingDmg*2.5 burst.dmg*.6').flatMap(x => { const f = c.pyroApp ? 1 : c.els.has('pyro') ? .34 : 0; return [{ ...x, weight: x.weight * f, reaction: 'vaporize' }, { ...x, weight: x.weight * (1 - f), reaction: undefined }]; }) },
  Varesa: { src: 'S', field: 12.29, k: 1.051, t: 17.00, hits: (c, a) => saved(a, 'Varesa', 1) || [], set: () => ({ 'Varesa.a4NsBurst': '1' }) },
  Varka: { src: 'K', field: 13.88, k: 0.919, t: 17.43, ok: c => c.phec.length >= 1, hits: () => L('skill.skillDmg skill.na1*5 skill.na21*2.5 skill.na22*2.5 skill.na31*1.7 skill.na32*1.7 skill.na41*1.7 skill.na42*1.7 skill.na51*.8 skill.na52*.8 skill.ca1*2.4 skill.ca2*2.4 skill.azure1*4 skill.azure2*4') },
  Flins: { src: 'K', field: 13.07, k: 0.841, t: 16.57, ok: c => c.lc, hits: c => L(c.con('Flins') ? 'burst.thunderDmg*3.2 burst.thunderAddlDmg*3.2 skill.spearDmg*3.2 skill.na1*8 skill.na2*5 skill.na3*3 skill.na4*4' : 'burst.thunderDmg*2.2 burst.thunderAddlDmg*2.2 skill.spearDmg*2.2 skill.na1*5.5 skill.na2*5.5 skill.na3*5.5 skill.na4*8') },
  Zibai: { src: 'K', field: 13.56, k: 0.942, t: 15.72, ok: c => c.lcr, hits: () => L('skill.stride1Dmg*4 skill.stride2Dmg*4 burst.skill1Dmg*.8 burst.skill2Dmg*.8 skill.shift1Dmg*4 skill.shift2Dmg*3.3 skill.shift3Dmg*6.6 skill.shift4Dmg*3.3 skill.shift4GleamDmg*3.3') },
  Sandrone: { src: 'K', field: 15.64, k: 0.943, t: 17.85, ok: c => c.stellar, hits: c => ST(L('charged.sweepDmg*28 charged.beamStellarDmg*9.3 skill.prismDmg1*3.9 skill.prismStellarDmg*3.9 burst.bombardDmg*2.8 burst.rayStellarDmg*.95'), c) },
  Anastasya: { src: 'S', field: 13.03, k: 0.899, t: 16.57, ok: c => c.sc, hits: (c, a) => ST((saved(a, 'Anastasya', 1) || []).map(x => ({ ...x, bonusStats: {} })), c), set: () => ({ 'Anastasya.blessing': 'honor', 'Anastasya.newWorld': '', 'Anastasya.sealedSelf': '' }) },
  Vesna: { src: 'S', field: 11.58, k: 0.891, t: 15.30, ok: c => c.ss, hits: (c, a) => saved(a, 'Vesna', 0) || [] },
  Lohen: { src: 'K', field: 13.83, k: 0.926, t: 17.43, hits: c => amp(L('skill.0*11 skill.chargedDmg*11 skill.etchDmg*8 burst.burstDmg*6'), /./, c.pyroApp ? .45 : 0, 'melt'), set: () => ({ 'Lohen.willConsumed': '100' }) },
  Wanderer: { src: 'K', field: 12.25, k: 0.894, t: 16.15, hits: () => L('skill.dmg normal.0*9.3 normal.1*8 charged.dmg*4 passive2.dmg*17 burst.dmg*2.5'), set: () => ({ 'Wanderer.c2Points': '40' }) },
  YumemizukiMizuki: { src: 'A', field: 11.75, k: 1.007, t: 16.15, ok: c => c.phec.length >= 1, hits: c => [...L('skill.skillDmg*2 skill.contDmg*14 lockedPassive.skillContDmg*4 burst.skillDmg burst.shockwaveDmg*8'), ...(c.ss ? L('lockedPassive.skillContSsDmg*4 constellation1.ssDmg*3 reaction.stellarswirl*14 reaction.stellarswirl_vortex2*5') : [h('constellation1.dmg', 3), h('reaction.' + (c.phec[0] || 'pyro') + 'Swirl', 14)])] },
};
const SUP = {
  Citlali: { t: 2.75, tx: c => c.els.has('pyro') ? 3.27 : 2.75, set: c => ({ 'Citlali.c1BladeConsume': ['Mualani', 'Varesa', 'Xiao', 'Varka'].includes(c.main) ? 'on' : '', 'Citlali.a1NsFreezeMelt': c.els.has('pyro') || c.els.has('hydro') ? 'on' : '' }), hits: c => amp(L('skill.obsidianDmg skill.frostfallStormDmg*11.5 burst.iceStormDmg burst.skullDmg constellation4.dmg*2.2'), /obsidian|iceStorm/, c.els.has('pyro') && c.main !== 'Mualani' ? .8 : 0, 'melt') },
  Vodyanitsa: { t: 1.9, set: c => ({ 'Vodyanitsa.a1Vortex': c.ss ? 'on' : '', 'Vodyanitsa.c2State': c.ss ? 'vortex' : 'voice', 'Vodyanitsa.c4State': 'above2' }), hits: () => L('skill.skillDmg*1.2 skill.hornDmg*6.4 burst.skillDmg') },
  Danica: { t: 2.8, ok: c => c.sc, set: () => ({ 'Danica.form': 'guard', 'Danica.a4Stacks': '', 'Danica.c2Edict': '' }), hits: () => L('skill.skillDmg skill.coordDmg*11 skill.protectDmg burst.hit1Dmg burst.hit1StellarDmg burst.hit234Dmg*3 burst.hit5Dmg burst.hit5StellarDmg') },
  Furina: { t: 2.75, hits: () => L('skill.bubbleDmg burst.skillDmg skill.usherDmg*6 skill.chevalDmg*12 skill.crabDmg*4'), set: c => ({ 'Furina.burstFanfare': String(c.main === 'Xiao' ? (c.con('Furina') ? 400 : 300) : (c.con('Furina') ? 250 : 150) + (c.allheal ? 100 : c.heal ? 50 : 0)) }) },
  Xianyun: { t: 3, hits: c => L('skill.trailDmg skill.firstLeapDmg burst.instantDmg burst.coordinatedDmg*' + (c.has('Xiao', 'Varesa') ? 8 : 0)), set: c => ({ 'Xianyun.a1Stacks': '2', 'Xianyun.c6SkyladderUses': '', 'Xianyun.v74': 'on', 'Xianyun.v74shred': c.accord ? c.mainEl : '' }) },
  Faruzan: { t: 1.9, ok: c => c.mainEl === 'anemo', hits: () => L('burst.dmg skill.vortexDmg*6') },
  Iansan: { t: 2.6, hits: () => L('skill.skillDmg burst.skillDmg'), set: () => ({ 'Iansan.burstNs': '42' }) },
  Bennett: { t: 1.95, hits: () => L('skill.press burst.dmg') },
  Nicole: { t: 2.55, tx: c => c.main === 'Xiao' ? .63 : 2.55, hits: c => L('skill.skillDmg' + (c.main === 'Xiao' ? '' : ' burst.skillDmg')) },
  Durin: { t: 3.1, hits: (c, a) => saved(a, 'Durin', 0) || L('skill.purityDmg burst.purityDmg1 burst.purityDmg2 burst.purityDmg3 burst.whiteDmg*14'), set: () => ({ 'Durin.burstForm': 'white' }) },
  Columbina: { t: 2.65, hits: c => L('skill.skillDmg burst.skillDmg*.5 skill.continuousDmg*10' + (c.lb ? ' skill.lunarbloomDmg*11' : c.lc ? ' skill.lunarchargedDmg*3' : c.lcr ? ' skill.lunarcrystallizeDmg*2.7' : '')) },
  Ineffa: { t: 2.85, hits: c => L('skill.skillDmg burst.skillDmg*.5 skill.birgittaDmg*10' + (c.lc ? ' passive1.dmg*9.7' : '')) },
  Sucrose: { t: 2.05, hits: c => [...L('skill.press*2 burst.dot*3'), ...(c.phec[0] ? [h('burst.' + c.phec[0], 3)] : []), ...swirls(c)] },
  KaedeharaKazuha: { t: 3.17, hits: c => [...L('skill.press skill.plow burst.dmg burst.dot*4'), ...(c.phec[0] ? [h('burst.absorb', 4), h('passive1.absorb', 1)] : []), ...swirls(c)] },
  Fischl: { t: 1.1, hits: c => L('skill.summonDmg*.8 skill.ozDmg*15 burst.dmg*.7 constellation4.burstAdditionalDmg*.7 passive2.dmg*' + (['electro', 'pyro', 'hydro', 'cryo', 'dendro'].includes(c.mainEl) && c.els.size > 1 ? 9 : 4) + ' constellation6.ozActiveCharDmg*' + (NAS.includes(c.main) ? 20 : 8)) },
  YaeMiko: { t: 1.92, hits: (c, a) => ST(saved(a, 'YaeMiko', 0) || L('skill.dmg3*12'), c) },
  Odette: { t: 2.2, hits: c => ST(L('skill.skillDmg skill.codaDotDmg*3 skill.codaStellarconductDmg constellation1.stellarconduct_dmg skill.plumeDmg*4.8 skill.plumeStellarconductDmg*4.8 skill.wingDmg*4.6 skill.wingStellarconductDmg*4.6'), c).map(x => /coda|constellation1/.test(x.path.join('.')) ? { ...x, off: ['Odette:Odette.a1TeamSplendor=0'] } : x), set: c => ({ 'Odette.a1TeamSplendor': c.lite ? (c.con('Odette') ? '3' : '2') : c.con('Odette') ? '6' : '4', 'Odette.burst': '' }) },
  Anastasya: { t: 2.8, ok: c => c.stellar, hits: c => ST(L('skill.tapDmg burst.newWorldDmg skill.crownDmg*7 skill.crownScDmg*7 burst.crownAddlScDmg*5 burst.triumphScDmg'), c), set: () => ({ 'Anastasya.blessing': 'love' }) },
  Mitya: { t: 1.2, set: c => ({ 'Mitya.skillDetonation': '', 'Mitya.a1Beacons': c.con('Mitya') ? '5' : '4' }), hits: c => L('skill.tapDmg skill.steadyDmg*12 skill.steadyConsumptionDmg*8 skill.steadyDetonationDmg*' + (c.con('Mitya') ? 5 : 4)) },
  Alyosha: { t: 1.55, hits: () => L('skill.pressDmg burst.fieldDmg*6 burst.tugarinDmg*8') },
  Xilonen: { t: 1.9, hits: () => L('skill.rushDmg normal.ns0 normal.ns1 burst.skillDmg*.5') },
  Escoffier: { t: 2.57, hits: () => L('skill.skillDmg skill.parfaitDmg*17 burst.skillDmg*.9') },
  Xingqiu: { t: 2.23, ok: c => ['Arlecchino', 'Clorinde', 'Alhaitham'].includes(c.main), hits: () => L('skill.press1 skill.press2 burst.dmg*42') },
  Xiangling: { t: 2.6, hits: () => L('skill.press*4 burst.dmg1 burst.dmg2 burst.dmg3 burst.dmgNado*12') },
  KukiShinobu: { t: 1.1, hits: () => L('skill.pressDmg skill.ringDmg*8') },
  Nahida: { t: 2.7, hits: () => L('skill.holdDmg skill.karmaDmg*8') },
  Linnea: { t: 1.9, hits: (c, a) => (saved(a, 'Linnea', 0) || L('skill.hammerDmg*5 skill.pummelerDmg*10')).filter(x => c.lcr || x.path[0] !== 'reaction') },
  Illuga: { t: 1.95, ok: c => c.mainEl === 'geo', hits: () => L('skill.pressDmg burst.skillDmg constellation2.dmg*4') },
  Prune: { t: 1.9, ok: c => c.phec.length > 0, hits: c => L(`skill.ringDmg skill.clang${c.phec[0]}Dmg burst.skillDmg burst.bellDmg*7.5 passive1.${c.phec[0]}Dmg*7.5`).concat(c.stellar ? [] : [h('reaction.' + c.phec[0] + 'Swirl', 8)]) },
  Aino: { t: 1.92, hits: () => L('skill.dmg1 skill.dmg2 burst.ballDmg*16') },
  Chevreuse: { t: 2.1, ok: c => c.els.has('pyro') && c.els.has('electro') && c.els.size === 2, hits: () => L('skill.holdDmg burst.grenadeDmg*.7 burst.shellDmg*6 constellation2.dmg*2') },
  TravelerCryo: { t: 3.4, ok: c => c.stellar, hits: c => L('skill.skillDmg skill.crystalDmg*10' + (!c.stellar ? '' : c.sc ? ' burst.javelinStellarconductDmg*4 lockedPassive.stellarconductDmg1 lockedPassive.stellarconductDmg2' : ' burst.javelinStellarswirlDmg*4 lockedPassive.stellarswirlDmg1 lockedPassive.stellarswirlDmg2')) },
  Lauma: { t: 3.2, ok: c => c.lb, hits: c => amp(L((c.els.has('hydro') ? 'skill.hold1Dmg skill.hold2Dmg' : 'skill.pressDmg*1.4') + ' skill.frostgroveDmg*9'), /./, c.els.has('electro') ? c.els.has('hydro') ? .3 : .85 : 0, 'spread') },
  Rosaria: { t: 2.65, hits: () => L('skill.hit1 skill.hit2 burst.hit1 burst.hit2 burst.dotDmg*4') },
  Ifa: { t: 2.97, set: c => ({ 'Ifa.a1Essentials': c.con('Ifa') < 2 ? '150' : '200' }), ok: c => c.phec.length > 0, hits: c => [...L('skill.tonicDmg*5 burst.skillDmg burst.' + c.phec[0]), ...swirls(c)] },
  Layla: { t: 1.6, hits: () => L('skill.skillDmg skill.starDmg*8') },
  Baizhu: { t: 2.6, ok: c => c.els.has('hydro') || c.els.has('electro'), hits: () => L('skill.dmg burst.dmg*5') },
  Mona: { t: 2.9, hits: () => L('skill.dot*4 skill.dmg burst.dmg'), set: () => ({ 'Mona.Omen': '' }) },
  Qiqi: { t: 2.2, hits: () => L('skill.castDmg skill.tickDmg*6') },
  Diona: { t: 1.55, hits: () => L('skill.skillDmg*5 burst.skillDmg burst.fieldDmg*6') },
  Jean: { t: 2.07, hits: () => L('skill.dmg burst.dmg') },
  Albedo: { t: 0.65, hits: () => L('skill.dmg skill.blossom*8') },
  RaidenShogun: { t: 0.72, hits: () => L('skill.dmg skill.coorDmg*18') },
  Mavuika: { t: 2.85, hits: c => amp(L('skill.skillDmg skill.radianceDmg*6 burst.skillDmg*.95'), /burst/, c.els.has('hydro') ? 1 : 0, 'vaporize'), set: () => ({ 'Mavuika.burstSpirit': '100', 'Mavuika.a4TimeSinceBurst': '4' }) },
};
// a buff counts only when the team can really trigger it
const OFF = /RecklessCinnabar|c4BelowHP|underHP|offField|BelowHP|c6Pneuma|overrideSame|overrideOther|WolfishTracker|PressTheAdvantage|TheWidsith|DesertPavilion|SongOfDaysPast|CalamityOfEshu|ThrillingTalesOfDragonSlayers/;
function allowed(p, o, m, c, meta) {
  const [a, b] = p.split('.'), el = meta.C[m.key].e, main = m.key === c.main, bursts = !m.rotation || !m.rotation.length || m.rotation.some(x => x.path[0] === 'burst');
  if (YY.test(p) && !c.accord) return false;          // Accord needs a Radiant Yang and a Profound Yin character
  if (a === 'NoblesseOblige' || b === 'afterBurst' || b === 'burstHit') { if (!bursts) return false; }
  if (a === 'ArchaicPetra') return el === 'geo' && (c.phec.length > 0);
  if (a === 'HakushinRing') return el === 'electro' && c.els.size > 1;
  if (a === 'MoonweaversDawn') return ['Layla', 'Albedo', 'Keqing', 'Bennett', 'KaedeharaKazuha', 'Furina', 'Clorinde', 'KukiShinobu', 'Xilonen'].includes(m.key);
  if (a === 'SacrificialJade' || a === 'GoldenTroupe' || (a === 'AubadeOfMorningstarAndMoon')) return !main;
  if (OFF.test(p)) return false;
  let q;
  if ((q = /^swirl(hydro|pyro|cryo|electro)$/.exec(b)) || (q = /^c4Swirl(hydro|pyro|cryo|electro)$/.exec(b)) || (q = /^a1White(Electro|Dendro)$/.exec(b))) return c.els.has(q[1].toLowerCase()) && (el === 'anemo' || a === 'Durin');
  if (a === 'Durin' && b === 'a1WhiteAnemo') return c.els.has('anemo');
  if (a === 'Durin' && b === 'a1WhiteGeo') return c.els.has('geo');
  if (a === 'ScrollOfTheHeroOfCinderCity') { const [, x] = b.split('_'); if (b[0] === 'n' && !NATLAN.includes(m.key)) return false; const others = [...c.els].filter(e => e !== el); return (x === el && others.length > 0) || (x !== el && c.els.has(x)); }
  if (a === 'ObsidianCodex') return NATLAN.includes(m.key);
  if (a === 'AThousandBlazingSuns' && b === 'nightsoul') return NATLAN.includes(m.key);
  if (a === 'LongNightsOath') return ['Xiao', 'Varesa'].includes(m.key) && main;
  if (a === 'VermillionHereafter') return m.key === 'Xiao';
  if (a === 'MarechausseeHunter') return main && (['Neuvillette', 'Xiao'].includes(m.key) || c.has('Furina'));
  if (a === 'FragmentOfHarmonicWhimsy') return main && ['Arlecchino', 'Clorinde'].includes(m.key);
  if (a === 'FinaleOfTheDeepGalleries') return m.key === 'Skirk';
  if (a === 'Azurelight' && b === 'noEnergy') return m.key === 'Skirk';
  if (a === 'HeartOfTheFurnace' || b === 'stellar') return c.stellar;
  if (a === 'DisenchantmentInDeepShadow') return c.sc;
  if (a === 'ScarletProof') return c.ss && (main || el === 'anemo');
  if (a === 'NightOfTheSkysUnveiling') return main && (c.lc || c.lcr || c.lb);
  if (a === 'SilkenMoonsSerenade') return true;
  if (a === 'NoblesseOblige') return true;
  if (a === 'DeepwoodMemories') return el === 'dendro';
  if (a === 'Instructor') return false;
  if (a === 'FreedomSworn') return c.els.size > 1;
  if (a === 'EchoesOfAnOffering') return main && NAS.includes(m.key);
  if (a === 'DragonsBane') return c.els.has('hydro') || c.els.has('pyro');
  if (a === 'Chevreuse') return c.els.size === 2 && c.els.has('pyro') && c.els.has('electro');
  if (a === 'Varka' && b === 'a4Stacks') return c.phec.length > 0;
  const dendro = c.els.has('dendro') && c.els.size > 1, shield = c.has(...SHIELD);
  if (['Absolution', 'CrimsonMoonsSemblance'].includes(a)) return ['Arlecchino', 'Clorinde'].includes(m.key);
  if (['FinaleOfTheDeep', 'FlowingPurity'].includes(a) && b === 'bond') return c.heal;
  if (b === 'WithShield') return main && shield; if (b === 'GoldenMajesty') return main;
  if (['TheDockhandsAssistant', 'PortablePowerSaw', 'ProspectorsDrill', 'RangeGauge', 'SongOfStillness', 'TidalShadow'].includes(a)) return c.heal;
  if (p === 'FracturedHalo.afterShield') return SHIELD.includes(m.key) && c.lc;
  if (['AngelosHeptades', 'StarcallersWatch'].includes(a)) return SHIELD.includes(m.key);
  if (a === 'SymphonistOfScents') return HEAL.includes(m.key);
  if (a === 'LightbearingMoonshard' || b === 'moondrift') return c.lcr;
  if (p === 'NightweaversLookingGlass.afterHydroOrDendro') return ['hydro', 'dendro'].includes(el);
  if (b === 'afterLunarBloom') return c.lb;
  if (a === 'NocturnesCurtainCall') return c.lc || c.lcr || c.lb;
  if (['LumidouceElegy', 'FangOfTheMountainKing'].includes(a)) return c.els.has('dendro') && c.els.has('pyro');
  if (a === 'Verdict') return c.els.has('geo') && c.els.size > 1;
  if (['Moonpiercer', 'ForestRegalia'].includes(a)) return dendro;
  if (a === 'TorrentsOfSpring') return el === 'electro';
  if (p === 'SunnyMorningSleepIn.swirl' || a === 'AstralVulturesCrimsonPlumage') return el === 'anemo' && (c.phec.length > 0);
  if (['MasterKey', 'SnareHook', 'BladeOfAtonement'].includes(a)) return c.els.size > 1;
  if (a === 'TheBell' || p === 'BeaconOfTheReedSea.afterDmg' || p === 'HymnOfTheMaelstrom.frozenSwirl') return false;
  const hpMoves = ['Furina', 'Neuvillette', 'Xiao', 'Arlecchino'].includes(m.key) || c.has('Furina');
  if (a === 'BloodsoakedRuins') return c.lc;
  if (['TomeOfTheEternalFlow', 'CashflowSupervision', 'SplendorOfTranquilWaters'].includes(a)) return hpMoves;
  if (['HarbingerOfDawn', 'AquilaFavonia'].includes(a)) return !hpMoves;
  if (['EchoesOfTheHeart', 'Emberwell', 'Frostbreath', 'SerenitysCall'].includes(a)) return c.els.size > 1;
  if (a === 'FlameForgedInsight') return c.els.has('hydro') && (c.els.has('electro') || c.els.has('dendro') || c.lcr);
  if (a === 'SapwoodBlade') return c.els.has('dendro') && c.els.size > 1;
  if (a === 'ExaiphanesBlade') return m.key.startsWith('Traveler');
  if (['WolfFang', 'SerpentSpine', 'PrimordialJadeWingedSpear', 'SurfsUp', 'GestOfTheMightyWolf', 'BlackTassel'].includes(a)) return main;   // stacks need field time
  if (a === 'EpochalAdvent') return el === 'cryo';
  if (a === 'Citlali' && b === 'a1NsFreezeMelt') return c.els.has('pyro') || c.els.has('hydro');
  if (p === 'Qiqi.QiqiC6') return false;   // a few hits only, too short to count for a whole rotation
  return true;
}
function condition(m, c, meta, role, allSets) {        // rebuild every toggle for this team
  m.conditional = {};
  const list = C.buffsFor(m, meta); if (allSets) { const has = new Set(list.map(x => x.p)); for (const k in meta.A) for (const x of meta.A[k].c) if (!has.has(x.p)) list.push(x); }
  for (const x of list) {
    const o = x.o.map(y => y[0]); let v = o[o.length - 1];
    if (/adianceSc|a0StellarRadiance|lockStellarRadiance|lockRevelation/.test(x.p) && /adiance/.test(x.p)) { if (!c.stellar) continue; v = c.sc ? (o.includes('sc') ? 'sc' : o.includes('on') ? 'on' : '') : (o.includes('ss') ? 'ss' : ''); if (!v) continue; }
    else if (/bsorption$/.test(x.p)) { v = c.phec.includes(c.mainEl) ? c.mainEl : ['pyro', 'hydro', 'electro', 'cryo'].find(e => c.els.has(e)); if (!v) continue; }
    else if (c.live && /\.v74/.test(x.p)) continue;
    else if (!allowed(x.p, o, m, c, meta)) continue;
    else if (x.p === 'KagurasVerity.KaguraDance' && m.key !== 'YaeMiko') v = o[0];
    else if (x.p === 'Deathmatch.stack') v = 'oneOrNone';
    else if (x.p === 'ChainBreaker.natlanOrNonEle') { const n = c.keys.filter(k => NATLAN.includes(k) || meta.C[k].e !== meta.C[m.key].e).length; if (!n) continue; v = String(n); }
    else if (x.p === 'MoonweaversDawn.energy') v = ['Layla', 'Albedo', 'Keqing'].includes(m.key) ? '40' : '60';
    else if (x.p === 'FadingTwilight.state') v = 'afterglow';
    else if (x.p === 'ArchaicPetra.element') v = c.phec.includes(c.mainEl) ? c.mainEl : c.phec[0];
    else if (x.p === 'HakushinRing.SakuraSaiguu') { v = c.mainEl !== 'electro' ? c.mainEl : [...c.els].find(e => e !== 'electro'); if (!o.includes(v)) continue; }
    else if (x.p === 'EchoesOfAnOffering.mode') v = 'avg';
    else if (x.p === 'FragmentOfHarmonicWhimsy.stacks') v = '3';
    C.setC(m, x.p, v);
  }
  if (role && role.set) for (const [k, v] of Object.entries(role.set(c))) if (!(c.live && /\.v74/.test(k))) C.setC(m, k, v);
}
const REACT = { vaporize: c => c.els.has('hydro') && c.els.has('pyro'), melt: c => c.els.has('cryo') && c.els.has('pyro'), spread: c => c.els.has('dendro') && c.els.has('electro'), aggravate: c => c.els.has('dendro') && c.els.has('electro') };
const SOFT = ['TravelerCryo', 'Chevreuse', 'Illuga', 'Xingqiu', 'Baizhu'];
function valid(keys, c, meta, loose) {         // reactions and partners this team needs
  const R = MAIN[keys[0]];
  if (loose) return !!R && keys.slice(1).every(k => SUP[k]);
  if (!R) return false;
  if (!loose && R.ok && !R.ok(c)) return false;
  let real; const known = () => real ??= keys.length === 4 && !!root.Teams && root.Teams.level(keys) >= 2;   // line-ups people cleared with may break the rules of thumb below
  for (const k of keys.slice(1)) if (!SUP[k] || (SUP[k].ok && !SUP[k].ok(c) && !(SOFT.includes(k) && known()))) return false;
  if (R.need && keys.length === 4 && !R.need.every(k => keys.includes(k))) return false;
  if (c.stellar && ['Sandrone', 'Anastasya', 'Vesna'].includes(c.main) && [...c.loud].some(e => !(c.sc ? ['cryo', 'electro', 'anemo'] : ['cryo', 'anemo']).includes(e))) return known();
  if (c.main === 'Flins' && keys.some(k => !['electro', 'hydro', 'anemo'].includes(meta.C[k].e) && !['Nicole', 'Durin', 'Xilonen'].includes(k))) return known();
  if (c.main === 'Zibai' && [...c.els].some(e => !['geo', 'hydro', 'anemo'].includes(e))) return known();
  if (!c.stellar && c.phec.length > 2) return known();
  return true;
}
const ok = (keys, meta) => valid(keys, ctx(keys, meta), meta), sustain = keys => keys.some(k => HEAL.includes(k) || SHIELD.includes(k));
function build(keys, acc, meta, enemy, gear, opt = {}) {  // keys[0] is the on-field character
  const live = enemy && enemy.live; if (enemy) { enemy = { ...enemy }; delete enemy.live; }
  const c = { ...ctx(keys, meta, opt.who || acc.characters), live, lite: !!opt.lite }, R = MAIN[keys[0]];
  if (!R || !valid(keys, c, meta, opt.loose)) return null;
  let sum = 0; const cryo2 = c.n('cryo') >= 2;   // Cryo resonance needs Cryo on the enemy, which reactions keep removing
  const members = keys.map((k, i) => { const role = i ? SUP[k] : R, m = C.member(k, acc, meta); if (gear && gear[k]) Object.assign(m, C.clone(gear[k])); m.offField = i > 0;
    m.rotation = (opt.lite && role.lite ? role.lite(c) : role.hits(c, acc)).map(x => x.reaction && !REACT[x.reaction](c) ? { ...x, reaction: undefined } : x).filter(x => x.weight > 0 && !/undefined/.test(x.path.join('.'))).filter(x => !/^constellation(\d)/.test(x.path[0]) || m.constellation >= +x.path[0].slice(-1)); if (cryo2) m.bonusStats.critRate_ = (m.bonusStats.critRate_ || 0) + (c.stellar || !c.els.has('hydro') ? 7.5 : 15);
    condition(m, c, meta, role, opt.allSets); if (i) sum += role.tx ? role.tx(c) : role.t; return m; });
  const duration = +Math.max(R.t, R.field + (R.k || 1) * sum).toFixed(2);
  root.Roles.el = k => meta.C[k].e; together(members, c, duration, meta); chorus(members); if (opt.lite) for (const m of members) if (m.key !== 'Xiao') m.rotation = m.rotation.map(x => x.off ? { ...x, off: undefined } : x);
  return { live, lite: !!opt.lite, name: keys.map(k => meta.C[k].n).join(', '), active: keys[0], duration, enemy: enemy || { enemyLevel: 100 }, conditional: { resonance: c.n('geo') >= 2 && (c.lcr || c.has(...SHIELD)) ? { EnduringRock: 'on', EnduringRockHit: 'on' } : {}, reaction: c.sc ? { polestarStacks: '10', oppInsidePole: 'on' } : {} }, members, note: '', sustain: c.heal || c.has(...SHIELD) };
}
const talentOf = k => ({ Neuvillette: 'auto', Arlecchino: 'auto', Xiao: 'auto', Mualani: 'skill', YumemizukiMizuki: 'skill', Vesna: 'skill', Flins: 'skill', Zibai: 'skill', Varka: 'skill', Varesa: 'auto', Sandrone: 'auto', Mavuika: 'skill', Anastasya: 'skill', Skirk: 'skill', Clorinde: 'skill', Alhaitham: 'skill', Lohen: 'skill', Wanderer: 'auto' })[k];
const mains = acc => acc.characters.filter(c => MAIN[c.key] && c.level >= 80 && c.talent[talentOf(c.key)] >= 6).map(c => c.key);
const sups = acc => acc.characters.filter(c => SUP[c.key] && c.level >= 70).map(c => c.key);
// what a team as a whole switches on, and what is missing when it doesn't
function effects(keys, meta, who) {
  const c = ctx(keys, meta, who), pick = l => keys.filter(k => l.includes(k)), out = [], add = (n, who, on, need) => who.length && out.push({ n, who, on, need });
  const hex = pick(HEX), moon = pick(MOON), en = keys.filter(k => YANG.includes(k) || YIN.includes(k)), st = pick([...SCON, 'Vesna']), nat = pick(NATLAN);
  add('Hexerei: Secret Rite', hex, hex.length > 1, 'one more Hexerei character');
  add('Moonsign: Ascendant Gleam', moon, moon.length > 1, 'one more Moonsign character');
  if (st.length) add(c.ss ? 'Stellar Swirl' : 'Stellar-Conduct', st, c.stellar, !['pyro', 'hydro', 'dendro'].some(e => c.loud.has(e)) ? 'Cryo together with Electro or Anemo' : 'a team without Pyro, Hydro or Dendro');
  const lun = [['Lunar-Charged', 'lc', LUNAR.lc, 'Electro and Hydro'], ['Lunar-Crystallize', 'lcr', LUNAR.lcr, 'Geo and Hydro'], ['Lunar-Bloom', 'lb', LUNAR.lb, 'Dendro and Hydro']].map(([n, k, l, need]) => ({ n, who: pick(l), on: c[k], need })).filter(x => x.who.length), lit = lun.filter(x => x.on); out.push(...(lit.length ? lit : lun.slice(0, 1)));
  if (en.length && en.some(k => ['Xiao', 'Xianyun'].includes(k))) out.push({ n: 'Grand Accord', who: en, on: c.accord, need: en.some(k => YANG.includes(k)) ? 'a Profound Yin character: Xianyun, Yelan, Shenhe, Qingping or Zhongli' : 'a Radiant Yang character: Xiao, Keqing, Hu Tao, Ganyu, Yanfei, Chongyun or Zhongli', beta: 1 });
  if (keys.includes('Chevreuse')) out.push({ n: 'Chevreuse\'s Overloaded buffs', who: ['Chevreuse'], on: c.els.size === 2 && c.els.has('pyro') && c.els.has('electro'), need: 'a team of only Pyro and Electro' });
  if (keys.includes('Skirk')) out.push({ n: 'Skirk\'s team bonus', who: ['Skirk'], on: [...c.els].every(e => e === 'cryo' || e === 'hydro') && c.els.has('hydro'), need: 'only Cryo and Hydro teammates, with at least one Hydro' });
  if (nat.length) out.push({ n: 'Nightsoul Bursts every ' + [18, 18, 12, 9][Math.min(3, nat.length)] + 's', who: nat, on: true });
  return out;
}
// seconds each character is on the field in one rotation; what is left over goes to the main character
function clock(keys, meta, who) {
  const R = MAIN[keys[0]]; if (!R || !keys.slice(1).every(k => SUP[k])) return null; const c = ctx(keys, meta, who), sec = {}; let s = 0; for (const k of keys.slice(1)) s += sec[k] = (R.k || 1) * (SUP[k].tx ? SUP[k].tx(c) : SUP[k].t);
  const total = +Math.max(R.t, R.field + s).toFixed(2); sec[keys[0]] = total - s; return { total, sec };
}
root.Roles = { traveler: g => { SUP.TravelerCryo.t = g === 'M' ? 3.44 : 3.37; },    // Aether and Lumine swing at a different pace
  clock, effects, accord, YY, SCON, SSON, HEX, MOON, YANG, YIN, NATLAN, MAIN, SUP, allowed, ok, sustain, ctx, condition, build, mains, sups, HEAL, SHIELD, SRC: { S: 'Built-in rotation', A: "Akelarre's rotation", K: "Rotation from KQM's simulations", G: 'Generic rotation' } };
})(typeof window === 'undefined' ? globalThis : window);
