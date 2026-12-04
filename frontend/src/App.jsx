import { useCallback, useState } from 'react'
import { LayoutDashboard, Warehouse, Store, Building2, ClipboardList, Truck, History, MoreHorizontal, X, Route, LogOut } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Pickup from './pages/Pickup'
import Delivery from './pages/Delivery'
import Shops from './pages/Shops'
import Report from './pages/Report'
import Fleet from './pages/Fleet'
import HistoryPage from './pages/History'
import Login from './pages/Login'
import { Toast } from './components/ui'
import { useAuth } from './auth'

const TABS = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'pickup', label: 'Pickup', icon: Warehouse },
  { id: 'delivery', label: 'Delivery', icon: Store },
  { id: 'report', label: 'Report', icon: ClipboardList },
  { id: 'more', label: 'More', icon: MoreHorizontal },
]

const MORE = [
  { id: 'shops', label: 'Shops', icon: Building2, hint: 'Name & area' },
  { id: 'fleet', label: 'Fleet & Products', icon: Truck, hint: 'Trucks, drivers, products' },
  { id: 'history', label: 'History', icon: History, hint: 'Past records' },
]

const TITLES = {
  dashboard: 'Home', pickup: 'Pickup', delivery: 'Delivery', report: 'Daily Report',
  shops: 'Shops', fleet: 'Fleet & Products', history: 'History',
}

export default function App() {
  const { user, isAuthed, logout } = useAuth()
  const [page, setPage] = useState('dashboard')
  const [moreOpen, setMoreOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3200)
  }, [])

  const go = (id) => {
    if (id === 'more') { setMoreOpen(true); return }
    setPage(id)
    setMoreOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const doLogout = async () => {
    setLoggingOut(true)
    try { await logout() } finally { setLoggingOut(false); setMoreOpen(false) }
  }

  if (!isAuthed) return <Login />

  const tabActive = ['dashboard', 'pickup', 'delivery', 'report'].includes(page) ? page : 'more'

  const content = {
    dashboard: <Dashboard go={go} />,
    pickup: <Pickup notify={notify} />,
    delivery: <Delivery notify={notify} />,
    shops: <Shops notify={notify} />,
    report: <Report notify={notify} />,
    fleet: <Fleet notify={notify} />,
    history: <HistoryPage notify={notify} />,
  }[page]

  return (
    <div className="app-shell">
      <header className="sticky top-0 z-30 border-b border-[#eceff3] bg-white/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white">
            <Route size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[11px] font-extrabold tracking-[0.14em] text-[#2563eb]">STOCKROUTE</p>
            <h1 className="font-display truncate text-lg font-extrabold text-[#111827]">{TITLES[page]}</h1>
          </div>
          <div className="text-right">
            <p className="truncate max-w-28 text-[11px] font-bold text-[#111827]">{user?.name?.split(' ')[0]}</p>
            <p className="text-[10px] font-semibold text-[#9ca3af]">
              {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </p>
          </div>
        </div>
      </header>

      <main key={page} className="page">{content}</main>

      <nav className="bottom-nav no-print" aria-label="Main">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tabActive === t.id ? 'active' : ''} onClick={() => go(t.id)}>
            <t.icon size={20} strokeWidth={tabActive === t.id ? 2.5 : 2} aria-hidden />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 mx-auto max-w-[480px]" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute right-0 bottom-0 left-0 rounded-t-3xl bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold">More</h2>
                <p className="text-xs font-semibold text-[#9ca3af]">{user?.name}</p>
              </div>
              <button type="button" className="rounded-full bg-[#f3f4f6] p-2" onClick={() => setMoreOpen(false)}><X size={18} /></button>
            </div>
            <div className="stack">
              {MORE.map((m) => (
                <button key={m.id} type="button" onClick={() => go(m.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-[#eceff3] bg-[#f9fafb] p-4 text-left">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#2563eb] shadow-sm"><m.icon size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold text-[#111827]">{m.label}</span>
                    <span className="block text-xs font-medium text-[#9ca3af]">{m.hint}</span>
                  </span>
                </button>
              ))}
              <button type="button" onClick={doLogout} disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-left text-rose-600">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm"><LogOut size={20} /></span>
                <span className="text-[15px] font-bold">{loggingOut ? 'Signing out…' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </div>
  )
}
