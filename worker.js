importScripts('engine.js?v=16', 'core.js?v=16', 'rotations.js?v=16', 'teams.js?v=16', 'roles.js?v=16', 'bosses.js?v=16', 'solver.js?v=16');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
