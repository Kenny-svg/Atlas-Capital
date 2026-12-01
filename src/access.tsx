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

export function RolesPage() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['roles'], queryFn: api.roles })
  const permissions = useERPStore(state => state.permissions)
  const createRole = useERPStore(state => state.createRole)
  const updateRole = useERPStore(state => state.updateRole)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<AccessRole | null>(null)
  const [form, setForm] = useState({ name: '', description: '', level: 3, permissionKeys: [] as string[] })
  const pager = usePage(data ?? [])
  if (isLoading || !data) return <Loading label="Loading roles…" />
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) return toast.error('Role name is required')
    createRole(form)
    queryClient.invalidateQueries({ queryKey: ['roles'] })
    setOpen(false)
    setForm({ name: '', description: '', level: 3, permissionKeys: [] })
    toast.success('Role created')
  }
  const toggle = (role: AccessRole, key: string) => {
    const permissionKeys = role.permissionKeys.includes(key) ? role.permissionKeys.filter(item => item !== key) : [...role.permissionKeys, key]
    const next = { ...role, permissionKeys }
    updateRole(role.id, { permissionKeys })
    setSelected(next)
    queryClient.invalidateQueries({ queryKey: ['roles'] })
  }
  return <div className="page">
    <PageHeader eyebrow="Access control" title="Roles" description="Create a role and assign the permissions it can use. The Managing Partner always keeps the highest access." actions={<button className="btn primary" onClick={() => setOpen(true)}><Plus size={16} />New role</button>} />
    <Card>
      <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Role</th><th>Level</th><th>People scope</th><th>Permissions</th><th></th></tr></thead><tbody>{pager.rows.map(role => <tr key={role.id}><td><strong>{role.name}</strong><small>{role.description}</small></td><td>{role.level === 1 ? '1 · Managing Director' : role.level}</td><td>{role.level === 1 ? 'All access' : 'Assigned only'}</td><td>{role.level === 1 ? permissions.length : role.permissionKeys.length}</td><td><button className="icon-btn eye" aria-label={`View ${role.name}`} onClick={() => setSelected(role)}><Eye size={16} /></button></td></tr>)}</tbody></table></div>
      <Pagination page={pager.page} pages={pager.pages} total={pager.total} from={pager.from} to={pager.to} onPage={pager.setPage} />
    </Card>
    {open && <Modal title="Create role" onClose={() => setOpen(false)}><form className="form-grid" onSubmit={save}><label>Role name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Portfolio associate" /></label><label>Hierarchy level<Dropdown label="Hierarchy level" value={form.level} options={[{ value: 2, label: '2 · Senior' }, { value: 3, label: '3 · Team' }, { value: 4, label: '4 · Limited' }]} onChange={level => setForm({ ...form, level })} /></label><label className="span-2">Description<textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label><div className="span-2 check-grid">{permissions.map(permission => <label key={permission.key}><input type="checkbox" checked={form.permissionKeys.includes(permission.key)} onChange={() => setForm({ ...form, permissionKeys: form.permissionKeys.includes(permission.key) ? form.permissionKeys.filter(key => key !== permission.key) : [...form.permissionKeys, permission.key] })} /><span><strong>{permission.name}</strong><small>{permission.key}</small></span></label>)}</div><div className="form-actions"><button className="btn secondary" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" type="submit">Create role</button></div></form></Modal>}
    {selected && <Drawer title={selected.name} subtitle={`Level ${selected.level}`} onClose={() => setSelected(null)}><p className="drawer-copy">{selected.description}</p>{selected.level === 1 ? <p className="drawer-copy">This is the highest role. It inherits every current and future permission, including access administration.</p> : <div className="check-grid">{permissions.map(permission => <label key={permission.key}><input type="checkbox" checked={selected.permissionKeys.includes(permission.key)} onChange={() => toggle(selected, permission.key)} /><span><strong>{permission.name}</strong><small>{permission.key}</small></span></label>)}</div>}</Drawer>}
  </div>
}
