import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Mail, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { verificationApi } from '../../lib/api'

const stats = [
  { name: 'Total Verifications', value: '12,345', icon: Mail, change: '+12%' },
  { name: 'Valid Emails', value: '10,234', icon: CheckCircle, change: '+8%' },
  { name: 'Pending', value: '123', icon: Clock, change: '-5%' },
  { name: 'Success Rate', value: '98.5%', icon: TrendingUp, change: '+2%' },
]

export default function Dashboard() {
  const { data: history } = useQuery({
    queryKey: ['verification-history'],
    queryFn: () => verificationApi.getHistory(),
  })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-secondary-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-secondary-900 mt-1">{stat.value}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}>
                  {stat.change}
                </span>
                <span className="text-secondary-400 ml-2">from last month</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Recent Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-secondary-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Email</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Date</th>
              </tr>
            </thead>
            <tbody>
              {history?.data?.slice(0, 5).map((item: any) => (
                <tr key={item.id} className="border-b border-secondary-100">
                  <td className="py-3 px-4 text-secondary-900">{item.email}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      item.status === 'valid' ? 'bg-green-100 text-green-700' :
                      item.status === 'invalid' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-secondary-500 text-sm">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

