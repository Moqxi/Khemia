importScripts('engine.js?v=11', 'core.js?v=11', 'rotations.js?v=11', 'teams.js?v=11', 'roles.js?v=11', 'bosses.js?v=11', 'solver.js?v=11');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
