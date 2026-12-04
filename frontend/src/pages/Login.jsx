import { useState } from 'react'
import { Loader2, Route, Lock, UserRound } from 'lucide-react'
import { useAuth } from '../auth'

export default function Login() {
  const { login } = useAuth()
  const [username, setUsername] = useState('Nirav Mandaviya')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username.trim(), password)
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell flex min-h-dvh flex-col justify-center px-5 py-8">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111827] text-white shadow-lg">
          <Route size={28} />
        </div>
        <p className="font-display text-xs font-extrabold tracking-[0.18em] text-[#2563eb]">STOCKROUTE</p>
        <h1 className="font-display mt-2 text-2xl font-extrabold text-[#111827]">Manager login</h1>
        <p className="mt-1 text-sm font-medium text-[#9ca3af]">Pickup · Delivery · Collection</p>
      </div>

      <form onSubmit={submit} className="card w-full p-5">
        <div className="stack">
          <label className="block w-full">
            <span className="label">Username</span>
            <div className="relative">
              <UserRound size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#9ca3af]" />
              <input
                className="field pl-11"
                autoComplete="username"
                placeholder="Nirav Mandaviya"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </label>
          <label className="block w-full">
            <span className="label">Password</span>
            <div className="relative">
              <Lock size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#9ca3af]" />
              <input
                type="password"
                className="field pl-11"
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </label>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{error}</div>
        )}

        <button type="submit" className="btn-primary mt-5" disabled={loading}>
          {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in…</> : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
