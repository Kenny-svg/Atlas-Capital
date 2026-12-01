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

export function Investments() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['investments'], queryFn: api.investments })
  const createInvestment = useERPStore(state => state.createInvestment)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [risk, setRisk] = useState('All')
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Investment | null>(null)
  const [form, setForm] = useState({ company: '', sector: 'FinTech', stage: 'Series A', amount: 1000000, expectedIrr: 20, risk: 'Medium' as Investment['risk'], description: '' })
  const canCreate = usePermission('create_investment')
  const filtered = (data ?? []).filter(item => (status === 'All' || item.status === status) && (risk === 'All' || item.risk === risk) && `${item.company} ${item.sector} ${item.owner}`.toLowerCase().includes(query.toLowerCase()))
  const pager = usePage(filtered)
  if (isLoading || !data) return <Loading label="Loading investments…" />
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!form.company.trim() || !form.description.trim()) return toast.error('Company and description are required')
    createInvestment(form)
    queryClient.invalidateQueries({ queryKey: ['investments'] })
    setOpen(false)
    toast.success('Investment submitted for approval')
  }
  return <div className="page">
    <PageHeader eyebrow="Investment operations" title="Deal pipeline" description="Track opportunities from initial screening through committee and close." actions={canCreate && <button className="btn primary" onClick={() => setOpen(true)}><Plus size={17} />New opportunity</button>} />
    <Card>
      <div className="table-toolbar"><div className="filter-search"><Search size={17} /><input value={query} onChange={event => { setQuery(event.target.value); pager.setPage(1) }} placeholder="Search investments…" /></div><div className="filter-tabs">{['All', 'Under Review', 'Pending Approval', 'Approved'].map(value => <button className={status === value ? 'active' : ''} onClick={() => { setStatus(value); pager.setPage(1) }} key={value}>{value}</button>)}</div><Dropdown label="Risk" value={risk} options={optionList(['All', 'Low', 'Medium', 'High'])} onChange={value => { setRisk(value); pager.setPage(1) }} /></div>
      <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Opportunity</th><th>Owner</th><th>Stage</th><th>Investment</th><th>Expected IRR</th><th>Risk</th><th>Status</th><th></th></tr></thead><tbody>{pager.rows.map(item => <tr key={item.id}><td><strong>{item.company}</strong><small>{item.id} · {item.sector}</small></td><td>{item.owner}</td><td>{item.stage}</td><td><strong>{money(item.amount, true)}</strong></td><td>{item.expectedIrr}%</td><td><span className={`risk risk-${item.risk.toLowerCase()}`}>{item.risk}</span></td><td><StatusBadge status={item.status} /></td><td><button className="icon-btn eye" aria-label={`View ${item.company}`} onClick={() => setSelected(item)}><Eye size={16} /></button></td></tr>)}{!pager.rows.length && <tr><td colSpan={8}>No investments match these filters.</td></tr>}</tbody></table></div>
      <Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} />
    </Card>
    {open && <Modal title="New opportunity" onClose={() => setOpen(false)}><form className="form-grid" onSubmit={save}><label>Company<input value={form.company} onChange={event => setForm({ ...form, company: event.target.value })} /></label><label>Sector<input value={form.sector} onChange={event => setForm({ ...form, sector: event.target.value })} /></label><label>Stage<Dropdown label="Stage" value={form.stage} options={optionList(['Seed', 'Series A', 'Series B', 'Growth'])} onChange={stage => setForm({ ...form, stage })} /></label><label>Amount (USD)<input type="number" min="1" value={form.amount} onChange={event => setForm({ ...form, amount: Number(event.target.value) })} /></label><label>Expected IRR %<input type="number" step="0.1" value={form.expectedIrr} onChange={event => setForm({ ...form, expectedIrr: Number(event.target.value) })} /></label><label>Risk<Dropdown label="Risk" value={form.risk} options={optionList(['Low', 'Medium', 'High'])} onChange={risk => setForm({ ...form, risk: risk as Investment['risk'] })} /></label><label className="span-2">Description<textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label><div className="form-actions"><button className="btn secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" type="submit">Submit opportunity</button></div></form></Modal>}
    {selected && <Drawer title={selected.company} subtitle={selected.id} onClose={() => setSelected(null)}><dl className="info-list"><div><dt>Sector</dt><dd>{selected.sector}</dd></div><div><dt>Stage</dt><dd>{selected.stage}</dd></div><div><dt>Amount</dt><dd>{money(selected.amount)}</dd></div><div><dt>Owner</dt><dd>{selected.owner}</dd></div><div><dt>Status</dt><dd><StatusBadge status={selected.status} /></dd></div></dl><p className="drawer-copy">{selected.description}</p><ApprovalFlow steps={selected.approvals} /><button className="btn primary drawer-link" onClick={() => navigate(`/investments/${selected.id}`)}>Open full record</button></Drawer>}
  </div>
}
