import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './hooks/useAuth'
import Layout from './components/Layout/Layout'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import OAuthCallback from './pages/Auth/OAuthCallback'
import Dashboard from './pages/Dashboard/Dashboard'
import VerifyEmail from './pages/Verification/VerifyEmail'
import BatchVerify from './pages/Verification/BatchVerify'
import VerificationHistory from './pages/Verification/VerificationHistory'
import Billing from './pages/Billing/Billing'
import Settings from './pages/Settings/Settings'
import NotFound from './pages/NotFound'


function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  return (
    <AuthProvider>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<OAuthCallback />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/verify" element={<VerifyEmail />} />
                    <Route path="/verify/batch" element={<BatchVerify />} />
                    <Route path="/history" element={<VerificationHistory />} />
                    <Route path="/billing" element={<Billing />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>

      </AnimatePresence>
    </AuthProvider>
  )
}

export default App
