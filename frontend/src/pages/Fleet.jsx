import { useEffect, useState } from 'react'
import { api } from '../api'
import { Field, Modal, Confirm, Empty, ListLoader } from '../components/ui'
import { Truck, UserRound, Package, Plus, Pencil, Trash2, Loader2 } from 'lucide-react'

const TABS = [
  { id: 'trucks', label: 'Trucks', icon: Truck, url: '/trucks', blank: { name: '', number_plate: '', capacity: '' },
    fields: [['name', 'Name *', 'Truck name'], ['number_plate', 'Number plate *', 'MH-12 AB 1234'], ['capacity', 'Capacity', '150 Petis']] },
  { id: 'drivers', label: 'Drivers', icon: UserRound, url: '/drivers', blank: { name: '', phone: '', license_no: '' },
    fields: [['name', 'Name *', 'Driver name'], ['phone', 'Phone', 'Phone'], ['license_no', 'Licence', 'Licence no.']] },
  { id: 'products', label: 'Products', icon: Package, url: '/products', blank: { name: '', unit: 'Peti', emoji: '📦', color: '#2563eb' },
    fields: [['name', 'Name *', 'Product name'], ['unit', 'Unit', 'Peti / Packet']] },
]

const EMOJIS = ['🥤', '🍊', '🧃', '🥛', '🍹', '🧋', '🍋', '🍎', '🍇', '🍺', '🍾', '💧', '🥫', '📦', '🧴', '🛒']

export default function Fleet({ notify }) {
  const [tab, setTab] = useState(TABS[0])
  const [list, setList] = useState(() => api.peek(TABS[0].url) ?? [])
  const [loading, setLoading] = useState(() => !api.peek(TABS[0].url))
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState(tab.blank)
  const [saving, setSaving] = useState(false)
  const [del, setDel] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    const cached = api.peek(tab.url)
    if (cached) setList(cached)
    else { setList([]); setLoading(true) }
    try {
      setList(await api.get(tab.url))
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [tab])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      edit ? await api.put(`${tab.url}/${edit.id}`, form) : await api.post(tab.url, form)
      notify(edit ? 'Updated' : 'Added')
      setOpen(false); setEdit(null)
      await load()
    } catch (e) { notify(e.message, 'error') } finally { setSaving(false) }
  }

  const remove = async () => {
    setDeleting(true)
    try { await api.del(`${tab.url}/${del.id}`); notify('Deleted'); setDel(null); await load() }
    catch (e) { notify(e.message, 'error') }
    finally { setDeleting(false) }
  }

  const sub = (x) => tab.id === 'trucks' ? x.number_plate : tab.id === 'drivers' ? (x.phone || 'Driver') : x.unit

  return (
    <div className="stack-lg">
      <div className="grid w-full grid-cols-3 gap-2 rounded-2xl border border-[#eceff3] bg-white p-1.5">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t)}
            className={`flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-bold ${tab.id === t.id ? 'bg-[#111827] text-white' : 'text-[#6b7280]'}`}>
            <t.icon size={14} />{t.label}
          </button>
        ))}
      </div>

      <button type="button" className="btn-primary" onClick={() => { setEdit(null); setForm(tab.blank); setOpen(true) }}>
        <Plus size={18} /> Add {tab.label.slice(0, -1)}
      </button>

      <section className="card w-full overflow-hidden">
        {loading ? <ListLoader label={`Loading ${tab.label.toLowerCase()}…`} />
          : list.length === 0 ? <Empty icon={tab.icon} title={`No ${tab.label.toLowerCase()}`} />
          : list.map((x) => (
            <div key={x.id} className="flex items-center gap-3 border-b border-[#f3f4f6] px-4 py-4 last:border-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: tab.id === 'products' ? (x.color || '#2563eb') + '22' : '#eff6ff', color: '#2563eb' }}>
                {tab.id === 'products' ? (x.emoji || '📦') : <tab.icon size={18} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{x.name}</p>
                <p className="truncate text-xs font-semibold text-[#9ca3af]">{sub(x)}</p>
              </div>
              <button type="button" onClick={() => { setEdit(x); setForm(x); setOpen(true) }} className="rounded-lg bg-[#f3f4f6] p-2.5 text-[#6b7280]"><Pencil size={15} /></button>
              <button type="button" onClick={() => setDel(x)} className="rounded-lg bg-[#f3f4f6] p-2.5 text-[#6b7280]"><Trash2 size={15} /></button>
            </div>
          ))}
      </section>

      <Modal open={open} onClose={() => !saving && setOpen(false)} title={`${edit ? 'Edit' : 'Add'} ${tab.label.slice(0, -1)}`}>
        <form onSubmit={submit} className="stack">
          {tab.fields.map(([k, l, ph]) => (
            <Field key={k} label={l}>
              <input className="field" required={l.includes('*')} placeholder={ph} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </Field>
          ))}
          {tab.id === 'products' && (
            <div>
              <p className="label">Emoji</p>
              <div className="mb-3 flex items-center gap-3 rounded-2xl border border-[#eceff3] bg-[#f9fafb] p-3">
                <span className="text-3xl">{form.emoji || '📦'}</span>
                <span className="text-sm font-bold text-[#6b7280]">Tap below to change</span>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {EMOJIS.map((e) => (
                  <button type="button" key={e} onClick={() => setForm({ ...form, emoji: e })}
                    className={`flex h-10 items-center justify-center rounded-xl text-lg ${form.emoji === e ? 'bg-[#eff6ff] ring-2 ring-[#2563eb]' : 'bg-[#f3f4f6]'}`}>{e}</button>
                ))}
              </div>
            </div>
          )}
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : (edit ? 'Save' : 'Add')}
          </button>
        </form>
      </Modal>
      <Confirm open={!!del} onClose={() => !deleting && setDel(null)} onConfirm={remove} loading={deleting} title="Delete?" message="This cannot be undone." />
    </div>
  )
}
