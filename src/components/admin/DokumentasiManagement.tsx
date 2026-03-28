'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Image as ImageIcon, Video, Plus, Trash2, Edit, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Dokumentasi {
  id: string
  judul: string
  deskripsi: string | null
  fileType: string
  filePath: string
  urutan: number
  aktif: boolean
}

export default function DokumentasiManagement() {
  const { toast } = useToast()
  const [dokumentasiList, setDokumentasiList] = useState<Dokumentasi[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    fileType: 'foto',
    file: null as File | null,
    urutan: 0,
    aktif: true,
  })

  useEffect(() => {
    fetchDokumentasi()
  }, [])

  const fetchDokumentasi = async () => {
    try {
      const response = await fetch('/api/admin/dokumentasi')
      if (response.ok) {
        const data = await response.json()
        setDokumentasiList(data)
      }
    } catch (error) {
      console.error('Error fetching dokumentasi:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.judul || !formData.fileType) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Judul dan tipe file wajib diisi',
      })
      return
    }

    if (!editingId && !formData.file) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'File wajib diupload untuk dokumentasi baru',
      })
      return
    }

    setLoading(true)
    
    try {
      const form = new FormData()
      form.append('judul', formData.judul)
      form.append('deskripsi', formData.deskripsi)
      form.append('fileType', formData.fileType)
      if (formData.file) {
        form.append('file', formData.file)
      }
      form.append('urutan', formData.urutan.toString())

      const url = editingId 
        ? `/api/admin/dokumentasi/${editingId}`
        : '/api/admin/dokumentasi'
      
      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        body: form,
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: editingId ? 'Dokumentasi berhasil diupdate' : 'Dokumentasi berhasil ditambahkan',
        })
        setDialogOpen(false)
        resetForm()
        fetchDokumentasi()
      } else {
        throw new Error('Gagal menyimpan dokumentasi')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan dokumentasi',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (doc: Dokumentasi) => {
    setEditingId(doc.id)
    setFormData({
      judul: doc.judul,
      deskripsi: doc.deskripsi || '',
      fileType: doc.fileType,
      file: null,
      urutan: doc.urutan,
      aktif: doc.aktif,
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus dokumentasi ini?')) return
    
    try {
      const response = await fetch(`/api/admin/dokumentasi/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Dokumentasi berhasil dihapus',
        })
        fetchDokumentasi()
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menghapus dokumentasi',
      })
    }
  }

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/dokumentasi/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ aktif: !currentStatus }),
        headers: { 'Content-Type': 'application/json' },
      })
      
      if (response.ok) {
        fetchDokumentasi()
      }
    } catch (error) {
      console.error('Error toggling active:', error)
    }
  }

  const handleMoveOrder = async (id: string, direction: 'up' | 'down') => {
    const index = dokumentasiList.findIndex(d => d.id === id)
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === dokumentasiList.length - 1)
    ) {
      return
    }

    const swapIndex = direction === 'up' ? index - 1 : index + 1
    const newOrder = dokumentasiList[index].urutan
    const swapOrder = dokumentasiList[swapIndex].urutan

    try {
      await Promise.all([
        fetch(`/api/admin/dokumentasi/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ urutan: swapOrder }),
          headers: { 'Content-Type': 'application/json' },
        }),
        fetch(`/api/admin/dokumentasi/${dokumentasiList[swapIndex].id}`, {
          method: 'PATCH',
          body: JSON.stringify({ urutan: newOrder }),
          headers: { 'Content-Type': 'application/json' },
        }),
      ])

      fetchDokumentasi()
    } catch (error) {
      console.error('Error moving order:', error)
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({
      judul: '',
      deskripsi: '',
      fileType: 'foto',
      file: null,
      urutan: 0,
      aktif: true,
    })
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Dokumentasi</CardTitle>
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
            <CardTitle className="text-2xl">Dokumentasi</CardTitle>
            <CardDescription>
              Kelola foto dan video yang akan tampil di landing page
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open)
            if (!open) resetForm()
          }}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Dokumentasi
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? 'Edit Dokumentasi' : 'Tambah Dokumentasi Baru'}
                </DialogTitle>
                <DialogDescription>
                  Upload foto atau video untuk ditampilkan di landing page
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="judul">Judul *</Label>
                  <Input
                    id="judul"
                    value={formData.judul}
                    onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                    required
                    placeholder="Contoh: Pembukaan PorProv 2026"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fileType">Tipe File *</Label>
                  <Select
                    value={formData.fileType}
                    onValueChange={(value) => setFormData({ ...formData, fileType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="foto">Foto</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file">
                    File {editingId ? '(Opsional - biarkan kosong jika tidak ingin mengganti)' : '*'}
                  </Label>
                  <Input
                    id="file"
                    type="file"
                    accept={formData.fileType === 'foto' ? 'image/*' : 'video/*'}
                    onChange={(e) => setFormData({ ...formData, file: e.target.files?.[0] || null })}
                    required={!editingId}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deskripsi">Deskripsi</Label>
                  <Textarea
                    id="deskripsi"
                    value={formData.deskripsi}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                    placeholder="Deskripsi dokumentasi..."
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="aktif">Tampilkan di Landing Page</Label>
                    <p className="text-xs text-gray-500">
                      Nonaktifkan jika tidak ingin menampilkan ini
                    </p>
                  </div>
                  <Switch
                    id="aktif"
                    checked={formData.aktif}
                    onCheckedChange={(checked) => setFormData({ ...formData, aktif: checked })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="urutan">Urutan Tampil</Label>
                  <Input
                    id="urutan"
                    type="number"
                    value={formData.urutan}
                    onChange={(e) => setFormData({ ...formData, urutan: parseInt(e.target.value) })}
                    min="0"
                  />
                  <p className="text-xs text-gray-500">
                    Nomor urutan untuk pengurutan tampilan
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
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Preview</TableHead>
                <TableHead className="font-bold">Judul</TableHead>
                <TableHead className="font-bold">Tipe</TableHead>
                <TableHead className="font-bold">Urutan</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dokumentasiList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Belum ada dokumentasi. Klik "Tambah Dokumentasi" untuk menambahkan.
                  </TableCell>
                </TableRow>
              ) : (
                dokumentasiList.map((doc, index) => (
                  <TableRow key={doc.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      {doc.fileType === 'foto' ? (
                        <img
                          src={doc.filePath}
                          alt={doc.judul}
                          className="w-16 h-12 object-cover rounded"
                        />
                      ) : (
                        <Video className="w-8 h-8 text-gray-400" />
                      )}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{doc.judul}</div>
                        {doc.deskripsi && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {doc.deskripsi}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {doc.fileType === 'foto' ? (
                          <ImageIcon className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Video className="w-4 h-4 text-purple-600" />
                        )}
                        <span className="capitalize">{doc.fileType}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => handleMoveOrder(doc.id, 'up')}
                          disabled={index === 0}
                        >
                          <ArrowUp className="w-3 h-3" />
                        </Button>
                        <span>{doc.urutan}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => handleMoveOrder(doc.id, 'down')}
                          disabled={index === dokumentasiList.length - 1}
                        >
                          <ArrowDown className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleActive(doc.id, doc.aktif)}
                      >
                        {doc.aktif ? (
                          <Eye className="w-4 h-4 text-green-600" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-gray-400" />
                        )}
                      </Button>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-cyan-600 hover:bg-cyan-50"
                          onClick={() => handleEdit(doc)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(doc.id)}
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
