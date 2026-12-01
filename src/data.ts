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
