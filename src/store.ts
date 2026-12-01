import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { auditEvents, investments as seedInvestments, permissionSeed, portfolio, requests as seedRequests, roleSeed, transactions as seedTransactions, users as seedUsers } from './data'
import type { AccessRole, AuditEvent, Investment, PermissionRecord, PortfolioCompany, RequestItem, Transaction, User } from './types'

interface ERPState {
  isAuthenticated: boolean
  currentUserId: string
  sidebarOpen: boolean
  users: User[]
  roles: AccessRole[]
  permissions: PermissionRecord[]
  investments: Investment[]
  requests: RequestItem[]
  portfolio: PortfolioCompany[]
  transactions: Transaction[]
  audit: AuditEvent[]
  login: (email: string, password: string) => boolean
  logout: () => void
  setSidebarOpen: (open: boolean) => void
  updateProfile: (patch: Partial<Pick<User, 'name' | 'phone' | 'title' | 'location'>>) => void
  createPermission: (permission: PermissionRecord) => boolean
  createRole: (role: Omit<AccessRole, 'id'>) => void
  updateRole: (id: string, patch: Partial<Pick<AccessRole, 'name' | 'description' | 'level' | 'permissionKeys'>>) => void
  inviteUser: (input: { name: string; email: string; department: string; roleId: string }) => boolean
  createRequest: (input: Pick<RequestItem, 'type' | 'title' | 'amount' | 'priority' | 'notes'>) => void
  createInvestment: (input: Pick<Investment, 'company' | 'sector' | 'stage' | 'amount' | 'expectedIrr' | 'risk' | 'description'>) => void
  createTransaction: (input: Omit<Transaction, 'id'>) => void
  decideInvestment: (id: string, decision: 'Approved' | 'Rejected', comment: string) => void
  decideRequest: (id: string, decision: 'Approved' | 'Rejected', comment: string) => void
}

const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')

const advance = <T extends { status: string }>(steps: T[], decision: 'Approved' | 'Rejected') => {
  const next = steps.find(step => step.status === 'Waiting')
  if (decision === 'Approved' && next) next.status = 'Pending'
}

