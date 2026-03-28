'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, Plus, Trash2, Edit, Download, Upload, FileSpreadsheet } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Jadwal {
  id: string
  caborId: string
  nomor: string
  tanggal: string
  waktu: string
  lokasi: string
  pertandingan: string
  cabor: {
    nama: string
  }
  hasil?: any
}

interface Cabor {
  id: string
  nama: string
}

export default function JadwalManagement() {
  const { toast } = useToast()
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([])
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    caborId: '',
    nomor: '',
    tanggal: '',
    waktu: '',
    lokasi: '',
    pertandingan: '',
  })

  useEffect(() => {
    fetchData()
    fetchCabors()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch('/api/admin/jadwal')
      if (response.ok) {
        const data = await response.json()
        setJadwalList(data)
      }
    } catch (error) {
      console.error('Error fetching jadwal:', error)
    } finally {
      setLoading(false)
    }
  }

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.caborId || !formData.nomor || !formData.tanggal || !formData.waktu || !formData.lokasi) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Semua field wajib diisi kecuali deskripsi',
      })
      return
    }

    setLoading(true)
    
    try {
      const url = editingId 
        ? `/api/admin/jadwal/${editingId}`
        : '/api/admin/jadwal'
      
      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: editingId ? 'Jadwal berhasil diupdate' : 'Jadwal berhasil ditambahkan',
        })
        setDialogOpen(false)
        resetForm()
        fetchData()
      } else {
        throw new Error('Gagal menyimpan jadwal')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan jadwal',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (jadwal: Jadwal) => {
    setEditingId(jadwal.id)
    setFormData({
      caborId: jadwal.caborId,
      nomor: jadwal.nomor,
      tanggal: jadwal.tanggal,
      waktu: jadwal.waktu,
      lokasi: jadwal.lokasi,
      pertandingan: jadwal.pertandingan,
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus jadwal ini?')) return
    
    try {
      const response = await fetch(`/api/admin/jadwal/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Jadwal berhasil dihapus',
        })
        fetchData()
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menghapus jadwal',
      })
    }
  }

  const handleDownloadTemplate = () => {
    // Create CSV template with UTF-8 BOM for Indonesian character support
    const headers = ['Cabang Olahraga', 'Nomor/Kelas', 'Tanggal (YYYY-MM-DD)', 'Waktu (HH:MM)', 'Lokasi', 'Deskripsi Pertandingan']
    const caborList = cabors.map(c => c.nama).join('; ')
    const exampleRows = [
      ['Atletik', '100 Meter Putra', '2026-06-15', '08:00', 'GOR Ternate', 'Babak Penyisihan'],
      ['Renang', '50 Meter Bebas Putri', '2026-06-16', '09:30', 'Kolam Renang Tidore', 'Final'],
    ]

    const csvContent = [
      headers.join(','),
      ...exampleRows.map(row => row.join(',')),
      '',
      'Catatan:',
      '- Kolom Cabang Olahraga harus sesuai dengan data di sistem',
      `- Daftar Cabor tersedia: ${caborList}`,
      '- Format Tanggal: YYYY-MM-DD (Contoh: 2026-06-15)',
      '- Format Waktu: HH:MM (Contoh: 08:00)'
    ].join('\n')

    // Add UTF-8 BOM
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `template-jadwal-porprov-2026-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: 'Template Diunduh',
      description: 'Template CSV jadwal berhasil diunduh. Silakan isi data sesuai format.',
    })
  }

  const handleUploadCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
          .filter(line => line && !line.startsWith('Catatan'))

        if (lines.length < 2) {
          toast({
            variant: 'destructive',
            title: 'File Kosong',
            description: 'File CSV tidak memiliki data untuk diimpor.',
          })
          return
        }

        // Skip header, process data
        const data = lines.slice(1).map(line => {
          const columns = parseCSVLine(line)

          if (columns.length < 5) {
            console.error('Invalid line format:', line)
            return null
          }

          const [caborNama, nomor, tanggal, waktu, lokasi, pertandingan] = columns

          // Find cabor ID by name
          const cabor = cabors.find(c => c.nama.toLowerCase() === caborNama?.toLowerCase())

          if (!cabor) {
            console.error(`Cabor "${caborNama}" not found`)
            return null
          }

          return {
            caborId: cabor.id,
            nomor: nomor?.trim() || '',
            tanggal: tanggal?.trim() || '',
            waktu: waktu?.trim() || '',
            lokasi: lokasi?.trim() || '',
            pertandingan: pertandingan?.trim() || '',
          }
        }).filter((item): item is NonNullable<typeof item> => item !== null && item.caborId)

        if (data.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Import Gagal',
            description: 'Tidak ada data valid untuk diimpor. Pastikan nama cabor sesuai dengan data di sistem.',
          })
          return
        }

        // Import each row with proper async/await
        let successCount = 0
        let failCount = 0

        for (const item of data) {
          try {
            const response = await fetch('/api/admin/jadwal', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(item),
            })

            if (response.ok) {
              successCount++
            } else {
              failCount++
              const error = await response.json()
              console.error('Failed to import jadwal:', error)
            }
          } catch (error) {
            failCount++
            console.error('Error importing jadwal:', error)
          }
        }

        if (failCount === 0) {
          toast({
            title: 'Import Berhasil',
            description: `${successCount} jadwal berhasil diimpor`,
          })
        } else if (successCount > 0) {
          toast({
            variant: 'destructive',
            title: 'Import Sebagian Berhasil',
            description: `${successCount} berhasil, ${failCount} gagal. Cek console untuk detail.`,
          })
        } else {
          toast({
            variant: 'destructive',
            title: 'Import Gagal',
            description: 'Semua data gagal diimpor. Cek format CSV dan nama cabor.',
          })
        }

        await fetchData()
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

  const resetForm = () => {
    setEditingId(null)
    setFormData({
      caborId: '',
      nomor: '',
      tanggal: '',
      waktu: '',
      lokasi: '',
      pertandingan: '',
    })
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Jadwal Pertandingan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Memuat data...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="text-2xl">Jadwal Pertandingan</CardTitle>
            <CardDescription>
              Kelola jadwal pertandingan PorProv 2026
            </CardDescription>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={handleDownloadTemplate}
              variant="outline"
              className="border-teal-200 hover:bg-teal-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
            <Button
              onClick={() => document.getElementById('csv-upload')?.click()}
              variant="outline"
              className="border-cyan-200 hover:bg-cyan-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload CSV
            </Button>
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleUploadCSV}
            />
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open)
              if (!open) resetForm()
            }}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Jadwal
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingId ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
                  </DialogTitle>
                  <DialogDescription>
                    Isi data jadwal pertandingan dengan lengkap
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cabor">Cabang Olahraga *</Label>
                      <Select
                        value={formData.caborId}
                        onValueChange={(value) => setFormData({ ...formData, caborId: value })}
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
                      <Label htmlFor="nomor">Nomor/Kelas *</Label>
                      <Input
                        id="nomor"
                        value={formData.nomor}
                        onChange={(e) => setFormData({ ...formData, nomor: e.target.value })}
                        required
                        placeholder="Contoh: Beregu Putra"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tanggal">Tanggal *</Label>
                      <Input
                        id="tanggal"
                        type="date"
                        value={formData.tanggal}
                        onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="waktu">Waktu *</Label>
                      <Input
                        id="waktu"
                        type="time"
                        value={formData.waktu}
                        onChange={(e) => setFormData({ ...formData, waktu: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="lokasi">Lokasi *</Label>
                      <Input
                        id="lokasi"
                        value={formData.lokasi}
                        onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                        required
                        placeholder="Contoh: GOR Ternate"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="pertandingan">Deskripsi Pertandingan</Label>
                      <Input
                        id="pertandingan"
                        value={formData.pertandingan}
                        onChange={(e) => setFormData({ ...formData, pertandingan: e.target.value })}
                        placeholder="Contoh: Pembukaan vs Penutupan"
                      />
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
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold">Nomor/Kelas</TableHead>
                <TableHead className="font-bold">Tanggal</TableHead>
                <TableHead className="font-bold">Waktu</TableHead>
                <TableHead className="font-bold">Lokasi</TableHead>
                <TableHead className="font-bold">Pertandingan</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jadwalList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    Belum ada jadwal pertandingan. Klik "Tambah Jadwal" atau "Upload CSV" untuk menambahkan.
                  </TableCell>
                </TableRow>
              ) : (
                jadwalList.map((jadwal, index) => (
                  <TableRow key={jadwal.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{jadwal.cabor.nama}</TableCell>
                    <TableCell>{jadwal.nomor}</TableCell>
                    <TableCell>{jadwal.tanggal}</TableCell>
                    <TableCell>{jadwal.waktu}</TableCell>
                    <TableCell>{jadwal.lokasi}</TableCell>
                    <TableCell>{jadwal.pertandingan || '-'}</TableCell>
                    <TableCell>
                      {jadwal.hasil ? (
                        <span className="text-green-600 font-semibold text-sm">Selesai</span>
                      ) : (
                        <span className="text-blue-600 font-semibold text-sm">Terjadwal</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-cyan-600 hover:bg-cyan-50"
                          onClick={() => handleEdit(jadwal)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(jadwal.id)}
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
  )
}
