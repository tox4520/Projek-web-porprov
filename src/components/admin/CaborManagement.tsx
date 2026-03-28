'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Trash2, FileText, Edit, RefreshCw } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Cabor {
  id: string
  nama: string
  nomorKelas: string
}

export default function CaborManagement() {
  const { toast } = useToast()
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    nama: '',
    nomorKelas: '',
  })

  useEffect(() => {
    fetchCabors()
  }, [])

  const fetchCabors = async () => {
    try {
      const response = await fetch('/api/cabor')
      if (response.ok) {
        const data = await response.json()
        setCabors(data)
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal mengambil data cabor')
      }
    } catch (error: any) {
      console.error('Error fetching cabors:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal Memuat Data',
        description: error.message || 'Terjadi kesalahan saat mengambil data cabor',
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const url = editingId 
        ? `/api/admin/cabor/${editingId}`
        : '/api/cabor'
      
      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: editingId ? 'Data cabor berhasil diupdate' : 'Data cabor berhasil ditambahkan',
        })
        setDialogOpen(false)
        resetForm()
        fetchCabors()
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Gagal menyimpan data cabor')
      }
    } catch (error: any) {
      console.error('Error saving cabor:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: error.message || 'Terjadi kesalahan saat menyimpan data cabor',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (cabor: Cabor) => {
    setEditingId(cabor.id)
    setFormData({
      nama: cabor.nama,
      nomorKelas: cabor.nomorKelas,
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus cabor ini? Data terkait akan terhapus juga.')) return
    
    try {
      const response = await fetch(`/api/admin/cabor/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        const data = await response.json()
        toast({
          title: 'Berhasil',
          description: data.message || 'Data cabor berhasil dihapus',
        })
        fetchCabors()
      } else {
        const error = await response.json()
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: error.error || 'Terjadi kesalahan saat menghapus data',
        })
      }
    } catch (error: any) {
      console.error('Delete error:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: error.message || 'Terjadi kesalahan saat menghapus data',
      })
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({ nama: '', nomorKelas: '' })
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-teal-600" />
            <div>
              <CardTitle className="text-2xl">Data Cabang Olahraga</CardTitle>
              <CardDescription>Kelola data cabang olahraga PorProv 2026</CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open)
              if (!open) resetForm()
            }}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Cabor
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingId ? 'Edit Cabang Olahraga' : 'Tambah Cabang Olahraga'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingId ? 'Update data cabang olahraga' : 'Masukkan data cabang olahraga baru'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nama">Nama Cabor *</Label>
                    <Input
                      id="nama"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      required
                      placeholder="Contoh: Sepak Bola"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nomorKelas">Nomor/Kelas *</Label>
                    <Input
                      id="nomorKelas"
                      value={formData.nomorKelas}
                      onChange={(e) => setFormData({ ...formData, nomorKelas: e.target.value })}
                      required
                      placeholder="Contoh: Beregu Putra/Putri"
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
                      {loading ? 'Menyimpan...' : (editingId ? 'Update' : 'Simpan')}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            <Button
              onClick={fetchCabors}
              variant="outline"
              className="border-teal-200 hover:bg-teal-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Nama Cabor</TableHead>
                <TableHead className="font-bold">Nomor/Kelas</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cabors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                    Belum ada data cabor. Klik "Tambah Cabor" untuk menambahkan data.
                  </TableCell>
                </TableRow>
              ) : (
                cabors.map((cabor, index) => (
                  <TableRow key={cabor.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{cabor.nama}</TableCell>
                    <TableCell>{cabor.nomorKelas}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-cyan-600 hover:bg-cyan-50"
                          onClick={() => handleEdit(cabor)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(cabor.id)}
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
