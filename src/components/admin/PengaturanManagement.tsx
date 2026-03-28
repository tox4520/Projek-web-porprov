'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Palette, Type, FileText, Layout, Image as ImageIcon, Save, Upload, Eye } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Settings {
  theme?: {
    primaryColor?: string
    secondaryColor?: string
    titleColor?: string
    textColor?: string
  }
  titles?: {
    landingTitle?: string
    dashboardTitle?: string
    titleSize?: string
  }
  juklak?: {
    juklakLink?: string
  }
  logo?: {
    logoPath?: string
  }
  menu?: {
    menuConfig?: string
  }
}

const DEFAULT_COLORS = {
  primaryColor: '#0d9488', // teal-600
  secondaryColor: '#0891b2', // cyan-600
  titleColor: '#1f2937', // gray-800
  textColor: '#4b5563', // gray-600
}

export default function PengaturanManagement() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<Settings>({})
  const [loading, setLoading] = useState(false)
  
  // Theme state
  const [primaryColor, setPrimaryColor] = useState(DEFAULT_COLORS.primaryColor)
  const [secondaryColor, setSecondaryColor] = useState(DEFAULT_COLORS.secondaryColor)
  const [titleColor, setTitleColor] = useState(DEFAULT_COLORS.titleColor)
  const [textColor, setTextColor] = useState(DEFAULT_COLORS.textColor)
  
  // Titles state
  const [landingTitle, setLandingTitle] = useState('PEKAN OLAHRAGA PROVINSI V MALUKU UTARA 2026')
  const [dashboardTitle, setDashboardTitle] = useState('Sistem Pendaftaran PorProv 2026')
  const [titleSize, setTitleSize] = useState('text-4xl')
  
  // JUKLAK state
  const [juklakLink, setJuklakLink] = useState('')
  
  // Logo state
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>('')

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/pengaturan')
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
        
        // Set theme colors
        if (data.theme) {
          setPrimaryColor(data.theme.primaryColor || DEFAULT_COLORS.primaryColor)
          setSecondaryColor(data.theme.secondaryColor || DEFAULT_COLORS.secondaryColor)
          setTitleColor(data.theme.titleColor || DEFAULT_COLORS.titleColor)
          setTextColor(data.theme.textColor || DEFAULT_COLORS.textColor)
        }
        
        // Set titles
        if (data.titles) {
          setLandingTitle(data.titles.landingTitle || landingTitle)
          setDashboardTitle(data.titles.dashboardTitle || dashboardTitle)
          setTitleSize(data.titles.titleSize || titleSize)
        }
        
        // Set JUKLAK
        if (data.juklak) {
          setJuklakLink(data.juklak.juklakLink || '')
        }
        
        // Set logo preview
        if (data.logo && data.logo.logoPath) {
          setLogoPreview(data.logo.logoPath)
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    }
  }

  const handleSaveTheme = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('action', 'update-theme')
      formData.append('primaryColor', primaryColor)
      formData.append('secondaryColor', secondaryColor)
      formData.append('titleColor', titleColor)
      formData.append('textColor', textColor)

      const response = await fetch('/api/admin/pengaturan', {
        method: 'POST',
        body: formData,
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Pengaturan warna tema berhasil disimpan',
        })
      } else {
        throw new Error('Gagal menyimpan pengaturan warna')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan pengaturan warna',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTitles = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('action', 'update-titles')
      formData.append('landingTitle', landingTitle)
      formData.append('dashboardTitle', dashboardTitle)
      formData.append('titleSize', titleSize)

      const response = await fetch('/api/admin/pengaturan', {
        method: 'POST',
        body: formData,
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Pengaturan judul berhasil disimpan',
        })
      } else {
        throw new Error('Gagal menyimpan pengaturan judul')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan pengaturan judul',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveJuklak = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('action', 'update-juklak')
      formData.append('juklakLink', juklakLink)

      const response = await fetch('/api/admin/pengaturan', {
        method: 'POST',
        body: formData,
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Link JUKLAK berhasil disimpan',
        })
      } else {
        throw new Error('Gagal menyimpan link JUKLAK')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan link JUKLAK',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogoUpload = async () => {
    if (!logoFile) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Pilih file logo terlebih dahulu',
      })
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('action', 'upload-logo')
      formData.append('file', logoFile)

      const response = await fetch('/api/admin/pengaturan', {
        method: 'POST',
        body: formData,
      })
      
      if (response.ok) {
        const data = await response.json()
        setLogoPreview(data.path)
        toast({
          title: 'Berhasil',
          description: 'Logo berhasil diupload',
        })
        fetchSettings()
      } else {
        throw new Error('Gagal upload logo')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat upload logo',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <CardTitle className="text-2xl">Pengaturan</CardTitle>
        <CardDescription>
          Konfigurasi tampilan dan sistem aplikasi
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="theme" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="theme">
              <Palette className="w-4 h-4 mr-2" />
              Warna
            </TabsTrigger>
            <TabsTrigger value="titles">
              <Type className="w-4 h-4 mr-2" />
              Judul
            </TabsTrigger>
            <TabsTrigger value="juklak">
              <FileText className="w-4 h-4 mr-2" />
              JUKLAK
            </TabsTrigger>
            <TabsTrigger value="logo">
              <ImageIcon className="w-4 h-4 mr-2" />
              Logo
            </TabsTrigger>
          </TabsList>

          {/* Theme Settings */}
          <TabsContent value="theme" className="mt-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Pengaturan Warna Tema</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Warna Utama (Primary)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-20 h-10 p-0 border-2"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1"
                      placeholder="#0d9488"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Warna untuk tombol utama dan aksen
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Warna Sekunder (Secondary)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-20 h-10 p-0 border-2"
                    />
                    <Input
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="flex-1"
                      placeholder="#0891b2"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Warna untuk elemen sekunder
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="titleColor">Warna Judul</Label>
                  <div className="flex gap-2">
                    <Input
                      id="titleColor"
                      type="color"
                      value={titleColor}
                      onChange={(e) => setTitleColor(e.target.value)}
                      className="w-20 h-10 p-0 border-2"
                    />
                    <Input
                      value={titleColor}
                      onChange={(e) => setTitleColor(e.target.value)}
                      className="flex-1"
                      placeholder="#1f2937"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Warna untuk judul dan heading
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="textColor">Warna Teks</Label>
                  <div className="flex gap-2">
                    <Input
                      id="textColor"
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-20 h-10 p-0 border-2"
                    />
                    <Input
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="flex-1"
                      placeholder="#4b5563"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Warna untuk teks umum
                  </p>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="border-2 border-dashed rounded-lg p-6 bg-gray-50">
              <h4 className="text-sm font-semibold mb-4">Preview</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Eye className="w-6 h-6" />
                  </div>
                  <div>
                    <div style={{ color: titleColor }} className="font-bold text-lg">
                      {landingTitle}
                    </div>
                    <div style={{ color: textColor }} className="text-sm">
                      Contoh teks dengan warna yang dipilih
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    className="text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Tombol Utama
                  </Button>
                  <Button 
                    variant="outline"
                    className="border-2"
                    style={{ borderColor: secondaryColor, color: secondaryColor }}
                  >
                    Tombol Sekunder
                  </Button>
                </div>
              </div>
            </div>

            <Button
              onClick={handleSaveTheme}
              disabled={loading}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Menyimpan...' : 'Simpan Pengaturan Warna'}
            </Button>
          </TabsContent>

          {/* Title Settings */}
          <TabsContent value="titles" className="mt-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Pengaturan Judul</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="landingTitle">Judul Halaman Awal</Label>
                  <Input
                    id="landingTitle"
                    value={landingTitle}
                    onChange={(e) => setLandingTitle(e.target.value)}
                    placeholder="PEKAN OLAHRAGA PROVINSI V MALUKU UTARA 2026"
                  />
                  <p className="text-xs text-gray-500">
                    Judul yang tampil di landing page
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dashboardTitle">Judul Halaman Dashboard</Label>
                  <Input
                    id="dashboardTitle"
                    value={dashboardTitle}
                    onChange={(e) => setDashboardTitle(e.target.value)}
                    placeholder="Sistem Pendaftaran PorProv 2026"
                  />
                  <p className="text-xs text-gray-500">
                    Judul yang tampil setelah login
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="titleSize">Ukuran Judul</Label>
                  <select
                    id="titleSize"
                    value={titleSize}
                    onChange={(e) => setTitleSize(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="text-2xl">Kecil (text-2xl)</option>
                    <option value="text-3xl">Sedang (text-3xl)</option>
                    <option value="text-4xl">Besar (text-4xl)</option>
                    <option value="text-5xl">Sangat Besar (text-5xl)</option>
                    <option value="text-6xl">Extra Besar (text-6xl)</option>
                  </select>
                  <p className="text-xs text-gray-500">
                    Ukuran font untuk judul utama
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={handleSaveTitles}
              disabled={loading}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Menyimpan...' : 'Simpan Pengaturan Judul'}
            </Button>
          </TabsContent>

          {/* JUKLAK Settings */}
          <TabsContent value="juklak" className="mt-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Pengaturan Link JUKLAK</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="juklakLink">Link Download JUKLAK</Label>
                  <Input
                    id="juklakLink"
                    value={juklakLink}
                    onChange={(e) => setJuklakLink(e.target.value)}
                    placeholder="https://example.com/juklak-porprov-2026.pdf"
                  />
                  <p className="text-xs text-gray-500">
                    Masukkan URL lengkap file JUKLAK PorProv 2026
                  </p>
                </div>

                {juklakLink && (
                  <div className="border-2 border-dashed rounded-lg p-4 bg-green-50">
                    <p className="text-sm text-green-700">
                      ✓ Link JUKLAK telah diset: {juklakLink}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <Button
              onClick={handleSaveJuklak}
              disabled={loading}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Menyimpan...' : 'Simpan Link JUKLAK'}
            </Button>
          </TabsContent>

          {/* Logo Settings */}
          <TabsContent value="logo" className="mt-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Pengaturan Logo</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="logo">Upload Logo</Label>
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                  <p className="text-xs text-gray-500">
                    Upload logo PorProv 2026 (format: PNG, JPG, SVG)
                  </p>
                </div>

                {logoPreview && (
                  <div className="border-2 border-dashed rounded-lg p-6">
                    <p className="text-sm font-semibold mb-4">Preview Logo Saat Ini:</p>
                    <img
                      src={logoPreview}
                      alt="Logo Preview"
                      className="max-w-xs h-auto mx-auto border rounded-lg"
                    />
                  </div>
                )}

                <Button
                  onClick={handleLogoUpload}
                  disabled={loading || !logoFile}
                  className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {loading ? 'Mengupload...' : 'Upload Logo'}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
