'use client'

import { useState } from 'react'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Trophy, Calendar, Medal, CheckCircle, LogOut, Users, Home, FileText, ListChecks, UserCheck, CreditCard } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import BerandaSection from './BerandaSection'
import DataCaborSection from './DataCaborSection'
import DataAtletSection from './DataAtletSection'
import DataOfficialSection from './DataOfficialSection'
import DataPembayaranSection from './DataPembayaranSection'
import CheckDataSection from './CheckDataSection'
import JadwalSection from './JadwalSection'
import HasilSection from './HasilSection'
import MedaliSection from './MedaliSection'

export default function PublicDashboard() {
  const { user, logout } = useAuthStore()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState('beranda')

  const handleLogout = () => {
    logout()
    toast({
      title: 'Logout Berhasil',
      description: 'Anda telah keluar dari sistem',
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-300" />
              <div>
                <h1 className="text-xl md:text-2xl font-bold">PorProv V Maluku Utara 2026</h1>
                <p className="text-teal-100 text-sm">{user?.kabupaten || 'Kabupaten/Kota'}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="secondary"
              size="sm"
              className="bg-white/20 hover:bg-white/30 text-white border-0"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white py-6">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            Selamat Datang, {user?.kabupaten || 'Kabupaten/Kota'}!
          </h2>
          <p className="text-teal-100">Sistem Pendaftaran PorProv V Maluku Utara 2026</p>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-9 lg:w-auto lg:inline-grid bg-white/80 p-1 rounded-lg shadow-sm">
            <TabsTrigger value="beranda" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Home className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Beranda</span>
            </TabsTrigger>
            <TabsTrigger value="cabor" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Data Cabor</span>
            </TabsTrigger>
            <TabsTrigger value="atlet" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Medal className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Data Atlet</span>
            </TabsTrigger>
            <TabsTrigger value="official" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <UserCheck className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Data Official</span>
            </TabsTrigger>
            <TabsTrigger value="pembayaran" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <CreditCard className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Data Pembayaran</span>
            </TabsTrigger>
            <TabsTrigger value="jadwal" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Calendar className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Jadwal</span>
            </TabsTrigger>
            <TabsTrigger value="hasil" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Hasil</span>
            </TabsTrigger>
            <TabsTrigger value="medali" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Trophy className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Medali</span>
            </TabsTrigger>
            <TabsTrigger value="cek" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <ListChecks className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">Cek Data</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="beranda" className="mt-0">
              <BerandaSection />
            </TabsContent>

            <TabsContent value="cabor" className="mt-0">
              <DataCaborSection />
            </TabsContent>

            <TabsContent value="atlet" className="mt-0">
              <DataAtletSection />
            </TabsContent>

            <TabsContent value="official" className="mt-0">
              <DataOfficialSection />
            </TabsContent>

            <TabsContent value="pembayaran" className="mt-0">
              <DataPembayaranSection />
            </TabsContent>

            <TabsContent value="jadwal" className="mt-0">
              <JadwalSection />
            </TabsContent>

            <TabsContent value="hasil" className="mt-0">
              <HasilSection />
            </TabsContent>

            <TabsContent value="medali" className="mt-0">
              <MedaliSection />
            </TabsContent>

            <TabsContent value="cek" className="mt-0">
              <CheckDataSection />
            </TabsContent>
          </div>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-teal-800 to-cyan-800 text-white py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="font-semibold">PorProv V Maluku Utara 2026 - "Malut Bangkit - Juara"</p>
          <p className="text-sm text-teal-300 mt-2">© 2026 Panitia PorProv Maluku Utara</p>
        </div>
      </footer>
    </div>
  )
}
