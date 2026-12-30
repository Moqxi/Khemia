// Who can do what: rotations, field time and the conditions under which each buff really applies.
(function (root) {
const C = root.Core, h = C.hit;
const PHEC = ['pyro', 'hydro', 'electro', 'cryo'];
const NATLAN = ['Mavuika', 'Mualani', 'Varesa', 'Iansan', 'Xilonen', 'Ororon', 'Kachina', 'Ifa', 'Citlali', 'Chasca', 'Kinich'];
const LINCH = ['Odette', 'Sandrone', 'Anastasya', 'TravelerCryo'];
const LUNAR = { lc: ['Flins', 'Ineffa', 'Columbina'], lcr: ['Zibai', 'Linnea', 'Columbina'], lb: ['Lauma', 'Nefer', 'Columbina'] };
const HEAL = ['Xianyun', 'Bennett', 'Jean', 'Qiqi', 'Diona', 'Baizhu', 'KukiShinobu', 'Escoffier', 'Chevreuse', 'Alyosha', 'Barbara', 'Iansan', 'Xilonen', 'Linnea', 'Ifa'];
const SHIELD = ['Nicole', 'Ineffa', 'Layla', 'Diona', 'Baizhu', 'Kirara', 'Noelle'];
const L = (s) => s.split(' ').map(x => { const [p, w] = x.split('*'); return h(p, +(w || 1)); });

function ctx(keys, meta) {
  const e = keys.map(k => meta.C[k].e), els = new Set(e), n = x => e.filter(y => y === x).length, has = (...a) => a.some(k => keys.includes(k));
  // Stellar reactions only run cleanly when nobody brings Pyro, Hydro or Dendro
  const linch = has(...LINCH) && !['pyro', 'hydro', 'dendro'].some(x => els.has(x)), sc = linch && els.has('cryo') && els.has('electro'), ss = linch && !sc && els.has('cryo') && els.has('anemo');
  return { keys, els, n, has, sc, ss, stellar: sc || ss, lc: has(...LUNAR.lc) && els.has('electro') && els.has('hydro'), lcr: has(...LUNAR.lcr) && els.has('geo') && els.has('hydro'), lb: has(...LUNAR.lb) && els.has('dendro') && els.has('hydro'), heal: has(...HEAL), pyroApp: has('Mavuika', 'Xiangling', 'Durin', 'Bennett', 'Arlecchino'), electroApp: keys.some(k => meta.C[k].e === 'electro' && !['Iansan', 'RaidenShogun'].includes(k)), main: keys[0], mainEl: meta.C[keys[0]].e, phec: PHEC.filter(x => els.has(x)) };
}
// stellar hits come in a Stellar-Conduct and a Stellar Swirl version
const ST = (hits, c) => hits.map(x => { const p = x.path.join('.'); if (!/Sc(\d|Dmg)|Stellar/.test(p)) return x; if (!c.stellar) return null;
  return c.ss ? { ...x, path: p.replace(/Sc(\d)$/, 'Ss$1').replace(/ScDmg/, 'SsDmg').replace(/stellarconduct/i, m => m[0] === 'S' ? 'Stellarswirl' : 'stellarswirl').replace(/(beam|prism|ray)StellarDmg/, '$1SsDmg').split('.') } : x; }).filter(Boolean);
const amp = (hits, re, f, kind) => hits.flatMap(x => re.test(x.path.join('.')) ? [{ ...x, weight: x.weight * (1 - f), reaction: undefined }, { ...x, weight: x.weight * f, reaction: kind }] : [x]);
const saved = (acc, k) => (root.ROT[k] || []).map(([p, w, x]) => h(p, w, x || {}));
const swirls = c => c.ss ? L('reaction.stellarswirl*6 reaction.stellarswirl_vortex2*3') : (c.phec[0] ? [h('reaction.' + (c.phec.includes(c.mainEl) ? c.mainEl : c.phec[0]) + 'Swirl', 6)] : []);

// src: S = rotation saved in the account, A = Akelarre's published rotation, G = common community rotation
const MAIN = {
  Xiao: { src: 'A', field: 13.8, t: 20.57, hits: c => C.xiaoRotation({ stellar: c.ss }), lite: c => [...L('plunging.high*8 plunging.dmg*5 passive3.feather*3'), h('plunging.high', 2, { off: ['Xianyun:Xianyun.a4HasStacks'] }), h('skill.press', 2, { off: ['Xiao:Xiao.inBurst'] }), ...(c.ss ? L('reaction.stellarswirl*10 reaction.stellarswirl_vortex2*4') : [])], need: ['Xianyun'], heavy: 1 },
  Neuvillette: { src: 'G', field: 14, t: 20, hits: () => L('charged.judgmentDmg*32 skill.skillDmg*2 burst.skillDmg burst.waterfallDmg*2'), set: c => ({ 'Neuvillette.a1Stacks': String(Math.min(3, c.els.size)), 'Neuvillette.a4Hp': '50' }) },
  Skirk: { src: 'A', field: 13, t: 21, ok: c => [...c.els].every(e => e === 'cryo' || e === 'hydro') && c.els.has('hydro'), hits: () => L('skill.0*10 skill.1*10 skill.2*2 skill.3*2 skill.4*2 skill.chargedDmg*3'), set: () => ({ 'Skirk.burstSerpentOver': '12', 'Skirk.a4DeathStacks': '3' }) },
  Arlecchino: { src: 'G', field: 13, t: 20, hits: c => amp(L('skill.spikeDmg skill.finalDmg skill.sigilDmg*3 charged.dmg normal.0*9 normal.1*9 normal.2*9 burst.burstDmg*0'), /normal/, c.has('Xingqiu', 'Furina', 'Columbina') ? .4 : 0, 'vaporize'), set: () => ({ 'Arlecchino.bondPercent': '90' }) },
  Clorinde: { src: 'G', field: 13, t: 20, hits: () => L('skill.piercingDmg*9 skill.thrust3Dmg*3 skill.bladeDmg*2 burst.skillDmg*5'), set: () => ({ 'Clorinde.a1Reactions': '3', 'Clorinde.a4BondChanges': '2' }), ok: c => c.els.size > 1 },
  Alhaitham: { src: 'G', field: 13, t: 20, ok: c => c.els.has('electro'), hits: () => amp(L('skill.rushDmg skill.mirrorDmg1*17 burst.instanceDmg*8 normal.0*5 normal.1*5 normal.2*5'), /mirror|instance/, .35, 'spread'), set: () => ({ 'Alhaitham.mirrorsConsumed': '3' }) },
  Mavuika: { src: 'S', field: 10, t: 19, hits: (c, a) => amp(saved(a, 'Mavuika').length ? saved(a, 'Mavuika') : L('burst.skillDmg skill.chargedCyclicDmg*16 skill.sprintDmg*6 skill.chargedFinalDmg*3'), /burst|Cyclic|Final/, c.has('Furina', 'Mona', 'Xingqiu', 'Columbina', 'Aino') ? .4 : 0, 'vaporize'), set: c => ({ 'Mavuika.burstSpirit': c.has('Iansan', 'Xilonen') ? '180' : '150', 'Mavuika.a4TimeSinceBurst': '4' }) },
  Mualani: { src: 'S', field: 8, t: 18, hits: (c, a) => (saved(a, 'Mualani', 0) || []).map(x => ({ ...x, weight: x.weight })).flatMap(x => { const f = c.pyroApp ? 1 : c.els.has('pyro') ? .34 : 0; return [{ ...x, weight: x.weight * f, reaction: 'vaporize' }, { ...x, weight: x.weight * (1 - f), reaction: undefined }]; }) },
  Varesa: { src: 'S', field: 13, t: 20, hits: (c, a) => saved(a, 'Varesa', 1) || [], set: () => ({ 'Varesa.a4NsBurst': '1' }) },
  Varka: { src: 'S', field: 12, t: 19, ok: c => c.phec.length >= 1, hits: (c, a) => saved(a, 'Varka', 0) || [] },
  Flins: { src: 'S', field: 13, t: 20, ok: c => c.lc, hits: (c, a) => saved(a, 'Flins', 0) || [] },
  Zibai: { src: 'S', field: 13, t: 20, ok: c => c.lcr, hits: (c, a) => saved(a, 'Zibai', 0) || [] },
  Sandrone: { src: 'S', field: 12.5, t: 21.5, ok: c => c.stellar, hits: (c, a) => ST(saved(a, 'Sandrone', 0) || [], c) },
  Anastasya: { src: 'S', field: 13.5, t: 19.5, ok: c => c.sc, hits: (c, a) => ST((saved(a, 'Anastasya', 1) || []).map(x => ({ ...x, bonusStats: {} })), c), set: () => ({ 'Anastasya.blessing': 'honor', 'Anastasya.newWorld': '', 'Anastasya.sealedSelf': '' }) },
  Vesna: { src: 'S', field: 12, t: 18, ok: c => c.ss, hits: (c, a) => saved(a, 'Vesna', 0) || [] },
  Lohen: { src: 'K', field: 13, t: 20.5, hits: c => amp(L('skill.0*11 skill.chargedDmg*11 skill.etchDmg*8 burst.burstDmg*6'), /./, c.pyroApp ? .45 : 0, 'melt'), set: () => ({ 'Lohen.willConsumed': '100' }) },
  Wanderer: { src: 'G', field: 11, t: 20, hits: () => L('skill.dmg normal.0*9 normal.1*9 charged.dmg*6 passive2.dmg*8 burst.dmg*5'), set: () => ({ 'Wanderer.c2Points': '40' }) },
  YumemizukiMizuki: { src: 'A', field: 11, t: 19, ok: c => c.phec.length >= 1, hits: c => [...L('skill.skillDmg*2 skill.contDmg*14 lockedPassive.skillContDmg*4 burst.skillDmg burst.shockwaveDmg*8'), ...(c.ss ? L('lockedPassive.skillContSsDmg*4 constellation1.ssDmg*3 reaction.stellarswirl*14 reaction.stellarswirl_vortex2*5') : [h('constellation1.dmg', 3), h('reaction.' + (c.phec[0] || 'pyro') + 'Swirl', 14)])] },
};
const SUP = {
  Furina: { t: 2.9, hits: () => L('skill.bubbleDmg burst.skillDmg skill.usherDmg*6 skill.chevalDmg*12 skill.crabDmg*4'), set: c => ({ 'Furina.burstFanfare': c.heal ? '400' : '250' }) },
  Xianyun: { t: 2.9, hits: c => L('skill.trailDmg skill.firstLeapDmg burst.instantDmg burst.coordinatedDmg*' + (c.has('Xiao', 'Varesa') ? 8 : 0)), set: c => ({ 'Xianyun.a1Stacks': '2', 'Xianyun.c6SkyladderUses': '', 'Xianyun.v74': c.main === 'Xiao' ? 'on' : '', 'Xianyun.v74shred': c.main === 'Xiao' ? 'anemo' : '' }) },
  Faruzan: { t: 1.1, ok: c => c.mainEl === 'anemo', hits: () => L('burst.dmg skill.vortexDmg*6') },
  Iansan: { t: 1.4, hits: () => L('skill.skillDmg burst.skillDmg'), set: () => ({ 'Iansan.burstNs': '54' }) },
  Bennett: { t: 1.7, hits: () => L('skill.press burst.dmg') },
  Nicole: { t: 1.2, hits: () => L('skill.skillDmg') },
  Durin: { t: 2.4, hits: (c, a) => saved(a, 'Durin', 0) || L('skill.purityDmg burst.purityDmg1 burst.purityDmg2 burst.purityDmg3 burst.whiteDmg*14'), set: () => ({ 'Durin.burstForm': 'white' }) },
  Columbina: { t: 2.6, hits: c => L('skill.skillDmg burst.skillDmg skill.continuousDmg*9' + (c.lc ? ' skill.lunarchargedDmg*3' : c.lcr ? ' skill.lunarcrystallizeDmg*3 reaction.lunarcrystallize*5' : c.lb ? ' skill.lunarbloomDmg*3' : '')) },
  Ineffa: { t: 2.2, hits: c => L('skill.skillDmg burst.skillDmg skill.birgittaDmg*10' + (c.lc ? ' passive1.dmg*10 reaction.lunarcharged*4' : '')) },
  Sucrose: { t: 2.2, hits: c => [...L('skill.press*2 burst.dot*3'), ...(c.phec[0] ? [h('burst.' + c.phec[0], 3)] : []), ...swirls(c)] },
  KaedeharaKazuha: { t: 2.2, hits: c => [...L('skill.press skill.plow burst.dmg burst.dot*4'), ...(c.phec[0] ? [h('burst.absorb', 4), h('passive1.absorb', 1)] : []), ...swirls(c)] },
  Fischl: { t: 1.4, hits: () => L('skill.summonDmg skill.ozDmg*10 burst.dmg passive2.dmg*5 constellation6.ozActiveCharDmg*7') },
  YaeMiko: { t: 1.6, hits: (c, a) => ST(saved(a, 'YaeMiko', 0) || L('skill.dmg3*12'), c) },
  Odette: { t: 3.4, hits: c => ST(L('skill.skillDmg skill.codaDotDmg*4 skill.codaStellarconductDmg constellation1.stellarconduct_dmg skill.plumeDmg*5 skill.plumeStellarconductDmg*5 skill.wingDmg*5 skill.wingStellarconductDmg*5'), c) },
  Anastasya: { t: 2.8, ok: c => c.stellar, hits: c => ST(L('skill.tapDmg burst.newWorldDmg skill.crownDmg*7 skill.crownScDmg*7 burst.crownAddlScDmg*5 burst.triumphScDmg'), c), set: () => ({ 'Anastasya.blessing': 'love' }) },
  Mitya: { t: 1.2, hits: (c, a) => saved(a, 'Mitya', 0) || [] },
  Alyosha: { t: 1.9, hits: () => L('skill.pressDmg burst.fieldDmg*6 burst.tugarinDmg*8') },
  Xilonen: { t: 2.2, hits: () => L('skill.rushDmg normal.ns0 normal.ns1 burst.skillDmg*.5') },
  Escoffier: { t: 2.1, hits: () => L('skill.skillDmg skill.parfaitDmg*9 burst.skillDmg') },
  Xingqiu: { t: 2.4, ok: c => ['Arlecchino', 'Clorinde', 'Alhaitham'].includes(c.main), hits: () => L('skill.press1 skill.press2 burst.dmg*42') },
  Xiangling: { t: 2.1, hits: () => L('skill.press*4 burst.dmg1 burst.dmg2 burst.dmg3 burst.dmgNado*12') },
  KukiShinobu: { t: .9, hits: () => L('skill.pressDmg skill.ringDmg*8') },
  Nahida: { t: 1, hits: () => L('skill.holdDmg skill.karmaDmg*8') },
  Linnea: { t: 1.2, hits: (c, a) => (saved(a, 'Linnea', 0) || L('skill.hammerDmg*5 skill.pummelerDmg*10')).filter(x => c.lcr || x.path[0] !== 'reaction') },
  Illuga: { t: 1.8, ok: c => c.mainEl === 'geo', hits: () => L('skill.pressDmg burst.skillDmg constellation2.dmg*3') },
  Prune: { t: 2.2, ok: c => c.phec.length > 0, hits: c => L(`skill.ringDmg skill.clang${c.phec[0]}Dmg burst.skillDmg burst.bellDmg*6 passive1.${c.phec[0]}Dmg*6`) },
  Aino: { t: 2, hits: () => L('skill.dmg1 skill.dmg2 burst.ballDmg*7') },
  Chevreuse: { t: 1.2, ok: c => c.els.has('pyro') && c.els.has('electro') && c.els.size === 2, hits: () => L('skill.holdDmg') },
  TravelerCryo: { t: 2.4, ok: c => c.stellar, hits: c => L('skill.skillDmg skill.crystalDmg*5' + (c.sc ? ' burst.javelinStellarconductDmg*4 lockedPassive.stellarconductDmg1 lockedPassive.stellarconductDmg2' : ' burst.javelinStellarswirlDmg*4 lockedPassive.stellarswirlDmg1 lockedPassive.stellarswirlDmg2')) },
  Lauma: { t: 1.6, ok: c => c.lb, hits: () => L('skill.pressDmg skill.frostgroveDmg*7') },
  Rosaria: { t: 1.9, hits: () => L('skill.hit1 skill.hit2 burst.hit1 burst.hit2 burst.dotDmg*4') },
  Ifa: { t: 2.6, ok: c => c.phec.length > 0, hits: c => [...L('skill.tonicDmg*5 burst.skillDmg burst.' + c.phec[0]), ...swirls(c)] },
  Layla: { t: 1.4, hits: () => L('skill.skillDmg skill.starDmg*8') },
  Baizhu: { t: 1.7, ok: c => c.els.has('hydro') || c.els.has('electro'), hits: () => L('skill.dmg burst.dmg*5') },
  Mona: { t: 2.2, hits: () => L('skill.dot*4 skill.dmg burst.dmg'), set: () => ({ 'Mona.Omen': '' }) },
  Qiqi: { t: .9, hits: () => L('skill.castDmg skill.tickDmg*6') },
  Diona: { t: 1.8, hits: () => L('skill.skillDmg*5 burst.skillDmg burst.fieldDmg*6') },
  Jean: { t: 2, hits: () => L('skill.dmg burst.dmg') },
  Albedo: { t: .8, hits: () => L('skill.dmg skill.blossom*8') },
  RaidenShogun: { t: .7, hits: () => L('skill.dmg skill.coorDmg*18') },
  Mavuika: { t: 2.8, hits: () => L('skill.skillDmg skill.radianceDmg*7 burst.skillDmg'), set: () => ({ 'Mavuika.burstSpirit': '100', 'Mavuika.a4TimeSinceBurst': '4' }) },
};
// a buff counts only when the team can really trigger it
const OFF = /RecklessCinnabar|c4BelowHP|underHP|offField|BelowHP|c6Pneuma|overrideSame|overrideOther|WolfishTracker|PressTheAdvantage|EchoesOfAnOffering|TheWidsith|DesertPavilion|SongOfDaysPast|CalamityOfEshu|ThrillingTalesOfDragonSlayers/;
function allowed(p, o, m, c, meta) {
  const [a, b] = p.split('.'), el = meta.C[m.key].e, main = m.key === c.main;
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
    else if (x.p === 'FragmentOfHarmonicWhimsy.stacks') v = '3';
    C.setC(m, x.p, v);
  }
  if (role && role.set) for (const [k, v] of Object.entries(role.set(c))) if (!(c.live && /\.v74/.test(k))) C.setC(m, k, v);
}
const REACT = { vaporize: c => c.els.has('hydro') && c.els.has('pyro'), melt: c => c.els.has('cryo') && c.els.has('pyro'), spread: c => c.els.has('dendro') && c.els.has('electro'), aggravate: c => c.els.has('dendro') && c.els.has('electro') };
function valid(keys, c, meta, loose) {         // reactions and partners this team needs
  const R = MAIN[keys[0]];
  if (loose) return !!R && keys.slice(1).every(k => SUP[k]);
  if (!R) return false;
  if (!loose && R.ok && !R.ok(c)) return false;
  for (const k of keys.slice(1)) if (!SUP[k] || (!loose && SUP[k].ok && !SUP[k].ok(c))) return false;
  if (R.need && keys.length === 4 && !R.need.every(k => keys.includes(k))) return false;
  if (c.stellar && ['Sandrone', 'Anastasya', 'Vesna'].includes(c.main) && [...c.els].some(e => !(c.sc ? ['cryo', 'electro', 'anemo'] : ['cryo', 'anemo']).includes(e))) return false;
  if (['Flins'].includes(c.main) && [...c.els].some(e => !['electro', 'hydro', 'anemo'].includes(e))) return false;
  if (c.main === 'Zibai' && [...c.els].some(e => !['geo', 'hydro'].includes(e))) return false;
  if (!c.stellar && c.phec.length > 2) return false;
  return true;
}
const ok = (keys, meta) => valid(keys, ctx(keys, meta), meta), sustain = keys => keys.some(k => HEAL.includes(k) || SHIELD.includes(k));
function build(keys, acc, meta, enemy, gear, opt = {}) {  // keys[0] is the on-field character
  const live = enemy && enemy.live; if (enemy) { enemy = { ...enemy }; delete enemy.live; }
  const c = { ...ctx(keys, meta), live }, R = MAIN[keys[0]];
  if (!R || !valid(keys, c, meta, opt.loose)) return null;
  let sum = 0; const cryo2 = c.n('cryo') >= 2;   // Cryo resonance needs Cryo on the enemy, which reactions keep removing
  const members = keys.map((k, i) => { const role = i ? SUP[k] : R, m = C.member(k, acc, meta); if (gear && gear[k]) Object.assign(m, C.clone(gear[k])); m.offField = i > 0;
    m.rotation = (opt.lite && role.lite ? role.lite(c) : role.hits(c, acc)).map(x => x.reaction && !REACT[x.reaction](c) ? { ...x, reaction: undefined } : x).filter(x => x.weight > 0).filter(x => !/^constellation(\d)/.test(x.path[0]) || m.constellation >= +x.path[0].slice(-1)); if (cryo2) m.bonusStats.critRate_ = (m.bonusStats.critRate_ || 0) + (c.stellar || !c.els.has('hydro') ? 7.5 : 15);
    condition(m, c, meta, role, opt.allSets); if (i) sum += role.t; return m; });
  const duration = +Math.max(R.t, R.field + sum + .5).toFixed(2);
  return { live, name: keys.map(k => meta.C[k].n).join(', '), active: keys[0], duration, enemy: enemy || { enemyLevel: 100 }, conditional: { resonance: c.n('geo') >= 2 && (c.lcr || c.has(...SHIELD)) ? { EnduringRock: 'on', EnduringRockHit: 'on' } : {}, reaction: c.sc ? { polestarStacks: '10', oppInsidePole: 'on' } : {} }, members, note: '', sustain: c.heal || c.has(...SHIELD) };
}
const talentOf = k => ({ Neuvillette: 'auto', Arlecchino: 'auto', Xiao: 'auto', Mualani: 'skill', YumemizukiMizuki: 'skill', Vesna: 'skill', Flins: 'skill', Zibai: 'skill', Varka: 'skill', Varesa: 'auto', Sandrone: 'auto', Mavuika: 'skill', Anastasya: 'skill', Skirk: 'skill', Clorinde: 'skill', Alhaitham: 'skill', Lohen: 'skill', Wanderer: 'auto' })[k];
const mains = acc => acc.characters.filter(c => MAIN[c.key] && c.level >= 80 && c.talent[talentOf(c.key)] >= 6).map(c => c.key);
const sups = acc => acc.characters.filter(c => SUP[c.key] && c.level >= 70).map(c => c.key);
root.Roles = { MAIN, SUP, allowed, ok, sustain, ctx, condition, build, mains, sups, HEAL, SHIELD, SRC: { S: 'Built-in rotation', A: "Akelarre's rotation", K: 'KQM guide rotation', G: 'Generic rotation' } };
})(typeof window === 'undefined' ? globalThis : window);
