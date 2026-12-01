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

export function InvestmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isLoading } = useQuery({ queryKey: ['investments'], queryFn: api.investments })
  const decide = useERPStore(state => state.decideInvestment)
  const user = useCurrentUser()
  const [comment, setComment] = useState('')
  const item = useERPStore(state => state.investments.find(investment => investment.id === id))
  const pending = item?.approvals.find(step => step.status === 'Pending')
  const canDecide = !!item && user.permissions.includes('approve_investment') && pending?.approverRole === user.role
  const mutation = useMutation({
    mutationFn: async (decision: 'Approved' | 'Rejected') => { await new Promise(resolve => setTimeout(resolve, 350)); decide(id!, decision, comment) },
    onSuccess: (_, decision) => { queryClient.invalidateQueries({ queryKey: ['investments'] }); toast.success(`Investment ${decision.toLowerCase()}`) },
  })
  if (isLoading) return <Loading label="Loading investment…" />
  if (!item) return <Empty>Investment not found.</Empty>
  const download = (name: string) => {
    const url = URL.createObjectURL(new Blob([`${name}\n\n${item.company}\n${item.description}`], { type: 'text/plain' }))
    const link = document.createElement('a'); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url)
    toast.success(`${name} downloaded`)
  }
  return <div className="page">
    <button className="back-btn" onClick={() => navigate('/investments')}>← Back to pipeline</button>
    <PageHeader eyebrow={`${item.id} · ${item.sector}`} title={item.company} description={item.description} actions={<StatusBadge status={item.status} />} />
    <div className="deal-metrics"><div><small>Proposed investment</small><strong>{money(item.amount)}</strong></div><div><small>Stage</small><strong>{item.stage}</strong></div><div><small>Expected IRR</small><strong>{item.expectedIrr}%</strong></div><div><small>Risk rating</small><strong>{item.risk}</strong></div><div><small>Deal owner</small><strong>{item.owner}</strong></div></div>
    <div className="detail-grid">
      <div>
        <Card><CardTitle title="Approval hierarchy" subtitle="Each step opens only after the previous role approves it" /><div className="vertical-approvals">{item.approvals.map((step, index) => <div className={`vertical-step ${step.status.toLowerCase()}`} key={step.id}><div className="step-track"><span>{step.status === 'Approved' ? <Check size={15} /> : index + 1}</span></div><div><div className="step-heading"><div><strong>{step.label}</strong><p>{step.approverRole}</p></div><StatusBadge status={step.status} /></div><div className="approver"><span>{step.approverName.split(' ').map(part => part[0]).join('')}</span><p>{step.approverName}{step.actedAt && <small>Decision recorded {new Date(step.actedAt).toLocaleDateString()}</small>}</p></div>{step.comment && <blockquote>“{step.comment}”</blockquote>}</div></div>)}</div></Card>
        <Card><CardTitle title="Investment memorandum" subtitle="Core underwriting materials" /><div className="document-list">{['Investment committee memorandum.txt', 'Financial model.txt', 'Commercial due diligence.txt', 'ESG assessment.txt'].map(doc => <button key={doc} onClick={() => download(doc)}><span><FileCheck2 size={19} /></span><div><strong>{doc}</strong><small>Click to download</small></div><Download size={16} /></button>)}</div></Card>
      </div>
      <aside>
        {canDecide ? <Card className="decision-card"><span className="decision-label">ACTION REQUIRED</span><h2>Your decision</h2><p>You are acting as <strong>{user.role}</strong>. This decision moves the workflow to the next role.</p><label>Decision note<textarea value={comment} onChange={event => setComment(event.target.value)} placeholder="Add context for the next approver…" /></label><div><button disabled={mutation.isPending} className="btn reject" onClick={() => mutation.mutate('Rejected')}><X size={17} />Reject</button><button disabled={mutation.isPending} className="btn primary" onClick={() => mutation.mutate('Approved')}><Check size={17} />Approve</button></div></Card> : <Card className="decision-card quiet"><CheckCircle2 size={24} /><h2>No action required</h2><p>{pending ? `Currently awaiting ${pending.approverRole}. Sign in with that account to take the next decision.` : 'This workflow has no pending approval step.'}</p></Card>}
        <Card><CardTitle title="Governance" /><dl className="info-list"><div><dt>Committee</dt><dd>Growth Investment Committee</dd></div><div><dt>Mandate</dt><dd>Fund III · Growth equity</dd></div><div><dt>Required quorum</dt><dd>4 of 5 members</dd></div><div><dt>Conflict check</dt><dd className="positive">Cleared</dd></div></dl></Card>
      </aside>
    </div>
  </div>
}