export const useERPStore = create<ERPState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      currentUserId: 'u1',
      sidebarOpen: false,
      users: seedUsers,
      roles: roleSeed,
      permissions: permissionSeed,
      investments: seedInvestments,
      requests: seedRequests,
      portfolio,
      transactions: seedTransactions,
      audit: auditEvents,
      login: (email, password) => {
        const user = get().users.find(person => person.email.toLowerCase() === email.trim().toLowerCase())
        if (!user || password !== 'demo123') return false
        const role = get().roles.find(item => item.id === user.roleId)
        set({ currentUserId: user.id, isAuthenticated: true, audit: [{ id: crypto.randomUUID(), actor: user.name, action: 'signed in', entity: `${role?.name ?? 'Staff'} · ${user.location}`, time: 'Just now', type: 'security' }, ...get().audit] })
        return true
      },
      logout: () => set({ isAuthenticated: false }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      updateProfile: (patch) => {
        const current = get().users.find(user => user.id === get().currentUserId)
        if (!current) return
        const name = patch.name?.trim() || current.name
        set({
          users: get().users.map(user => user.id === current.id ? { ...user, ...patch, name, initials: initials(name) } : user),
          audit: [{ id: crypto.randomUUID(), actor: name, action: 'updated profile', entity: current.email, time: 'Just now', type: 'update' }, ...get().audit],
        })
      },
      createPermission: (permission) => {
        const key = permission.key.trim().toLowerCase()
        if (!/^[a-z][a-z0-9_]*$/.test(key) || get().permissions.some(item => item.key === key)) return false
        const actor = get().users.find(user => user.id === get().currentUserId)
        set({
          permissions: [...get().permissions, { ...permission, key }],
          roles: get().roles.map(role => role.level === 1 ? { ...role, permissionKeys: [...new Set([...role.permissionKeys, key])] } : role),
          audit: [{ id: crypto.randomUUID(), actor: actor?.name ?? 'System', action: 'created permission', entity: key, time: 'Just now', type: 'create' }, ...get().audit],
        })
        return true
      },
      createRole: (role) => {
        const actor = get().users.find(user => user.id === get().currentUserId)
        const baseId = role.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || crypto.randomUUID()
        const id = get().roles.some(item => item.id === baseId) ? `${baseId}-${get().roles.length + 1}` : baseId
        set({
          roles: [...get().roles, { ...role, id, level: Math.max(2, role.level), permissionKeys: [...role.permissionKeys] }],
          audit: [{ id: crypto.randomUUID(), actor: actor?.name ?? 'System', action: 'created role', entity: role.name, time: 'Just now', type: 'create' }, ...get().audit],
        })
      },
      updateRole: (id, patch) => {
        const actor = get().users.find(user => user.id === get().currentUserId)
        set({
          roles: get().roles.map(role => role.id === id ? { ...role, ...patch, level: role.level === 1 ? 1 : Math.max(2, patch.level ?? role.level) } : role),
          audit: [{ id: crypto.randomUUID(), actor: actor?.name ?? 'System', action: 'updated role permissions', entity: id, time: 'Just now', type: 'update' }, ...get().audit],
        })
      },
      inviteUser: (input) => {
        if (get().users.some(user => user.email.toLowerCase() === input.email.toLowerCase())) return false
        const actor = get().users.find(user => user.id === get().currentUserId)
        const user: User = { id: crypto.randomUUID(), name: input.name.trim(), initials: initials(input.name), email: input.email.trim().toLowerCase(), roleId: input.roleId, department: input.department, title: 'Team member', phone: 'Not set', location: 'London', color: '#c45a16' }
        set({ users: [...get().users, user], audit: [{ id: crypto.randomUUID(), actor: actor?.name ?? 'System', action: 'invited team member', entity: user.email, time: 'Just now', type: 'create' }, ...get().audit] })
        return true
      },
      createRequest: (input) => {
        const user = get().users.find(person => person.id === get().currentUserId)!
        const role = get().roles.find(item => item.id === user.roleId)
        const amount = input.amount
        const approvals: RequestItem['approvals'] = input.type === 'Leave'
          ? [{ id: 'r1', label: role?.level === 1 ? 'Managing Director approval' : 'Manager approval', approverRole: role?.level && role.level < 3 ? 'Managing Partner' : 'Investment Director', approverName: role?.level && role.level < 3 ? 'Amara Okafor' : 'Daniel Mensah', status: 'Pending' }]
          : [
              { id: 'r1', label: 'Department approval', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: role?.name === 'Investment Director' ? 'Approved' : 'Pending', actedAt: role?.name === 'Investment Director' ? new Date().toISOString() : undefined },
              { id: 'r2', label: 'Budget validation', approverRole: 'Finance Manager', approverName: 'Owen Hart', status: role?.name === 'Investment Director' ? 'Pending' : 'Waiting' },
              ...((amount ?? 0) >= 10000 || input.type === 'Procurement' ? [{ id: 'r3', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Waiting' as const }] : []),
            ]
        const request: RequestItem = { id: `REQ-${2900 + get().requests.length}`, ...input, requester: user.name, department: user.department, submittedAt: new Date().toISOString(), status: 'Pending Approval', approvals }
        set({ requests: [request, ...get().requests], audit: [{ id: crypto.randomUUID(), actor: user.name, action: 'submitted request', entity: `${request.id} · ${request.title}`, time: 'Just now', type: 'create' }, ...get().audit] })
      },
      createInvestment: (input) => {
        const user = get().users.find(person => person.id === get().currentUserId)!
        const investment: Investment = {
          id: `INV-${1100 + get().investments.length}`, ...input, currency: 'USD', owner: user.name, status: 'Pending Approval', updatedAt: new Date().toISOString(),
          approvals: [
            { id: 'a1', label: 'Analyst recommendation', approverRole: 'Investment Analyst', approverName: user.name, status: 'Approved', actedAt: new Date().toISOString(), comment: 'Opportunity submitted for committee review.' },
            { id: 'a2', label: 'Investment committee review', approverRole: 'Investment Director', approverName: 'Daniel Mensah', status: 'Pending' },
            { id: 'a3', label: 'Compliance clearance', approverRole: 'Compliance Officer', approverName: 'Nadia Bello', status: 'Waiting' },
            { id: 'a4', label: 'Managing Director approval', approverRole: 'Managing Partner', approverName: 'Amara Okafor', status: 'Waiting' },
          ],
        }
        set({ investments: [investment, ...get().investments], audit: [{ id: crypto.randomUUID(), actor: user.name, action: 'created investment', entity: `${investment.id} · ${investment.company}`, time: 'Just now', type: 'create' }, ...get().audit] })
      },
      createTransaction: (input) => {
        const user = get().users.find(person => person.id === get().currentUserId)
        const transaction = { ...input, id: `TX-${500 + get().transactions.length}` }
        set({ transactions: [transaction, ...get().transactions], audit: [{ id: crypto.randomUUID(), actor: user?.name ?? 'Finance', action: 'recorded transaction', entity: `${transaction.id} · ${transaction.description}`, time: 'Just now', type: 'create' }, ...get().audit] })
      },
      decideInvestment: (id, decision, comment) => {
        const current = get().users.find(user => user.id === get().currentUserId)!
        set({
          investments: get().investments.map(investment => {
            if (investment.id !== id) return investment
            const approvals = investment.approvals.map(step => step.status === 'Pending' ? { ...step, status: decision, approverName: current.name, actedAt: new Date().toISOString(), comment } : { ...step })
            advance(approvals, decision)
            const status = decision === 'Rejected' ? 'Rejected' : approvals.every(step => step.status === 'Approved') ? 'Approved' : 'Pending Approval'
            return { ...investment, approvals, status, updatedAt: new Date().toISOString() }
          }),
          audit: [{ id: crypto.randomUUID(), actor: current.name, action: `${decision.toLowerCase()} investment`, entity: id, time: 'Just now', type: 'approval' }, ...get().audit],
        })
      },
      decideRequest: (id, decision, comment) => {
        const current = get().users.find(user => user.id === get().currentUserId)!
        set({
          requests: get().requests.map(request => {
            if (request.id !== id) return request
            const approvals = request.approvals.map(step => step.status === 'Pending' ? { ...step, status: decision, approverName: current.name, actedAt: new Date().toISOString(), comment } : { ...step })
            advance(approvals, decision)
            return { ...request, approvals, status: decision === 'Rejected' ? 'Rejected' : approvals.every(step => step.status === 'Approved') ? 'Approved' : 'Pending Approval' }
          }),
          audit: [{ id: crypto.randomUUID(), actor: current.name, action: `${decision.toLowerCase()} request`, entity: id, time: 'Just now', type: 'approval' }, ...get().audit],
        })
      },
    }),
    { name: 'atlas-erp-v2' },
  ),
)

export const useCurrentUser = () => {
  const id = useERPStore(state => state.currentUserId)
  const users = useERPStore(state => state.users)
  const roles = useERPStore(state => state.roles)
  const permissions = useERPStore(state => state.permissions)
  const user = users.find(person => person.id === id) ?? users[0]
  const role = roles.find(item => item.id === user.roleId) ?? roles[0]
  const available = new Set(permissions.map(item => item.key))
  const keys = (role.level === 1 ? permissions.map(item => item.key) : role.permissionKeys).filter(key => available.has(key))
  return { ...user, role: role.name, roleLevel: role.level, roleDescription: role.description, permissions: keys }
}
