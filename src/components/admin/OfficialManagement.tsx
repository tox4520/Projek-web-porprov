'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, CheckCircle2, Clock, Eye, Download, FileSpreadsheet } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface OfficialWithDetails {
  id: string
  status: string
  namaLengkap: string
  fotoPath?: string
  piagamPath?: string
  verified: boolean
  cabor?: {
    nama: string
  }
  user: {
    kabupaten: string
  }
}

const STATUS_LABELS: Record<string, string> = {
  pimpinan_kontingen: 'Pimpinan Kontingen',
  staf_kontingen: 'Staf Kontingen',
  manager: 'Manager',
  pelatih: 'Pelatih',
  asisten_pelatih: 'Asisten Pelatih',
  pendamping_wanita: 'Pendamping Wanita',
  fisioterapi: 'Fisioterapi',
  tim_medis: 'Tim Medis',
}

export default function OfficialManagement() {
  const { toast } = useToast()
  const [officials, setOfficials] = useState<OfficialWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOfficials()
  }, [])

  const fetchOfficials = async () => {
    try {
      const response = await fetch('/api/admin/official')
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

  const handleVerify = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/official/${id}/verify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Data official berhasil diverifikasi',
        })
        fetchOfficials()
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
      const response = await fetch(`/api/admin/official/${id}/unverify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Verifikasi berhasil dibatalkan',
        })
        fetchOfficials()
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

  const handleDownloadCSV = () => {
    // Calculate summaries
    const totalByKabupaten = officials.reduce((acc, official) => {
      const kab = official.user.kabupaten
      acc[kab] = (acc[kab] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const totalByCabor = officials.reduce((acc, official) => {
      const cabor = official.cabor?.nama || 'Tanpa Cabor'
      acc[cabor] = (acc[cabor] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const photosByKabupaten = officials.reduce((acc, official) => {
      const kab = official.user.kabupaten
      if (official.fotoPath) {
        acc[kab] = (acc[kab] || 0) + 1
      }
      return acc
    }, {} as Record<string, number>)

    const piagamsByKabupaten = officials.reduce((acc, official) => {
      const kab = official.user.kabupaten
      if (official.piagamPath) {
        acc[kab] = (acc[kab] || 0) + 1
      }
      return acc
    }, {} as Record<string, number>)

    const totalByStatus = officials.reduce((acc, official) => {
      const status = STATUS_LABELS[official.status]
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Create CSV content
    const csvRows = [
      ['REKAPITULASI DATA OFFICIAL PORPROV V MALUKU UTARA 2026'],
      [''],
      ['Ringkasan Statistik'],
      ['Total Official:', officials.length],
      ['Total Kabupaten/Kota:', Object.keys(totalByKabupaten).length],
      [''],
      ['Jumlah Per Kabupaten/Kota'],
      ['No', 'Kabupaten/Kota', 'Jumlah Official', 'Jumlah Foto', 'Jumlah Piagam'],
      ...Object.entries(totalByKabupaten).map(([kab, count], index) => [
        index + 1,
        kab,
        count,
        photosByKabupaten[kab] || 0,
        piagamsByKabupaten[kab] || 0,
      ]),
      [''],
      ['Jumlah Per Cabang Olahraga'],
      ['No', 'Cabang Olahraga', 'Jumlah Official'],
      ...Object.entries(totalByCabor).map(([cabor, count], index) => [
        index + 1,
        cabor,
        count,
      ]),
      [''],
      ['Jumlah Per Status'],
      ['No', 'Status', 'Jumlah'],
      ...Object.entries(totalByStatus).map(([status, count], index) => [
        index + 1,
        status,
        count,
      ]),
      [''],
      ['Detail Data Official'],
      ['No', 'Kabupaten/Kota', 'Nama Lengkap', 'Status', 'Cabang Olahraga', 'Foto', 'Piagam', 'Status Verifikasi'],
      ...officials.map((official, index) => [
        index + 1,
        official.user.kabupaten,
        official.namaLengkap,
        STATUS_LABELS[official.status],
        official.cabor?.nama || '-',
        official.fotoPath ? 'Ada' : 'Tidak Ada',
        official.piagamPath ? 'Ada' : 'Tidak Ada',
        official.verified ? 'Terverifikasi' : 'Pending',
      ]),
    ]

    // Convert to CSV string
    const csvContent = csvRows.map(row => row.join(',')).join('\n')

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `rekap-data-official-porprov2026-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Berhasil',
      description: 'File CSV berhasil diunduh',
    })
  }

  const getStatusLabel = (status: string) => {
    return STATUS_LABELS[status] || status
  }

  // Calculate summary statistics
  const summary = {
    total: officials.length,
    totalKabupaten: new Set(officials.map(o => o.user.kabupaten)).size,
    totalCabor: new Set(officials.map(o => o.cabor?.nama).filter(Boolean)).size,
    verified: officials.filter(o => o.verified).length,
    pending: officials.filter(o => !o.verified).length,
    totalPhotos: officials.filter(o => o.fotoPath).length,
    totalPiagam: officials.filter(o => o.piagamPath).length,
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Rekap Data Official</CardTitle>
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
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-teal-600" />
            <div>
              <CardTitle className="text-2xl">Rekap Data Official</CardTitle>
              <CardDescription>
                Rekapitulasi data official dari seluruh kabupaten/kota
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={handleDownloadCSV}
            variant="outline"
            className="border-teal-200 hover:bg-teal-50"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Download CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
          <div className="bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.total}</div>
            <div className="text-sm opacity-90">Total Official</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.totalKabupaten}</div>
            <div className="text-sm opacity-90">Kabupaten/Kota</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.totalCabor}</div>
            <div className="text-sm opacity-90">Cabang Olahraga</div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.verified}</div>
            <div className="text-sm opacity-90">Terverifikasi</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.pending}</div>
            <div className="text-sm opacity-90">Pending</div>
          </div>
          <div className="bg-gradient-to-br from-cyan-600 to-teal-600 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.totalPhotos}</div>
            <div className="text-sm opacity-90">Total Foto</div>
          </div>
          <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.totalPiagam}</div>
            <div className="text-sm opacity-90">Total Piagam</div>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Kabupaten/Kota</TableHead>
                <TableHead className="font-bold">Nama Lengkap</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold text-center">Foto</TableHead>
                <TableHead className="font-bold text-center">Piagam</TableHead>
                <TableHead className="font-bold text-center">Status Verifikasi</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {officials.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    Belum ada data official
                  </TableCell>
                </TableRow>
              ) : (
                officials.map((official, index) => (
                  <TableRow key={official.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{official.user.kabupaten}</TableCell>
                    <TableCell>{official.namaLengkap}</TableCell>
                    <TableCell>{getStatusLabel(official.status)}</TableCell>
                    <TableCell>{official.cabor?.nama || '-'}</TableCell>
                    <TableCell className="text-center">
                      {official.fotoPath ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                          onClick={() => window.open(official.fotoPath, '_blank')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {official.piagamPath ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                          onClick={() => window.open(official.piagamPath, '_blank')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {official.verified ? (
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
                      {official.verified ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-yellow-600 hover:bg-yellow-50"
                          onClick={() => handleUnverify(official.id)}
                        >
                          Batalkan
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleVerify(official.id)}
                        >
                          Verifikasi
                        </Button>
                      )}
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
