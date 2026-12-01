import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Banknote, BarChart3, BriefcaseBusiness, Building2, CalendarDays, Check, CheckCircle2, CircleDollarSign, Clock3, Download, Eye, FileCheck2, Landmark, Plus, Search, ShieldCheck, TrendingUp, UserRoundCheck, Users, WalletCards, X } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from './api'
import { ApprovalFlow, Card, CardTitle, Drawer, Dropdown, Empty, Loading, Modal, PageHeader, Pagination, StatCard, StatusBadge, downloadCsv, money, optionList, usePage } from './components'
import { useCurrentUser, useERPStore } from './store'
import type { Investment, PortfolioCompany, RequestItem, Transaction, User } from './types'

function usePermission(permission: string) {
  return useCurrentUser().permissions.includes(permission)
}

const chartTooltip = { border: '1px solid #eadfd7', borderRadius: 10, boxShadow: '0 10px 30px rgba(32,38,35,.08)', fontSize: 12 }

export function Dashboard() {
  const navigate = useNavigate()
  const { data: investments, isLoading } = useQuery({ queryKey: ['investments'], queryFn: api.investments })
  const { data: requests } = useQuery({ queryKey: ['requests'], queryFn: api.requests })
  const { data: performance } = useQuery({ queryKey: ['performance'], queryFn: api.performance })
  const { data: activity } = useQuery({ queryKey: ['audit'], queryFn: api.audit })
  const user = useCurrentUser()
  const canCreate = usePermission('create_request')
  if (isLoading || !investments || !performance) return <Loading label="Loading dashboard…" />
  const pipeline = investments.filter(item => !['Rejected', 'Completed'].includes(item.status)).reduce((sum, item) => sum + item.amount, 0)
  const pending = investments.filter(item => item.status === 'Pending Approval').length + (requests?.filter(item => item.status === 'Pending Approval').length ?? 0)
  return <div className="page">
    <PageHeader eyebrow="Tuesday, 1 December" title={`Good evening, ${user.name.split(' ')[0]}.`} description="Here’s what needs your attention across Atlas Capital." actions={canCreate && <button className="btn primary" onClick={() => navigate('/requests', { state: { create: true } })}><Plus size={17} />New request</button>} />
    <div className="stats-grid">
      <StatCard label="Active pipeline" value={money(pipeline, true)} change="Open opportunities" icon={<BriefcaseBusiness size={19} />} />
      <StatCard label="Portfolio value" value="$67.4M" change="Latest valuation snapshot" icon={<Landmark size={19} />} />
      <StatCard label="Pending approvals" value={String(pending)} change="Across investments and requests" icon={<FileCheck2 size={19} />} />
      <StatCard label="Fund performance" value="18.6%" change="Net IRR" icon={<TrendingUp size={19} />} />
    </div>
    <div className="dashboard-grid">
      <Card className="performance-card">
        <CardTitle title="Portfolio performance" subtitle="Indexed growth vs. benchmark" />
        <div className="chart-legend"><span><i className="portfolio-line" />Atlas portfolio</span><span><i className="benchmark-line" />Benchmark</span></div>
        <ResponsiveContainer width="100%" height={250}><AreaChart data={performance} margin={{ left: -24, right: 8 }}>
          <defs><linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#d26720" stopOpacity={0.2}/><stop offset="95%" stopColor="#d26720" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ebe8e1" /><XAxis dataKey="quarter" tickLine={false} axisLine={false} fontSize={11} /><YAxis tickLine={false} axisLine={false} fontSize={11} /><Tooltip contentStyle={chartTooltip} />
          <Area type="monotone" dataKey="portfolio" stroke="#d26720" strokeWidth={2.5} fill="url(#portfolioFill)" /><Line type="monotone" dataKey="benchmark" stroke="#b0aaa0" strokeDasharray="5 5" dot={false} />
        </AreaChart></ResponsiveContainer>
      </Card>
      <Card className="attention-card">
        <CardTitle title="Needs your attention" subtitle="Priority actions assigned to you" action={<Link to="/approvals" className="text-btn">View all</Link>} />
        <div className="attention-list">
          <Link to="/investments/INV-1042"><span className="attention-icon amber"><BriefcaseBusiness size={18} /></span><div><strong>Investment committee approval</strong><p>Solara Grid · $8.5M</p></div><small>Due today</small><ArrowRight size={16} /></Link>
          <Link to="/requests"><span className="attention-icon blue"><WalletCards size={18} /></span><div><strong>Budget validation</strong><p>Data room renewal · $18.4K</p></div><small>1 day</small><ArrowRight size={16} /></Link>
          <Link to="/portfolio"><span className="attention-icon red"><ShieldCheck size={18} /></span><div><strong>Risk review overdue</strong><p>Orbit Retail · Q4 review</p></div><small>Overdue</small><ArrowRight size={16} /></Link>
        </div>
      </Card>
    </div>
    <div className="dashboard-grid lower">
      <Card>
        <CardTitle title="Investment pipeline" subtitle="Latest opportunities by stage" action={<Link to="/investments" className="text-btn">Open pipeline</Link>} />
        <div className="mini-table">{investments.slice(0, 4).map(item => <Link to={`/investments/${item.id}`} className="mini-row" key={item.id}><div className="company-mark">{item.company.slice(0, 2).toUpperCase()}</div><div><strong>{item.company}</strong><span>{item.sector} · {item.stage}</span></div><b>{money(item.amount, true)}</b><StatusBadge status={item.status} /></Link>)}</div>
      </Card>
      <Card>
        <CardTitle title="Recent activity" subtitle="Decisions and record changes" action={user.permissions.includes('view_audit') ? <Link to="/audit" className="text-btn">Audit log</Link> : undefined} />
        <div className="activity-list">{activity?.slice(0, 4).map(event => <div key={event.id}><span className={`event-dot ${event.type}`} /><p><strong>{event.actor}</strong> {event.action}<small>{event.entity} · {event.time}</small></p></div>)}</div>
      </Card>
    </div>
  </div>
}
