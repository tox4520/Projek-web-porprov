'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, FileText, Medal, RefreshCw, Database, TrendingUp } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Stats {
  users: number
  cabors: number
  athletes: number
  registrations: number
}

export default function DashboardHome() {
  const { toast } = useToast()
  const [stats, setStats] = useState<Stats>({
    users: 0,
    cabors: 0,
    athletes: 0,
    registrations: 0,
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [usersRes, caborsRes, athletesRes, regRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/cabor'),
        fetch('/api/atlet'),
        fetch('/api/cabor-kabupaten'),
      ])

      const users = usersRes.ok ? await usersRes.json() : []
      const cabors = caborsRes.ok ? await caborsRes.json() : []
      const athletes = athletesRes.ok ? await athletesRes.json() : []
      const registrations = regRes.ok ? await regRes.json() : []

      setStats({
        users: users.length,
        cabors: cabors.length,
        athletes: athletes.length,
        registrations: registrations.length,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleInitializeData = async () => {
    if (!confirm('Apakah Anda yakin ingin menginisialisasi data default?')) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/init-data', {
        method: 'POST',
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Data default berhasil diinisialisasi',
        })
        fetchStats()
      } else {
        throw new Error('Gagal inisialisasi data')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat inisialisasi data',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Dashboard Admin</h2>
        <p className="text-gray-600">Selamat datang di panel admin PorProv V Maluku Utara 2026</p>
      </div>
      
      {/* Initialize Data Button */}
      {stats.cabors === 0 && (
        <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Inisialisasi Data Awal</CardTitle>
                <CardDescription>
                  Tambahkan data cabang olahraga default untuk memulai
                </CardDescription>
              </div>
              <Button
                onClick={handleInitializeData}
                disabled={loading}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Memproses...' : 'Inisialisasi Data'}
              </Button>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="border-2 border-teal-100 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Total Pengguna</CardTitle>
              <Users className="w-5 h-5 text-teal-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-teal-600">{stats.users}</div>
            <p className="text-xs text-gray-500 mt-1">Terdaftar di sistem</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-cyan-100 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Total Cabor</CardTitle>
              <FileText className="w-5 h-5 text-cyan-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-cyan-600">{stats.cabors}</div>
            <p className="text-xs text-gray-500 mt-1">Cabang olahraga tersedia</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-yellow-100 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Total Atlet</CardTitle>
              <Medal className="w-5 h-5 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{stats.athletes}</div>
            <p className="text-xs text-gray-500 mt-1">Atlet terdaftar</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-green-100 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Pendaftaran Cabor</CardTitle>
              <Database className="w-5 h-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.registrations}</div>
            <p className="text-xs text-gray-500 mt-1">Dari kabupaten/kota</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-2 border-teal-100">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-600" />
              <CardTitle>Aktivitas Terkini</CardTitle>
            </div>
            <CardDescription>Ringkasan aktivitas sistem</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                <span className="text-sm text-gray-700">Total Kabupaten/Kota</span>
                <span className="font-semibold text-teal-600">10</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg">
                <span className="text-sm text-gray-700">Provinsi</span>
                <span className="font-semibold text-cyan-600">Maluku Utara</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-sm text-gray-700">Edisi PorProv</span>
                <span className="font-semibold text-yellow-600">V (2026)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-cyan-100">
          <CardHeader>
            <CardTitle>Status Sistem</CardTitle>
            <CardDescription>Kondisi sistem saat ini</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Database: Terhubung</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">API: Berjalan</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Server: Online</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Versi: 1.0.0</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-2 border-purple-100">
        <CardHeader>
          <CardTitle>Aksi Cepat</CardTitle>
          <CardDescription>Tindakan yang sering dilakukan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="border-teal-200 hover:bg-teal-50 justify-start"
              onClick={() => window.location.hash = 'cabor'}
            >
              <FileText className="w-4 h-4 mr-2" />
              Tambah Cabor
            </Button>
            <Button
              variant="outline"
              className="border-cyan-200 hover:bg-cyan-50 justify-start"
              onClick={() => window.location.hash = 'rekap-cabor'}
            >
              <Database className="w-4 h-4 mr-2" />
              Verifikasi Data
            </Button>
            <Button
              variant="outline"
              className="border-purple-200 hover:bg-purple-50 justify-start"
              onClick={() => window.location.hash = 'pengguna'}
            >
              <Users className="w-4 h-4 mr-2" />
              Lihat Pengguna
            </Button>
            <Button
              variant="outline"
              className="border-yellow-200 hover:bg-yellow-50 justify-start"
              onClick={fetchStats}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
