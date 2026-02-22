import { motion } from 'framer-motion'

interface SkeletonProps {
  className?: string
  count?: number
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-secondary-200 p-6 animate-pulse ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="h-4 w-24 bg-secondary-200 rounded mb-2"></div>
          <div className="h-8 w-16 bg-secondary-200 rounded"></div>
        </div>
        <div className="w-12 h-12 rounded-lg bg-secondary-200"></div>
      </div>
      <div className="mt-4 h-4 w-32 bg-secondary-200 rounded"></div>
    </div>
  )
}

export function SkeletonTable({ count = 5 }: SkeletonProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden">
      <div className="p-4 border-b border-secondary-200">
        <div className="h-6 w-48 bg-secondary-200 rounded animate-pulse"></div>
      </div>
      <div className="divide-y divide-secondary-100">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="p-4 flex items-center gap-4 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-secondary-200"></div>
            <div className="flex-1">
              <div className="h-4 w-48 bg-secondary-200 rounded mb-2"></div>
              <div className="h-3 w-32 bg-secondary-200 rounded"></div>
            </div>
            <div className="h-4 w-20 bg-secondary-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SkeletonForm() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 space-y-4 animate-pulse">
      <div className="h-6 w-48 bg-secondary-200 rounded mb-6"></div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i}>
          <div className="h-4 w-24 bg-secondary-200 rounded mb-2"></div>
          <div className="h-10 w-full bg-secondary-200 rounded"></div>
        </div>
      ))}
      <div className="h-10 w-32 bg-secondary-200 rounded mt-6"></div>
    </div>
  )
}

export function SkeletonStats({ count = 4 }: SkeletonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function LoadingPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-center justify-center min-h-screen"
    >
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-secondary-500">Loading...</p>
      </div>
    </motion.div>
  )
}

export default function LoadingSkeleton({ type = 'card', count, className }: SkeletonProps & { type?: 'card' | 'table' | 'form' | 'stats' | 'page' }) {
  switch (type) {
    case 'table':
      return <SkeletonTable count={count} className={className} />
    case 'form':
      return <SkeletonForm />
    case 'stats':
      return <SkeletonStats count={count} />
    case 'page':
      return <LoadingPage />
    default:
      return <SkeletonCard className={className} />
  }
}
