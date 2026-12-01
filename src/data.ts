import type { AccessRole, AuditEvent, Investment, PermissionRecord, PortfolioCompany, RequestItem, Transaction, User } from './types'

export const permissionSeed: PermissionRecord[] = [
  { key: 'view_dashboard', name: 'View dashboard', module: 'Overview', description: 'Open the executive dashboard and activity center.' },
  { key: 'view_investments', name: 'View investments', module: 'Investments', description: 'See the deal pipeline and investment records.' },
  { key: 'create_investment', name: 'Create investment', module: 'Investments', description: 'Submit a new investment opportunity.' },
  { key: 'approve_investment', name: 'Approve investment', module: 'Investments', description: 'Approve or reject an investment at the current hierarchy step.' },
  { key: 'view_requests', name: 'View requests', module: 'Requests', description: 'See expenses, procurement, travel, and leave requests.' },
  { key: 'create_request', name: 'Create request', module: 'Requests', description: 'Submit a new operating request.' },
  { key: 'approve_request', name: 'Approve request', module: 'Requests', description: 'Approve or reject a request at the current hierarchy step.' },
  { key: 'review_request', name: 'Review request', module: 'Requests', description: 'Open a request and record a review decision.' },
  { key: 'view_portfolio', name: 'View portfolio', module: 'Portfolio', description: 'See holdings, ownership, and valuations.' },
  { key: 'view_finance', name: 'View finance', module: 'Finance', description: 'See liquidity, budgets, and the transaction register.' },
  { key: 'record_transaction', name: 'Record transaction', module: 'Finance', description: 'Post a fund inflow or outflow.' },
  { key: 'view_people', name: 'View people', module: 'People', description: 'See the staff directory.' },
  { key: 'manage_people', name: 'Manage people', module: 'People', description: 'Invite a person and assign a role.' },
  { key: 'view_audit', name: 'View audit', module: 'Compliance', description: 'Read the audit trail.' },
  { key: 'manage_roles', name: 'Manage roles', module: 'Access', description: 'Create roles and assign permissions to them.' },
  { key: 'manage_permissions', name: 'Manage permissions', module: 'Access', description: 'Create permissions such as review_request.' },
]

const operational = permissionSeed.map(item => item.key).filter(key => !['manage_roles', 'manage_permissions', 'manage_people'].includes(key))

export const roleSeed: AccessRole[] = [
  { id: 'managing-partner', name: 'Managing Partner', level: 1, description: 'Managing Director. Final authority across every process.', permissionKeys: permissionSeed.map(item => item.key) },
  { id: 'investment-director', name: 'Investment Director', level: 2, description: 'Leads committee review and department approvals.', permissionKeys: operational },
  { id: 'finance-manager', name: 'Finance Manager', level: 2, description: 'Owns budgets, request validation, and fund transactions.', permissionKeys: ['view_dashboard', 'view_investments', 'view_requests', 'create_request', 'approve_request', 'review_request', 'view_portfolio', 'view_finance', 'record_transaction', 'view_audit'] },
  { id: 'compliance-officer', name: 'Compliance Officer', level: 2, description: 'Clears risk and reviews the audit trail.', permissionKeys: ['view_dashboard', 'view_investments', 'approve_investment', 'view_requests', 'review_request', 'view_portfolio', 'view_audit'] },
  { id: 'investment-analyst', name: 'Investment Analyst', level: 3, description: 'Originates opportunities and submits requests.', permissionKeys: ['view_dashboard', 'view_investments', 'create_investment', 'view_requests', 'create_request', 'view_portfolio'] },
  { id: 'operations-manager', name: 'Operations Manager', level: 3, description: 'Coordinates internal operations and staff requests.', permissionKeys: ['view_dashboard', 'view_requests', 'create_request', 'view_people'] },
]

export const users: User[] = [
  { id: 'u1', name: 'Amara Okafor', initials: 'AO', email: 'amara@atlascapital.com', roleId: 'managing-partner', department: 'Executive', title: 'Managing Director', phone: '+44 20 7946 0101', location: 'London', color: '#9f3f0d' },
  { id: 'u2', name: 'Daniel Mensah', initials: 'DM', email: 'daniel@atlascapital.com', roleId: 'investment-director', department: 'Investments', title: 'Investment Director', phone: '+233 30 222 0142', location: 'Accra', color: '#d2641f' },
  { id: 'u3', name: 'Maya Chen', initials: 'MC', email: 'maya@atlascapital.com', roleId: 'investment-analyst', department: 'Investments', title: 'Investment Analyst', phone: '+44 20 7946 0188', location: 'London', color: '#b87a22' },
  { id: 'u4', name: 'Owen Hart', initials: 'OH', email: 'owen@atlascapital.com', roleId: 'finance-manager', department: 'Finance', title: 'Finance Manager', phone: '+44 20 7946 0164', location: 'London', color: '#7d4a2d' },
  { id: 'u5', name: 'Nadia Bello', initials: 'NB', email: 'nadia@atlascapital.com', roleId: 'compliance-officer', department: 'Risk & Compliance', title: 'Compliance Officer', phone: '+234 1 700 4410', location: 'Lagos', color: '#b94b32' },
]

