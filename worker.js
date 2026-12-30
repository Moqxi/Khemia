importScripts('engine.js?v=13', 'core.js?v=13', 'rotations.js?v=13', 'teams.js?v=13', 'roles.js?v=13', 'bosses.js?v=13', 'solver.js?v=13');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
