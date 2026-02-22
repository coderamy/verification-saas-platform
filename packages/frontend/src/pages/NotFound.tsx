import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Home, AlertTriangle } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md text-center"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-100 mb-6">
            <AlertTriangle className="w-10 h-10 text-yellow-600" />
          </div>
          
          <h1 className="text-6xl font-bold text-secondary-900 mb-2">404</h1>
          <h2 className="text-2xl font-semibold text-secondary-900 mb-4">Page Not Found</h2>
          <p className="text-secondary-500 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 btn-primary py-3 px-6"
          >
            <Home className="w-5 h-5" />
            Back to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
