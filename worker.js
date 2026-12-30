importScripts('engine.js?v=15', 'core.js?v=15', 'rotations.js?v=15', 'teams.js?v=15', 'roles.js?v=15', 'bosses.js?v=15', 'solver.js?v=15');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
