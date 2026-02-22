import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Search, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { verificationApi } from '../../lib/api'

const verifySchema = z.object({
  email: z.string().email('Invalid email address'),
})

type VerifyForm = z.infer<typeof verifySchema>

export default function VerifyEmail() {
  const [result, setResult] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyForm>({
    resolver: zodResolver(verifySchema),
  })

  const onSubmit = async (data: VerifyForm) => {
    try {
      setIsLoading(true)
      const response = await verificationApi.verify(data.email)
      setResult(response.data)
    } catch (err: any) {
      setResult({ error: err.response?.data?.message || 'Verification failed' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 mb-4">
            <Mail className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-secondary-900">Verify Email Address</h1>
          <p className="text-secondary-500 mt-2">Check if an email address is valid and deliverable</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
                <input
                  {...register('email')}
                  type="email"
                  className="input-field pl-10"
                  placeholder="Enter email address"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary px-6 flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Verify
                </>
              )}
            </button>
          </div>
        </form>

        {result && !result.error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 p-6 bg-green-50 border border-green-200 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900">Email is Valid</h3>
                <p className="text-green-700 text-sm mt-1">
                  This email address is deliverable and safe to use.
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-green-600">Domain:</span>
                <span className="ml-2 text-green-900 font-medium">{result.domain}</span>
              </div>
              <div>
                <span className="text-green-600">Provider:</span>
                <span className="ml-2 text-green-900 font-medium">{result.provider}</span>
              </div>
            </div>
          </motion.div>
        )}

        {result?.error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 p-6 bg-red-50 border border-red-200 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-red-900">Verification Failed</h3>
                <p className="text-red-700 text-sm mt-1">{result.error}</p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

