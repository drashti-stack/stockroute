import { useEffect, useState } from 'react'
import { api, todayStr, fmtDate, inr } from '../api'
import { Empty, PageLoader, ListLoader } from '../components/ui'
import { ClipboardList } from 'lucide-react'

export default function Report({ notify }) {
  const [date, setDate] = useState(todayStr())
  const [r, setR] = useState(() => api.peek(`/reports/daily?date=${todayStr()}`) ?? null)
  const [loading, setLoading] = useState(() => !r)

  useEffect(() => {
    const url = `/reports/daily?date=${date}`
    const cached = api.peek(url)
    setR(cached ?? null)
    setLoading(!cached)
    api.get(url)
      .then(setR)
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false))
  }, [date])

  return (
    <div className="stack-lg">
      <input type="date" className="field w-full" value={date} onChange={(e) => setDate(e.target.value)} />

      {loading && !r ? <PageLoader label="Loading report…" /> : null}

      {!loading && r ? (
        <>
          <div className="grid w-full grid-cols-2 gap-3">
            {[
              ['Picked', r.total_picked],
              ['Shops', r.rows.length],
              ['Cash', inr(r.totals.cash)],
              ['Online', inr(r.totals.online)],
            ].map(([l, v]) => (
              <div key={l} className="card p-4">
                <p className="text-[11px] font-bold tracking-wide text-[#9ca3af] uppercase">{l}</p>
                <p className="font-display mt-1 text-xl font-extrabold">{v}</p>
              </div>
            ))}
          </div>

          <section className="card w-full overflow-hidden">
            <div className="border-b border-[#f3f4f6] px-4 py-3.5">
              <h3 className="font-display font-extrabold">Shop-wise · {fmtDate(date)}</h3>
              <p className="mt-0.5 text-xs font-semibold text-[#9ca3af]">Total {inr(r.totals.total)}</p>
            </div>
            {r.rows.length === 0 ? <Empty icon={ClipboardList} title="No deliveries" /> : r.rows.map((row) => (
              <div key={row.shop_id} className="border-b border-[#f3f4f6] px-4 py-4 last:border-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{row.shop.name}</p>
                    <p className="text-xs text-[#9ca3af]">{row.shop.area || '—'}</p>
                  </div>
                  <p className="text-sm font-extrabold">{inr(row.total)}</p>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {r.products.map((p) => (
                    <span key={p.id} className="chip bg-[#f3f4f6] text-[#4b5563]">{p.emoji} {row.quantities[p.id] || 0}</span>
                  ))}
                  <span className="chip bg-[#ecfdf5] text-[#059669]">Cash {inr(row.cash)}</span>
                  <span className="chip bg-[#fffbeb] text-[#d97706]">Online {inr(row.online)}</span>
                </div>
              </div>
            ))}
          </section>
        </>
      ) : null}

      {loading && r ? (
        <div className="card"><ListLoader label="Updating report…" /></div>
      ) : null}
    </div>
  )
}