export function ApprovalCenter() {
  const { data, isLoading } = useQuery({ queryKey: ['investments'], queryFn: api.investments })
  const { data: requests } = useQuery({ queryKey: ['requests'], queryFn: api.requests })
  const user = useCurrentUser()
  if (isLoading || !data) return <Loading label="Loading approvals…" />
  const pendingInvestments = data.filter(item => item.approvals.some(step => step.status === 'Pending'))
  const pendingRequests = requests?.filter(item => item.approvals.some(step => step.status === 'Pending')) ?? []
  return <div className="page">
    <PageHeader eyebrow="Governance" title="Approval center" description={`Review decisions across the organization. Your authority: ${user.role}.`} />
    <div className="approval-stats"><Card><span className="attention-icon amber"><Clock3 /></span><div><strong>{pendingInvestments.length + pendingRequests.length}</strong><small>Awaiting decisions</small></div></Card><Card><span className="attention-icon green"><CheckCircle2 /></span><div><strong>{data.filter(item => item.status === 'Approved').length}</strong><small>Approved investments</small></div></Card><Card><span className="attention-icon blue"><CalendarDays /></span><div><strong>{user.roleLevel === 1 ? 'Final' : `Level ${user.roleLevel}`}</strong><small>Your hierarchy level</small></div></Card></div>
    <Card><CardTitle title="Investment decisions" subtitle="Committee and compliance workflows" /><div className="approval-queue">{pendingInvestments.map(item => <Link to={`/investments/${item.id}`} key={item.id}><div className="queue-title"><div className="company-mark">{item.company.slice(0, 2).toUpperCase()}</div><div><strong>{item.company}</strong><p>{item.id} · {money(item.amount, true)} · {item.sector}</p></div><StatusBadge status={item.status} /></div><ApprovalFlow steps={item.approvals} compact /><ArrowRight className="queue-arrow" size={18} /></Link>)}{!pendingInvestments.length && <p className="drawer-copy">No investment decisions are waiting.</p>}</div></Card>
    <Card><CardTitle title="Operating requests" subtitle="Open a request to review its approval path" /><div className="approval-queue requests">{pendingRequests.map(item => <Link to="/requests" state={{ requestId: item.id }} key={item.id}><div className="queue-title"><span className="request-type">{item.type.slice(0, 1)}</span><div><strong>{item.title}</strong><p>{item.id} · {item.requester} {item.amount ? `· ${money(item.amount)}` : ''}</p></div><StatusBadge status={item.status} /></div><ApprovalFlow steps={item.approvals} compact /></Link>)}{!pendingRequests.length && <p className="drawer-copy">No requests are waiting.</p>}</div></Card>
  </div>
}

