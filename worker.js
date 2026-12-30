importScripts('engine.js?v=12', 'core.js?v=12', 'rotations.js?v=12', 'teams.js?v=12', 'roles.js?v=12', 'bosses.js?v=12', 'solver.js?v=12');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
