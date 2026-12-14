import { useEffect, useState } from 'react'
import { api, fmtDate, inr } from '../api'
import { Empty, ListLoader } from '../components/ui'
import { Truck, Store, Route } from 'lucide-react'

export default function History({ notify }) {
  const [kind, setKind] = useState('pickups')
  const [date, setDate] = useState('')
  const [list, setList] = useState(() => api.peek('/pickups?per_page=50')?.data ?? [])
  const [loading, setLoading] = useState(() => !api.peek('/pickups?per_page=50'))

  useEffect(() => {
    const url = `/${kind}?per_page=50${date ? `&date=${date}` : ''}`
    const cached = api.peek(url)
    setList(cached?.data ?? [])
    setLoading(!cached)
    api.get(url)
      .then((r) => setList(r.data || []))
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false))
  }, [kind, date])

  return (
    <div className="stack-lg">
      <div className="grid w-full grid-cols-2 gap-2 rounded-2xl border border-[#eceff3] bg-white p-1.5">
        <button type="button" onClick={() => setKind('pickups')} className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold ${kind === 'pickups' ? 'bg-[#111827] text-white' : 'text-[#6b7280]'}`}>
          <Truck size={16} /> Pickups
        </button>
        <button type="button" onClick={() => setKind('deliveries')} className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold ${kind === 'deliveries' ? 'bg-[#111827] text-white' : 'text-[#6b7280]'}`}>
          <Store size={16} /> Deliveries
        </button>
      </div>
      <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} />

      <section className="card w-full overflow-hidden">
        {loading ? <ListLoader label="Loading history…" />
          : list.length === 0 ? <Empty icon={Route} title="No records" />
          : list.map((x) => (
            <div key={x.id} className="border-b border-[#f3f4f6] px-4 py-4 last:border-0">
              {kind === 'pickups' ? (
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{x.truck?.name}</p>
                    <p className="text-xs text-[#9ca3af]">{x.driver?.name} · {fmtDate(x.pickup_date)}</p>
                  </div>
                  <span className="chip bg-[#eff6ff] text-[#2563eb]">{x.total_quantity}</span>
                </div>
              ) : (
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{x.shop?.name}</p>
                    <p className="text-xs text-[#9ca3af]">{fmtDate(x.delivery_date)}</p>
                  </div>
                  <span className="text-sm font-extrabold">{inr(x.total_amount)}</span>
                </div>
              )}
            </div>
          ))}
      </section>
    </div>
  )
}