export function Requests() {
  const location = useLocation()
  const state = location.state as { create?: boolean; type?: RequestItem['type']; requestId?: string } | null
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['requests'], queryFn: api.requests })
  const createRequest = useERPStore(state => state.createRequest)
  const decideRequest = useERPStore(state => state.decideRequest)
  const user = useCurrentUser()
  const canCreate = usePermission('create_request')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [open, setOpen] = useState(Boolean(state?.create))
  const [selectedId, setSelectedId] = useState(state?.requestId ?? '')
  const [comment, setComment] = useState('')
  const [form, setForm] = useState({ type: state?.type ?? 'Expense' as RequestItem['type'], title: '', amount: 0, priority: 'Normal' as RequestItem['priority'], notes: '' })
  const filtered = (data ?? []).filter(item => (typeFilter === 'All' || item.type === typeFilter) && `${item.title} ${item.requester} ${item.id}`.toLowerCase().includes(query.toLowerCase()))
  const pager = usePage(filtered)
  const selected = useERPStore(state => state.requests.find(item => item.id === selectedId)) ?? null
  if (isLoading || !data) return <Loading label="Loading requests…" />
  const pending = selected?.approvals.find(step => step.status === 'Pending')
  const canDecide = !!selected && (user.permissions.includes('approve_request') || user.permissions.includes('review_request')) && pending?.approverRole === user.role
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!form.title.trim()) return toast.error('A request title is required')
    if (form.type !== 'Leave' && form.amount <= 0) return toast.error('Enter an amount')
    createRequest(form)
    queryClient.invalidateQueries({ queryKey: ['requests'] })
    setOpen(false)
    setForm({ ...form, title: '', amount: 0, notes: '' })
    toast.success('Request submitted')
  }
  const decide = (decision: 'Approved' | 'Rejected') => {
    if (!selected) return
    decideRequest(selected.id, decision, comment)
    queryClient.invalidateQueries({ queryKey: ['requests'] })
    setComment('')
    toast.success(`Request ${decision.toLowerCase()}`)
  }
  return <div className="page">
    <PageHeader eyebrow="Enterprise operations" title="Requests" description="Submit and track expenses, procurement, travel, and leave." actions={canCreate && <button className="btn primary" onClick={() => setOpen(true)}><Plus size={17} />New request</button>} />
    <div className="request-categories">{([['Expense', Banknote, 'Reimbursements & spend'], ['Procurement', WalletCards, 'Vendors & subscriptions'], ['Travel', Building2, 'Trips & accommodation'], ['Leave', CalendarDays, 'Time away']] as const).map(([label, Icon, desc]) => <button className="card request-card" key={label} onClick={() => { setTypeFilter(label); pager.setPage(1); if (canCreate) { setForm({ ...form, type: label }); setOpen(true) } }}><Icon size={20} /><div><strong>{label}</strong><small>{desc}</small></div><ArrowRight size={16} /></button>)}</div>
    <Card>
      <div className="table-toolbar"><div className="filter-search"><Search size={17} /><input value={query} onChange={event => { setQuery(event.target.value); pager.setPage(1) }} placeholder="Search requests…" /></div><Dropdown label="Request type" value={typeFilter} options={optionList(['All', 'Expense', 'Procurement', 'Travel', 'Leave'])} onChange={value => { setTypeFilter(value); pager.setPage(1) }} /></div>
      <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Request</th><th>Type</th><th>Requester</th><th>Submitted</th><th>Amount</th><th>Priority</th><th>Status</th><th></th></tr></thead><tbody>{pager.rows.map(item => <tr key={item.id}><td><strong>{item.title}</strong><small>{item.id}</small></td><td>{item.type}</td><td>{item.requester}<small>{item.department}</small></td><td>{new Date(item.submittedAt).toLocaleDateString()}</td><td>{item.amount ? money(item.amount) : '—'}</td><td><span className={`priority priority-${item.priority.toLowerCase()}`}>{item.priority}</span></td><td><StatusBadge status={item.status} /></td><td><button className="icon-btn eye" aria-label={`View ${item.title}`} onClick={() => setSelectedId(item.id)}><Eye size={16} /></button></td></tr>)}{!pager.rows.length && <tr><td colSpan={8}>No requests match these filters.</td></tr>}</tbody></table></div>
      <Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} />
    </Card>
    {open && <Modal title="New request" onClose={() => setOpen(false)}><form className="form-grid" onSubmit={save}><label>Type<Dropdown label="Type" value={form.type} options={optionList(['Expense', 'Procurement', 'Travel', 'Leave'])} onChange={type => setForm({ ...form, type: type as RequestItem['type'] })} /></label><label>Priority<Dropdown label="Priority" value={form.priority} options={optionList(['Low', 'Normal', 'High'])} onChange={priority => setForm({ ...form, priority: priority as RequestItem['priority'] })} /></label><label className="span-2">Title<input value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>{form.type !== 'Leave' && <label>Amount (USD)<input type="number" min="0" value={form.amount} onChange={event => setForm({ ...form, amount: Number(event.target.value) })} /></label>}<label className="span-2">Notes<textarea value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} /></label><div className="form-actions"><button className="btn secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" type="submit">Submit request</button></div></form></Modal>}
    {selected && <Drawer title={selected.title} subtitle={selected.id} onClose={() => setSelectedId('')}><dl className="info-list"><div><dt>Type</dt><dd>{selected.type}</dd></div><div><dt>Requester</dt><dd>{selected.requester}</dd></div><div><dt>Amount</dt><dd>{selected.amount ? money(selected.amount) : '—'}</dd></div><div><dt>Status</dt><dd><StatusBadge status={selected.status} /></dd></div></dl>{selected.notes && <p className="drawer-copy">{selected.notes}</p>}<ApprovalFlow steps={selected.approvals} />{canDecide && <div className="drawer-decision"><textarea value={comment} onChange={event => setComment(event.target.value)} placeholder="Decision note" /><div><button className="btn reject" onClick={() => decide('Rejected')}>Reject</button><button className="btn primary" onClick={() => decide('Approved')}>Approve</button></div></div>}</Drawer>}
  </div>
}

