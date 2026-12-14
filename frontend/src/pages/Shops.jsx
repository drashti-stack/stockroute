import { useEffect, useState } from 'react'
import { api } from '../api'
import { Field, Modal, Confirm, Empty, ListLoader } from '../components/ui'
import { Store, Plus, Search, Pencil, Trash2, Loader2 } from 'lucide-react'

const blank = { name: '', area: '' }

export default function Shops({ notify }) {
  const [list, setList] = useState(() => api.peek('/shops') ?? [])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(() => !api.peek('/shops'))
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState(blank)
  const [saving, setSaving] = useState(false)
  const [del, setDel] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async (initial = false) => {
    if (initial) setLoading(true)
    try {
      const data = await api.get('/shops' + (search ? `?search=${encodeURIComponent(search)}` : ''))
      setList(data)
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(() => load(list.length === 0 && !api.peek('/shops')), search ? 200 : 0)
    return () => clearTimeout(t)
  }, [search])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      edit ? await api.put(`/shops/${edit.id}`, form) : await api.post('/shops', form)
      notify(edit ? 'Updated' : 'Shop added')
      setOpen(false); setEdit(null); setForm(blank)
      await load(false)
    } catch (e) { notify(e.message, 'error') } finally { setSaving(false) }
  }

  const remove = async () => {
    setDeleting(true)
    try { await api.del(`/shops/${del.id}`); notify('Deleted'); setDel(null); await load(false) }
    catch (e) { notify(e.message, 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div className="stack-lg">
      <div className="relative w-full">
        <Search className="field-icon" aria-hidden />
        <input className="field field-with-icon" placeholder="Search shop or area" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <button type="button" className="btn-primary" onClick={() => { setEdit(null); setForm(blank); setOpen(true) }}>
        <Plus size={18} /> Add Shop
      </button>

      <section className="card w-full overflow-hidden">
        {loading ? <ListLoader label="Loading shops…" />
          : list.length === 0 ? <Empty icon={Store} title="No shops" text="Add a shop to start." />
          : list.map((s) => (
            <div key={s.id} className="flex items-center gap-3 border-b border-[#f3f4f6] px-4 py-4 last:border-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] font-display text-base font-extrabold text-[#2563eb]">
                {s.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{s.name}</p>
                <p className="text-xs font-semibold text-[#9ca3af]">{s.area || 'No area'}</p>
              </div>
              <button type="button" onClick={() => { setEdit(s); setForm({ name: s.name, area: s.area || '' }); setOpen(true) }} className="rounded-lg bg-[#f3f4f6] p-2.5 text-[#6b7280]"><Pencil size={15} /></button>
              <button type="button" onClick={() => setDel(s)} className="rounded-lg bg-[#f3f4f6] p-2.5 text-[#6b7280]"><Trash2 size={15} /></button>
            </div>
          ))}
      </section>

      <Modal open={open} onClose={() => !saving && setOpen(false)} title={edit ? 'Edit Shop' : 'Add Shop'}>
        <form onSubmit={submit} className="stack">
          <Field label="Shop name"><input className="field" required placeholder="Shop name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Area"><input className="field" placeholder="Area" value={form.area || ''} onChange={(e) => setForm({ ...form, area: e.target.value })} /></Field>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : (edit ? 'Save' : 'Add')}
          </button>
        </form>
      </Modal>
      <Confirm open={!!del} onClose={() => !deleting && setDel(null)} onConfirm={remove} loading={deleting} title="Delete shop?" message={`Delete "${del?.name}"?`} />
    </div>
  )
}
