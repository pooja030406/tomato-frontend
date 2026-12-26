import { LogOut } from 'lucide-react'
import { Navigate, NavLink, Outlet } from 'react-router-dom'
import { Logo } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'

const nav: Record<Role, [string, string][]> = {
  CUSTOMER: [['', 'Restaurants'], ['cart', 'Cart'], ['orders', 'Orders']],
  RESTAURANT: [['', 'Incoming'], ['menu', 'Menu'], ['history', 'History']],
  RIDER: [['', 'Offers'], ['active', 'Active'], ['location', 'Location']],
  ADMIN: [['', 'Overview'], ['orders', 'Orders'], ['riders', 'Riders'], ['restaurants', 'Restaurants'], ['dispatch', 'Dispatch']],
}
const preview = import.meta.env.DEV && import.meta.env.VITE_UI_PREVIEW === 'true'

/** Role-protected shell shared by all dashboards. */
export default function DashboardLayout({ role }: { role: Role }) {
  const { user, logout } = useAuth()
  if (!preview && !user) return <Navigate to="/login" replace />
  if (!preview && user!.role !== role) return <Navigate to={`/${user!.role.toLowerCase()}`} replace />
  return (
    <div className="min-h-screen bg-soft md:flex">
      <aside className="border-b border-primary/10 bg-white p-4 md:sticky md:top-0 md:h-screen md:w-60 md:border-r">
        <div className="flex items-center justify-between"><Logo /><button aria-label="Log out" className="cursor-pointer text-primary" onClick={logout}><LogOut size={20} /></button></div>
        <nav className="mt-4 flex gap-1 overflow-x-auto md:flex-col">
          {nav[role].map(([path, label]) => (
            <NavLink key={path} end to={`/${role.toLowerCase()}${path && '/' + path}`} className={({ isActive }) => `rounded-xl px-4 py-2 font-semibold ${isActive ? 'bg-primary text-white' : 'text-muted hover:bg-soft'}`}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 md:p-8">
        {preview && <p className="text-sm text-dark">UI preview mode: authentication is bypassed.</p>}
        <Outlet />
      </main>
    </div>
  )
}
