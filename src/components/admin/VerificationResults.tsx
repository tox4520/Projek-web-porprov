'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Medal, 
  Database, 
  UserCheck, 
  CreditCard, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Mail, 
  Eye, 
  RefreshCw,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// Types for API responses
interface VerificationData {
  atletSummary: AtletSummary[]
  caborSummary: CaborSummary[]
  officialSummary: OfficialSummary[]
  pembayaranSummary: PembayaranSummary[]
}

interface AtletSummary {
  kabupaten: string
  cabor: string
  nomorKelas: string
  jumlahAtlet: number
  atlets: AtletDetail[]
}

interface AtletDetail {
  id: string
  namaLengkap: string
  tempatLahir: string
  tanggalLahir: string
  isDuplicate: boolean
}

interface CaborSummary {
  cabor: string
  nomorKelas: string
  jumlahKabupaten: number
  status: 'Dipertandingkan' | 'Tidak Dipertandingkan'
}

interface OfficialSummary {
  kabupaten: string
  jumlahOfficial: number
  detail: OfficialDetail[]
}

interface OfficialDetail {
  status: string
  jumlah: number
}

interface PembayaranSummary {
  id: string
  userId: string
  kabupaten: string
  namaBendahara: string
  buktiPath: string
  tanggal: string
  status: 'Terverifikasi' | 'Pending'
}

