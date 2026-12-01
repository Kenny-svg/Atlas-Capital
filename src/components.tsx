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
