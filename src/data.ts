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
