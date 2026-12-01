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
