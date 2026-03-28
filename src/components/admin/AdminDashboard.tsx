'use client'

import { useState } from 'react'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Trophy, LogOut, Settings, Users, Calendar, CheckCircle, Medal, FileText, LayoutDashboard, Database, Image as ImageIcon, FolderOpen, FileSpreadsheet, Download, UserCheck, CreditCard, ShieldCheck, Mail } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import DashboardHome from './DashboardHome'
import UsersManagement from './UsersManagement'
import CaborManagement from './CaborManagement'
import AthletesManagement from './AthletesManagement'
import CaborRecap from './CaborRecap'
import OfficialManagement from './OfficialManagement'
import PembayaranManagement from './PembayaranManagement'
import DokumentasiManagement from './DokumentasiManagement'
import PengaturanManagement from './PengaturanManagement'
import JadwalManagement from './JadwalManagement'
import HasilManagement from './HasilManagement'
import MedaliManagement from './MedaliManagement'
import AthleteFilesManagement from './AthleteFilesManagement'
import LaporanManagement from './LaporanManagement'
import VerificationResults from './VerificationResults'

export default function AdminDashboard() {
  const { user, logout } = useAuthStore()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState('dashboard')

  const handleLogout = () => {
    logout()
    toast({
      title: 'Logout Berhasil',
      description: 'Anda telah keluar dari sistem',
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-teal-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-teal-800 to-cyan-800 text-white flex flex-col fixed h-full">
        <div className="p-6 border-b border-teal-700">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-300" />
            <div>
              <h1 className="font-bold text-lg">Admin Panel</h1>
              <p className="text-xs text-teal-300">PorProv 2026</p>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <nav className="space-y-2">
            <Button
              variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <Button
              variant={activeTab === 'pengguna' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('pengguna')}
            >
              <Users className="w-4 h-4 mr-2" />
              Pengguna
            </Button>
            <Button
              variant={activeTab === 'cabor' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('cabor')}
            >
              <FileText className="w-4 h-4 mr-2" />
              Data Cabor
            </Button>
            <Button
              variant={activeTab === 'atlet' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('atlet')}
            >
              <Medal className="w-4 h-4 mr-2" />
              Data Atlet
            </Button>
            <Button
              variant={activeTab === 'rekap-cabor' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('rekap-cabor')}
            >
              <Database className="w-4 h-4 mr-2" />
              Rekap Data Cabor
            </Button>
            <Button
              variant={activeTab === 'rekap-official' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('rekap-official')}
            >
              <UserCheck className="w-4 h-4 mr-2" />
              Rekap Data Official
            </Button>
            <Button
              variant={activeTab === 'rekap-pembayaran' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('rekap-pembayaran')}
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Rekap Data Pembayaran
            </Button>
            <Button
              variant={activeTab === 'hasil-verifikasi' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('hasil-verifikasi')}
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              Hasil Verifikasi
            </Button>
            <Button
              variant={activeTab === 'jadwal' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('jadwal')}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Jadwal Pertandingan
            </Button>
            <Button
              variant={activeTab === 'hasil' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('hasil')}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Hasil Pertandingan
            </Button>
            <Button
              variant={activeTab === 'medali' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('medali')}
            >
              <Trophy className="w-4 h-4 mr-2" />
              Perolehan Medali
            </Button>
            <Button
              variant={activeTab === 'pengaturan' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('pengaturan')}
            >
              <Settings className="w-4 h-4 mr-2" />
              Pengaturan
            </Button>
            <Button
              variant={activeTab === 'dokumentasi' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('dokumentasi')}
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              Dokumentasi
            </Button>
            <Button
              variant={activeTab === 'upload-atlet' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('upload-atlet')}
            >
              <FolderOpen className="w-4 h-4 mr-2" />
              Data Upload Atlet
            </Button>
            <Button
              variant={activeTab === 'laporan' ? 'secondary' : 'ghost'}
              className="w-full justify-start bg-white/10 hover:bg-white/20 text-white border-0"
              onClick={() => setActiveTab('laporan')}
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Laporan
            </Button>
          </nav>
        </ScrollArea>

        <div className="p-4 border-t border-teal-700">
          <Button
            onClick={handleLogout}
            variant="secondary"
            className="w-full justify-start bg-red-500/20 hover:bg-red-500/30 text-white border-0"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <div className="p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsContent value="dashboard" className="mt-0">
              <DashboardHome />
            </TabsContent>

            <TabsContent value="pengguna" className="mt-0">
              <UsersManagement />
            </TabsContent>

            <TabsContent value="cabor" className="mt-0">
              <CaborManagement />
            </TabsContent>

            <TabsContent value="atlet" className="mt-0">
              <AthletesManagement />
            </TabsContent>

            <TabsContent value="rekap-cabor" className="mt-0">
              <CaborRecap />
            </TabsContent>

            <TabsContent value="rekap-official" className="mt-0">
              <OfficialManagement />
            </TabsContent>

            <TabsContent value="rekap-pembayaran" className="mt-0">
              <PembayaranManagement />
            </TabsContent>

            <TabsContent value="hasil-verifikasi" className="mt-0">
              <VerificationResults />
            </TabsContent>

            <TabsContent value="jadwal" className="mt-0">
              <JadwalManagement />
            </TabsContent>

            <TabsContent value="hasil" className="mt-0">
              <HasilManagement />
            </TabsContent>

            <TabsContent value="medali" className="mt-0">
              <MedaliManagement />
            </TabsContent>

            <TabsContent value="pengaturan" className="mt-0">
              <PengaturanManagement />
            </TabsContent>

            <TabsContent value="dokumentasi" className="mt-0">
              <DokumentasiManagement />
            </TabsContent>

            <TabsContent value="upload-atlet" className="mt-0">
              <AthleteFilesManagement />
            </TabsContent>

            <TabsContent value="laporan" className="mt-0">
              <LaporanManagement />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
