export type Status = 'Draft' | 'Under Review' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Completed'

export interface PermissionRecord {
  key: string
  name: string
  module: string
  description: string
}

export interface AccessRole {
  id: string
  name: string
  level: number
  description: string
  permissionKeys: string[]
}

export interface User {
  id: string
  name: string
  initials: string
  email: string
  roleId: string
  department: string
  title: string
  phone: string
  location: string
  color: string
}

export interface ApprovalStep {
  id: string
  label: string
  approverRole: string
  approverName: string
  status: 'Approved' | 'Pending' | 'Rejected' | 'Waiting'
  actedAt?: string
  comment?: string
}

export interface Investment {
  id: string
  company: string
  sector: string
  stage: string
  owner: string
  amount: number
  currency: string
  expectedIrr: number
  risk: 'Low' | 'Medium' | 'High'
  status: Status
  updatedAt: string
  description: string
  approvals: ApprovalStep[]
}

export interface RequestItem {
  id: string
  type: 'Expense' | 'Procurement' | 'Leave' | 'Travel'
  title: string
  requester: string
  department: string
  amount?: number
  notes?: string
  submittedAt: string
  status: Status
  priority: 'Low' | 'Normal' | 'High'
  approvals: ApprovalStep[]
}

export interface PortfolioCompany {
  id: string
  name: string
  sector: string
  invested: number
  currentValue: number
  ownership: number
  revenueGrowth: number
  health: 'Strong' | 'Watch' | 'At Risk'
  thesis: string
}

export interface Transaction {
  id: string
  date: string
  description: string
  category: string
  direction: 'Inflow' | 'Outflow'
  amount: number
}

export interface AuditEvent {
  id: string
  actor: string
  action: string
  entity: string
  time: string
  type: 'approval' | 'update' | 'create' | 'security'
}
