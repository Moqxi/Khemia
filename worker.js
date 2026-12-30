importScripts('engine.js?v=14', 'core.js?v=14', 'rotations.js?v=14', 'teams.js?v=14', 'roles.js?v=14', 'bosses.js?v=14', 'solver.js?v=14');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