export default function VerificationResults() {
  const { toast } = useToast()
  const [data, setData] = useState<VerificationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [sendingEmail, setSendingEmail] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('atlet')

  useEffect(() => {
    fetchVerificationData()
  }, [])

  const fetchVerificationData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/verification-results')
      if (response.ok) {
        const result = await response.json()
        setData(result)
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch verification data')
      }
    } catch (error) {
      console.error('Error fetching verification data:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: error instanceof Error ? error.message : 'Terjadi kesalahan saat mengambil data verifikasi',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSendEmail = async (userId: string, kabupaten: string) => {
    if (!confirm(`Kirim email verifikasi ke ${kabupaten}?`)) return

    setSendingEmail(userId)
    try {
      const response = await fetch('/api/admin/send-verification-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          kabupaten,
          dataTypes: ['Data Atlet', 'Data Cabor', 'Data Official', 'Data Pembayaran']
        })
      })

      const result = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: `Email verifikasi berhasil dikirim ke ${kabupaten}`,
        })
      } else {
        // Show specific error message
        const errorMsg = result.error || 'Gagal mengirim email'
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: errorMsg,
        })
      }
    } catch (error) {
      console.error('Error sending email:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengirim email. Pastikan konfigurasi email sudah diset dengan benar.',
      })
    } finally {
      setSendingEmail(null)
    }
  }

  // Download CSV
  const downloadCSV = () => {
    if (!data) return

    try {
      let csvContent = 'REKAPITULASI VERIFIKASI DATA PORPROV V MALUKU UTARA 2026\n\n'

      // Atlet Summary
      csvContent += 'REKAPAN DATA ATLET\n'
      csvContent += 'No,Kabupaten,Cabor,Nomor/Kelas,Jumlah Atlet\n'
      data.atletSummary.forEach((item, index) => {
        csvContent += `${index + 1},"${item.kabupaten}","${item.cabor}","${item.nomorKelas}",${item.jumlahAtlet}\n`
      })
      csvContent += '\n'

      // Cabor Summary
      csvContent += 'REKAPAN DATA CABOR\n'
      csvContent += 'No,Cabor,Nomor/Kelas,Jumlah Kabupaten,Status\n'
      data.caborSummary.forEach((item, index) => {
        csvContent += `${index + 1},"${item.cabor}","${item.nomorKelas}",${item.jumlahKabupaten},${item.status}\n`
      })
      csvContent += '\n'

      // Official Summary
      csvContent += 'REKAPAN DATA OFFICIAL\n'
      csvContent += 'No,Kabupaten,Jumlah Official,Detail\n'
      data.officialSummary.forEach((item, index) => {
        const detail = item.detail.map(d => `${d.status}: ${d.jumlah}`).join(', ')
        csvContent += `${index + 1},"${item.kabupaten}",${item.jumlahOfficial},"${detail}"\n`
      })
      csvContent += '\n'

      // Pembayaran Summary
      csvContent += 'REKAPAN DATA PEMBAYARAN\n'
      csvContent += 'No,Kabupaten,Nama Bendahara,Tanggal,Status\n'
      data.pembayaranSummary.forEach((item, index) => {
        csvContent += `${index + 1},"${item.kabupaten}","${item.namaBendahara}","${item.tanggal}",${item.status}\n`
      })

      // Add BOM for UTF-8
      const BOM = '\uFEFF'
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `rekap-verifikasi-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: 'Berhasil',
        description: 'File CSV berhasil diunduh',
      })
    } catch (error) {
      console.error('Error generating CSV:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh CSV',
      })
    }
  }

  // Download PDF
  const downloadPDF = () => {
    if (!data) return

    try {
      const doc = new jsPDF()
      let yPos = 20

      // Title
      doc.setFontSize(16)
      doc.text('REKAPITULASI VERIFIKASI DATA', 14, yPos)
      yPos += 10
      doc.setFontSize(12)
      doc.text('PorProv V Maluku Utara 2026', 14, yPos)
      yPos += 10

      // Atlet Summary Table
      if (data.atletSummary.length > 0) {
        doc.setFontSize(14)
        doc.text('1. Rekap Data Atlet', 14, yPos)
        yPos += 10

        const atletTableData = data.atletSummary.map((item, index) => [
          index + 1,
          item.kabupaten,
          item.cabor,
          item.nomorKelas,
          item.jumlahAtlet.toString()
        ])

        autoTable(doc, {
          startY: yPos,
          head: [['No', 'Kabupaten', 'Cabor', 'Nomor/Kelas', 'Jumlah']],
          body: atletTableData,
          theme: 'grid',
          headStyles: { fillColor: [20, 184, 166] }
        })

        yPos = (doc as any).lastAutoTable.finalY + 10
      }

      // Cabor Summary Table
      if (data.caborSummary.length > 0) {
        doc.setFontSize(14)
        doc.text('2. Rekap Data Cabor', 14, yPos)
        yPos += 10

        const caborTableData = data.caborSummary.map((item, index) => [
          index + 1,
          item.cabor,
          item.nomorKelas,
          item.jumlahKabupaten.toString(),
          item.status
        ])

        autoTable(doc, {
          startY: yPos,
          head: [['No', 'Cabor', 'Nomor/Kelas', 'Jml Kabupaten', 'Status']],
          body: caborTableData,
          theme: 'grid',
          headStyles: { fillColor: [20, 184, 166] }
        })

        yPos = (doc as any).lastAutoTable.finalY + 10
      }

      // Official Summary Table
      if (data.officialSummary.length > 0) {
        doc.setFontSize(14)
        doc.text('3. Rekap Data Official', 14, yPos)
        yPos += 10

        const officialTableData = data.officialSummary.map((item, index) => {
          const detail = item.detail.map(d => `${d.status}: ${d.jumlah}`).join(', ')
          return [index + 1, item.kabupaten, item.jumlahOfficial.toString(), detail]
        })

        autoTable(doc, {
          startY: yPos,
          head: [['No', 'Kabupaten', 'Jumlah', 'Detail']],
          body: officialTableData,
          theme: 'grid',
          headStyles: { fillColor: [20, 184, 166] }
        })

        yPos = (doc as any).lastAutoTable.finalY + 10
      }

      // Pembayaran Summary Table
      if (data.pembayaranSummary.length > 0) {
        doc.setFontSize(14)
        doc.text('4. Rekap Data Pembayaran', 14, yPos)
        yPos += 10

        const pembayaranTableData = data.pembayaranSummary.map((item, index) => [
          index + 1,
          item.kabupaten,
          item.namaBendahara,
          item.tanggal,
          item.status
        ])

        autoTable(doc, {
          startY: yPos,
          head: [['No', 'Kabupaten', 'Nama Bendahara', 'Tanggal', 'Status']],
          body: pembayaranTableData,
          theme: 'grid',
          headStyles: { fillColor: [20, 184, 166] }
        })
      }

      doc.save(`rekap-verifikasi-${new Date().toISOString().split('T')[0]}.pdf`)

      toast({
        title: 'Berhasil',
        description: 'File PDF berhasil diunduh',
      })
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh PDF',
      })
    }
  }

  // Download Excel (using CSV with .xlsx extension as fallback if xlsx library not available)
  const downloadExcel = () => {
    if (!data) return

    try {
      const flattenObject = (obj: any, prefix = '') => {
        const flattened: Record<string, any> = {}
        for (const key in obj) {
          const newKey = prefix ? `${prefix}.${key}` : key
          if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
            Object.assign(flattened, flattenObject(obj[key], newKey))
          } else if (Array.isArray(obj[key])) {
            flattened[newKey] = JSON.stringify(obj[key])
          } else {
            flattened[newKey] = obj[key]
          }
        }
        return flattened
      }

      let excelContent = 'REKAPITULASI VERIFIKASI DATA PORPROV V MALUKU UTARA 2026\n\n'

      // Flatten and format all data
      if (data.atletSummary.length > 0) {
        excelContent += 'REKAPAN DATA ATLET\n'
        data.atletSummary.forEach((item, index) => {
          const flattened = flattenObject(item)
          excelContent += `Record ${index + 1}:\n`
          Object.entries(flattened).forEach(([key, value]) => {
            excelContent += `  ${key}: ${value}\n`
          })
          excelContent += '\n'
        })
      }

      if (data.caborSummary.length > 0) {
        excelContent += 'REKAPAN DATA CABOR\n'
        data.caborSummary.forEach((item, index) => {
          const flattened = flattenObject(item)
          excelContent += `Record ${index + 1}:\n`
          Object.entries(flattened).forEach(([key, value]) => {
            excelContent += `  ${key}: ${value}\n`
          })
          excelContent += '\n'
        })
      }

      if (data.officialSummary.length > 0) {
        excelContent += 'REKAPAN DATA OFFICIAL\n'
        data.officialSummary.forEach((item, index) => {
          const flattened = flattenObject(item)
          excelContent += `Record ${index + 1}:\n`
          Object.entries(flattened).forEach(([key, value]) => {
            excelContent += `  ${key}: ${value}\n`
          })
          excelContent += '\n'
        })
      }

      if (data.pembayaranSummary.length > 0) {
        excelContent += 'REKAPAN DATA PEMBAYARAN\n'
        data.pembayaranSummary.forEach((item, index) => {
          const flattened = flattenObject(item)
          excelContent += `Record ${index + 1}:\n`
          Object.entries(flattened).forEach(([key, value]) => {
            excelContent += `  ${key}: ${value}\n`
          })
          excelContent += '\n'
        })
      }

      // Add BOM for UTF-8
      const BOM = '\uFEFF'
      const blob = new Blob([BOM + excelContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `rekap-verifikasi-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: 'Berhasil',
        description: 'File Excel berhasil diunduh (format CSV)',
      })
    } catch (error) {
      console.error('Error generating Excel:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh Excel',
      })
    }
  }

  // Calculate summary statistics
  const getSummary = () => {
    if (!data) return null

    // Check if any data exists
    const hasData = data.atletSummary.length > 0 || 
                     data.caborSummary.length > 0 || 
                     data.officialSummary.length > 0 || 
                     data.pembayaranSummary.length > 0

    if (!hasData) {
      return {
        totalAtlet: 0,
        totalKabupatenAtlet: 0,
        totalCabor: 0,
        caborDipertandingkan: 0,
        totalOfficial: 0,
        totalPembayaran: 0,
        pembayaranTerverifikasi: 0,
      }
    }

    return {
      totalAtlet: data.atletSummary.reduce((acc, item) => acc + item.jumlahAtlet, 0),
      totalKabupatenAtlet: new Set(data.atletSummary.map(item => item.kabupaten)).size,
      totalCabor: data.caborSummary.length,
      caborDipertandingkan: data.caborSummary.filter(item => item.status === 'Dipertandingkan').length,
      totalOfficial: data.officialSummary.reduce((acc, item) => acc + item.jumlahOfficial, 0),
      totalPembayaran: data.pembayaranSummary.length,
      pembayaranTerverifikasi: data.pembayaranSummary.filter(item => item.status === 'Terverifikasi').length,
    }
  }

  const summary = getSummary()

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Hasil Verifikasi Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 flex items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-teal-600" />
            <span>Memuat data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="border-2 border-red-100">
        <CardHeader>
          <CardTitle className="text-2xl text-red-600">Hasil Verifikasi Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-red-600">
            Gagal memuat data verifikasi
          </div>
          <div className="flex justify-center">
            <Button onClick={fetchVerificationData} className="bg-teal-600 hover:bg-teal-700">
              <RefreshCw className="w-4 h-4 mr-2" />
              Coba Lagi
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-teal-600" />
            <div>
              <CardTitle className="text-2xl">Hasil Verifikasi Data</CardTitle>
              <CardDescription>
                Rekapitulasi lengkap data atlet, cabor, official, dan pembayaran
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={downloadPDF}
              variant="outline"
              className="border-red-200 hover:bg-red-50 text-red-600"
            >
              <FileText className="w-4 h-4 mr-2" />
              PDF
            </Button>
            <Button
              onClick={downloadCSV}
              variant="outline"
              className="border-green-200 hover:bg-green-50 text-green-600"
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              CSV
            </Button>
            <Button
              onClick={downloadExcel}
              variant="outline"
              className="border-blue-200 hover:bg-blue-50 text-blue-600"
            >
              <Download className="w-4 h-4 mr-2" />
              Excel
            </Button>
            <Button
              onClick={fetchVerificationData}
              variant="outline"
              className="border-teal-200 hover:bg-teal-50 text-teal-600"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg p-4 text-white text-center">
              <div className="text-3xl font-bold">{summary.totalAtlet}</div>
              <div className="text-sm opacity-90">Total Atlet</div>
              <div className="text-xs opacity-75">{summary.totalKabupatenAtlet} Kabupaten</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg p-4 text-white text-center">
              <div className="text-3xl font-bold">{summary.totalCabor}</div>
              <div className="text-sm opacity-90">Total Cabor</div>
              <div className="text-xs opacity-75">{summary.caborDipertandingkan} Dipertandingkan</div>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg p-4 text-white text-center">
              <div className="text-3xl font-bold">{summary.totalOfficial}</div>
              <div className="text-sm opacity-90">Total Official</div>
              <div className="text-xs opacity-75">Keseluruhan</div>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg p-4 text-white text-center">
              <div className="text-3xl font-bold">{summary.pembayaranTerverifikasi}</div>
              <div className="text-sm opacity-90">Pembayaran Verified</div>
              <div className="text-xs opacity-75">{summary.totalPembayaran} Total</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-gray-200">
            <TabsTrigger value="atlet" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Medal className="w-4 h-4 mr-2" />
              Data Atlet
            </TabsTrigger>
            <TabsTrigger value="cabor" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Database className="w-4 h-4 mr-2" />
              Data Cabor
            </TabsTrigger>
            <TabsTrigger value="official" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <UserCheck className="w-4 h-4 mr-2" />
              Data Official
            </TabsTrigger>
            <TabsTrigger value="pembayaran" className="data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <CreditCard className="w-4 h-4 mr-2" />
              Data Pembayaran
            </TabsTrigger>
          </TabsList>

          {/* Data Atlet Tab */}
          <TabsContent value="atlet" className="mt-4">
            <Card className="border-2 border-teal-100">
              <CardHeader>
                <CardTitle>Rekap Data Atlet</CardTitle>
                <CardDescription>
                  Agregasi data atlet perkabupaten/percabor/pernomor-kelas dengan deteksi duplikat
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader className="bg-teal-50 sticky top-0">
                      <TableRow>
                        <TableHead className="font-bold">No</TableHead>
                        <TableHead className="font-bold">Kabupaten</TableHead>
                        <TableHead className="font-bold">Cabor</TableHead>
                        <TableHead className="font-bold">Nomor/Kelas</TableHead>
                        <TableHead className="font-bold">Jumlah Atlet</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.atletSummary.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2 text-gray-500">
                              <Medal className="w-12 h-12 opacity-30" />
                              <p>Belum ada data atlet yang terverifikasi</p>
                              <p className="text-sm">Silakan verifikasi data atlet terlebih dahulu</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        data.atletSummary.map((item, index) => (
                          <TableRow key={`${item.kabupaten}-${item.cabor}-${item.nomorKelas}-${index}`} className="hover:bg-teal-50/50">
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{item.kabupaten}</TableCell>
                            <TableCell>{item.cabor}</TableCell>
                            <TableCell>{item.nomorKelas}</TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <span className="font-bold">{item.jumlahAtlet} atlet</span>
                                {item.atlets.some(a => a.isDuplicate) && (
                                  <Badge className="bg-red-600 text-xs w-fit">
                                    <AlertTriangle className="w-3 h-3 mr-1" />
                                    Ada Duplikat
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Duplicate Athletes List */}
                {data.atletSummary.some(item => item.atlets.some(a => a.isDuplicate)) && (
                  <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                    <h4 className="font-bold text-red-700 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Daftar Atlet Duplikat
                    </h4>
                    <div className="space-y-2">
                      {data.atletSummary.flatMap((item, idx) => 
                        item.atlets.filter(a => a.isDuplicate).map(atlet => (
                          <div 
                            key={atlet.id} 
                            className="bg-red-200 text-red-700 font-bold p-2 rounded flex items-center justify-between"
                          >
                            <span>{atlet.namaLengkap} - {atlet.tempatLahir}, {atlet.tanggalLahir}</span>
                            <span className="text-xs font-normal bg-red-300 px-2 py-1 rounded">
                              {item.kabupaten} - {item.cabor}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Cabor Tab */}
          <TabsContent value="cabor" className="mt-4">
            <Card className="border-2 border-teal-100">
              <CardHeader>
                <CardTitle>Rekap Data Cabor</CardTitle>
                <CardDescription>
                  Status pertandingan berdasarkan jumlah kabupaten/kota (min. 4 kabupaten)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader className="bg-teal-50 sticky top-0">
                      <TableRow>
                        <TableHead className="font-bold">No</TableHead>
                        <TableHead className="font-bold">Cabor</TableHead>
                        <TableHead className="font-bold">Nomor/Kelas</TableHead>
                        <TableHead className="font-bold text-center">Jumlah Kabupaten</TableHead>
                        <TableHead className="font-bold text-center">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.caborSummary.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2 text-gray-500">
                              <Database className="w-12 h-12 opacity-30" />
                              <p>Belum ada data cabor yang terverifikasi</p>
                              <p className="text-sm">Silakan verifikasi data cabor kabupaten terlebih dahulu</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        data.caborSummary.map((item, index) => (
                          <TableRow key={`${item.cabor}-${item.nomorKelas}`} className="hover:bg-teal-50/50">
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{item.cabor}</TableCell>
                            <TableCell>{item.nomorKelas}</TableCell>
                            <TableCell className="text-center font-bold">{item.jumlahKabupaten}</TableCell>
                            <TableCell className="text-center">
                              {item.status === 'Dipertandingkan' ? (
                                <Badge className="bg-green-600">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Dipertandingkan
                                </Badge>
                              ) : (
                                <Badge className="bg-red-600">
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Tidak Dipertandingkan
                                </Badge>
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
          </TabsContent>

          {/* Data Official Tab */}
          <TabsContent value="official" className="mt-4">
            <Card className="border-2 border-teal-100">
              <CardHeader>
                <CardTitle>Rekap Data Official</CardTitle>
                <CardDescription>
                  Ringkasan data official per kabupaten/kota dengan breakdown per status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader className="bg-teal-50 sticky top-0">
                      <TableRow>
                        <TableHead className="font-bold">No</TableHead>
                        <TableHead className="font-bold">Kabupaten</TableHead>
                        <TableHead className="font-bold">Jumlah Official</TableHead>
                        <TableHead className="font-bold">Detail</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.officialSummary.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2 text-gray-500">
                              <UserCheck className="w-12 h-12 opacity-30" />
                              <p>Belum ada data official yang terverifikasi</p>
                              <p className="text-sm">Silakan verifikasi data official terlebih dahulu</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        data.officialSummary.map((item, index) => (
                          <TableRow key={item.kabupaten} className="hover:bg-teal-50/50">
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{item.kabupaten}</TableCell>
                            <TableCell className="font-bold text-teal-600">{item.jumlahOfficial}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-2">
                                {item.detail.map((detail, dIdx) => (
                                  <Badge key={dIdx} variant="outline" className="border-teal-300">
                                    {detail.status}: {detail.jumlah}
                                  </Badge>
                                ))}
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
          </TabsContent>

          {/* Data Pembayaran Tab */}
          <TabsContent value="pembayaran" className="mt-4">
            <Card className="border-2 border-teal-100">
              <CardHeader>
                <CardTitle>Rekap Data Pembayaran</CardTitle>
                <CardDescription>
                  Status pembayaran dan bukti transfer per kabupaten/kota
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader className="bg-teal-50 sticky top-0">
                      <TableRow>
                        <TableHead className="font-bold">No</TableHead>
                        <TableHead className="font-bold">Kabupaten</TableHead>
                        <TableHead className="font-bold">Nama Bendahara</TableHead>
                        <TableHead className="font-bold text-center">Bukti</TableHead>
                        <TableHead className="font-bold">Tanggal</TableHead>
                        <TableHead className="font-bold text-center">Status</TableHead>
                        <TableHead className="font-bold text-center">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.pembayaranSummary.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2 text-gray-500">
                              <CreditCard className="w-12 h-12 opacity-30" />
                              <p>Belum ada data pembayaran</p>
                              <p className="text-sm">Data pembayaran akan muncul setelah diinput oleh kabupaten/kota</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        data.pembayaranSummary.map((item, index) => (
                          <TableRow key={item.id} className="hover:bg-teal-50/50">
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{item.kabupaten}</TableCell>
                            <TableCell>{item.namaBendahara}</TableCell>
                            <TableCell className="text-center">
                              {item.buktiPath ? (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                                  onClick={() => setImagePreview(item.buktiPath)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              ) : (
                                <span className="text-gray-400 text-sm">Tidak ada</span>
                              )}
                            </TableCell>
                            <TableCell>{item.tanggal}</TableCell>
                            <TableCell className="text-center">
                              {item.status === 'Terverifikasi' ? (
                                <Badge className="bg-green-600">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Terverifikasi
                                </Badge>
                              ) : (
                                <Badge className="bg-yellow-600">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Pending
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                size="sm"
                                className="bg-teal-600 hover:bg-teal-700"
                                onClick={() => handleSendEmail(item.userId, item.kabupaten)}
                                disabled={sendingEmail === item.userId}
                              >
                                {sendingEmail === item.userId ? (
                                  <>
                                    <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
                                    Mengirim...
                                  </>
                                ) : (
                                  <>
                                    <Mail className="w-3 h-3 mr-2" />
                                    Kirim Email
                                  </>
                                )}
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
          </TabsContent>
        </Tabs>

        {/* Image Preview Dialog */}
        <Dialog open={!!imagePreview} onOpenChange={() => setImagePreview(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Preview Bukti Pembayaran</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center items-center bg-gray-100 rounded-lg p-4">
              {imagePreview && (
                <img 
                  src={imagePreview} 
                  alt="Bukti Pembayaran" 
                  className="max-w-full max-h-[70vh] object-contain"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
