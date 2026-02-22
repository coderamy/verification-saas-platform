import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, Filter, Download, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react'
import { verificationApi } from '../../lib/api'
import { format } from 'date-fns'

export default function VerificationHistory() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const { data: history, isLoading } = useQuery({
    queryKey: ['verification-history'],
    queryFn: () => verificationApi.getHistory(),
  })

  const filteredHistory = history?.data?.filter((item: any) => {
    const matchesSearch = item.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    return matchesSearch && matchesStatus
  }) || []

  const downloadCSV = () => {
    const csv = [
      ['Email', 'Status', 'Domain', 'Provider', 'Date'].join(','),
      ...filteredHistory.map((item: any) => [
        item.email,
        item.status,
        item.domain,
        item.provider,
        format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss')
      ].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `verification-history-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'invalid':
        return <XCircle className="w-5 h-5 text-red-600" />
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />
    }
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Verification History</h1>
          <p className="text-secondary-500 mt-1">View and manage your email verification history</p>
        </div>
        <button
          onClick={downloadCSV}
          className="btn-secondary flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
              placeholder="Search by email..."
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-secondary-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="valid">Valid</option>
              <option value="invalid">Invalid</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-secondary-500">Loading history...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-secondary-500">No verification history found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-secondary-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Domain</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Provider</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((item: any, index: number) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-secondary-100 hover:bg-secondary-50"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          item.status === 'valid' ? 'bg-green-100 text-green-700' :
                          item.status === 'invalid' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-secondary-900 font-medium">{item.email}</td>
                    <td className="py-4 px-4 text-secondary-600">{item.domain}</td>
                    <td className="py-4 px-4 text-secondary-600">{item.provider}</td>
                    <td className="py-4 px-4 text-secondary-500 text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(item.createdAt), 'MMM d, yyyy HH:mm')}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

