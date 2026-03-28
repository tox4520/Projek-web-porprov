'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Medal, CheckCircle2, Clock, UserCheck, FileText, Download, Eye, FolderOpen, X, File, Image as ImageIcon } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface AtletFile {
  id: string
  fileName: string
  fileType: string
  filePath: string
  fileSize: number | null
  createdAt: string
}

interface AtletWithDetails {
  id: string
  namaLengkap: string
  tempatLahir: string
  tanggalLahir: string
  pendidikan: string
  jenisKelamin: string
  verified: boolean
  cabor: {
    nama: string
  }
  user: {
    kabupaten: string
  }
  _count: {
    files: number
  }
}

export default function AthletesManagement() {
  const { toast } = useToast()
  const [athletes, setAthletes] = useState<AtletWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [viewingFiles, setViewingFiles] = useState<AtletWithDetails | null>(null)
  const [filesDialogOpen, setFilesDialogOpen] = useState(false)
  const [atletFiles, setAtletFiles] = useState<AtletFile[]>([])

  useEffect(() => {
    fetchAthletes()
  }, [])

  const fetchAthletes = async () => {
    try {
      const response = await fetch('/api/admin/athletes')
      if (response.ok) {
        const data = await response.json()
        setAthletes(data)
      }
    } catch (error) {
      console.error('Error fetching athletes:', error)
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

  const handleViewFiles = async (atlet: AtletWithDetails) => {
    setViewingFiles(atlet)
    setFilesDialogOpen(true)
    await fetchAtletFiles(atlet.id)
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
        fetchAthletes()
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

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '-'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const getFileTypeInfo = (fileType: string) => {
    const FILE_TYPES = [
      { value: 'foto', label: 'Foto Atlet', icon: ImageIcon },
      { value: 'ktp', label: 'KTP', icon: File },
      { value: 'kk', label: 'Kartu Keluarga', icon: File },
      { value: 'akta', label: 'Akta Kelahiran', icon: File },
      { value: 'surat_mutasi', label: 'Surat Mutasi', icon: File },
    ]
    return FILE_TYPES.find(t => t.value === fileType) || { label: fileType, icon: File }
  }

  const handleVerify = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/athletes/${id}/verify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Data atlet berhasil diverifikasi',
        })
        fetchAthletes()
      } else {
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: data.error || 'Terjadi kesalahan saat memverifikasi data',
        })
      }
    } catch (error) {
      console.error('Verify error:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat memverifikasi data',
      })
    }
  }

  const handleUnverify = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/athletes/${id}/unverify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Verifikasi berhasil dibatalkan',
        })
        fetchAthletes()
      } else {
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: data.error || 'Terjadi kesalahan saat membatalkan verifikasi',
        })
      }
    } catch (error) {
      console.error('Unverify error:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat membatalkan verifikasi',
      })
    }
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Data Atlet</CardTitle>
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
        <div className="flex items-center gap-3">
          <Medal className="w-8 h-8 text-teal-600" />
          <div>
            <CardTitle className="text-2xl">Data Atlet</CardTitle>
            <CardDescription>
              Lihat dan verifikasi data atlet dari seluruh kabupaten/kota
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Nama Atlet</TableHead>
                <TableHead className="font-bold">Kabupaten/Kota</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold">TTL</TableHead>
                <TableHead className="font-bold">L/P</TableHead>
                <TableHead className="font-bold text-center">Dokumen</TableHead>
                <TableHead className="font-bold text-center">Status</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {athletes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    Belum ada data atlet
                  </TableCell>
                </TableRow>
              ) : (
                athletes.map((atlet, index) => (
                  <TableRow key={atlet.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{atlet.namaLengkap}</TableCell>
                    <TableCell>{atlet.user.kabupaten}</TableCell>
                    <TableCell>{atlet.cabor.nama}</TableCell>
                    <TableCell>
                      {atlet.tempatLahir}, {atlet.tanggalLahir}
                    </TableCell>
                    <TableCell>{atlet.jenisKelamin}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={atlet._count.files >= 5 ? "default" : "secondary"}
                        className={atlet._count.files >= 5 ? "bg-green-600" : "bg-yellow-600"}
                      >
                        <File className="w-3 h-3 mr-1" />
                        {atlet._count.files}/5
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {atlet.verified ? (
                        <Badge className="bg-green-600">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Terverifikasi
                        </Badge>
                      ) : (
                        <Badge className="bg-yellow-600">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-3 text-teal-600 hover:bg-teal-50 border-teal-200"
                          onClick={() => handleViewFiles(atlet)}
                          title="Lihat Berkas"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Lihat
                        </Button>
                        {atlet.verified ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-3 text-yellow-600 hover:bg-yellow-50 border-yellow-200"
                            onClick={() => handleUnverify(atlet.id)}
                          >
                            Batalkan
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="h-8 px-3 bg-green-600 hover:bg-green-700"
                            onClick={() => handleVerify(atlet.id)}
                          >
                            <UserCheck className="w-3 h-3 mr-1" />
                            Verifikasi
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Files Dialog */}
      <Dialog open={filesDialogOpen} onOpenChange={setFilesDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Berkas Atlet</DialogTitle>
            <DialogDescription>
              {viewingFiles?.namaLengkap} - {viewingFiles?.cabor.nama}
            </DialogDescription>
          </DialogHeader>

          {atletFiles.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FolderOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">Belum ada berkas yang diupload</p>
              <p className="text-sm mt-2">Berkas akan muncul setelah atlet mengupload dokumen</p>
            </div>
          ) : (
            <div className="space-y-3">
              {atletFiles.map((file) => {
                const fileInfo = getFileTypeInfo(file.fileType)
                const Icon = fileInfo.icon
                return (
                  <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex-shrink-0">
                        <Icon className="w-10 h-10 text-teal-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">{file.fileName}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                          <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">
                            {fileInfo.label}
                          </span>
                          <span>•</span>
                          <span>{formatFileSize(file.fileSize)}</span>
                          <span>•</span>
                          <span>{new Date(file.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-9 px-3"
                        onClick={() => window.open(file.filePath, '_blank')}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Unduh
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-9 px-3 text-red-600 hover:bg-red-50 border-red-200"
                        onClick={() => handleDeleteFile(file.id)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}
