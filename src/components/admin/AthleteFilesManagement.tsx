'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FolderOpen, Download, Trash2, Search, File, Image as ImageIcon, FileText } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface AthleteFile {
  id: string
  fileName: string
  fileType: string
  filePath: string
  fileSize: number | null
  createdAt: string
  atlet: {
    id: string
    namaLengkap: string
    jenisKelamin: string
    cabor: {
      nama: string
      nomorKelas: string
    }
    user: {
      kabupaten: string
    }
  }
}

export default function AthleteFilesManagement() {
  const { toast } = useToast()
  const [files, setFiles] = useState<AthleteFile[]>([])
  const [loading, setLoading] = useState(true)
  const [filterKabupaten, setFilterKabupaten] = useState('')
  const [filterCabor, setFilterCabor] = useState('')
  const [filterFileType, setFilterFileType] = useState('')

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

  const FILE_TYPES = [
    { value: '', label: 'Semua Tipe' },
    { value: 'foto', label: 'Foto' },
    { value: 'ktp', label: 'KTP' },
    { value: 'kk', label: 'Kartu Keluarga' },
    { value: 'akta', label: 'Akta Kelahiran' },
    { value: 'surat_mutasi', label: 'Surat Mutasi' },
  ]

  useEffect(() => {
    fetchFiles()
  }, [])

  const fetchFiles = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/athlete-files')
      if (response.ok) {
        const data = await response.json()
        setFiles(data)
      }
    } catch (error) {
      console.error('Error fetching files:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string, fileName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus file "${fileName}"?`)) return
    
    try {
      const response = await fetch(`/api/admin/athlete-files/${id}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'File berhasil dihapus',
        })
        fetchFiles()
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menghapus file',
      })
    }
  }

  const handleDownloadFile = (filePath: string, fileName: string) => {
    const link = document.createElement('a')
    link.href = filePath
    link.download = fileName
    link.click()
    toast({
      title: 'Mengunduh',
      description: `File ${fileName} sedang diunduh`,
    })
  }

  const handleDownloadFolder = () => {
    toast({
      title: 'Fitur Download Folder',
      description: 'Download ZIP per folder akan diimplementasikan dengan backend ZIP library',
    })
  }

  const getFileIcon = (fileType: string) => {
    if (fileType === 'foto') return <ImageIcon className="w-5 h-5 text-blue-600" />
    if (fileType === 'ktp' || fileType === 'kk' || fileType === 'akta' || fileType === 'surat_mutasi') {
      return <FileText className="w-5 h-5 text-green-600" />
    }
    return <File className="w-5 h-5 text-gray-600" />
  }

  const getFileTypeLabel = (fileType: string) => {
    const labels: Record<string, string> = {
      foto: 'Foto',
      ktp: 'KTP',
      kk: 'Kartu Keluarga',
      akta: 'Akta Kelahiran',
      surat_mutasi: 'Surat Mutasi',
    }
    return labels[fileType] || fileType
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '-'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const filteredFiles = files.filter(file => {
    if (filterKabupaten && file.atlet.user.kabupaten !== filterKabupaten) return false
    if (filterCabor && file.atlet.cabor.nama !== filterCabor) return false
    if (filterFileType && file.fileType !== filterFileType) return false
    return true
  })

  const groupedFiles = filteredFiles.reduce((acc, file) => {
    const folder = `${file.atlet.user.kabupaten}/${file.atlet.cabor.nama}/${file.atlet.namaLengkap}`
    if (!acc[folder]) {
      acc[folder] = []
    }
    acc[folder].push(file)
    return acc
  }, {} as Record<string, AthleteFile[]>)

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Data Upload Atlet</CardTitle>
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
            <CardTitle className="text-2xl">Data Upload Atlet</CardTitle>
            <CardDescription>
              Kelola file upload atlet per folder (per atlet, cabor, kabupaten/kota)
            </CardDescription>
          </div>
          <Button
            onClick={handleDownloadFolder}
            variant="outline"
            className="border-teal-200 hover:bg-teal-50"
          >
            <FolderOpen className="w-4 h-4 mr-2" />
            Download Per Folder (ZIP)
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="search">Cari Nama Atlet</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="search"
                placeholder="Cari nama atlet..."
                className="pl-10"
              />
            </div>
          </div>

          <div className="min-w-[200px]">
            <Label htmlFor="filterKabupaten">Kabupaten/Kota</Label>
            <Select value={filterKabupaten} onValueChange={setFilterKabupaten}>
              <SelectTrigger id="filterKabupaten">
                <SelectValue placeholder="Semua" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Semua</SelectItem>
                {KABUPATEN_LIST.map((kab) => (
                  <SelectItem key={kab} value={kab}>{kab}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-[200px]">
            <Label htmlFor="filterCabor">Cabor</Label>
            <Select value={filterCabor} onValueChange={setFilterCabor}>
              <SelectTrigger id="filterCabor">
                <SelectValue placeholder="Semua" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Semua</SelectItem>
                <SelectItem value="Atletik">Atletik</SelectItem>
                <SelectItem value="Renang">Renang</SelectItem>
                <SelectItem value="Sepak Bola">Sepak Bola</SelectItem>
                <SelectItem value="Bola Voli">Bola Voli</SelectItem>
                <SelectItem value="Bola Basket">Bola Basket</SelectItem>
                <SelectItem value="Badminton">Badminton</SelectItem>
                <SelectItem value="Tenis Meja">Tenis Meja</SelectItem>
                <SelectItem value="Pencak Silat">Pencak Silat</SelectItem>
                <SelectItem value="Karate">Karate</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-[150px]">
            <Label htmlFor="filterFileType">Tipe File</Label>
            <Select value={filterFileType} onValueChange={setFilterFileType}>
              <SelectTrigger id="filterFileType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FILE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Files Table */}
        {Object.keys(groupedFiles).length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FolderOpen className="w-16 h-16 mx-auto mb-4 text-teal-300" />
            <p className="text-lg">Belum ada file upload atlet</p>
            <p className="text-sm mt-2">File akan muncul setelah atlet mengupload dokumen</p>
          </div>
        ) : (
          Object.entries(groupedFiles).map(([folder, folderFiles]) => (
            <div key={folder} className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-teal-600" />
                  <span className="font-semibold text-teal-700">{folder}</span>
                  <span className="text-sm text-gray-500">({folderFiles.length} file)</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-teal-200 hover:bg-teal-50 text-xs"
                  onClick={() => toast({ title: 'Info', description: `Download folder: ${folder}` })}
                >
                  <Download className="w-3 h-3 mr-1" />
                  Download ZIP
                </Button>
              </div>
              
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="font-bold text-sm">File</TableHead>
                      <TableHead className="font-bold text-sm">Tipe</TableHead>
                      <TableHead className="font-bold text-sm">Ukuran</TableHead>
                      <TableHead className="font-bold text-sm">Tanggal Upload</TableHead>
                      <TableHead className="font-bold text-center text-sm">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {folderFiles.map((file) => (
                      <TableRow key={file.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getFileIcon(file.fileType)}
                            <span className="text-sm">{file.fileName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                            {getFileTypeLabel(file.fileType)}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {formatFileSize(file.fileSize)}
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {new Date(file.createdAt).toLocaleDateString('id-ID')}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-cyan-600 hover:bg-cyan-50"
                              onClick={() => handleDownloadFile(file.filePath, file.fileName)}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                              onClick={() => handleDelete(file.id, file.fileName)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ))
        )}

        {/* Summary */}
        <div className="mt-6 pt-6 border-t">
          <div className="grid grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-teal-600">{files.length}</div>
              <div className="text-sm text-gray-600">Total File</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {files.filter(f => f.fileType === 'foto').length}
              </div>
              <div className="text-sm text-gray-600">Foto</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {files.filter(f => f.fileType === 'ktp').length}
              </div>
              <div className="text-sm text-gray-600">KTP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {files.filter(f => f.fileType === 'kk').length}
              </div>
              <div className="text-sm text-gray-600">KK</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {files.filter(f => ['akta', 'surat_mutasi'].includes(f.fileType)).length}
              </div>
              <div className="text-sm text-gray-600">Lainnya</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
