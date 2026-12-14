const BASE = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'stockroute_token'
const USER_KEY = 'stockroute_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
}

export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  clearCache()
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

async function req(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    // Skip free-tunnel browser interstitial pages (Pinggy / localtunnel)
    'X-Pinggy-No-Screen': 'true',
    'bypass-tunnel-reminder': 'true',
    ...(options.headers || {}),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers })
  } catch {
    throw new Error('Cannot reach API. Deploy the Laravel backend and set VITE_API_URL on Vercel.')
  }

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => ({}))
    : {}

  if (res.status === 401 && !path.includes('/login')) {
    clearAuth()
    window.dispatchEvent(new Event('stockroute:logout'))
  }

  if (!res.ok || !contentType.includes('application/json')) {
    if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
      throw new Error('API is not available on this host. Set VITE_API_URL to your Laravel backend URL.')
    }
    const msg = data.message || (data.errors ? Object.values(data.errors).flat()[0] : 'Something went wrong')
    throw new Error(msg)
  }
  return data
}

// In-memory cache of GET responses so a page you have already opened shows its
// last data instantly while a fresh copy loads in the background.
const cache = new Map()
const inflight = new Map()

export function clearCache() {
  cache.clear()
  inflight.clear()
}

function cachedGet(path) {
  // Share one request when several pages/components ask for the same path at once
  if (inflight.has(path)) return inflight.get(path)
  const p = req(path)
    .then((data) => { cache.set(path, data); return data })
    .finally(() => inflight.delete(path))
  inflight.set(path, p)
  return p
}

// Any write can change what other pages show, so drop cached reads after it
const write = (p, options) => req(p, options).finally(clearCache)

export const api = {
  get: cachedGet,
  peek: (p) => cache.get(p),
  post: (p, body) => write(p, { method: 'POST', body: JSON.stringify(body) }),
  put: (p, body) => write(p, { method: 'PUT', body: JSON.stringify(body) }),
  del: (p) => write(p, { method: 'DELETE' }),
}

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')
export const todayStr = () => new Date().toISOString().slice(0, 10)
export const fmtDate = (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
