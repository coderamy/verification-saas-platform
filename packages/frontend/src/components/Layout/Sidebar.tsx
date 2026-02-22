import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Mail,
  Upload,
  History,
  CreditCard,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/verify', icon: Mail, label: 'Verify Email' },
  { path: '/verify/batch', icon: Upload, label: 'Batch Verify' },
  { path: '/history', icon: History, label: 'History' },
  { path: '/billing', icon: CreditCard, label: 'Billing' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation()

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 256 : 80 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-full bg-white border-r border-secondary-200 z-50"
    >
      <div className="p-4 flex items-center justify-between">
        <motion.div
          animate={{ opacity: isOpen ? 1 : 0 }}
          className="flex items-center gap-2"
        >
          <Shield className="w-8 h-8 text-primary-600" />
          {isOpen && (
            <span className="font-bold text-xl text-secondary-900">
              VerifyPro
            </span>
          )}
        </motion.div>
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-secondary-100 transition-colors"
        >
          {isOpen ? (
            <ChevronLeft className="w-5 h-5 text-secondary-600" />
          ) : (
            <ChevronRight className="w-5 h-5 text-secondary-600" />
          )}
        </button>
      </div>

      <nav className="mt-8 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`sidebar-link mb-1 ${isActive ? 'active' : ''}`}
              title={!isOpen ? item.label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {item.label}
                </motion.span>
              )}
            </NavLink>
          )
        })}
      </nav>
    </motion.aside>
  )
}

