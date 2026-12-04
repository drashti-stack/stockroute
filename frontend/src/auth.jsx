import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, clearAuth, getStoredUser, getToken, setAuth } from './api'
import { PageLoader } from './components/ui'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser())
  const [booting, setBooting] = useState(!!getToken())

  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('stockroute:logout', onLogout)
    return () => window.removeEventListener('stockroute:logout', onLogout)
  }, [])

  useEffect(() => {
    if (!getToken()) {
      setBooting(false)
      return
    }
    api.get('/me')
      .then((u) => {
        setUser(u)
        setAuth(getToken(), u)
      })
      .catch(() => {
        clearAuth()
        setUser(null)
      })
      .finally(() => setBooting(false))
  }, [])

  const value = useMemo(() => ({
    user,
    isAuthed: !!user,
    async login(username, password) {
      const res = await api.post('/login', { username, password })
      setAuth(res.token, res.user)
      setUser(res.user)
      return res.user
    },
    async logout() {
      try { if (getToken()) await api.post('/logout') } catch {}
      clearAuth()
      setUser(null)
    },
  }), [user])

  if (booting) return (
    <div className="app-shell">
      <PageLoader label="Checking login…" />
    </div>
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
