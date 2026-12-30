const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2]), file = path.join(dir, 'a.ts'); const src = fs.readFileSync(file, 'utf8');
fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, skipLibCheck: true, target: 'es2022', module: 'nodenext', moduleResolution: 'nodenext', types: ['node'], noEmit: true }, files: ['a.ts'] }));
const p = spawn('node', [path.join(dir, 'node_modules/typescript/lib/tsserver.js'), '--disableAutomaticTypingAcquisition']); let seq = 0, buf = ''; const wait = new Map();
p.stdout.on('data', (d) => { buf += d; for (const l of buf.split('\n')) { if (!l.startsWith('{')) continue; let m; try { m = JSON.parse(l); } catch { continue; } if (m.type === 'response' && wait.has(m.request_seq)) { wait.get(m.request_seq)(m); wait.delete(m.request_seq); } } buf = buf.slice(buf.lastIndexOf('\n') + 1); });
const send = (command, args, reply = true) => new Promise((r) => { const s = ++seq; if (reply) wait.set(s, r); p.stdin.write(JSON.stringify({ seq: s, type: 'request', command, arguments: args }) + '\n'); if (!reply) r(); });
const pos = (i) => { const b = src.slice(0, i).split('\n'); return { line: b.length, offset: b.at(-1).length + 1 }; };
(async () => {
  await send('open', { file }, false); const at = pos(src.lastIndexOf('?.name') + 2); const t0 = performance.now();
  const r = await send('completionInfo', { file, ...at }); const first = performance.now() - t0; const names = r.body?.entries.map((e) => e.name) ?? []; const times = [];
  for (let i = 0; i < 7; i++) { await send('change', { file, line: 1, offset: 1, endLine: 1, endOffset: 1, insertString: ' ' }, false); const a = pos(src.lastIndexOf('?.name') + 2); const t = performance.now(); await send('completionInfo', { file, ...a }); times.push(performance.now() - t); }
  times.sort((a, b) => a - b); const t = performance.now(); await send('semanticDiagnosticsSync', { file }); 
  console.log(path.basename(dir).padEnd(12), 'first', Math.round(first), 'ms | after an edit', Math.round(times[3]), 'ms | errors shown', Math.round(performance.now() - t), 'ms | email offered', names.includes('email'), names.length); p.kill();
})();
