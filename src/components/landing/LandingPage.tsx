'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Download, Trophy, Users, Medal, TrophyIcon, CheckCircle, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/lib/store/authStore'

const KABUPATEN_LIST = [
  'Kabupaten Halmahera Barat',
  'Kabupaten Halmahera Tengah',
  'Kabupaten Halmahera Utara',
  'Kabupaten Halmahera Selatan',
  'Kabupaten Halmahera Timur',
  'Kabupaten Kepulauan Sula',
  'Kabupaten Pulau Morotai',
  'Kabupaten Pulau Taliabu',
  'Kota Ternate',
  'Kota Tidore Kepulauan',
]

export default function LandingPage() {
  const { login, isAuthenticated, user } = useAuthStore()
  const { toast } = useToast()
  const [showRegister, setShowRegister] = useState(false)
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  
  // Register form state
  const [regKabupaten, setRegKabupaten] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirmPassword, setRegConfirmPassword] = useState('')
  const [regLoading, setRegLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginLoading(true)
    
    try {
      const user = await login(loginEmail, loginPassword)
      toast({
        title: 'Login Berhasil',
        description: `Selamat datang, ${user.name}!`,
      })
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Login Gagal',
        description: error.message || 'Email atau password salah',
      })
    } finally {
      setLoginLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (regPassword !== regConfirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Konfirmasi Password Tidak Cocok',
        description: 'Mohon pastikan password yang dimasukkan sama',
      })
      return
    }
    
    if (regPassword.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Password Terlalu Pendek',
        description: 'Password minimal 6 karakter',
      })
      return
    }
    
    setRegLoading(true)
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail,
          name: regKabupaten,
          password: regPassword,
          kabupaten: regKabupaten,
          role: 'KABUPATEN',
        }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Registrasi gagal')
      }
      
      toast({
        title: 'Registrasi Berhasil',
        description: 'Akun Anda telah dibuat. Silakan login.',
      })
      
      // Reset form and switch to login tab
      setRegKabupaten('')
      setRegEmail('')
      setRegPassword('')
      setRegConfirmPassword('')
      setShowRegister(false)
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Registrasi Gagal',
        description: error.message || 'Terjadi kesalahan saat registrasi',
      })
    } finally {
      setRegLoading(false)
    }
  }

  const handleDownloadJuklak = () => {
    toast({
      title: 'Mengunduh JUKLAK',
      description: 'File JUKLAK PorProv 2026 sedang diunduh',
    })
    // Implement actual download when file is available
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-cyan-600 to-blue-700 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-8">
              <TrophyIcon className="w-20 h-20 mx-auto mb-4 text-yellow-300" />
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                PEKAN OLAHRAGA PROVINSI V
              </h1>
              <h2 className="text-3xl md:text-5xl font-bold mb-6 text-yellow-300">
                MALUKU UTARA 2026
              </h2>
              <p className="text-2xl md:text-3xl font-semibold italic mb-8 text-teal-100">
                "Malut Bangkit - Juara"
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                onClick={handleDownloadJuklak}
                size="lg"
                className="bg-yellow-500 hover:bg-yellow-400 text-yellow-900 font-semibold px-8 py-6 text-lg"
              >
                <Download className="w-5 h-5 mr-2" />
                Download JUKLAK PorProv 2026
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative waves */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="border-2 border-teal-100 hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-teal-600" />
                </div>
                <CardTitle className="text-xl">Pendaftaran Online</CardTitle>
                <CardDescription>
                  Sistem pendaftaran atlet dan cabang olahraga yang mudah dan efisien
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-teal-100 hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-cyan-600" />
                </div>
                <CardTitle className="text-xl">Jadwal & Hasil</CardTitle>
                <CardDescription>
                  Pantau jadwal pertandingan dan hasil kompetisi secara real-time
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 border-teal-100 hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                  <Medal className="w-8 h-8 text-yellow-600" />
                </div>
                <CardTitle className="text-xl">Perolehan Medali</CardTitle>
                <CardDescription>
                  Lihat klasemen dan perolehan medali setiap kabupaten/kota
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Photos Section */}
      <section className="py-16 bg-teal-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
            {[1, 2, 3, 4, 5].map((num) => (
              <div
                key={num}
                className="aspect-square bg-gradient-to-br from-teal-100 to-cyan-100 rounded-lg border-2 border-dashed border-teal-300 flex flex-col items-center justify-center hover:border-teal-500 transition-colors duration-300"
              >
                <TrophyIcon className="w-12 h-12 text-teal-400 mb-2" />
                <p className="text-teal-600 font-semibold">Foto {num}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Login/Register Section */}
      {!isAuthenticated && (
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-md mx-auto">
              <Card className="border-2 border-teal-200 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-t-lg">
                  <CardTitle className="text-2xl text-center">
                    {showRegister ? 'Registrasi Akun' : 'Login Sistem'}
                  </CardTitle>
                  <CardDescription className="text-teal-100 text-center">
                    {showRegister 
                      ? 'Daftar sebagai perwakilan kabupaten/kota' 
                      : 'Login untuk mengakses sistem PorProv 2026'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <Tabs value={showRegister ? 'register' : 'login'} onValueChange={(v) => setShowRegister(v === 'register')}>
                    <TabsList className="grid w-full grid-cols-2 mb-6">
                      <TabsTrigger value="login">Login</TabsTrigger>
                      <TabsTrigger value="register">Registrasi</TabsTrigger>
                    </TabsList>

                    {/* Login Form */}
                    <TabsContent value="login">
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="login-email">Email / Username</Label>
                          <Input
                            id="login-email"
                            type="text"
                            placeholder="Masukkan email atau 'admin' untuk admin"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            required
                          />
                          <p className="text-xs text-muted-foreground">
                            Admin: gunakan username "admin"<br/>
                            Kabupaten/Kota: gunakan email yang terdaftar
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="login-password">Password</Label>
                          <Input
                            id="login-password"
                            type="password"
                            placeholder="Masukkan password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            required
                          />
                        </div>
                        <Button 
                          type="submit" 
                          className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                          disabled={loginLoading}
                        >
                          {loginLoading ? 'Memproses...' : 'Login'}
                        </Button>
                      </form>
                    </TabsContent>

                    {/* Register Form */}
                    <TabsContent value="register">
                      <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="reg-kabupaten">Kabupaten/Kota</Label>
                          <select
                            id="reg-kabupaten"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            value={regKabupaten}
                            onChange={(e) => setRegKabupaten(e.target.value)}
                            required
                          >
                            <option value="">Pilih Kabupaten/Kota</option>
                            {KABUPATEN_LIST.map((kab) => (
                              <option key={kab} value={kab}>{kab}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reg-email">Email</Label>
                          <Input
                            id="reg-email"
                            type="email"
                            placeholder="Masukkan email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reg-password">Password</Label>
                          <Input
                            id="reg-password"
                            type="password"
                            placeholder="Minimal 6 karakter"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reg-confirm-password">Ulangi Password</Label>
                          <Input
                            id="reg-confirm-password"
                            type="password"
                            placeholder="Ulangi password"
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            required
                          />
                        </div>
                        <Button 
                          type="submit" 
                          className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                          disabled={regLoading}
                        >
                          {regLoading ? 'Memproses...' : 'Daftar'}
                        </Button>
                      </form>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-teal-800 to-cyan-800 text-white py-8 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-lg font-semibold mb-2">PEKAN OLAHRAGA PROVINSI V MALUKU UTARA 2026</p>
          <p className="text-teal-200">"Malut Bangkit - Juara"</p>
          <p className="text-sm text-teal-300 mt-4">© 2026 Panitia PorProv Maluku Utara. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