export function Portfolio() {
  const { data, isLoading } = useQuery({ queryKey: ['portfolio'], queryFn: api.portfolio })
  const [selected, setSelected] = useState<PortfolioCompany | null>(null)
  const pager = usePage(data ?? [])
  if (isLoading || !data) return <Loading label="Loading portfolio…" />
  const invested = data.reduce((sum, item) => sum + item.invested, 0), value = data.reduce((sum, item) => sum + item.currentValue, 0)
  const allocation = data.map(item => ({ name: item.name, value: item.currentValue / 1e6 }))
  return <div className="page">
    <PageHeader eyebrow="Portfolio management" title="Portfolio companies" description="Monitor performance, valuations, ownership, and operating health." actions={<button className="btn secondary" onClick={() => { downloadCsv('atlas-portfolio.csv', [['Company', 'Sector', 'Invested', 'Value', 'Ownership', 'Health'], ...data.map(item => [item.name, item.sector, String(item.invested), String(item.currentValue), String(item.ownership), item.health])]); toast.success('Portfolio report downloaded') }}><Download size={16} />Export report</button>} />
    <div className="stats-grid three"><StatCard label="Invested capital" value={money(invested, true)} change={`${data.length} active holdings`} icon={<CircleDollarSign />} /><StatCard label="Current portfolio value" value={money(value, true)} change={`${(((value / invested) - 1) * 100).toFixed(1)}% gross uplift`} icon={<Landmark />} /><StatCard label="Weighted revenue growth" value="23.4%" change="Latest operating update" icon={<TrendingUp />} /></div>
    <Card><CardTitle title="Portfolio value by company" subtitle="USD millions" /><ResponsiveContainer width="100%" height={260}><AreaChart data={allocation} margin={{ left: -20 }}><CartesianGrid vertical={false} stroke="#ebe8e1" /><XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} /><YAxis tickLine={false} axisLine={false} fontSize={11} /><Tooltip contentStyle={chartTooltip} /><Area dataKey="value" type="monotone" fill="#ffead8" stroke="#d26720" strokeWidth={2} /></AreaChart></ResponsiveContainer></Card>
    <Card><CardTitle title="Holdings register" subtitle="Valuation and ownership snapshot" /><div className="data-table-wrap"><table className="data-table"><thead><tr><th>Company</th><th>Sector</th><th>Invested</th><th>Current value</th><th>Multiple</th><th>Ownership</th><th>Health</th><th></th></tr></thead><tbody>{pager.rows.map(item => <tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.sector}</td><td>{money(item.invested, true)}</td><td><strong>{money(item.currentValue, true)}</strong></td><td>{(item.currentValue / item.invested).toFixed(2)}×</td><td>{item.ownership}%</td><td><StatusBadge status={item.health} /></td><td><button className="icon-btn eye" aria-label={`View ${item.name}`} onClick={() => setSelected(item)}><Eye size={16} /></button></td></tr>)}</tbody></table></div><Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} /></Card>
    {selected && <Drawer title={selected.name} subtitle={selected.sector} onClose={() => setSelected(null)}><dl className="info-list"><div><dt>Invested</dt><dd>{money(selected.invested)}</dd></div><div><dt>Current value</dt><dd>{money(selected.currentValue)}</dd></div><div><dt>Ownership</dt><dd>{selected.ownership}%</dd></div><div><dt>Revenue growth</dt><dd>{selected.revenueGrowth}%</dd></div><div><dt>Health</dt><dd><StatusBadge status={selected.health} /></dd></div></dl><p className="drawer-copy">{selected.thesis}</p></Drawer>}
  </div>
}

