import { X, Loader2, AlertTriangle } from 'lucide-react'

export function Field({ label, children, className = '' }) {
  return (
    <label className={`block w-full ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[480px] items-end bg-black/40 p-0" onClick={onClose}>
      <div className="max-h-[88dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-extrabold text-[#111827]">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-full bg-[#f3f4f6] p-2 text-[#6b7280]"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Confirm({ open, onClose, onConfirm, title, message, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="flex gap-3 rounded-2xl bg-rose-50 p-4 text-sm font-medium text-rose-700">
        <AlertTriangle className="shrink-0" size={18} />
        <p>{message}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" className="btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
        <button type="button" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-[14px] bg-rose-600 text-sm font-bold text-white disabled:opacity-60" disabled={loading} onClick={onConfirm}>
          {loading && <Loader2 size={16} className="animate-spin" />} Delete
        </button>
      </div>
    </Modal>
  )
}

export function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className={`fixed bottom-24 left-1/2 z-[60] w-[calc(100%-32px)] max-w-[448px] -translate-x-1/2 rounded-2xl px-4 py-3.5 text-center text-sm font-bold text-white shadow-xl ${toast.type === 'error' ? 'bg-rose-600' : 'bg-[#111827]'}`}>
      {toast.msg}
    </div>
  )
}

export function Empty({ icon: Icon, title, text }) {
  return (
    <div className="flex w-full flex-col items-center px-4 py-12 text-center">
      <div className="mb-3 rounded-2xl bg-[#eff6ff] p-4 text-[#2563eb]">{Icon && <Icon size={24} />}</div>
      <p className="font-display font-bold text-[#111827]">{title}</p>
      {text && <p className="mt-1 text-sm text-[#9ca3af]">{text}</p>}
    </div>
  )
}

/** Full-page / section spinner while API data loads */
export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex w-full flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff]">
        <Loader2 size={28} className="animate-spin text-[#2563eb]" />
      </div>
      <p className="font-display text-base font-extrabold text-[#111827]">{label}</p>
      <p className="mt-1 text-sm font-medium text-[#9ca3af]">Please wait a moment</p>
    </div>
  )
}

/** Card skeleton placeholders */
export function SkeletonCards({ count = 3, height = 'h-20' }) {
  return (
    <div className="stack-lg w-full">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`card ${height} w-full animate-pulse bg-gradient-to-r from-[#f3f4f6] via-[#e5e7eb] to-[#f3f4f6] bg-[length:200%_100%]`} style={{ animation: 'pulse 1.2s ease-in-out infinite, shimmer 1.4s linear infinite' }} />
      ))}
    </div>
  )
}

/** Compact inline list loader (inside a card section) */
export function ListLoader({ label = 'Loading…' }) {
  return (
    <div className="flex w-full flex-col items-center gap-3 px-4 py-10">
      <Loader2 size={24} className="animate-spin text-[#2563eb]" />
      <p className="text-sm font-bold text-[#6b7280]">{label}</p>
    </div>
  )
}

export function QtyGrid({ products, values, onChange }) {
  return (
    <div className="stack w-full">
      {products.map((p) => (
        <div key={p.id} className="flex w-full items-center gap-3 rounded-2xl border border-[#eceff3] bg-[#f9fafb] p-3.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#111827]">{p.name}</p>
            <p className="text-xs font-semibold text-[#9ca3af]">{p.unit}</p>
          </div>
          <span className="text-xl">{p.emoji || '📦'}</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="0"
            value={values[p.id] ?? ''}
            onChange={(e) => onChange(p.id, e.target.value)}
            className="field !h-12 w-[88px] shrink-0 text-center text-lg font-extrabold"
          />
        </div>
      ))}
      {products.length === 0 && <p className="text-sm text-[#9ca3af]">Add products from More → Fleet.</p>}
    </div>
  )
}
