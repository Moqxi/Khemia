importScripts('engine.js', 'core.js', 'rotations.js', 'roles.js', 'bosses.js', 'solver.js');
onmessage = e => { const { id, type, a } = e.data; try { postMessage({ id, ok: Jobs(type, a, p => postMessage({ id, p })) }); } catch (x) { postMessage({ id, err: String(x && x.stack || x).slice(0, 400) }); } };
