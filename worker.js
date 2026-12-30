importScripts('engine.js?v=17', 'core.js?v=17', 'rotations.js?v=17', 'teams.js?v=17', 'roles.js?v=17', 'bosses.js?v=17', 'solver.js?v=17');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
