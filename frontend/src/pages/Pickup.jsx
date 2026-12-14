import { useEffect, useState } from 'react'
import { api, todayStr } from '../api'
import { Field, QtyGrid, Confirm, Empty, PageLoader, ListLoader } from '../components/ui'
import { Truck, Loader2, Trash2, PackageCheck } from 'lucide-react'

export default function Pickup({ notify }) {
  const [products, setProducts] = useState([])
  const [trucks, setTrucks] = useState([])
  const [drivers, setDrivers] = useState([])
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [listLoading, setListLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [del, setDel] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ truck_id: '', driver_id: '', pickup_date: todayStr(), notes: '' })
  const [qty, setQty] = useState({})

  const PATHS = ['/products', '/trucks', '/drivers', '/pickups?today=1']
  const apply = ([p, t, dr, l]) => {
    setProducts(p)
    setTrucks(t.filter((x) => x.is_active))
    setDrivers(dr.filter((x) => x.is_active))
    setList(l.data || [])
    setForm((f) => ({ ...f, truck_id: f.truck_id || t[0]?.id || '', driver_id: f.driver_id || dr[0]?.id || '' }))
  }
  const cachedAll = () => {
    const all = PATHS.map((p) => api.peek(p))
    return all.every(Boolean) ? all : null
  }

  const load = async (initial = false) => {
    const cached = initial ? cachedAll() : null
    if (cached) { apply(cached); setLoading(false) }
    else if (initial) setLoading(true)
    else setListLoading(true)
    try {
      apply(await Promise.all(PATHS.map((p) => api.get(p))))
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setLoading(false)
      setListLoading(false)
    }
  }
  useEffect(() => { load(true) }, [])
  const total = Object.values(qty).reduce((a, b) => a + (Number(b) || 0), 0)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.truck_id || !form.driver_id) return notify('Select truck and driver', 'error')
    if (total <= 0) return notify('Enter at least one quantity', 'error')
    setSaving(true)
    try {
      await api.post('/pickups', { ...form, items: products.map((p) => ({ product_id: p.id, quantity: Number(qty[p.id] || 0) })) })
      notify(`Saved — ${total} loaded`)
      setQty({})
      await load(false)
    } catch (e) { notify(e.message, 'error') } finally { setSaving(false) }
  }

  const remove = async () => {
    setDeleting(true)
    try { await api.del(`/pickups/${del.id}`); notify('Deleted'); setDel(null); await load(false) }
    catch (e) { notify(e.message, 'error') }
    finally { setDeleting(false) }
  }

  if (loading) return <PageLoader label="Loading pickup…" />

  return (
    <div className="stack-lg">
      <form onSubmit={submit} className="card w-full p-4">
        <div className="stack">
          <Field label="Truck">
            <select className="field" value={form.truck_id} onChange={(e) => setForm({ ...form, truck_id: e.target.value })} required>
              <option value="">Select truck…</option>
              {trucks.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Driver">
            <select className="field" value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })} required>
              <option value="">Select driver…</option>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
          <Field label="Date">
            <input type="date" className="field" value={form.pickup_date} onChange={(e) => setForm({ ...form, pickup_date: e.target.value })} required />
          </Field>
          <Field label="Quantities">
            <QtyGrid products={products} values={qty} onChange={(id, v) => setQty({ ...qty, [id]: v })} />
          </Field>
        </div>

        <div className="mt-5 rounded-2xl bg-[#eff6ff] px-4 py-3">
          <p className="text-sm font-bold text-[#1e40af]">Total: <span className="font-display text-xl font-extrabold">{total}</span></p>
        </div>
        <button type="submit" className="btn-primary mt-4" disabled={saving}>
          {saving ? <><Loader2 size={18} className="animate-spin" /> Saving…</> : <><PackageCheck size={18} /> Save Pickup</>}
        </button>
      </form>

      <section className="card w-full overflow-hidden">
        <div className="border-b border-[#f3f4f6] px-4 py-3.5">
          <h3 className="font-display font-extrabold">Today&apos;s pickups</h3>
        </div>
        {listLoading ? <ListLoader label="Refreshing…" />
          : list.length === 0 ? <Empty icon={Truck} title="No pickup yet" />
          : list.map((p) => (
            <div key={p.id} className="border-b border-[#f3f4f6] px-4 py-4 last:border-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{p.truck?.name}</p>
                  <p className="text-xs text-[#9ca3af]">{p.driver?.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip bg-[#eff6ff] text-[#2563eb]">{p.total_quantity}</span>
                  <button type="button" onClick={() => setDel(p)} className="rounded-lg p-2 text-[#d1d5db]"><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.items.map((i) => <span key={i.id} className="chip bg-[#f3f4f6] text-[#4b5563]">{i.product?.emoji} {i.quantity}</span>)}
              </div>
            </div>
          ))}
      </section>

      <Confirm open={!!del} onClose={() => !deleting && setDel(null)} onConfirm={remove} loading={deleting} title="Delete pickup?" message="This pickup will be removed." />
    </div>
  )
}
