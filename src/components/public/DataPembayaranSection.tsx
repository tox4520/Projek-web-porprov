'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Upload, UserCheck, AlertCircle, Download, Eye, CheckCircle2, FileText, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/lib/store/authStore'

interface Pembayaran {
  id: string
  namaBendahara: string
  buktiPath: string
  verified: boolean
  catatan?: string
  createdAt: string
}

export default function DataPembayaranSection() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [pembayarans, setPembayarans] = useState<Pembayaran[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingBukti, setUploadingBukti] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  
  const [formData, setFormData] = useState({
    namaBendahara: '',
    buktiPath: '',
  })

  const fetchPembayarans = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      const response = await fetch(`/api/pembayaran?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        setPembayarans(data)
      }
    } catch (error) {
      console.error('Error fetching pembayarans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPembayarans()
  }, [user?.id])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleBuktiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type (PDF or Image)
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!validTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: '❌ Tipe File Tidak Valid',
        description: 'Bukti pembayaran harus berupa file PDF atau gambar (JPG, PNG).',
      })
      return
    }

    // Validate file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
    if (file.size > MAX_FILE_SIZE) {
      toast({
        variant: 'destructive',
        title: '❌ Ukuran File Terlalu Besar',
        description: 'Ukuran bukti pembayaran maksimal adalah 10MB. Silakan pilih file yang lebih kecil.',
      })
      return
    }

    setUploadingBukti(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userId', user?.id || '')

      const response = await fetch('/api/upload/bukti', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(prev => ({ ...prev, buktiPath: data.filePath }))
        setSelectedFile(file)
        toast({
          title: '✅ Upload Berhasil',
          description: 'Bukti pembayaran berhasil diupload.',
        })
        // Clear file input
        const fileInput = document.getElementById('bukti') as HTMLInputElement
        if (fileInput) {
          fileInput.value = ''
        }
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal upload bukti')
      }
    } catch (error: any) {
      console.error('Bukti upload error:', error)
      toast({
        variant: 'destructive',
        title: '❌ Upload Gagal',
        description: error.message || 'Terjadi kesalahan saat upload bukti. Silakan coba lagi.',
      })
    } finally {
      setUploadingBukti(false)
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setFormData(prev => ({ ...prev, buktiPath: '' }))
    const fileInput = document.getElementById('bukti') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return
    
    setLoading(true)
    
    try {
      const response = await fetch('/api/pembayaran', {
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
          description: 'Data pembayaran berhasil disimpan',
        })
        setDialogOpen(false)
        setFormData({
          namaBendahara: '',
          buktiPath: '',
        })
        setSelectedFile(null)
        // Clear file input
        const fileInput = document.getElementById('bukti') as HTMLInputElement
        if (fileInput) {
          fileInput.value = ''
        }
        fetchPembayarans()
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
    if (!confirm('Apakah Anda yakin ingin menghapus data pembayaran ini?')) return
    
    try {
      const response = await fetch(`/api/pembayaran/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Data pembayaran berhasil dihapus',
        })
        fetchPembayarans()
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menghapus data',
      })
    }
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <CardTitle className="text-2xl">Data Pembayaran</CardTitle>
        <CardDescription>
          Kelola data pembayaran kontingen untuk PorProv 2026
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-6">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                <Plus className="w-4 h-4 mr-2" />
                Input Pembayaran
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Input Data Pembayaran</DialogTitle>
                <DialogDescription>
                  Isi data pembayaran dengan lengkap dan benar
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="namaBendahara">Nama Bendahara *</Label>
                    <Input
                      id="namaBendahara"
                      value={formData.namaBendahara}
                      onChange={(e) => handleInputChange('namaBendahara', e.target.value)}
                      required
                      placeholder="Masukkan nama bendahara"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bukti">Upload Bukti Pembayaran *</Label>
                    <Input
                      id="bukti"
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleBuktiUpload}
                      disabled={uploadingBukti}
                    />
                    <p className="text-xs text-gray-500">
                      Maksimal ukuran: 10MB. Format: PDF atau gambar (JPG, PNG).
                    </p>
                    {selectedFile && formData.buktiPath ? (
                      <div className="mt-3 flex items-center justify-between bg-white p-3 rounded-lg border-2 border-teal-200">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="flex-shrink-0">
                            {selectedFile.type.startsWith('image/') ? (
                              <Eye className="w-10 h-10 text-teal-600" />
                            ) : (
                              <FileText className="w-10 h-10 text-teal-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{selectedFile.name}</p>
                            <p className="text-xs text-gray-500">Bukti pembayaran sudah siap untuk disimpan</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleRemoveFile}
                          className="text-red-600 hover:bg-red-50 border-red-200"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : uploadingBukti && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-teal-600 bg-teal-50 p-2 rounded">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600" />
                        <span>Mengupload bukti...</span>
                      </div>
                    )}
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
                    disabled={loading || uploadingBukti}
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
                <TableHead className="font-bold">Nama Bendahara</TableHead>
                <TableHead className="font-bold">Tanggal Input</TableHead>
                <TableHead className="font-bold text-center">Bukti</TableHead>
                <TableHead className="font-bold text-center">Status Verifikasi</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pembayarans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Belum ada data pembayaran. Klik "Input Pembayaran" untuk menambahkan data.
                  </TableCell>
                </TableRow>
              ) : (
                pembayarans.map((pembayaran, index) => (
                  <TableRow key={pembayaran.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{pembayaran.namaBendahara}</TableCell>
                    <TableCell>
                      {new Date(pembayaran.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                          onClick={() => window.open(pembayaran.buktiPath, '_blank')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Badge className="bg-green-600">
                          <Upload className="w-3 h-3 mr-1" />
                          Ada
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {pembayaran.verified ? (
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
                        onClick={() => handleDelete(pembayaran.id)}
                        disabled={pembayaran.verified}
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
