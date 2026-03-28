'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Upload, UserCheck, AlertCircle, Download, CheckCircle2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/lib/store/authStore'

interface Cabor {
  id: string
  nama: string
}

interface Official {
  id: string
  status: string
  namaLengkap: string
  fotoPath?: string
  piagamPath?: string
  caborId?: string
  verified: boolean
  cabor?: Cabor
}

const STATUS_OPTIONS = [
  { value: 'pimpinan_kontingen', label: 'Pimpinan Kontingen' },
  { value: 'staf_kontingen', label: 'Staf Kontingen' },
  { value: 'manager', label: 'Manager' },
  { value: 'pelatih', label: 'Pelatih' },
  { value: 'asisten_pelatih', label: 'Asisten Pelatih' },
  { value: 'pendamping_wanita', label: 'Pendamping Wanita' },
  { value: 'fisioterapi', label: 'Fisioterapi' },
  { value: 'tim_medis', label: 'Tim Medis' },
]

export default function DataOfficialSection() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [officials, setOfficials] = useState<Official[]>([])
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingFoto, setUploadingFoto] = useState(false)
  const [uploadingPiagam, setUploadingPiagam] = useState(false)
  
  const [formData, setFormData] = useState({
    status: '',
    namaLengkap: '',
    fotoPath: '',
    piagamPath: '',
    caborId: '',
  })

  const fetchCabors = async () => {
    try {
      const response = await fetch('/api/cabor')
      if (response.ok) {
        const data = await response.json()
        setCabors(data)
      }
    } catch (error) {
      console.error('Error fetching cabors:', error)
    }
  }

  const fetchOfficials = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      const response = await fetch(`/api/official?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        setOfficials(data)
      }
    } catch (error) {
      console.error('Error fetching officials:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCabors()
    fetchOfficials()
  }, [user?.id])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleFotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type (only images)
    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: '❌ Tipe File Tidak Valid',
        description: 'Foto harus berupa file gambar (JPG, PNG, dll).',
      })
      return
    }

    // Validate file size (max 5MB for photos)
    const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
    if (file.size > MAX_FILE_SIZE) {
      toast({
        variant: 'destructive',
        title: '❌ Ukuran File Terlalu Besar',
        description: 'Ukuran foto maksimal adalah 5MB. Silakan pilih file yang lebih kecil.',
      })
      return
    }

    setUploadingFoto(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userId', user?.id || '')

      const response = await fetch('/api/upload/foto', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(prev => ({ ...prev, fotoPath: data.filePath }))
        toast({
          title: '✅ Upload Berhasil',
          description: 'Foto berhasil diupload.',
        })
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal upload foto')
      }
    } catch (error: any) {
      console.error('Foto upload error:', error)
      toast({
        variant: 'destructive',
        title: '❌ Upload Gagal',
        description: error.message || 'Terjadi kesalahan saat upload foto. Silakan coba lagi.',
      })
    } finally {
      setUploadingFoto(false)
    }
  }

  const handlePiagamUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type (PDF or Image)
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!validTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: '❌ Tipe File Tidak Valid',
        description: 'Piagam harus berupa file PDF atau gambar (JPG, PNG).',
      })
      return
    }

    // Validate file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
    if (file.size > MAX_FILE_SIZE) {
      toast({
        variant: 'destructive',
        title: '❌ Ukuran File Terlalu Besar',
        description: 'Ukuran piagam maksimal adalah 10MB. Silakan pilih file yang lebih kecil.',
      })
      return
    }

    setUploadingPiagam(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userId', user?.id || '')

      const response = await fetch('/api/upload/piagam', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(prev => ({ ...prev, piagamPath: data.filePath }))
        toast({
          title: '✅ Upload Berhasil',
          description: 'Piagam berhasil diupload.',
        })
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal upload piagam')
      }
    } catch (error: any) {
      console.error('Piagam upload error:', error)
      toast({
        variant: 'destructive',
        title: '❌ Upload Gagal',
        description: error.message || 'Terjadi kesalahan saat upload piagam. Silakan coba lagi.',
      })
    } finally {
      setUploadingPiagam(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return
    
    setLoading(true)
    
    try {
      const response = await fetch('/api/official', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...formData,
        }),
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Data official berhasil disimpan',
        })
        setDialogOpen(false)
        setFormData({
          status: '',
          namaLengkap: '',
          fotoPath: '',
          piagamPath: '',
          caborId: '',
        })
        fetchOfficials()
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal menyimpan data')
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: error.message || 'Terjadi kesalahan saat menyimpan data',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data official ini?')) return
    
    try {
      const response = await fetch(`/api/official/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Data official berhasil dihapus',
        })
        fetchOfficials()
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menghapus data',
      })
    }
  }

  const getStatusLabel = (status: string) => {
    const option = STATUS_OPTIONS.find(o => o.value === status)
    return option?.label || status
  }

  const getCaborName = (caborId?: string) => {
    if (!caborId) return '-'
    const cabor = cabors.find(c => c.id === caborId)
    return cabor?.nama || '-'
  }

  const isPelatih = formData.status === 'pelatih' || formData.status === 'asisten_pelatih'

  const handleDownloadTemplate = () => {
    // Create CSV template with UTF-8 BOM for Indonesian character support
    const csvContent = [
      'TEMPLATE DATA OFFICIAL PORPROV V MALUKU UTARA 2026',
      '',
      'Catatan Penting:',
      '- Pastikan nama Cabang Olahraga sesuai dengan daftar di bawah',
      '- Status harus sesuai dengan daftar yang tersedia',
      '- Cabang Olahraga wajib diisi untuk status Pelatih dan Asisten Pelatih',
      '- Kolom bertanda * wajib diisi',
      '- Foto dan Piagam harus diupload secara terpisah setelah data disimpan',
      '',
      'Daftar Status yang Tersedia:',
      ...STATUS_OPTIONS.map(s => `- ${s.label}`),
      '',
      'Daftar Cabang Olahraga yang Tersedia:',
      ...cabors.map(c => `- ${c.nama}`).sort(),
      '',
      'Status*,Nama Lengkap*,Cabang Olahraga',
      'Pimpinan Kontingen,Contoh: Budi Santoso,-',
      'Pelatih,Contoh: Joko Widodo,Atletik',
      'Asisten Pelatih,Contoh: Ani Wijaya,Renang',
    ].join('\n')

    // Add UTF-8 BOM
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `template-data-official-porprov-2026-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Template Diunduh',
      description: `Template CSV official berhasil diunduh. Terdapat ${STATUS_OPTIONS.length} status dan ${cabors.length} cabang olahraga tersedia.`,
    })
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      toast({
        variant: 'destructive',
        title: 'Format Tidak Didukung',
        description: 'Saat ini hanya mendukung file CSV. Silakan konversi file Excel ke CSV.',
      })
      return
    }

    const reader = new FileReader()

    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string

        // Helper function to parse CSV line properly
        const parseCSVLine = (line: string): string[] => {
          const result: string[] = []
          let current = ''
          let inQuotes = false

          for (let i = 0; i < line.length; i++) {
            const char = line[i]

            if (char === '"') {
              inQuotes = !inQuotes
            } else if (char === ',' && !inQuotes) {
              result.push(current.trim())
              current = ''
            } else {
              current += char
            }
          }

          if (current || result.length > 0) {
            result.push(current.trim())
          }

          return result
        }

        const lines = text.split('\n')
          .map(line => line.trim())
          .filter(line => line && !line.startsWith('Catatan') && !line.startsWith('Daftar Status') && !line.startsWith('Daftar Cabang') && !line.startsWith('TEMPLATE'))

        if (lines.length < 2) {
          toast({
            variant: 'destructive',
            title: 'File Kosong',
            description: 'File CSV tidak memiliki data untuk diimpor.',
          })
          return
        }

        // Skip header, process data
        let successCount = 0
        let failCount = 0
        const errors: string[] = []

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i]
          const columns = parseCSVLine(line)

          if (columns.length < 2) {
            failCount++
            errors.push(`Baris ${i + 1}: Format tidak valid - minimal 2 kolom diperlukan`)
            continue
          }

          const [statusLabel, namaLengkap, caborNama] = columns

          // Validate required fields
          if (!statusLabel || !namaLengkap) {
            failCount++
            errors.push(`Baris ${i + 1}: Status dan Nama Lengkap wajib diisi`)
            continue
          }

          // Find status by label
          const statusOption = STATUS_OPTIONS.find(s => 
            s.label.toLowerCase() === statusLabel?.toLowerCase().trim() ||
            s.value.toLowerCase() === statusLabel?.toLowerCase().trim()
          )

          if (!statusOption) {
            failCount++
            errors.push(`Baris ${i + 1}: Status "${statusLabel}" tidak valid. Gunakan status dari daftar di template.`)
            continue
          }

          // Find cabor by name (only for pelatih and asisten_pelatih)
          let caborId: string | null = null
          const statusValue = statusOption.value
          
          if (statusValue === 'pelatih' || statusValue === 'asisten_pelatih') {
            if (!caborNama || caborNama.trim() === '-' || caborNama.trim() === '') {
              failCount++
              errors.push(`Baris ${i + 1}: Cabang Olahraga wajib diisi untuk status ${statusOption.label}`)
              continue
            }

            const cabor = cabors.find(c => 
              c.nama.toLowerCase() === caborNama?.toLowerCase().trim()
            )

            if (!cabor) {
              failCount++
              errors.push(`Baris ${i + 1}: Cabang Olahraga "${caborNama}" tidak ditemukan`)
              continue
            }

            caborId = cabor.id
          }

          try {
            const response = await fetch('/api/official', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: user?.id,
                status: statusValue,
                namaLengkap: namaLengkap.trim(),
                caborId,
              }),
            })

            if (response.ok) {
              successCount++
              // Note: Foto and Piagam must be uploaded separately via edit dialog
            } else {
              failCount++
              const error = await response.json()
              errors.push(`Baris ${i + 1}: ${error.error || 'Gagal menyimpan data'}`)
            }
          } catch (error) {
            failCount++
            errors.push(`Baris ${i + 1}: Error - ${error}`)
          }
        }

        if (failCount === 0) {
          toast({
            title: '✅ Import Berhasil',
            description: `${successCount} data official berhasil diimpor. Silakan upload foto dan piagam secara terpisah jika diperlukan.`,
          })
        } else if (successCount > 0) {
          toast({
            variant: 'destructive',
            title: '⚠️ Import Sebagian Berhasil',
            description: `${successCount} data berhasil, ${failCount} data gagal. Error pertama: ${errors[0] || 'Periksa format CSV.'}`,
          })
        } else {
          toast({
            variant: 'destructive',
            title: '❌ Import Gagal',
            description: `Semua data gagal diimpor. Error: ${errors[0] || 'Periksa format CSV dan pastikan data sesuai template.'}`,
          })
        }

        fetchOfficials()
      } catch (error) {
        console.error('Error processing CSV:', error)
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: 'Terjadi kesalahan saat memproses file CSV',
        })
      }
    }

    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Gagal membaca file CSV',
      })
    }

    reader.readAsText(file)
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <CardTitle className="text-2xl">Data Official</CardTitle>
        <CardDescription>
          Kelola data official kontingen untuk PorProv 2026
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-6 flex-wrap">
          <Button
            onClick={handleDownloadTemplate}
            variant="outline"
            className="border-teal-200 hover:bg-teal-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </Button>
          <Button
            onClick={() => document.getElementById('official-upload')?.click()}
            variant="outline"
            className="border-cyan-200 hover:bg-cyan-50"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload CSV
          </Button>
          <input
            id="official-upload"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleUpload}
          />
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Official
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Tambah Data Official</DialogTitle>
                <DialogDescription>
                  Isi data official dengan lengkap dan benar
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => handleInputChange('status', value)}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="nama">Nama Lengkap *</Label>
                    <Input
                      id="nama"
                      value={formData.namaLengkap}
                      onChange={(e) => handleInputChange('namaLengkap', e.target.value)}
                      required
                      placeholder="Masukkan nama lengkap"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="foto">Upload Foto *</Label>
                    <Input
                      id="foto"
                      type="file"
                      accept="image/*"
                      onChange={handleFotoUpload}
                      disabled={uploadingFoto}
                    />
                    <p className="text-xs text-gray-500">
                      Maksimal ukuran: 5MB. Format: JPG, PNG, atau gambar lainnya.
                    </p>
                    {formData.fotoPath ? (
                      <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Foto sudah diupload</span>
                      </div>
                    ) : uploadingFoto && (
                      <div className="flex items-center gap-2 text-sm text-teal-600 bg-teal-50 p-2 rounded">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600" />
                        <span>Mengupload foto...</span>
                      </div>
                    )}
                  </div>

                  {formData.status === 'pelatih' && (
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="piagam">Upload Piagam *</Label>
                      <Input
                        id="piagam"
                        type="file"
                        accept=".pdf,image/*"
                        onChange={handlePiagamUpload}
                        disabled={uploadingPiagam}
                      />
                      <p className="text-xs text-gray-500">
                        Maksimal ukuran: 10MB. Format: PDF atau gambar (JPG, PNG).
                      </p>
                      {formData.piagamPath ? (
                        <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Piagam sudah diupload</span>
                        </div>
                      ) : uploadingPiagam && (
                        <div className="flex items-center gap-2 text-sm text-teal-600 bg-teal-50 p-2 rounded">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600" />
                          <span>Mengupload piagam...</span>
                        </div>
                      )}
                    </div>
                  )}

                  {isPelatih && (
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="cabor">Cabang Olahraga *</Label>
                      <Select
                        value={formData.caborId}
                        onValueChange={(value) => handleInputChange('caborId', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih Cabor" />
                        </SelectTrigger>
                        <SelectContent>
                          {cabors.map((cabor) => (
                            <SelectItem key={cabor.id} value={cabor.id}>
                              {cabor.nama}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || uploadingFoto || uploadingPiagam}
                    className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                  >
                    {loading ? 'Menyimpan...' : 'Simpan'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="border rounded-lg overflow-hidden max-h-96 overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Nama Lengkap</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold text-center">Foto</TableHead>
                <TableHead className="font-bold text-center">Status Verifikasi</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {officials.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Belum ada data official. Klik "Tambah Official" untuk menambahkan data.
                  </TableCell>
                </TableRow>
              ) : (
                officials.map((official, index) => (
                  <TableRow key={official.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{official.namaLengkap}</TableCell>
                    <TableCell>{getStatusLabel(official.status)}</TableCell>
                    <TableCell>{getCaborName(official.caborId)}</TableCell>
                    <TableCell className="text-center">
                      {official.fotoPath ? (
                        <Badge className="bg-green-600">
                          <Upload className="w-3 h-3 mr-1" />
                          Ada
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Tidak Ada</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {official.verified ? (
                        <Badge className="bg-green-600">
                          <UserCheck className="w-3 h-3 mr-1" />
                          Terverifikasi
                        </Badge>
                      ) : (
                        <Badge className="bg-yellow-600">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(official.id)}
                        disabled={official.verified}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
