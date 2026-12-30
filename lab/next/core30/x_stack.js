// x_stack.js <pid> [times]: where is a running node program at the moment? (kill -USR1 opens its inspector on port 9229) the call stack, a few times
const [, , pid, times = 4] = process.argv; process.kill(+pid, 'SIGUSR1'); const wait = ms => new Promise(r => setTimeout(r, ms))
;(async () => { let l; for (let i = 0; i < 20; i++) { await wait(200); try { l = await (await fetch('http://127.0.0.1:9229/json')).json(); break } catch { } } if (!l) { console.log('no inspector'); process.exit(1) }
  const ws = new WebSocket(l[0].webSocketDebuggerUrl); let id = 0, left = +times; const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }))
  ws.onopen = () => { send('Debugger.enable'); send('Debugger.pause') }
  ws.onmessage = async m => { const d = JSON.parse(m.data); if (d.method !== 'Debugger.paused') return; console.log((process.env.TAIL ? d.params.callFrames.slice(-18) : d.params.callFrames.slice(0, 14)).map(f => (f.functionName || '?') + ':' + (f.location.lineNumber + 1) + ':' + f.location.columnNumber).join(' < ')); send('Debugger.resume'); if (--left > 0) { await wait(700); send('Debugger.pause') } else { await wait(100); process.exit(0) } } })()
setTimeout(() => process.exit(2), 7000)
