// Public URL of the deployed Laravel backend (e.g. https://stockroute-api.onrender.com).
// Set it in Vercel → Project → Settings → Environment Variables. Do not point it at a
// temporary tunnel: free tunnels expire and the whole app breaks when they do.
const API_ORIGIN = process.env.LARAVEL_API_ORIGIN || ''

async function upstreamFetch(target, init, attempts = 2) {
  let lastErr
  for (let i = 0; i < attempts; i++) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 25000)
      const res = await fetch(target, { ...init, signal: ctrl.signal })
      clearTimeout(timer)
      return res
    } catch (err) {
      lastErr = err
      await new Promise((r) => setTimeout(r, 400 * (i + 1)))
    }
  }
  throw lastErr
}

export default async function handler(req, res) {
  if (!API_ORIGIN) {
    res.status(503).json({ message: 'Backend not configured: set LARAVEL_API_ORIGIN on Vercel to your Laravel API URL.' })
    return
  }

  const raw = typeof req.query.path === 'string' ? req.query.path : Array.isArray(req.query.path) ? req.query.path.join('/') : ''
  if (!raw) {
    res.status(400).json({ message: 'Missing path' })
    return
  }

  const qsIndex = req.url.indexOf('?')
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
    const upstream = await upstreamFetch(target, { method: req.method, headers, body })
    const text = await upstream.text()
    const ct = upstream.headers.get('content-type') || 'application/json'
    res.status(upstream.status).setHeader('Content-Type', ct).send(text)
  } catch (err) {
    res.status(502).json({ message: `Laravel API at ${API_ORIGIN} is unreachable`, error: String(err?.message || err) })
  }
}
