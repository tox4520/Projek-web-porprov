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
import { Download, Upload, Plus, Trash2, Pencil, FileText, Image as ImageIcon, X, CheckCircle2, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/lib/store/authStore'

interface Cabor {
  id: string
  nama: string
}

interface Atlet {
  id: string
  caborId: string
  namaLengkap: string
  tempatLahir: string
  tanggalLahir: string
  pendidikan: string
  jenisKelamin: string
  fotoUrl?: string
  verified: boolean
  files?: AtletFile[]
}

interface AtletFile {
  id: string
  fileName: string
  fileType: string
  filePath: string
  fileSize: number | null
  createdAt: string
}

const FILE_TYPES = [
  { value: 'foto', label: 'Foto Atlet', icon: ImageIcon, accept: 'image/*' },
  { value: 'ktp', label: 'KTP', icon: FileText, accept: 'image/*,.pdf' },
  { value: 'kk', label: 'Kartu Keluarga', icon: FileText, accept: 'image/*,.pdf' },
  { value: 'akta', label: 'Akta Kelahiran', icon: FileText, accept: 'image/*,.pdf' },
  { value: 'surat_mutasi', label: 'Surat Mutasi', icon: FileText, accept: 'image/*,.pdf' },
]

export default function DataAtletSection() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [atlets, setAtlets] = useState<Atlet[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState<string | null>(null)
  const [viewingFiles, setViewingFiles] = useState<Atlet | null>(null)
  const [filesDialogOpen, setFilesDialogOpen] = useState(false)
  const [atletFiles, setAtletFiles] = useState<AtletFile[]>([])
  
  // Form state
  const [formData, setFormData] = useState({
    caborId: '',
    namaLengkap: '',
    tempatLahir: '',
    tanggalLahir: '',
    pendidikan: '',
    jenisKelamin: '',
  })

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedFileType, setSelectedFileType] = useState('')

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

  const fetchAtlets = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      const response = await fetch(`/api/atlet?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        setAtlets(data)
      }
    } catch (error) {
      console.error('Error fetching atlets:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAtletFiles = async (atletId: string) => {
    try {
      const response = await fetch(`/api/atlet/${atletId}/files`)
      if (response.ok) {
        const data = await response.json()
        setAtletFiles(data)
      } else {
        console.error('Failed to fetch files:', response.status)
        setAtletFiles([])
      }
    } catch (error) {
      console.error('Error fetching files:', error)
      setAtletFiles([])
    }
  }

  useEffect(() => {
    fetchCabors()
    fetchAtlets()
  }, [user?.id])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return
    
    setLoading(true)
    
    try {
      const response = await fetch('/api/atlet', {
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
          description: 'Data atlet berhasil disimpan',
        })
        setDialogOpen(false)
        setFormData({
          caborId: '',
          namaLengkap: '',
          tempatLahir: '',
          tanggalLahir: '',
          pendidikan: '',
          jenisKelamin: '',
        })
        fetchAtlets()
      } else {
        throw new Error('Gagal menyimpan data')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan data',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (atlet: Atlet) => {
    // Prevent deletion of verified athletes
    if (atlet.verified) {
      toast({
        variant: 'destructive',
        title: 'Tidak Dapat Menghapus',
        description: 'Data atlet yang sudah terverifikasi tidak dapat dihapus. Silakan hubungi admin.',
      })
      return
    }

    if (!confirm('Apakah Anda yakin ingin menghapus data atlet ini beserta semua dokumennya?')) return

    try {
      const response = await fetch(`/api/atlet/${atlet.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Data atlet berhasil dihapus',
        })
        fetchAtlets()
      } else {
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: data.error || 'Terjadi kesalahan saat menghapus data',
        })
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menghapus data',
      })
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
  }

  const handleFileUpload = async (atletId: string, fileType: string) => {
    if (!selectedFile) {
      toast({
        variant: 'destructive',
        title: '❌ File Belum Dipilih',
        description: 'Silakan pilih file terlebih dahulu sebelum mengupload.',
      })
      return
    }

    // Validate file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
    if (selectedFile.size > MAX_FILE_SIZE) {
      toast({
        variant: 'destructive',
        title: '❌ Ukuran File Terlalu Besar',
        description: 'Ukuran file maksimal adalah 10MB. Silakan pilih file yang lebih kecil.',
      })
      return
    }

    // Validate file type based on fileType
    const fileTypeConfig = FILE_TYPES.find(t => t.value === fileType)
    if (fileTypeConfig && selectedFile.type) {
      const acceptedTypes = fileTypeConfig.accept.split(',')
      const isAccepted = acceptedTypes.some(type => {
        if (type === 'image/*') {
          return selectedFile.type.startsWith('image/')
        } else if (type === '.pdf') {
          return selectedFile.type === 'application/pdf'
        }
        return selectedFile.type === type
      })

      if (!isAccepted) {
        toast({
          variant: 'destructive',
          title: '❌ Tipe File Tidak Valid',
          description: `Tipe file harus sesuai dengan format yang diizinkan: ${fileTypeConfig.label}`,
        })
        return
      }
    }

    setUploading(atletId)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('fileType', fileType)

      const response = await fetch(`/api/atlet/${atletId}/upload`, {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: '✅ Upload Berhasil',
          description: `${fileTypeConfig?.label || 'File'} berhasil diupload.`,
        })
        // Reset file selection but keep dialog open
        setSelectedFile(null)
        setSelectedFileType('')
        // Clear file input
        const fileInput = document.getElementById('file') as HTMLInputElement
        if (fileInput) {
          fileInput.value = ''
        }
        // Refresh files and athletes list
        await fetchAtletFiles(atletId)
        await fetchAtlets()
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal upload file')
      }
    } catch (error: any) {
      console.error('File upload error:', error)
      toast({
        variant: 'destructive',
        title: '❌ Upload Gagal',
        description: error.message || 'Terjadi kesalahan saat upload file. Silakan coba lagi.',
      })
    } finally {
      setUploading(null)
    }
  }

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus file ini?')) return

    try {
      const response = await fetch(`/api/atlet/files/${fileId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'File berhasil dihapus',
        })
        if (viewingFiles) {
          await fetchAtletFiles(viewingFiles.id)
        }
        await fetchAtlets()
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal menghapus file')
      }
    } catch (error: any) {
      console.error('Delete file error:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: error.message || 'Terjadi kesalahan saat menghapus file',
      })
    }
  }

  const handleViewFiles = async (atlet: Atlet) => {
    setViewingFiles(atlet)
    setFilesDialogOpen(true)
    await fetchAtletFiles(atlet.id)
  }

  const handleDownloadTemplate = () => {
    // Get list of available cabors
    const caborList = cabors.map(c => c.nama).sort()
    
    // Create CSV template with UTF-8 BOM for Indonesian character support
    const csvContent = [
      'TEMPLATE DATA ATLET PORPROV V MALUKU UTARA 2026',
      '',
      'Catatan Penting:',
      '- Pastikan nama Cabang Olahraga sesuai dengan daftar di bawah',
      '- Format tanggal: YYYY-MM-DD (contoh: 2005-05-15)',
      '- Jenis kelamin: L (Laki-laki) atau P (Perempuan)',
      '- Kolom bertanda * wajib diisi',
      '',
      'Daftar Cabang Olahraga yang Tersedia:',
      ...caborList.map(c => `- ${c}`),
      '',
      'Cabang Olahraga*,Nama Lengkap*,Tempat Lahir*,Tanggal Lahir (YYYY-MM-DD)*,Pendidikan*,Jenis Kelamin (L/P)*',
      'Atletik,Contoh: Ahmad Dani,Ternate,2005-05-15,SMA,L',
      'Renang,Contoh: Siti Nurhaliza,Tidore,2006-08-20,SMP,P',
    ].join('\n')

    // Add UTF-8 BOM
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `template-data-atlet-porprov-2026-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Template Diunduh',
      description: `Template CSV atlet berhasil diunduh. Terdapat ${caborList.length} cabang olahraga tersedia.`,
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
          .filter(line => line)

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

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i]
          const columns = parseCSVLine(line)

          if (columns.length < 6) {
            failCount++
            console.error(`Line ${i + 1}: Invalid format`)
            continue
          }

          const [caborNama, namaLengkap, tempatLahir, tanggalLahir, pendidikan, jenisKelamin] = columns

          // Find cabor ID by name
          const cabor = cabors.find(c => c.nama.toLowerCase() === caborNama?.toLowerCase())

          if (!cabor) {
            failCount++
            console.error(`Line ${i + 1}: Cabor "${caborNama}" not found`)
            continue
          }

          // Validate required fields
          if (!namaLengkap || !tempatLahir || !tanggalLahir || !pendidikan || !jenisKelamin) {
            failCount++
            console.error(`Line ${i + 1}: Missing required fields - namaLengkap, tempatLahir, tanggalLahir, pendidikan, jenisKelamin are required`)
            continue
          }

          // Validate jenis kelamin (more flexible validation)
  const jkNormalized = jenisKelamin.toUpperCase().trim()
          if (!['L', 'P', 'LAKI-LAKI', 'PEREMPUAN'].includes(jkNormalized)) {
            failCount++
            console.error(`Line ${i + 1}: Invalid jenis kelamin "${jenisKelamin}" - must be L or P`)
            continue
          }

          // Normalize jenis kelamin to L or P
          const normalizedJenisKelamin = jkNormalized === 'LAKI-LAKI' ? 'L' : jkNormalized === 'PEREMPUAN' ? 'P' : jkNormalized

          try {
            const response = await fetch('/api/atlet', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: user?.id,
                caborId: cabor.id,
                namaLengkap: namaLengkap.trim(),
                tempatLahir: tempatLahir.trim(),
                tanggalLahir: tanggalLahir.trim(),
                pendidikan: pendidikan.trim(),
                jenisKelamin: normalizedJenisKelamin,
              }),
            })

            if (response.ok) {
              successCount++
            } else {
              failCount++
              const error = await response.json()
              console.error(`Line ${i + 1}: Failed to save -`, error)
            }
          } catch (error) {
            failCount++
            console.error(`Line ${i + 1}: Error saving -`, error)
          }
        }

        if (failCount === 0) {
          toast({
            title: '✅ Import Berhasil',
            description: `${successCount} data atlet berhasil diimpor`,
          })
        } else if (successCount > 0) {
          toast({
            variant: 'destructive',
            title: '⚠️ Import Sebagian Berhasil',
            description: `${successCount} data berhasil, ${failCount} data gagal. Periksa format CSV dan pastikan nama cabor sesuai.`,
          })
        } else {
          toast({
            variant: 'destructive',
            title: '❌ Import Gagal',
            description: 'Semua data gagal diimpor. Pastikan: (1) Format CSV benar, (2) Nama cabor sesuai daftar di template, (3) Semua kolom wajib diisi.',
          })
        }

        fetchAtlets()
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

  const getCaborName = (caborId: string) => {
    const cabor = cabors.find(c => c.id === caborId)
    return cabor?.nama || '-'
  }

  const getFileTypeInfo = (fileType: string) => {
    return FILE_TYPES.find(t => t.value === fileType) || { label: fileType, icon: FileText }
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '-'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const getFileCount = (atlet: Atlet, fileType?: string) => {
    if (!atlet.files) return 0
    if (fileType) {
      return atlet.files.filter(f => f.fileType === fileType).length
    }
    return atlet.files.length
  }

  const isAllFilesUploaded = (atlet: Atlet) => {
    const requiredTypes = ['foto', 'ktp', 'kk', 'akta']
    return requiredTypes.every(type => getFileCount(atlet, type) > 0)
  }

  return (
    <>
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Data Atlet</CardTitle>
          <CardDescription>
            Kelola data atlet untuk cabang olahraga yang diikuti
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
              onClick={() => document.getElementById('atlet-upload')?.click()}
              variant="outline"
              className="border-cyan-200 hover:bg-cyan-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Excel/CSV
            </Button>
            <input
              id="atlet-upload"
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={handleUpload}
            />
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Atlet
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Tambah Data Atlet</DialogTitle>
                  <DialogDescription>
                    Isi data atlet dengan lengkap dan benar
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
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

                    <div className="space-y-2">
                      <Label htmlFor="nama">Nama Lengkap *</Label>
                      <Input
                        id="nama"
                        value={formData.namaLengkap}
                        onChange={(e) => handleInputChange('namaLengkap', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tempatLahir">Tempat Lahir *</Label>
                      <Input
                        id="tempatLahir"
                        value={formData.tempatLahir}
                        onChange={(e) => handleInputChange('tempatLahir', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tanggalLahir">Tanggal Lahir *</Label>
                      <Input
                        id="tanggalLahir"
                        type="date"
                        value={formData.tanggalLahir}
                        onChange={(e) => handleInputChange('tanggalLahir', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="pendidikan">Pendidikan *</Label>
                      <Input
                        id="pendidikan"
                        value={formData.pendidikan}
                        onChange={(e) => handleInputChange('pendidikan', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="jenisKelamin">Jenis Kelamin *</Label>
                      <Select
                        value={formData.jenisKelamin}
                        onValueChange={(value) => handleInputChange('jenisKelamin', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih Jenis Kelamin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="L">Laki-laki</SelectItem>
                          <SelectItem value="P">Perempuan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
                      disabled={loading}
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
                  <TableHead className="font-bold">Cabor</TableHead>
                  <TableHead className="font-bold">TTL</TableHead>
                  <TableHead className="font-bold">L/P</TableHead>
                  <TableHead className="font-bold text-center">Dokumen</TableHead>
                  <TableHead className="font-bold text-center">Status</TableHead>
                  <TableHead className="font-bold text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {atlets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      Belum ada data atlet. Klik "Tambah Atlet" untuk menambahkan data.
                    </TableCell>
                  </TableRow>
                ) : (
                  atlets.map((atlet, index) => (
                    <TableRow key={atlet.id} className="hover:bg-teal-50/50">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{atlet.namaLengkap}</TableCell>
                      <TableCell>{getCaborName(atlet.caborId)}</TableCell>
                      <TableCell>
                        {atlet.tempatLahir}, {atlet.tanggalLahir}
                      </TableCell>
                      <TableCell>{atlet.jenisKelamin}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={isAllFilesUploaded(atlet) ? "default" : "secondary"}
                          className={isAllFilesUploaded(atlet) ? "bg-green-500" : "bg-yellow-500"}
                        >
                          {getFileCount(atlet)}/5
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {atlet.verified ? (
                          <span className="text-green-600 font-semibold text-sm flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            Terverifikasi
                          </span>
                        ) : (
                          <span className="text-yellow-600 font-semibold text-sm flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            Pending
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                            onClick={() => handleViewFiles(atlet)}
                            title="Kelola Dokumen"
                          >
                            <Upload className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className={`h-8 w-8 p-0 hover:bg-red-50 ${atlet.verified ? 'text-gray-400 cursor-not-allowed' : 'text-red-600'}`}
                            onClick={() => handleDelete(atlet)}
                            title={atlet.verified ? 'Data terverifikasi tidak dapat dihapus' : 'Hapus'}
                            disabled={atlet.verified}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Files Management Dialog */}
      <Dialog open={filesDialogOpen} onOpenChange={setFilesDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Dokumen Atlet</DialogTitle>
            <DialogDescription>
              {viewingFiles?.namaLengkap} - {viewingFiles ? getCaborName(viewingFiles.caborId) : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Upload Section */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="font-semibold mb-4">Upload Dokumen Baru</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fileType">Tipe Dokumen</Label>
                  <Select value={selectedFileType} onValueChange={setSelectedFileType}>
                    <SelectTrigger id="fileType">
                      <SelectValue placeholder="Pilih tipe dokumen" />
                    </SelectTrigger>
                    <SelectContent>
                      {FILE_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="file">Pilih File *</Label>
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileSelect}
                    accept={selectedFileType ? FILE_TYPES.find(t => t.value === selectedFileType)?.accept : '*'}
                    disabled={uploading !== null}
                  />
                  <p className="text-xs text-gray-500">
                    Maksimal ukuran file: 10MB. Format yang diizinkan: {selectedFileType ? FILE_TYPES.find(t => t.value === selectedFileType)?.accept.replace(/image\//, 'gambar ').replace(/\.pdf/, 'PDF') : '-'}
                  </p>
                </div>
              </div>
              {selectedFile && (
                <div className="mt-3 flex items-center justify-between bg-white p-3 rounded-lg border-2 border-teal-200">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      {selectedFile.type.startsWith('image/') ? (
                        <ImageIcon className="w-8 h-8 text-teal-600" />
                      ) : (
                        <FileText className="w-8 h-8 text-teal-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleRemoveFile}
                      className="text-red-600 hover:bg-red-50 border-red-200"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        if (viewingFiles && selectedFileType) {
                          handleFileUpload(viewingFiles.id, selectedFileType)
                        }
                      }}
                      disabled={uploading === viewingFiles?.id}
                      className="bg-teal-600 hover:bg-teal-700"
                    >
                      {uploading === viewingFiles?.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          Mengupload...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Upload
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Uploaded Files Section */}
            <div>
              <h4 className="font-semibold mb-4">Dokumen yang Diupload</h4>
              {atletFiles.length === 0 ? (
                <div className="text-center py-8 text-gray-500 border rounded-lg">
                  <Upload className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>Belum ada dokumen yang diupload</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {FILE_TYPES.map((fileType) => {
                    const files = atletFiles.filter(f => f.fileType === fileType.value)
                    const Icon = fileType.icon

                    return (
                      <div key={fileType.value} className="border rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className="w-5 h-5 text-teal-600" />
                          <span className="font-medium">{fileType.label}</span>
                          {files.length > 0 ? (
                            <Badge className="bg-green-500 ml-auto">{files.length} file</Badge>
                          ) : (
                            <Badge variant="secondary" className="ml-auto">Belum diupload</Badge>
                          )}
                        </div>
                        {files.length > 0 && (
                          <div className="space-y-2">
                            {files.map((file) => (
                              <div key={file.id} className="flex items-center justify-between bg-gray-50 p-2 rounded text-sm">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                  <span className="truncate">{file.fileName}</span>
                                  <span className="text-gray-400 flex-shrink-0">({formatFileSize(file.fileSize)})</span>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0"
                                    onClick={() => window.open(file.filePath, '_blank')}
                                  >
                                    <Download className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-red-600"
                                    onClick={() => handleDeleteFile(file.id)}
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
