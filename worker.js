importScripts('engine.js?v=18', 'core.js?v=18', 'rotations.js?v=18', 'teams.js?v=18', 'roles.js?v=18', 'bosses.js?v=18', 'solver.js?v=18');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
