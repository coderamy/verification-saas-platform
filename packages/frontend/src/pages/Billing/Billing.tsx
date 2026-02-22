import { useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Check, Zap, Building2, Download, Calendar } from 'lucide-react'
import { format } from 'date-fns'

const plans = [
  {
    name: 'Starter',
    price: 29,
    credits: 1000,
    features: ['1,000 verifications/month', 'Basic API access', 'Email support', 'Standard accuracy'],
  },
  {
    name: 'Professional',
    price: 99,
    credits: 5000,
    features: ['5,000 verifications/month', 'Full API access', 'Priority support', 'Enhanced accuracy', 'Batch processing'],
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 299,
    credits: 20000,
    features: ['20,000 verifications/month', 'Full API access', '24/7 phone support', 'Maximum accuracy', 'Batch processing', 'Custom integrations'],
  },
]

const invoices = [
  { id: 'INV-001', date: '2024-01-15', amount: 99, status: 'paid', plan: 'Professional' },
  { id: 'INV-002', date: '2023-12-15', amount: 99, status: 'paid', plan: 'Professional' },
  { id: 'INV-003', date: '2023-11-15', amount: 29, status: 'paid', plan: 'Starter' },
]

export default function Billing() {
  const [currentPlan] = useState('Professional')
  const [billingCycle, setBillingCycle] = useState('monthly')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Billing & Subscription</h1>
        <p className="text-secondary-500 mt-1">Manage your subscription and billing information</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
            <Zap className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-secondary-900">Current Plan</h2>
            <p className="text-secondary-500">{currentPlan} Plan - Renews on Feb 15, 2024</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-secondary-50 p-4 rounded-lg">
            <p className="text-sm text-secondary-500">Credits Used</p>
            <p className="text-2xl font-bold text-secondary-900">3,245</p>
            <p className="text-sm text-secondary-400">of 5,000</p>
          </div>
          <div className="bg-secondary-50 p-4 rounded-lg">
            <p className="text-sm text-secondary-500">Remaining</p>
            <p className="text-2xl font-bold text-secondary-900">1,755</p>
            <p className="text-sm text-secondary-400">credits left</p>
          </div>
          <div className="bg-secondary-50 p-4 rounded-lg">
            <p className="text-sm text-secondary-500">Next Billing</p>
            <p className="text-2xl font-bold text-secondary-900">$99</p>
            <p className="text-sm text-secondary-400">on Feb 15, 2024</p>
          </div>
        </div>

        <div className="w-full bg-secondary-200 rounded-full h-2 mb-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: '65%' }}
          />
        </div>
        <p className="text-sm text-secondary-500">65% of monthly credits used</p>
      </div>

      <div className="flex justify-center">
        <div className="inline-flex bg-secondary-100 rounded-lg p-1">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              billingCycle === 'monthly'
                ? 'bg-white text-secondary-900 shadow-sm'
                : 'text-secondary-600 hover:text-secondary-900'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              billingCycle === 'yearly'
                ? 'bg-white text-secondary-900 shadow-sm'
                : 'text-secondary-600 hover:text-secondary-900'
            }`}
          >
            Yearly (Save 20%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`card relative ${plan.popular ? 'ring-2 ring-primary-600' : ''}`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                  Most Popular
                </span>
              </div>
            )}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-secondary-900">{plan.name}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold text-secondary-900">
                  ${billingCycle === 'yearly' ? Math.round(plan.price * 0.8) : plan.price}
                </span>
                <span className="text-secondary-500">/month</span>
              </div>
              <p className="text-sm text-secondary-500 mt-2">{plan.credits.toLocaleString()} credits</p>
            </div>
            <ul className="space-y-3 mb-6">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm text-secondary-600">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              className={`w-full py-2 rounded-lg font-medium transition-colors ${
                currentPlan === plan.name
                  ? 'bg-secondary-100 text-secondary-600 cursor-default'
                  : plan.popular
                  ? 'btn-primary'
                  : 'btn-secondary'
              }`}
              disabled={currentPlan === plan.name}
            >
              {currentPlan === plan.name ? 'Current Plan' : 'Upgrade'}
            </button>
          </motion.div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-secondary-900">Payment Method</h2>
            <p className="text-secondary-500">Manage your payment methods</p>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
          <div className="flex items-center gap-4">
            <div className="w-10 h-6 bg-gradient-to-r from-blue-600 to-blue-800 rounded" />
            <div>
              <p className="font-medium text-secondary-900">•••• •••• •••• 4242</p>
              <p className="text-sm text-secondary-500">Expires 12/25</p>
            </div>
          </div>
          <span className="text-sm text-green-600 font-medium">Default</span>
        </div>

        <button className="mt-4 text-primary-600 hover:text-primary-700 font-medium text-sm">
          + Add Payment Method
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-secondary-900">Invoice History</h2>
            <p className="text-secondary-500">Download your past invoices</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-secondary-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Invoice</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Plan</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-secondary-500"></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-b border-secondary-100">
                  <td className="py-3 px-4 text-secondary-900 font-medium">{invoice.id}</td>
                  <td className="py-3 px-4 text-secondary-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(invoice.date), 'MMM d, yyyy')}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-secondary-600">{invoice.plan}</td>
                  <td className="py-3 px-4 text-secondary-900 font-medium">${invoice.amount}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                      {invoice.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button className="p-2 hover:bg-secondary-100 rounded-lg transition-colors">
                      <Download className="w-4 h-4 text-secondary-600" />
                    </button>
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

