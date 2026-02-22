import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, CheckCircle, XCircle, Loader2, Download } from 'lucide-react'
import { verificationApi } from '../../lib/api'

export default function BatchVerify() {
  const [emails, setEmails] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleSubmit = async () => {
    const emailList = emails.split('\n').filter(e => e.trim())
    if (emailList.length === 0) return

    try {
      setIsLoading(true)
      setProgress(0)
      const response = await verificationApi.verifyBatch(emailList)
      setResults(response.data.results || [])
      setProgress(100)
    } catch (err: any) {
      console.error('Batch verification failed:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      // Parse CSV - extract email addresses from the text
      const lines = text.split('\n')
      const parsedEmails = lines
        .map(line => {
          // Remove quotes and trim
          const trimmed = line.replace(/^["']|["']$/g, '').trim()
          // If line contains email, try to extract just the email
          if (trimmed.includes('@')) {
            // Check if it's a CSV line with multiple fields
            const parts = trimmed.split(',')
            // Find the part that looks like an email
            const emailPart = parts.find(p => p.includes('@') && !p.includes(' '))
            return emailPart ? emailPart.replace(/^["']|["']$/g, '').trim() : ''
          }
          return trimmed.includes('@') ? trimmed : ''
        })
        .filter(email => email && email.includes('@'))
        .join('\n')
      
      setEmails(parsedEmails)
    }
    reader.readAsText(file)
  }

  const downloadResults = () => {
    const csv = [
      ['Email', 'Status', 'Domain', 'Provider'].join(','),
      ...results.map(r => [r.email, r.status, r.domain, r.provider].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'verification-results.csv'
    a.click()
  }

  const validCount = results.filter(r => r.status === 'valid').length
  const invalidCount = results.filter(r => r.status === 'invalid').length

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 mb-4">
            <Upload className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-secondary-900">Batch Email Verification</h1>
          <p className="text-secondary-500 mt-2">Verify multiple email addresses at once</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Paste Email Addresses
            </label>
            <textarea
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              className="input-field h-48 resize-none"
              placeholder="Enter one email per line...&#10;example1@domain.com&#10;example2@domain.com"
            />
            <p className="text-sm text-secondary-500 mt-2">
              {emails.split('\n').filter(e => e.trim()).length} emails entered
            </p>
          </div>

          <div className="flex flex-col justify-center items-center border-2 border-dashed border-secondary-300 rounded-lg p-8">
            <FileText className="w-12 h-12 text-secondary-400 mb-4" />
            <p className="text-secondary-600 text-center mb-4">
              Or upload a CSV or TXT file with one email per line
            </p>
            <label className="btn-secondary cursor-pointer">
              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              Choose File
            </label>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isLoading || !emails.trim()}
          className="w-full btn-primary py-3 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Verifying... {progress}%
            </>
          ) : (
            'Start Verification'
          )}
        </button>

        {isLoading && (
          <div className="mt-4 w-full bg-secondary-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-secondary-900">Results</h3>
              <button
                onClick={downloadResults}
                className="btn-secondary flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download CSV
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg text-center">
                <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-700">{validCount}</p>
                <p className="text-sm text-green-600">Valid</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg text-center">
                <XCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-700">{invalidCount}</p>
                <p className="text-sm text-red-600">Invalid</p>
              </div>
              <div className="bg-primary-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary-700">{results.length}</p>
                <p className="text-sm text-primary-600">Total</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-secondary-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Email</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Domain</th>
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 10).map((result, index) => (
                    <tr key={index} className="border-b border-secondary-100">
                      <td className="py-3 px-4 text-secondary-900">{result.email}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          result.status === 'valid' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {result.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-secondary-500">{result.domain}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {results.length > 10 && (
                <p className="text-center text-secondary-500 mt-4">
                  ... and {results.length - 10} more results
                </p>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

