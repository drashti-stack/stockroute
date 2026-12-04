const API_ORIGIN = process.env.LARAVEL_API_ORIGIN || 'https://acnfb-122-174-67-46.free.pinggy.net'

export default async function handler(req, res) {
  const raw = typeof req.query.path === 'string' ? req.query.path : Array.isArray(req.query.path) ? req.query.path.join('/') : ''
  if (!raw) {
    res.status(400).json({ message: 'Missing path' })
    return
  }

  const qsIndex = req.url.indexOf('?')
  // strip our own path= query and forward remaining query string if any
  const incoming = qsIndex >= 0 ? new URLSearchParams(req.url.slice(qsIndex + 1)) : new URLSearchParams()
  incoming.delete('path')
  const forwardQs = incoming.toString()
  const target = `${API_ORIGIN.replace(/\/$/, '')}/api/${raw.replace(/^\/+/, '')}${forwardQs ? `?${forwardQs}` : ''}`

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Pinggy-No-Screen': 'true',
    'bypass-tunnel-reminder': 'true',
    'User-Agent': 'StockRoute-Vercel-Proxy/1.0',
  }
  if (req.headers.authorization) headers.Authorization = req.headers.authorization

  let body
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {})
  }

  try {
    const upstream = await fetch(target, { method: req.method, headers, body })
    const text = await upstream.text()
    const ct = upstream.headers.get('content-type') || 'application/json'
    res.status(upstream.status).setHeader('Content-Type', ct).send(text)
  } catch (err) {
    res.status(502).json({ message: 'Upstream API unreachable', error: String(err?.message || err) })
  }
}
