import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PermissionsPage, ProfilePage, RolesPage } from './access'
import Layout from './Layout'
import Login from './Login'
import { ActivityPage, ApprovalCenter, Audit, Dashboard, Finance, InvestmentDetail, Investments, People, Portfolio, Requests, SettingsPage } from './pages'
import { useCurrentUser, useERPStore } from './store'

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuthenticated = useERPStore(state => state.isAuthenticated)
  const location = useLocation()
  return isAuthenticated ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

function Protected({ permission, children }: { permission: string; children: ReactNode }) {
  const user = useCurrentUser()
  return user.permissions.includes(permission) ? children : <Navigate to="/" replace />
}

export default function App() {
  return <Routes>
    <Route path="login" element={<Login />} />
    <Route element={<RequireAuth><Layout /></RequireAuth>}>
      <Route index element={<Dashboard />} />
      <Route path="activity" element={<Protected permission="view_audit"><ActivityPage /></Protected>} />
      <Route path="investments" element={<Protected permission="view_investments"><Investments /></Protected>} />
      <Route path="investments/:id" element={<Protected permission="view_investments"><InvestmentDetail /></Protected>} />
      <Route path="approvals" element={<Protected permission="view_investments"><ApprovalCenter /></Protected>} />
      <Route path="portfolio" element={<Protected permission="view_portfolio"><Portfolio /></Protected>} />
      <Route path="requests" element={<Protected permission="view_requests"><Requests /></Protected>} />
      <Route path="finance" element={<Protected permission="view_finance"><Finance /></Protected>} />
      <Route path="people" element={<Protected permission="view_people"><People /></Protected>} />
      <Route path="audit" element={<Protected permission="view_audit"><Audit /></Protected>} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="roles" element={<Protected permission="manage_roles"><RolesPage /></Protected>} />
      <Route path="permissions" element={<Protected permission="manage_permissions"><PermissionsPage /></Protected>} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
}
