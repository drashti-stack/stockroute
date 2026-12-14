import { useEffect, useState } from 'react'
import { api, inr, fmtDate } from '../api'
import { Package, Store, Banknote, Smartphone, Warehouse } from 'lucide-react'
import { PageLoader } from '../components/ui'

export default function Dashboard({ go }) {
  const [d, setD] = useState(() => api.peek('/dashboard') ?? null)
  const [loading, setLoading] = useState(() => !api.peek('/dashboard'))
  const [err, setErr] = useState('')

  useEffect(() => {
    api.get('/dashboard')
      .then((data) => { setD(data); setErr('') })
      .catch((e) => { if (!api.peek('/dashboard')) setErr(e.message) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader label="Loading dashboard…" />
  if (err) return <div className="card p-4 text-sm font-semibold text-rose-600">{err}</div>
  if (!d) return null

  const stats = [
    { label: 'Picked up', value: d.total_picked_today, icon: Package, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Deliveries', value: d.shop_deliveries_today, icon: Store, color: '#111827', bg: '#f3f4f6' },
    { label: 'Cash', value: inr(d.cash_received_today), icon: Banknote, color: '#059669', bg: '#ecfdf5' },
    { label: 'Online', value: inr(d.online_received_today), icon: Smartphone, color: '#d97706', bg: '#fffbeb' },
  ]

  return (
    <div className="stack-lg">
      <section className="card w-full overflow-hidden bg-[#111827] p-5 text-white">
        <p className="text-xs font-semibold text-white/55">{fmtDate(d.date)}</p>
        <h2 className="font-display mt-2 text-2xl font-extrabold leading-tight">Today&apos;s route</h2>
        <p className="mt-2 text-sm text-white/65">{d.remaining_on_truck_today} still on truck · {inr(d.total_collection_today)} collected</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => go('pickup')} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563eb] text-sm font-bold">
            <Warehouse size={17} /> Pickup
          </button>
          <button type="button" onClick={() => go('delivery')} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-[#111827]">
            <Store size={17} /> Delivery
          </button>
        </div>
      </section>

      <section className="grid w-full grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: s.bg, color: s.color }}>
              <s.icon size={18} />
            </div>
            <p className="text-[11px] font-bold tracking-wide text-[#9ca3af] uppercase">{s.label}</p>
            <p className="font-display mt-1 text-xl font-extrabold text-[#111827]">{s.value}</p>
          </div>
        ))}
      </section>

      <section className="card w-full p-4">
        <h3 className="font-display mb-3 font-extrabold text-[#111827]">Products today</h3>
        <div className="stack">
          {d.by_product.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-[#f9fafb] px-3.5 py-3">
              <span className="text-xl">{p.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{p.name}</p>
                <p className="text-xs font-semibold text-[#9ca3af]">{p.delivered_today} delivered · {p.remaining_today} left</p>
              </div>
              <span className="chip bg-[#eff6ff] text-[#2563eb]">{p.picked_today}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card w-full overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#f3f4f6] px-4 py-3.5">
          <h3 className="font-display font-extrabold">Recent deliveries</h3>
          <button type="button" onClick={() => go('report')} className="text-xs font-bold text-[#2563eb]">Report</button>
        </div>
        {d.recent_deliveries.slice(0, 4).map((del) => (
          <div key={del.id} className="flex items-center gap-3 border-b border-[#f3f4f6] px-4 py-3.5 last:border-0">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{del.shop?.name}</p>
              <p className="text-xs text-[#9ca3af]">{del.total_quantity} items</p>
            </div>
            <p className="text-sm font-extrabold">{inr(del.total_amount)}</p>
          </div>
        ))}
        {d.recent_deliveries.length === 0 && <p className="px-4 py-8 text-center text-sm text-[#9ca3af]">No deliveries yet</p>}
      </section>
    </div>
  )
}
