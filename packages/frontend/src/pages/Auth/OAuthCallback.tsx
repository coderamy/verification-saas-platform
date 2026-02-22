import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Shield, Loader2 } from 'lucide-react'

export default function OAuthCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const accessToken = searchParams.get('accessToken')
    const refreshToken = searchParams.get('refreshToken')
    const error = searchParams.get('error')

    if (error) {
      navigate('/login?error=' + error)
      return
    }

    if (accessToken && refreshToken) {
      // Store tokens
      localStorage.setItem('token', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
      
      // Decode JWT to get user info (basic implementation)
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]))
        localStorage.setItem('user', JSON.stringify({
          id: payload.sub,
          email: payload.email,
        }))
      } catch (e) {
        // If we can't decode, we'll fetch user info later
      }

      // Redirect to dashboard
      navigate('/')
    } else {
      navigate('/login')
    }
  }, [navigate, searchParams])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 mb-4">
          <Shield className="w-8 h-8 text-primary-600" />
        </div>
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto" />
        <p className="mt-4 text-secondary-600">Completing sign in...</p>
      </div>
    </div>
  )
}
