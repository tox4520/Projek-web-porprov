'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Trophy, Medal, Edit, RefreshCw } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PerolehanMedali {
  id: string
  kabupaten: string
  emas: number
  perak: number
  perunggu: number
  total: number
  isManual: boolean
}

export default function MedaliManagement() {
  const { toast } = useToast()
  const [medaliList, setMedaliList] = useState<PerolehanMedali[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMedali, setEditingMedali] = useState<PerolehanMedali | null>(null)
  
  const [formData, setFormData] = useState({
    kabupaten: '',
    emas: 0,
    perak: 0,
    perunggu: 0,
  })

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

  useEffect(() => {
    fetchMedali()
  }, [])

  const fetchMedali = async () => {
    try {
      const response = await fetch('/api/admin/medali')
      if (response.ok) {
        const data = await response.json()
        setMedaliList(data)
      }
    } catch (error) {
      console.error('Error fetching medali:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setLoading(true)
    
    try {
      const response = await fetch('/api/admin/medali', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          isManual: true,
        }),
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: editingMedali ? 'Perolehan medali berhasil diupdate' : 'Perolehan medali berhasil ditambahkan',
        })
        setDialogOpen(false)
        resetForm()
        fetchMedali()
      } else {
        throw new Error('Gagal menyimpan perolehan medali')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan perolehan medali',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (medali: PerolehanMedali) => {
    setEditingMedali(medali)
    setFormData({
      kabupaten: medali.kabupaten,
      emas: medali.emas,
      perak: medali.perak,
      perunggu: medali.perunggu,
    })
    setDialogOpen(true)
  }

  const resetForm = () => {
    setEditingMedali(null)
    setFormData({
      kabupaten: '',
      emas: 0,
      perak: 0,
      perunggu: 0,
    })
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Perolehan Medali</CardTitle>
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
            <CardTitle className="text-2xl">Perolehan Medali</CardTitle>
            <CardDescription>
              Klasemen perolehan medali otomatis dari hasil pertandingan (bisa diedit manual)
            </CardDescription>
          </div>
          <Button
            onClick={fetchMedali}
            variant="outline"
            className="border-teal-200 hover:bg-teal-50"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">Rank</TableHead>
                <TableHead className="font-bold">Kabupaten/Kota</TableHead>
                <TableHead className="font-bold text-center">
                  <div className="flex items-center justify-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-yellow-500 block"></span>
                    Emas
                  </div>
                </TableHead>
                <TableHead className="font-bold text-center">
                  <div className="flex items-center justify-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-gray-400 block"></span>
                    Perak
                  </div>
                </TableHead>
                <TableHead className="font-bold text-center">
                  <div className="flex items-center justify-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-orange-600 block"></span>
                    Perunggu
                  </div>
                </TableHead>
                <TableHead className="font-bold text-center">Total</TableHead>
                <TableHead className="font-bold text-center">Sumber</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {medaliList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    Belum ada data perolehan medali. Data akan otomatis terisi setelah hasil pertandingan diinput.
                  </TableCell>
                </TableRow>
              ) : (
                medaliList.map((medali, index) => (
                  <TableRow 
                    key={medali.id} 
                    className={`hover:bg-teal-50/50 ${index < 3 ? 'bg-gradient-to-r from-yellow-50/50 via-gray-50/50 to-orange-50/50' : ''}`}
                  >
                    <TableCell className="font-bold text-lg">
                      {getRankIcon(index)}
                    </TableCell>
                    <TableCell className="font-medium">{medali.kabupaten}</TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-yellow-600">{medali.emas}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-gray-500">{medali.perak}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-orange-600">{medali.perunggu}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-xl">{medali.total}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      {medali.isManual ? (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Manual</span>
                      ) : (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Otomatis</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-cyan-600 hover:bg-cyan-50"
                        onClick={() => handleEdit(medali)}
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

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <Card className="border-2 border-yellow-200 bg-yellow-50">
            <CardContent className="pt-4 text-center">
              <div className="text-3xl font-bold text-yellow-600">
                {medaliList.reduce((sum, m) => sum + m.emas, 0)}
              </div>
              <div className="text-sm text-yellow-700">Total Emas</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-gray-200 bg-gray-50">
            <CardContent className="pt-4 text-center">
              <div className="text-3xl font-bold text-gray-500">
                {medaliList.reduce((sum, m) => sum + m.perak, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Perak</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-orange-200 bg-orange-50">
            <CardContent className="pt-4 text-center">
              <div className="text-3xl font-bold text-orange-600">
                {medaliList.reduce((sum, m) => sum + m.perunggu, 0)}
              </div>
              <div className="text-sm text-orange-700">Total Perunggu</div>
            </CardContent>
          </Card>
          <Card className="border-2 border-teal-200 bg-teal-50">
            <CardContent className="pt-4 text-center">
              <div className="text-3xl font-bold text-teal-600">
                {medaliList.reduce((sum, m) => sum + m.total, 0)}
              </div>
              <div className="text-sm text-teal-700">Total Medali</div>
            </CardContent>
          </Card>
        </div>

        {/* Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) resetForm()
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingMedali ? 'Edit Perolehan Medali' : 'Tambah Perolehan Medali'}
              </DialogTitle>
              <DialogDescription>
                {editingMedali ? 'Perubahan akan menandai sebagai edit manual' : 'Input manual perolehan medali'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="kabupaten">Kabupaten/Kota *</Label>
                {!editingMedali && (
                  <select
                    id="kabupaten"
                    value={formData.kabupaten}
                    onChange={(e) => setFormData({ ...formData, kabupaten: e.target.value })}
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Pilih Kabupaten/Kota</option>
                    {KABUPATEN_LIST.map((kab) => (
                      <option key={kab} value={kab}>{kab}</option>
                    ))}
                  </select>
                )}
                {editingMedali && (
                  <Input
                    id="kabupaten"
                    value={formData.kabupaten}
                    disabled
                    className="bg-gray-100"
                  />
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emas">Jumlah Emas</Label>
                  <Input
                    id="emas"
                    type="number"
                    min="0"
                    value={formData.emas}
                    onChange={(e) => setFormData({ ...formData, emas: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="perak">Jumlah Perak</Label>
                  <Input
                    id="perak"
                    type="number"
                    min="0"
                    value={formData.perak}
                    onChange={(e) => setFormData({ ...formData, perak: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="perunggu">Jumlah Perunggu</Label>
                  <Input
                    id="perunggu"
                    type="number"
                    min="0"
                    value={formData.perunggu}
                    onChange={(e) => setFormData({ ...formData, perunggu: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  Total: <span className="font-bold">{formData.emas + formData.perak + formData.perunggu}</span> medali
                </p>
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
      </CardContent>
    </Card>
  )
}
