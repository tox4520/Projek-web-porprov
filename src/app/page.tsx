'use client'

import LandingPage from '@/components/landing/LandingPage'
import { useAuthStore } from '@/lib/store/authStore'
import PublicDashboard from '@/components/public/PublicDashboard'
import AdminDashboard from '@/components/admin/AdminDashboard'

export default function Home() {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated) {
    return <LandingPage />
  }

  // Redirect based on user role
  if (user?.role === 'ADMIN') {
    return <AdminDashboard />
  }

  return <PublicDashboard />
}