export function Finance() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['transactions'], queryFn: api.transactions })
  const createTransaction = useERPStore(state => state.createTransaction)
  const canRecord = usePermission('record_transaction')
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [form, setForm] = useState<Omit<Transaction, 'id'>>({ date: '2026-12-01', description: '', category: 'Investment', direction: 'Outflow', amount: 0 })
  const cashflow = [{ m: 'Jul', inflow: 4.1, outflow: 2.8 }, { m: 'Aug', inflow: 3.4, outflow: 3.1 }, { m: 'Sep', inflow: 5.2, outflow: 4.2 }, { m: 'Oct', inflow: 4.8, outflow: 3.3 }, { m: 'Nov', inflow: 6.1, outflow: 4.9 }, { m: 'Dec', inflow: 5.6, outflow: 3.7 }]
  const pager = usePage(data ?? [])
  if (isLoading || !data) return <Loading label="Loading finance…" />
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!form.description.trim() || form.amount <= 0) return toast.error('Description and amount are required')
    createTransaction(form)
    queryClient.invalidateQueries({ queryKey: ['transactions'] })
    setOpen(false)
    toast.success('Transaction recorded')
  }
  return <div className="page">
    <PageHeader eyebrow="Finance & fund accounting" title="Financial command center" description="Fund liquidity, capital activity, budgets, and the transaction register." actions={canRecord && <button className="btn primary" onClick={() => setOpen(true)}><Plus size={17} />Record transaction</button>} />
    <div className="stats-grid"><StatCard label="Available liquidity" value="$42.8M" change="18.2 months runway" icon={<WalletCards />} /><StatCard label="Committed capital" value="$185M" change="72% called to date" icon={<Landmark />} /><StatCard label="Transactions" value={String(data.length)} change="Posted to the register" icon={<Banknote />} /><StatCard label="Distributions YTD" value="$18.7M" change="2 portfolio realizations" icon={<CircleDollarSign />} /></div>
    <Card><CardTitle title="Fund cash flow" subtitle="Monthly inflows and outflows · USD millions" /><ResponsiveContainer width="100%" height={260}><AreaChart data={cashflow} margin={{ left: -20 }}><CartesianGrid vertical={false} stroke="#ebe8e1" /><XAxis dataKey="m" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip contentStyle={chartTooltip} /><Area dataKey="inflow" fill="#ffead8" stroke="#d26720" /><Area dataKey="outflow" fill="#fff2d8" stroke="#e7a13b" /></AreaChart></ResponsiveContainer></Card>
    <Card><CardTitle title="Transaction register" subtitle="Posted fund activity" /><div className="data-table-wrap"><table className="data-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Direction</th><th>Amount</th><th></th></tr></thead><tbody>{pager.rows.map(item => <tr key={item.id}><td>{item.date}</td><td><strong>{item.description}</strong><small>{item.id}</small></td><td>{item.category}</td><td>{item.direction}</td><td><strong>{money(item.amount)}</strong></td><td><button className="icon-btn eye" aria-label={`View ${item.description}`} onClick={() => setSelected(item)}><Eye size={16} /></button></td></tr>)}</tbody></table></div><Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} /></Card>
    {open && <Modal title="Record transaction" onClose={() => setOpen(false)}><form className="form-grid" onSubmit={save}><label className="span-2">Description<input value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label><label>Category<input value={form.category} onChange={event => setForm({ ...form, category: event.target.value })} /></label><label>Direction<Dropdown label="Direction" value={form.direction} options={optionList(['Inflow', 'Outflow'])} onChange={direction => setForm({ ...form, direction: direction as Transaction['direction'] })} /></label><label>Date<input type="date" value={form.date} onChange={event => setForm({ ...form, date: event.target.value })} /></label><label>Amount (USD)<input type="number" min="1" value={form.amount} onChange={event => setForm({ ...form, amount: Number(event.target.value) })} /></label><div className="form-actions"><button className="btn secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" type="submit">Post transaction</button></div></form></Modal>}
    {selected && <Drawer title={selected.description} subtitle={selected.id} onClose={() => setSelected(null)}><dl className="info-list"><div><dt>Date</dt><dd>{selected.date}</dd></div><div><dt>Category</dt><dd>{selected.category}</dd></div><div><dt>Direction</dt><dd>{selected.direction}</dd></div><div><dt>Amount</dt><dd>{money(selected.amount)}</dd></div></dl></Drawer>}
  </div>
}