const investmentChain = (pendingIndex: number, rejected = false): Investment['approvals'] => [
  { id: 'a1', label: 'Analyst recommendation', approverRole: 'Investment Analyst', approverName: 'Maya Chen', status: pendingIndex > 0 ? 'Approved' : 'Pending', actedAt: pendingIndex > 0 ? '2026-11-26' : undefined, comment: pendingIndex > 0 ? 'Financial model and market references verified.' : undefined },
  { id: 'a2', label: 'Investment committee review', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: rejected ? 'Rejected' : pendingIndex > 1 ? 'Approved' : pendingIndex === 1 ? 'Pending' : 'Waiting', actedAt: pendingIndex > 1 ? '2026-11-27' : undefined },
  { id: 'a3', label: 'Compliance clearance', approverRole: 'Compliance Officer', approverName: 'Nadia Bello', status: pendingIndex > 2 ? 'Approved' : pendingIndex === 2 ? 'Pending' : 'Waiting' },
  { id: 'a4', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: pendingIndex > 3 ? 'Approved' : pendingIndex === 3 ? 'Pending' : 'Waiting' },
]

export const investments: Investment[] = [
  { id: 'INV-1042', company: 'Solara Grid', sector: 'Clean Energy', stage: 'Series B', owner: 'Maya Chen', amount: 8500000, currency: 'USD', expectedIrr: 24.6, risk: 'Medium', status: 'Pending Approval', updatedAt: '2026-12-01', description: 'Distributed solar infrastructure platform serving commercial customers across West Africa.', approvals: investmentChain(1) },
  { id: 'INV-1038', company: 'Kora Health', sector: 'HealthTech', stage: 'Series A', owner: 'Daniel Mensah', amount: 4200000, currency: 'USD', expectedIrr: 29.1, risk: 'Low', status: 'Under Review', updatedAt: '2026-11-29', description: 'Digital primary-care and diagnostics network for emerging urban markets.', approvals: investmentChain(2) },
  { id: 'INV-1034', company: 'Nile Logistics', sector: 'Logistics', stage: 'Growth', owner: 'Maya Chen', amount: 12000000, currency: 'USD', expectedIrr: 18.8, risk: 'High', status: 'Approved', updatedAt: '2026-11-21', description: 'Cross-border cold-chain and fulfillment infrastructure.', approvals: investmentChain(4) },
  { id: 'INV-1029', company: 'Axiom Learning', sector: 'EdTech', stage: 'Series A', owner: 'Daniel Mensah', amount: 3000000, currency: 'USD', expectedIrr: 21.2, risk: 'Medium', status: 'Rejected', updatedAt: '2026-11-18', description: 'Enterprise learning and talent mobility software.', approvals: investmentChain(1, true) },
  { id: 'INV-1025', company: 'PagaFlow', sector: 'FinTech', stage: 'Series C', owner: 'Maya Chen', amount: 15000000, currency: 'USD', expectedIrr: 26.4, risk: 'Low', status: 'Completed', updatedAt: '2026-10-30', description: 'Embedded payments and treasury infrastructure for regional SMEs.', approvals: investmentChain(4) },
  { id: 'INV-1021', company: 'Harbor Mills', sector: 'Industrials', stage: 'Growth', owner: 'Daniel Mensah', amount: 9700000, currency: 'USD', expectedIrr: 19.4, risk: 'Medium', status: 'Pending Approval', updatedAt: '2026-11-16', description: 'Regional packaging and light manufacturing platform.', approvals: investmentChain(3) },
  { id: 'INV-1018', company: 'Lumen Pay', sector: 'FinTech', stage: 'Series B', owner: 'Maya Chen', amount: 6400000, currency: 'USD', expectedIrr: 27.8, risk: 'Low', status: 'Under Review', updatedAt: '2026-11-12', description: 'Merchant acquiring and settlement tools for informal retail.', approvals: investmentChain(1) },
  { id: 'INV-1014', company: 'Saffron Bio', sector: 'HealthTech', stage: 'Series A', owner: 'Maya Chen', amount: 5100000, currency: 'USD', expectedIrr: 31.2, risk: 'High', status: 'Draft', updatedAt: '2026-11-08', description: 'Diagnostic manufacturing for essential medicines.', approvals: investmentChain(0) },
]

