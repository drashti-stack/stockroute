import { useEffect, useState } from 'react'
import { api, todayStr, inr } from '../api'
import { Field, QtyGrid, Confirm, Empty, PageLoader, ListLoader } from '../components/ui'
import { Store, Loader2, Trash2, Save } from 'lucide-react'

export default function Delivery({ notify }) {
  const [products, setProducts] = useState([])
  const [shops, setShops] = useState([])
  const [pickups, setPickups] = useState([])
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [listLoading, setListLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [del, setDel] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ shop_id: '', warehouse_pickup_id: '', delivery_date: todayStr(), cash_amount: '', online_amount: '' })
  const [qty, setQty] = useState({})

  const PATHS = ['/products', '/shops', '/pickups?today=1', '/deliveries?today=1']
  const apply = ([p, s, pk, l]) => {
    setProducts(p)
    setShops(s.filter((x) => x.is_active))
    setPickups(pk.data || [])
    setList(l.data || [])
    setForm((f) => ({ ...f, warehouse_pickup_id: f.warehouse_pickup_id || pk.data?.[0]?.id || '' }))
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
  const totalQty = Object.values(qty).reduce((a, b) => a + (Number(b) || 0), 0)
  const totalPay = (Number(form.cash_amount) || 0) + (Number(form.online_amount) || 0)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.shop_id) return notify('Select a shop', 'error')
    if (totalQty <= 0) return notify('Enter at least one quantity', 'error')
    setSaving(true)
    try {
      await api.post('/deliveries', {
        ...form,
        warehouse_pickup_id: form.warehouse_pickup_id || null,
        cash_amount: Number(form.cash_amount || 0),
        online_amount: Number(form.online_amount || 0),
        items: products.map((p) => ({ product_id: p.id, quantity: Number(qty[p.id] || 0) })),
      })
      notify(`Saved — ${inr(totalPay)}`)
      setQty({})
      setForm((f) => ({ ...f, cash_amount: '', online_amount: '' }))
      await load(false)
    } catch (e) { notify(e.message, 'error') } finally { setSaving(false) }
  }

  const remove = async () => {
    setDeleting(true)
    try { await api.del(`/deliveries/${del.id}`); notify('Deleted'); setDel(null); await load(false) }
    catch (e) { notify(e.message, 'error') }
    finally { setDeleting(false) }
  }

  if (loading) return <PageLoader label="Loading delivery…" />

  return (
    <div className="stack-lg">
      <form onSubmit={submit} className="card w-full p-4">
        <div className="stack">
          <Field label="Shop">
            <select className="field" value={form.shop_id} onChange={(e) => setForm({ ...form, shop_id: e.target.value })} required>
              <option value="">Select shop…</option>
              {shops.map((s) => <option key={s.id} value={s.id}>{s.name}{s.area ? ` · ${s.area}` : ''}</option>)}
            </select>
          </Field>
          <Field label="Trip (optional)">
            <select className="field" value={form.warehouse_pickup_id} onChange={(e) => setForm({ ...form, warehouse_pickup_id: e.target.value })}>
              <option value="">No trip</option>
              {pickups.map((p) => <option key={p.id} value={p.id}>{p.truck?.name} · {p.driver?.name}</option>)}
            </select>
          </Field>
          <Field label="Date">
            <input type="date" className="field" value={form.delivery_date} onChange={(e) => setForm({ ...form, delivery_date: e.target.value })} required />
          </Field>
          <Field label="Products delivered">
            <QtyGrid products={products} values={qty} onChange={(id, v) => setQty({ ...qty, [id]: v })} />
          </Field>
          <Field label="Cash (₹)">
            <input type="number" min="0" inputMode="numeric" placeholder="0" className="field" value={form.cash_amount} onChange={(e) => setForm({ ...form, cash_amount: e.target.value })} />
          </Field>
          <Field label="Online (₹)">
            <input type="number" min="0" inputMode="numeric" placeholder="0" className="field" value={form.online_amount} onChange={(e) => setForm({ ...form, online_amount: e.target.value })} />
          </Field>
        </div>

        <div className="mt-5 rounded-2xl bg-[#f3f4f6] px-4 py-3">
          <p className="text-sm font-bold text-[#111827]">{totalQty} items · {inr(totalPay)}</p>
        </div>
        <button type="submit" className="btn-accent mt-4" disabled={saving}>
          {saving ? <><Loader2 size={18} className="animate-spin" /> Saving…</> : <><Save size={18} /> Save Delivery</>}
        </button>
      </form>

      <section className="card w-full overflow-hidden">
        <div className="border-b border-[#f3f4f6] px-4 py-3.5">
          <h3 className="font-display font-extrabold">Today · {listLoading ? '…' : list.length}</h3>
        </div>
        {listLoading ? <ListLoader label="Refreshing…" />
          : list.length === 0 ? <Empty icon={Store} title="No delivery yet" />
          : (
          <>
            {list.map((d) => (
              <div key={d.id} className="border-b border-[#f3f4f6] px-4 py-4 last:border-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{d.shop?.name}</p>
                    <p className="text-xs text-[#9ca3af]">{d.shop?.area || '—'} · {d.total_quantity} items</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">{inr(d.total_amount)}</span>
                    <button type="button" onClick={() => setDel(d)} className="rounded-lg p-2 text-[#d1d5db]"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-between bg-[#f9fafb] px-4 py-3.5 text-sm font-bold">
              <span>Total</span>
              <span>{inr(list.reduce((a, d) => a + d.total_amount, 0))}</span>
            </div>
          </>
        )}
      </section>

      <Confirm open={!!del} onClose={() => !deleting && setDel(null)} onConfirm={remove} loading={deleting} title="Delete delivery?" message="This delivery will be removed." />
    </div>
  )
}
