// Tiny local save server for the planning map (road-map.html).
// Run:  node viewer/road-template/save-server.cjs     (port 5174, this machine only)
// The "Save layout to project" button posts the layout here; it is written to layouts/<area>.json
// and the page is rebuilt so the saved layout becomes the starting layout.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const HERE = __dirname, DIR = path.join(HERE, 'layouts'), PORT = 5174
const AREAS = fs.readdirSync(HERE, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(HERE, d.name, 'road-template.json'))).map(d => d.name)
let building = false, again = false
function rebuild() {
  if (building) { again = true; return }
  building = true
  const p = spawn(process.platform === 'win32' ? 'python' : 'python3', ['build_road_map.py'], { cwd: HERE, stdio: 'inherit' })
  p.on('close', c => { building = false; console.log('rebuild finished, code', c); if (again) { again = false; rebuild() } })
  p.on('error', e => { building = false; console.log('could not rebuild:', e.message) })
}
http.createServer((req, res) => {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }
  const send = (c, o) => { res.writeHead(c, { ...cors, 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)) }
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end() }
  if (req.method === 'GET' && req.url === '/ping') return send(200, { ok: true, areas: AREAS })
  const m = /^\/save\/([a-z0-9-]+)$/.exec(req.url || '')
  if (req.method !== 'POST' || !m || !AREAS.includes(m[1])) return send(404, { ok: false, error: 'unknown area or route' })
  let body = '', big = false
  req.on('data', d => { body += d; if (body.length > 1e6) { big = true; req.destroy() } })
  req.on('end', () => {
    if (big) return
    try {
      const o = JSON.parse(body)
      if (!o || !Array.isArray(o.on)) throw new Error('not a layout')
      fs.mkdirSync(DIR, { recursive: true })
      fs.writeFileSync(path.join(DIR, m[1] + '.json'), JSON.stringify(o, null, 1) + '\n')
      console.log('saved layouts/' + m[1] + '.json')
      send(200, { ok: true, file: 'layouts/' + m[1] + '.json' })
      rebuild()
    } catch (e) { send(400, { ok: false, error: e.message }) }
  })
}).listen(PORT, '127.0.0.1', () => console.log('Layout save server on http://127.0.0.1:' + PORT + ' (areas: ' + AREAS.join(', ') + ')'))
