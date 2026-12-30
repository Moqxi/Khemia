importScripts('engine.js?v=19', 'core.js?v=19', 'rotations.js?v=19', 'teams.js?v=19', 'roles.js?v=19', 'bosses.js?v=19', 'solver.js?v=19');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
