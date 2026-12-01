import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Eye, Plus, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { api } from './api'
import { Card, Drawer, Dropdown, Loading, Modal, PageHeader, Pagination, StatusBadge, usePage } from './components'
import { useCurrentUser, useERPStore } from './store'
import type { AccessRole, PermissionRecord } from './types'

export function ProfilePage() {
  const user = useCurrentUser()
  const updateProfile = useERPStore(state => state.updateProfile)
  const permissions = useERPStore(state => state.permissions)
  const [form, setForm] = useState({ name: user.name, title: user.title, phone: user.phone, location: user.location })
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) return toast.error('Name is required')
    updateProfile(form)
    toast.success('Profile saved')
  }
  return <div className="page">
    <PageHeader eyebrow="Account" title="My profile" description="Your identity, role, and the permissions inherited from that role." />
    <div className="detail-grid">
      <Card>
        <div className="profile-hero"><span style={{ background: user.color }}>{user.initials}</span><div><strong>{user.name}</strong><p>{user.title}</p><small>{user.email}</small></div></div>
        <form className="form-grid" onSubmit={save}>
          <label>Full name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label>
          <label>Job title<input value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
          <label>Phone<input value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /></label>
          <label>Location<input value={form.location} onChange={event => setForm({ ...form, location: event.target.value })} /></label>
          <label>Email<input value={user.email} disabled /></label>
          <label>Department<input value={user.department} disabled /></label>
          <div className="form-actions"><button className="btn primary" type="submit">Save profile</button></div>
        </form>
      </Card>
      <Card>
        <div className="account-role profile-role"><ShieldCheck size={16} /><span><strong>{user.role}</strong><small>Hierarchy level {user.roleLevel} · {user.roleLevel === 1 ? 'Inherits every permission' : user.roleDescription}</small></span></div>
        <div className="permission-pills">{user.permissions.map(key => <span key={key}>{permissions.find(item => item.key === key)?.name ?? key}<small>{key}</small></span>)}</div>
      </Card>
    </div>
  </div>
}