export function People() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['users'], queryFn: api.users })
  const roles = useERPStore(state => state.roles)
  const inviteUser = useERPStore(state => state.inviteUser)
  const canManage = usePermission('manage_people')
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<User | null>(null)
  const [form, setForm] = useState({ name: '', email: '', department: 'Investments', roleId: 'investment-analyst' })
  const pager = usePage(data ?? [])
  if (isLoading || !data) return <Loading label="Loading people…" />
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.includes('@')) return toast.error('Name and a valid email are required')
    if (!inviteUser(form)) return toast.error('That email is already in the directory')
    queryClient.invalidateQueries({ queryKey: ['users'] })
    setOpen(false)
    toast.success('Team member added. Password is demo123')
  }
  return <div className="page">
    <PageHeader eyebrow="Organization" title="People & access" description="Team directory, reporting lines, and the authority of each role." actions={canManage && <button className="btn primary" onClick={() => setOpen(true)}><Plus size={17} />Invite team member</button>} />
    <div className="stats-grid three"><StatCard label="Active employees" value={String(data.length)} change="Accounts in this workspace" icon={<Users />} /><StatCard label="System roles" value={String(roles.length)} change="Ordered by hierarchy" icon={<UserRoundCheck />} /><StatCard label="Highest authority" value="Level 1" change="Managing Partner" icon={<ShieldCheck />} /></div>
    <Card><CardTitle title="Team directory" /><div className="data-table-wrap"><table className="data-table"><thead><tr><th>Person</th><th>Role</th><th>Department</th><th>Location</th><th></th></tr></thead><tbody>{pager.rows.map(person => { const role = roles.find(item => item.id === person.roleId); return <tr key={person.id}><td><strong>{person.name}</strong><small>{person.email}</small></td><td>{role?.name}</td><td>{person.department}</td><td>{person.location}</td><td><button className="icon-btn eye" aria-label={`View ${person.name}`} onClick={() => setSelected(person)}><Eye size={16} /></button></td></tr> })}</tbody></table></div><Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} /></Card>
    {open && <Modal title="Invite team member" onClose={() => setOpen(false)}><form className="form-grid" onSubmit={save}><label>Name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label><label>Email<input type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label><label>Department<input value={form.department} onChange={event => setForm({ ...form, department: event.target.value })} /></label><label>Role<Dropdown label="Role" value={form.roleId} options={roles.filter(role => role.level > 1).map(role => ({ value: role.id, label: role.name }))} onChange={roleId => setForm({ ...form, roleId })} /></label><div className="form-actions"><button className="btn secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" type="submit">Add person</button></div></form></Modal>}
    {selected && <Drawer title={selected.name} subtitle={selected.email} onClose={() => setSelected(null)}><dl className="info-list"><div><dt>Role</dt><dd>{roles.find(role => role.id === selected.roleId)?.name}</dd></div><div><dt>Title</dt><dd>{selected.title}</dd></div><div><dt>Department</dt><dd>{selected.department}</dd></div><div><dt>Phone</dt><dd>{selected.phone}</dd></div><div><dt>Location</dt><dd>{selected.location}</dd></div></dl><p className="drawer-copy">Sign-in password for every demo account is demo123.</p></Drawer>}
  </div>
}

