import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import DashboardLayout from './layouts/DashboardLayout'
import * as A from './pages/Admin'
import Auth from './pages/Auth'
import * as C from './pages/Customer'
import Landing from './pages/Landing'
import * as R from './pages/Restaurant'
import * as D from './pages/Rider'
import './index.css'

/** Cart resets when the signed-in user changes. */
function App() {
  const { user } = useAuth()
  return (
    <CartProvider key={user?.name ?? 'guest'}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth key="login" mode="login" />} />
        <Route path="/register" element={<Auth key="register" mode="register" />} />
        <Route path="/customer" element={<DashboardLayout role="CUSTOMER" />}>
          <Route index element={<C.Restaurants />} /><Route path="restaurants/:id" element={<C.Menu />} />
          <Route path="cart" element={<C.Cart />} /><Route path="orders" element={<C.Orders />} /><Route path="track/:id" element={<C.Track />} />
        </Route>
        <Route path="/restaurant" element={<DashboardLayout role="RESTAURANT" />}>
          <Route index element={<R.Incoming />} /><Route path="menu" element={<R.MenuManager />} /><Route path="history" element={<R.History />} />
        </Route>
        <Route path="/rider" element={<DashboardLayout role="RIDER" />}>
          <Route index element={<D.Offers />} /><Route path="active" element={<D.Active />} /><Route path="location" element={<D.LocationShare />} />
        </Route>
        <Route path="/admin" element={<DashboardLayout role="ADMIN" />}>
          <Route index element={<A.Overview />} /><Route path="orders" element={<A.AdminOrders />} /><Route path="riders" element={<A.Riders />} />
          <Route path="restaurants" element={<A.AdminRestaurants />} /><Route path="dispatch" element={<A.Dispatch />} />
        </Route>
        <Route path="*" element={<p className="p-10 text-center">Page not found. <Link className="text-primary" to="/">Go home</Link></p>} />
      </Routes>
    </CartProvider>
  )
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>)
