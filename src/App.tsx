import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { TenantProvider } from './contexts/TenantContext'
import { TenantSelectorPage } from './pages/TenantSelectorPage'
import { StorefrontPage } from './pages/customer/StorefrontPage'
import { OrderStatusPage } from './pages/customer/OrderStatusPage'
import { VendorLoginPage } from './pages/vendor/VendorLoginPage'
import { VendorSetupPage } from './pages/vendor/VendorSetupPage'
import { VendorDashboardPage } from './pages/vendor/VendorDashboardPage'
import { VendorProductsPage } from './pages/vendor/VendorProductsPage'
import { VendorSettingsPage } from './pages/vendor/VendorSettingsPage'
import { Spinner } from './components/Spinner'

function StoreLayout() {
  const { slug } = useParams<{ slug: string }>()
  if (!slug) return <Navigate to="/" replace />
  return (
    <TenantProvider slug={slug}>
      <StoreTenantRoutes />
    </TenantProvider>
  )
}

function StoreTenantRoutes() {
  return (
    <Routes>
      <Route index element={<StorefrontPage />} />
      <Route path="order/:orderId" element={<OrderStatusPage />} />
    </Routes>
  )
}

function VendorGuard({ children }: { children: React.ReactNode }) {
  const { user, vendor, loading } = useAuth()

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  if (!user) return <Navigate to="/vendor" replace />
  if (user && !vendor) return <Navigate to="/vendor/setup" replace />
  return <>{children}</>
}

function SetupGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  if (!user) return <Navigate to="/vendor" replace />
  return <>{children}</>
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public landing */}
          <Route path="/" element={<TenantSelectorPage />} />

          {/* Customer store routes */}
          <Route path="/store/:slug/*" element={<StoreLayout />} />

          {/* Vendor routes */}
          <Route path="/vendor" element={<VendorLoginPage />} />
          <Route path="/vendor/setup" element={<SetupGuard><VendorSetupPage /></SetupGuard>} />
          <Route path="/vendor/dashboard" element={<VendorGuard><VendorDashboardPage /></VendorGuard>} />
          <Route path="/vendor/products" element={<VendorGuard><VendorProductsPage /></VendorGuard>} />
          <Route path="/vendor/settings" element={<VendorGuard><VendorSettingsPage /></VendorGuard>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
