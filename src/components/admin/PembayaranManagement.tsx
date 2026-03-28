'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CreditCard, CheckCircle2, Clock, Eye, Download, FileSpreadsheet } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PembayaranWithDetails {
  id: string
  namaBendahara: string
  buktiPath: string
  verified: boolean
  catatan?: string
  createdAt: string
  user: {
    kabupaten: string
  }
}

export default function PembayaranManagement() {
  const { toast } = useToast()
  const [pembayarans, setPembayarans] = useState<PembayaranWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPembayarans()
  }, [])

  const fetchPembayarans = async () => {
    try {
      const response = await fetch('/api/admin/pembayaran')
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

  const handleVerify = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/pembayaran/${id}/verify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Data pembayaran berhasil diverifikasi',
        })
        fetchPembayarans()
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
      const response = await fetch(`/api/admin/pembayaran/${id}/unverify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Verifikasi berhasil dibatalkan',
        })
        fetchPembayarans()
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
    const totalByKabupaten = pembayarans.reduce((acc, pembayaran) => {
      const kab = pembayaran.user.kabupaten
      acc[kab] = (acc[kab] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const totalVerified = pembayarans.filter(p => p.verified).length
    const totalPending = pembayarans.filter(p => !p.verified).length
    const totalFiles = pembayarans.length // Setiap pembayaran punya 1 file bukti

    // Create CSV content
    const csvRows = [
      ['REKAPITULASI DATA PEMBAYARAN PORPROV V MALUKU UTARA 2026'],
      [''],
      ['Ringkasan Statistik'],
      ['Total Pembayaran:', pembayarans.length],
      ['Total Kabupaten/Kota:', Object.keys(totalByKabupaten).length],
      ['Total Terverifikasi:', totalVerified],
      ['Total Pending:', totalPending],
      ['Total File Bukti:', totalFiles],
      [''],
      ['Jumlah Pembayaran Per Kabupaten/Kota'],
      ['No', 'Kabupaten/Kota', 'Jumlah Pembayaran', 'Terverifikasi', 'Pending'],
      ...Object.entries(totalByKabupaten).map(([kab, count], index) => [
        index + 1,
        kab,
        count,
        pembayarans.filter(p => p.user.kabupaten === kab && p.verified).length,
        pembayarans.filter(p => p.user.kabupaten === kab && !p.verified).length,
      ]),
      [''],
      ['Detail Data Pembayaran'],
      ['No', 'Kabupaten/Kota', 'Nama Bendahara', 'Tanggal Input', 'Bukti Pembayaran', 'Status Verifikasi', 'Catatan'],
      ...pembayarans.map((pembayaran, index) => [
        index + 1,
        pembayaran.user.kabupaten,
        pembayaran.namaBendahara,
        new Date(pembayaran.createdAt).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        pembayaran.buktiPath ? 'Ada' : 'Tidak Ada',
        pembayaran.verified ? 'Terverifikasi' : 'Pending',
        pembayaran.catatan || '-',
      ]),
    ]

    // Convert to CSV string
    const csvContent = csvRows.map(row => row.join(',')).join('\n')

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `rekap-data-pembayaran-porprov2026-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Berhasil',
      description: 'File CSV berhasil diunduh',
    })
  }

  // Calculate summary statistics
  const summary = {
    total: pembayarans.length,
    totalKabupaten: new Set(pembayarans.map(p => p.user.kabupaten)).size,
    verified: pembayarans.filter(p => p.verified).length,
    pending: pembayarans.filter(p => !p.verified).length,
    totalFiles: pembayarans.filter(p => p.buktiPath).length,
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Rekap Data Pembayaran</CardTitle>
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
            <CreditCard className="w-8 h-8 text-teal-600" />
            <div>
              <CardTitle className="text-2xl">Rekap Data Pembayaran</CardTitle>
              <CardDescription>
                Rekapitulasi data pembayaran dari seluruh kabupaten/kota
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.total}</div>
            <div className="text-sm opacity-90">Total Pembayaran</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg p-4 text-white text-center">
            <div className="text-3xl font-bold">{summary.totalKabupaten}</div>
            <div className="text-sm opacity-90">Kabupaten/Kota</div>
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
            <div className="text-3xl font-bold">{summary.totalFiles}</div>
            <div className="text-sm opacity-90">File Bukti</div>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Kabupaten/Kota</TableHead>
                <TableHead className="font-bold">Nama Bendahara</TableHead>
                <TableHead className="font-bold">Tanggal Input</TableHead>
                <TableHead className="font-bold text-center">Bukti Pembayaran</TableHead>
                <TableHead className="font-bold text-center">Status Verifikasi</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pembayarans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Belum ada data pembayaran
                  </TableCell>
                </TableRow>
              ) : (
                pembayarans.map((pembayaran, index) => (
                  <TableRow key={pembayaran.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{pembayaran.user.kabupaten}</TableCell>
                    <TableCell>{pembayaran.namaBendahara}</TableCell>
                    <TableCell>
                      {new Date(pembayaran.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                        onClick={() => window.open(pembayaran.buktiPath, '_blank')}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                    <TableCell className="text-center">
                      {pembayaran.verified ? (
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
                      {pembayaran.verified ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-yellow-600 hover:bg-yellow-50"
                          onClick={() => handleUnverify(pembayaran.id)}
                        >
                          Batalkan
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleVerify(pembayaran.id)}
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