export const requests: RequestItem[] = [
  { id: 'REQ-2831', type: 'Procurement', title: 'Data room subscription renewal', requester: 'Maya Chen', department: 'Investments', amount: 18400, notes: 'Annual renewal for the committee data room.', submittedAt: '2026-12-01', status: 'Pending Approval', priority: 'High', approvals: [{ id: 'r1', label: 'Department approval', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: 'Approved', actedAt: '2026-12-01' }, { id: 'r2', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: 'Pending' }, { id: 'r3', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Waiting' }] },
  { id: 'REQ-2828', type: 'Travel', title: 'Portfolio board visit — Nairobi', requester: 'Daniel Mensah', department: 'Investments', amount: 6200, notes: 'Two-night board meeting and site visit.', submittedAt: '2026-11-30', status: 'Under Review', priority: 'Normal', approvals: [{ id: 'r1', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: 'Pending' }, { id: 'r2', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Waiting' }] },
  { id: 'REQ-2822', type: 'Expense', title: 'Legal due diligence — Solara', requester: 'Nadia Bello', department: 'Risk & Compliance', amount: 47500, notes: 'External counsel for investment documents.', submittedAt: '2026-11-27', status: 'Approved', priority: 'High', approvals: [{ id: 'r1', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: 'Approved', actedAt: '2026-11-27' }, { id: 'r2', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Approved', actedAt: '2026-11-28' }] },
  { id: 'REQ-2816', type: 'Leave', title: 'Annual leave — December', requester: 'Maya Chen', department: 'Investments', notes: '10 working days.', submittedAt: '2026-11-25', status: 'Approved', priority: 'Low', approvals: [{ id: 'r1', label: 'Manager approval', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: 'Approved', actedAt: '2026-11-25' }] },
  { id: 'REQ-2811', type: 'Expense', title: 'Expert network calls — Kora', requester: 'Maya Chen', department: 'Investments', amount: 2400, notes: 'Three specialist interviews.', submittedAt: '2026-11-22', status: 'Pending Approval', priority: 'Normal', approvals: [{ id: 'r1', label: 'Department approval', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: 'Pending' }, { id: 'r2', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: 'Waiting' }] },
  { id: 'REQ-2804', type: 'Procurement', title: 'Portfolio monitoring software', requester: 'Owen Hart', department: 'Finance', amount: 22800, notes: 'Annual license for holdings reporting.', submittedAt: '2026-11-19', status: 'Pending Approval', priority: 'High', approvals: [{ id: 'r1', label: 'Department approval', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: 'Approved', actedAt: '2026-11-19' }, { id: 'r2', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: 'Approved', actedAt: '2026-11-20' }, { id: 'r3', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Pending' }] },
  { id: 'REQ-2798', type: 'Travel', title: 'Lagos compliance review', requester: 'Nadia Bello', department: 'Risk & Compliance', amount: 3100, notes: 'On-site records inspection.', submittedAt: '2026-11-14', status: 'Rejected', priority: 'Normal', approvals: [{ id: 'r1', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: 'Rejected', actedAt: '2026-11-15', comment: 'Travel can be handled remotely this quarter.' }] },
  { id: 'REQ-2791', type: 'Leave', title: 'Study leave — financial modelling', requester: 'Daniel Mensah', department: 'Investments', notes: 'Three days.', submittedAt: '2026-11-10', status: 'Pending Approval', priority: 'Low', approvals: [{ id: 'r1', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Pending' }] },
]

export const portfolio: PortfolioCompany[] = [
  { id: 'p1', name: 'PagaFlow', sector: 'FinTech', invested: 15000000, currentValue: 28400000, ownership: 18.5, revenueGrowth: 42, health: 'Strong', thesis: 'Embedded payments with expanding SME treasury usage.' },
  { id: 'p2', name: 'Terra Foods', sector: 'AgriTech', invested: 7200000, currentValue: 11900000, ownership: 22, revenueGrowth: 28, health: 'Strong', thesis: 'Processing capacity is tracking ahead of the investment case.' },
  { id: 'p3', name: 'Nile Logistics', sector: 'Logistics', invested: 12000000, currentValue: 13800000, ownership: 16.2, revenueGrowth: 17, health: 'Watch', thesis: 'Route density is improving, but working capital remains tight.' },
  { id: 'p4', name: 'MedAxis', sector: 'HealthTech', invested: 5600000, currentValue: 6100000, ownership: 14.8, revenueGrowth: 9, health: 'Watch', thesis: 'Clinic rollout is slower than the original plan.' },
  { id: 'p5', name: 'Orbit Retail', sector: 'Commerce', invested: 8900000, currentValue: 7200000, ownership: 20.1, revenueGrowth: -6, health: 'At Risk', thesis: 'Same-store sales declined and a turnaround plan is in review.' },
  { id: 'p6', name: 'Sable Energy', sector: 'Clean Energy', invested: 10400000, currentValue: 15100000, ownership: 17.4, revenueGrowth: 33, health: 'Strong', thesis: 'Contracted commercial offtake supports the valuation.' },
  { id: 'p7', name: 'Northline', sector: 'Logistics', invested: 4300000, currentValue: 4800000, ownership: 12.6, revenueGrowth: 11, health: 'Watch', thesis: 'New lanes are live, with margin still below target.' },
  { id: 'p8', name: 'Kindred Learn', sector: 'EdTech', invested: 3800000, currentValue: 2900000, ownership: 19.3, revenueGrowth: -4, health: 'At Risk', thesis: 'Enterprise renewals slipped in the last quarter.' },
]

export const transactions: Transaction[] = [
  { id: 'TX-441', date: '2026-12-01', description: 'Management fee — Fund III', category: 'Fee income', direction: 'Inflow', amount: 1250000 },
  { id: 'TX-438', date: '2026-11-28', description: 'Solara follow-on reserve', category: 'Investment', direction: 'Outflow', amount: 2000000 },
  { id: 'TX-433', date: '2026-11-21', description: 'PagaFlow distribution', category: 'Distribution', direction: 'Inflow', amount: 3400000 },
  { id: 'TX-429', date: '2026-11-18', description: 'Legal advisory — Q4', category: 'Professional services', direction: 'Outflow', amount: 186000 },
  { id: 'TX-424', date: '2026-11-12', description: 'Capital call — Fund III', category: 'Capital call', direction: 'Inflow', amount: 8000000 },
  { id: 'TX-418', date: '2026-11-04', description: 'Portfolio monitoring platform', category: 'Technology', direction: 'Outflow', amount: 42000 },
  { id: 'TX-412', date: '2026-10-28', description: 'Orbit working-capital facility', category: 'Portfolio support', direction: 'Outflow', amount: 750000 },
  { id: 'TX-406', date: '2026-10-15', description: 'Interest income', category: 'Treasury', direction: 'Inflow', amount: 96000 },
]

export const auditEvents: AuditEvent[] = [
  { id: 'e1', actor: 'Daniel Mensah', action: 'approved committee review', entity: 'INV-1038 · Kora Health', time: '18 minutes ago', type: 'approval' },
  { id: 'e2', actor: 'Owen Hart', action: 'updated Q4 cash forecast', entity: 'Finance · Forecast FY26', time: '42 minutes ago', type: 'update' },
  { id: 'e3', actor: 'Maya Chen', action: 'submitted investment memo', entity: 'INV-1042 · Solara Grid', time: '2 hours ago', type: 'create' },
  { id: 'e4', actor: 'Nadia Bello', action: 'completed compliance review', entity: 'REQ-2822 · Legal due diligence', time: 'Yesterday, 16:48', type: 'approval' },
  { id: 'e5', actor: 'System', action: 'recorded successful sign-in', entity: 'Amara Okafor · London office', time: 'Yesterday, 09:12', type: 'security' },
  { id: 'e6', actor: 'Amara Okafor', action: 'approved executive spend', entity: 'REQ-2804 · Portfolio monitoring software', time: '2 days ago', type: 'approval' },
  { id: 'e7', actor: 'Owen Hart', action: 'posted capital call receipt', entity: 'TX-424 · Fund III', time: '3 days ago', type: 'create' },
  { id: 'e8', actor: 'Maya Chen', action: 'updated company profile', entity: 'PagaFlow', time: '4 days ago', type: 'update' },
]

export const performanceData = [
  { quarter: 'Q1 25', portfolio: 82, benchmark: 76 }, { quarter: 'Q2 25', portfolio: 91, benchmark: 81 },
  { quarter: 'Q3 25', portfolio: 98, benchmark: 84 }, { quarter: 'Q4 25', portfolio: 106, benchmark: 89 },
  { quarter: 'Q1 26', portfolio: 115, benchmark: 94 }, { quarter: 'Q2 26', portfolio: 121, benchmark: 98 },
  { quarter: 'Q3 26', portfolio: 132, benchmark: 103 }, { quarter: 'Q4 26', portfolio: 141, benchmark: 108 },
]
