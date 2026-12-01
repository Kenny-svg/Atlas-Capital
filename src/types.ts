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
