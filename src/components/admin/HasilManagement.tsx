'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CheckCircle, Trophy, Medal, Edit, Save } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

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

interface Hasil {
  id: string
  jadwalId: string
  kabupaten1?: string
  kabupaten2?: string
  skor1?: string
  skor2?: string
  juara1Kabupaten?: string
  juara2Kabupaten?: string
  juara3Kabupaten?: string
  catatan?: string
  jadwal: {
    nomor: string
    tanggal: string
    waktu: string
    lokasi: string
    pertandingan: string
    cabor: {
      nama: string
    }
  }
}

export default function HasilManagement() {
  const { toast } = useToast()
  const [hasilList, setHasilList] = useState<Hasil[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingHasil, setEditingHasil] = useState<Hasil | null>(null)
  
  const [formData, setFormData] = useState({
    kabupaten1: '',
    kabupaten2: '',
    skor1: '',
    skor2: '',
    juara1Kabupaten: '',
    juara2Kabupaten: '',
    juara3Kabupaten: '',
    catatan: '',
  })

  useEffect(() => {
    fetchHasil()
  }, [])

  const fetchHasil = async () => {
    try {
      const response = await fetch('/api/admin/hasil')
      if (response.ok) {
        const data = await response.json()
        setHasilList(data)
      }
    } catch (error) {
      console.error('Error fetching hasil:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!editingHasil) return

    setLoading(true)
    
    try {
      const response = await fetch(`/api/admin/hasil/${editingHasil.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Hasil pertandingan berhasil diupdate',
        })
        setDialogOpen(false)
        resetForm()
        fetchHasil()
      } else {
        throw new Error('Gagal menyimpan hasil')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan hasil',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (hasil: Hasil) => {
    setEditingHasil(hasil)
    setFormData({
      kabupaten1: hasil.kabupaten1 || '',
      kabupaten2: hasil.kabupaten2 || '',
      skor1: hasil.skor1 || '',
      skor2: hasil.skor2 || '',
      juara1Kabupaten: hasil.juara1Kabupaten || '',
      juara2Kabupaten: hasil.juara2Kabupaten || '',
      juara3Kabupaten: hasil.juara3Kabupaten || '',
      catatan: hasil.catatan || '',
    })
    setDialogOpen(true)
  }

  const resetForm = () => {
    setEditingHasil(null)
    setFormData({
      kabupaten1: '',
      kabupaten2: '',
      skor1: '',
      skor2: '',
      juara1Kabupaten: '',
      juara2Kabupaten: '',
      juara3Kabupaten: '',
      catatan: '',
    })
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Hasil Pertandingan</CardTitle>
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
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Hasil Pertandingan</CardTitle>
            <CardDescription>
              Input hasil pertandingan dan juara 1, 2, 3 (Perolehan medali otomatis diupdate)
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) resetForm()
        }}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Input Hasil Pertandingan</DialogTitle>
              <DialogDescription>
                Input hasil pertandingan dan juara (medali otomatis diupdate)
              </DialogDescription>
            </DialogHeader>
            {editingHasil && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="border-2 border-teal-100 rounded-lg p-4 bg-teal-50">
                  <h4 className="font-semibold mb-3">Informasi Pertandingan</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="font-medium">Cabor:</span> {editingHasil.jadwal.cabor.nama}</div>
                    <div><span className="font-medium">Nomor:</span> {editingHasil.jadwal.nomor}</div>
                    <div><span className="font-medium">Tanggal:</span> {editingHasil.jadwal.tanggal}</div>
                    <div><span className="font-medium">Waktu:</span> {editingHasil.jadwal.waktu}</div>
                    <div className="col-span-2"><span className="font-medium">Lokasi:</span> {editingHasil.jadwal.lokasi}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Hasil Pertandingan</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Kabupaten/Kota Peserta 1</Label>
                      <Select
                        value={formData.kabupaten1}
                        onValueChange={(value) => setFormData({ ...formData, kabupaten1: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih peserta 1" />
                        </SelectTrigger>
                        <SelectContent>
                          {KABUPATEN_LIST.map((kab) => (
                            <SelectItem key={kab} value={kab}>{kab}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Kabupaten/Kota Peserta 2</Label>
                      <Select
                        value={formData.kabupaten2}
                        onValueChange={(value) => setFormData({ ...formData, kabupaten2: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih peserta 2" />
                        </SelectTrigger>
                        <SelectContent>
                          {KABUPATEN_LIST.map((kab) => (
                            <SelectItem key={kab} value={kab}>{kab}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Skor Peserta 1</Label>
                      <Input
                        value={formData.skor1}
                        onChange={(e) => setFormData({ ...formData, skor1: e.target.value })}
                        placeholder="0"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Skor Peserta 2</Label>
                      <Input
                        value={formData.skor2}
                        onChange={(e) => setFormData({ ...formData, skor2: e.target.value })}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    Peraih Medali
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 border rounded-lg bg-yellow-50">
                      <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold">1</div>
                      <div className="flex-1">
                        <Label className="text-yellow-700">Juara 1 (Emas)</Label>
                        <Select
                          value={formData.juara1Kabupaten}
                          onValueChange={(value) => setFormData({ ...formData, juara1Kabupaten: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih peraih emas" />
                          </SelectTrigger>
                          <SelectContent>
                            {KABUPATEN_LIST.map((kab) => (
                              <SelectItem key={kab} value={kab}>{kab}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 border rounded-lg bg-gray-100">
                      <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center text-white font-bold">2</div>
                      <div className="flex-1">
                        <Label className="text-gray-700">Juara 2 (Perak)</Label>
                        <Select
                          value={formData.juara2Kabupaten}
                          onValueChange={(value) => setFormData({ ...formData, juara2Kabupaten: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih peraih perak" />
                          </SelectTrigger>
                          <SelectContent>
                            {KABUPATEN_LIST.map((kab) => (
                              <SelectItem key={kab} value={kab}>{kab}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 border rounded-lg bg-orange-50">
                      <div className="w-8 h-8 rounded-full bg-orange-600 flex items-center justify-center text-white font-bold">3</div>
                      <div className="flex-1">
                        <Label className="text-orange-700">Juara 3 (Perunggu)</Label>
                        <Select
                          value={formData.juara3Kabupaten}
                          onValueChange={(value) => setFormData({ ...formData, juara3Kabupaten: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih peraih perunggu" />
                          </SelectTrigger>
                          <SelectContent>
                            {KABUPATEN_LIST.map((kab) => (
                              <SelectItem key={kab} value={kab}>{kab}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="catatan">Catatan (Opsional)</Label>
                  <Input
                    id="catatan"
                    value={formData.catatan}
                    onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                    placeholder="Catatan tambahan..."
                  />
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
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? 'Menyimpan...' : 'Simpan Hasil'}
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold">Nomor</TableHead>
                <TableHead className="font-bold">Tanggal & Waktu</TableHead>
                <TableHead className="font-bold">Lokasi</TableHead>
                <TableHead className="font-bold">Hasil</TableHead>
                <TableHead className="font-bold">Juara 1</TableHead>
                <TableHead className="font-bold">Juara 2</TableHead>
                <TableHead className="font-bold">Juara 3</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hasilList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                    Belum ada hasil pertandingan. Hasil akan muncul setelah jadwal dibuat.
                  </TableCell>
                </TableRow>
              ) : (
                hasilList.map((hasil, index) => (
                  <TableRow key={hasil.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{hasil.jadwal.cabor.nama}</TableCell>
                    <TableCell>{hasil.jadwal.nomor}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{hasil.jadwal.tanggal}</div>
                        <div className="text-gray-500">{hasil.jadwal.waktu}</div>
                      </div>
                    </TableCell>
                    <TableCell>{hasil.jadwal.lokasi}</TableCell>
                    <TableCell>
                      {hasil.kabupaten1 && hasil.kabupaten2 ? (
                        <div className="text-sm">
                          <div>{hasil.kabupaten1}: <span className="font-bold">{hasil.skor1 || '-'}</span></div>
                          <div>{hasil.kabupaten2}: <span className="font-bold">{hasil.skor2 || '-'}</span></div>
                        </div>
                      ) : (
                        <span className="text-gray-400">Belum ada hasil</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {hasil.juara1Kabupaten ? (
                        <div className="flex items-center gap-1">
                          <Medal className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm">{hasil.juara1Kabupaten}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {hasil.juara2Kabupaten ? (
                        <div className="flex items-center gap-1">
                          <Medal className="w-4 h-4 text-gray-400" />
                          <span className="text-sm">{hasil.juara2Kabupaten}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {hasil.juara3Kabupaten ? (
                        <div className="flex items-center gap-1">
                          <Medal className="w-4 h-4 text-orange-600" />
                          <span className="text-sm">{hasil.juara3Kabupaten}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-cyan-600 hover:bg-cyan-50"
                        onClick={() => handleEdit(hasil)}
                      >
                        <Edit className="w-4 h-4" />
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
