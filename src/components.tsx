import { Check, ChevronDown, ChevronLeft, ChevronRight, LoaderCircle, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'
import type { ApprovalStep, Status } from './types'

export const money = (value: number, compact = false) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : 0 }).format(value)

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description: string; actions?: ReactNode }) {
  return <div className="page-header">
    <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1><p>{description}</p></div>
    {actions && <div className="page-actions">{actions}</div>}
  </div>
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={clsx('card', className)}>{children}</section>
}

export function CardTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="card-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

export function StatusBadge({ status }: { status: Status | ApprovalStep['status'] | 'Strong' | 'Watch' | 'At Risk' }) {
  return <span className={clsx('badge', `badge-${status.toLowerCase().replaceAll(' ', '-')}`)}><i />{status}</span>
}

export function StatCard({ label, value, change, icon }: { label: string; value: string; change: string; icon: ReactNode }) {
  return <Card className="stat-card"><div className="stat-top"><span>{label}</span><b>{icon}</b></div><strong>{value}</strong><small>{change}</small></Card>
}

export function ApprovalFlow({ steps, compact = false }: { steps: ApprovalStep[]; compact?: boolean }) {
  return <div className={clsx('approval-flow', compact && 'compact')}>
    {steps.map((step, index) => <div className="approval-node" key={step.id}>
      <div className={clsx('approval-dot', step.status.toLowerCase())}>{index + 1}</div>
      <div><strong>{step.label}</strong><span>{step.approverName} · {step.status}</span></div>
      {index < steps.length - 1 && <ChevronRight className="flow-arrow" size={16} />}
    </div>)}
  </div>
}

export function Dropdown<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number; lift: boolean }>()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLUListElement>(null)
  const place = () => {
    const rect = trigger.current?.getBoundingClientRect()
    if (!rect) return
    const menuHeight = Math.min(options.length * 36 + 12, 240)
    const lift = window.innerHeight - rect.bottom < menuHeight + 12 && rect.top > menuHeight
    setMenuStyle({ top: lift ? rect.top - 6 : rect.bottom + 6, left: rect.left, width: rect.width, lift })
  }
  useEffect(() => {
    if (!open) return
    place()
    const close = (event: MouseEvent) => {
      const target = event.target as Node
      if (!root.current?.contains(target) && !menu.current?.contains(target)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])
  const selected = options.find(option => option.value === value)
  return <div className={clsx('dropdown', open && 'open')} ref={root}>
    <button ref={trigger} type="button" className="dropdown-trigger" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => { if (!open) place(); setOpen(current => !current) }}>
      <span>{selected?.label ?? 'Select'}</span><ChevronDown size={15} />
    </button>
    {open && menuStyle && createPortal(<ul ref={menu} className="dropdown-menu" role="listbox" aria-label={label} style={{ top: menuStyle.top, left: menuStyle.left, width: menuStyle.width, transform: menuStyle.lift ? 'translateY(-100%)' : undefined }}>
      {options.map(option => <li key={String(option.value)}><button type="button" role="option" aria-selected={option.value === value} className={option.value === value ? 'selected' : ''} onClick={() => { onChange(option.value); setOpen(false) }}>{option.value === value ? <Check size={13} /> : <i />}<span>{option.label}</span></button></li>)}
    </ul>, document.body)}
  </div>
}

export const optionList = (values: readonly string[]) => values.map(value => ({ value, label: value }))

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <div className="loading"><LoaderCircle size={24} /><span>{label}</span></div>
}

export function usePage<T>(items: T[], size = 5) {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(page, pages)
  const start = (current - 1) * size
  return { page: current, pages, rows: items.slice(start, start + size), setPage, total: items.length, from: items.length ? start + 1 : 0, to: Math.min(start + size, items.length) }
}

export function Pagination({ page, pages, total, from, to, onPage }: { page: number; pages: number; total: number; from: number; to: number; onPage: (page: number) => void }) {
  return <div className="pager">
    <span>{total ? `${from}–${to} of ${total}` : 'No records'}</span>
    <div>
      <button className="icon-btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={16} /></button>
      <strong>{page} / {pages}</strong>
      <button className="icon-btn" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={16} /></button>
    </div>
  </div>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <div className="overlay" role="presentation" onMouseDown={onClose}>
    <section className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={event => event.stopPropagation()}>
      <header><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={onClose}><X size={16} /></button></header>
      {children}
    </section>
  </div>
}

export function Drawer({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <>
    <button className="drawer-scrim" aria-label="Close details" onClick={onClose} />
    <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
      <header><div><span className="eyebrow">Record details</span><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-btn" aria-label="Close" onClick={onClose}><X size={16} /></button></header>
      <div className="drawer-body">{children}</div>
    </aside>
  </>
}

export function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>
}
