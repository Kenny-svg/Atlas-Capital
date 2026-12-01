import { Activity, Bell, BriefcaseBusiness, Building2, CheckSquare2, ChevronDown, CircleDollarSign, FileClock, HandCoins, KeyRound, LayoutDashboard, LogOut, Menu, Search, Settings, ShieldCheck, UserRound, Users, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useCurrentUser, useERPStore } from './store'

const nav = [
  { label: 'Overview', items: [
    { to: '/', label: 'Executive dashboard', icon: LayoutDashboard, permission: 'view_dashboard' },
    { to: '/activity', label: 'Activity center', icon: Activity, permission: 'view_audit' },
    { to: '/profile', label: 'My profile', icon: UserRound, permission: 'view_dashboard' },
  ]},
  { label: 'Investment operations', items: [
    { to: '/investments', label: 'Deal pipeline', icon: BriefcaseBusiness, permission: 'view_investments' },
    { to: '/approvals', label: 'Approval center', icon: CheckSquare2, permission: 'view_investments' },
    { to: '/portfolio', label: 'Portfolio', icon: Building2, permission: 'view_portfolio' },
  ]},
  { label: 'Enterprise', items: [
    { to: '/requests', label: 'Requests', icon: FileClock, permission: 'view_requests' },
    { to: '/finance', label: 'Finance', icon: CircleDollarSign, permission: 'view_finance' },
    { to: '/people', label: 'People & access', icon: Users, permission: 'view_people' },
    { to: '/audit', label: 'Audit & compliance', icon: ShieldCheck, permission: 'view_audit' },
  ]},
  { label: 'Administration', items: [
    { to: '/roles', label: 'Roles', icon: ShieldCheck, permission: 'manage_roles' },
    { to: '/permissions', label: 'Permissions', icon: KeyRound, permission: 'manage_permissions' },
  ]},
]

export default function Layout() {
  const user = useCurrentUser()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const sidebarOpen = useERPStore(state => state.sidebarOpen)
  const setSidebarOpen = useERPStore(state => state.setSidebarOpen)
  const logout = useERPStore(state => state.logout)
  const [profileOpen, setProfileOpen] = useState(false)
  const pending = useERPStore(state => state.investments.filter(item => item.approvals.some(step => step.status === 'Pending')).length + state.requests.filter(item => item.approvals.some(step => step.status === 'Pending')).length)
  const can = (permission: string) => user.permissions.includes(permission)

  return <div className="app-shell">
    <aside className={sidebarOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark"><HandCoins size={21} /></div><div><strong>ATLAS</strong><span>CAPITAL ERP</span></div><button className="icon-btn mobile-only" onClick={() => setSidebarOpen(false)}><X size={18} /></button></div>
      <nav>{nav.map(group => {
        const allowed = group.items.filter(item => can(item.permission))
        if (!allowed.length) return null
        return <div className="nav-group" key={group.label}><p>{group.label}</p>{allowed.map(item => <NavLink to={item.to} key={item.to} end={item.to === '/'} onClick={() => setSidebarOpen(false)}><item.icon size={18} /><span>{item.label}</span>{item.to === '/approvals' && pending > 0 && <em>{pending}</em>}</NavLink>)}</div>
      })}</nav>
      <div className="sidebar-foot"><NavLink to="/settings"><Settings size={18} />Workspace settings</NavLink><span>Atlas ERP · v1.0</span></div>
    </aside>
    {sidebarOpen && <button aria-label="Close navigation" className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />}
    <div className="main-shell">
      <header className="topbar">
        <button className="icon-btn mobile-only" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
        <div className="search"><Search size={17} /><input placeholder="Search deals, requests, people…" /><kbd>⌘ K</kbd></div>
        <div className="topbar-actions">
          <button className="icon-btn notification"><Bell size={19} /><i /></button>
          <div className="profile-wrap">
            <button className="profile" onClick={() => setProfileOpen(value => !value)}><span style={{ background: user.color }}>{user.initials}</span><div><strong>{user.name}</strong><small>{user.role}</small></div><ChevronDown size={15} /></button>
            {profileOpen && <div className="profile-menu account-menu"><p>Signed in account</p><div className="account-summary"><span style={{ background: user.color }}>{user.initials}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div><div className="account-role"><ShieldCheck size={15} /><span><strong>{user.role}</strong><small>Level {user.roleLevel} · {user.permissions.length} permissions</small></span></div><button onClick={() => { setProfileOpen(false); navigate('/profile') }}><UserRound size={15} /><div><strong>My profile</strong><small>Account and access</small></div></button><button className="logout-button" onClick={() => { logout(); setProfileOpen(false); navigate('/login') }}><LogOut size={16} />Sign out</button></div>}
          </div>
        </div>
      </header>
      <main key={pathname}><Outlet /></main>
    </div>
  </div>
}
