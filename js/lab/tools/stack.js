/* node stack.js <pid> [samples]: where a running node process is (inspector) */
const pid = +process.argv[2], N = +(process.argv[3] || 3), http = require('http'); process.kill(pid, 'SIGUSR1')
setTimeout(() => http.get('http://127.0.0.1:9229/json', r => { let s = ''; r.on('data', d => s += d); r.on('end', () => {
  const ws = new WebSocket(JSON.parse(s)[0].webSocketDebuggerUrl); let id = 0, n = 0; const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }))
  ws.onopen = () => { send('Debugger.enable'); setTimeout(() => send('Debugger.pause'), 300) }
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Debugger.paused') { console.log('--', m.params.callFrames.map(f => `${f.functionName}:${f.location.lineNumber + 1}:${f.location.columnNumber}`).slice(0, 25).join(' < ')); const f = m.params.callFrames[0]; send('Debugger.resume'); if (++n >= N) setTimeout(() => process.exit(), 200); else setTimeout(() => send('Debugger.pause'), 700) } }
}) }), 800)
setTimeout(() => { console.log('time over'); process.exit() }, 20000)