export function Audit() {
  const { data, isLoading } = useQuery({ queryKey: ['audit'], queryFn: api.audit })
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All')
  const [selected, setSelected] = useState<(NonNullable<typeof data>[number]) | null>(null)
  const filtered = (data ?? []).filter(item => (type === 'All' || item.type === type) && `${item.actor} ${item.action} ${item.entity}`.toLowerCase().includes(query.toLowerCase()))
  const pager = usePage(filtered)
  if (isLoading || !data) return <Loading label="Loading audit trail…" />
  return <div className="page">
    <PageHeader eyebrow="Risk & compliance" title="Audit trail" description="Record of decisions, record changes, and sign-ins." actions={<button className="btn secondary" onClick={() => { downloadCsv('atlas-audit.csv', [['When', 'Actor', 'Action', 'Entity', 'Type'], ...filtered.map(item => [item.time, item.actor, item.action, item.entity, item.type])]); toast.success('Audit log downloaded') }}><Download size={16} />Export log</button>} />
    <Card>
      <div className="table-toolbar"><div className="filter-search"><Search size={17} /><input value={query} onChange={event => { setQuery(event.target.value); pager.setPage(1) }} placeholder="Search the audit trail…" /></div><Dropdown label="Event type" value={type} options={[{ value: 'All', label: 'All events' }, { value: 'approval', label: 'Approvals' }, { value: 'create', label: 'Created records' }, { value: 'update', label: 'Updates' }, { value: 'security', label: 'Security' }]} onChange={value => { setType(value); pager.setPage(1) }} /></div>
      <div className="data-table-wrap"><table className="data-table"><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Record</th><th></th></tr></thead><tbody>{pager.rows.map(event => <tr key={event.id}><td>{event.time}</td><td><strong>{event.actor}</strong></td><td>{event.action}</td><td>{event.entity}</td><td><button className="icon-btn eye" aria-label="View audit event" onClick={() => setSelected(event)}><Eye size={16} /></button></td></tr>)}{!pager.rows.length && <tr><td colSpan={5}>No audit events match these filters.</td></tr>}</tbody></table></div>
      <Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} />
    </Card>
    {selected && <Drawer title={selected.action} subtitle={selected.time} onClose={() => setSelected(null)}><dl className="info-list"><div><dt>Actor</dt><dd>{selected.actor}</dd></div><div><dt>Record</dt><dd>{selected.entity}</dd></div><div><dt>Type</dt><dd>{selected.type}</dd></div></dl></Drawer>}
  </div>
}

export function ActivityPage() { return <Audit /> }

export function SettingsPage() {
  const navigate = useNavigate()
  const user = useCurrentUser()
  const cards = [
    { title: 'My profile', to: '/profile', text: 'Name, contact details, and your current role.', icon: UserRoundCheck },
    { title: 'Roles', to: '/roles', permission: 'manage_roles', text: 'Create roles and assign permissions.', icon: ShieldCheck },
    { title: 'Permissions', to: '/permissions', permission: 'manage_permissions', text: 'Create permission keys such as review_request.', icon: FileCheck2 },
    { title: 'Approval center', to: '/approvals', permission: 'view_investments', text: 'See every workflow waiting for a decision.', icon: CheckCircle2 },
    { title: 'People', to: '/people', permission: 'view_people', text: 'Directory and role assignments.', icon: Users },
    { title: 'Audit trail', to: '/audit', permission: 'view_audit', text: 'Review decisions and account activity.', icon: BarChart3 },
  ]
  return <div className="page"><PageHeader eyebrow="Administration" title="Workspace settings" description={`Signed in as ${user.name}, ${user.role}.`} /><div className="settings-grid">{cards.map(item => <button className="card settings-card" key={item.title} onClick={() => item.permission && !user.permissions.includes(item.permission) ? toast.error('Your role does not include this access') : navigate(item.to)}><span className="attention-icon green"><item.icon size={19} /></span><div><strong>{item.title}</strong><p>{item.text}</p></div><ArrowRight size={17} /></button>)}</div></div>
}
