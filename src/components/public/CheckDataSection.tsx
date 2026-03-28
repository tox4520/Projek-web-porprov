'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { ListChecks, RefreshCw, CheckCircle2, FileText, Medal, UserCheck, CreditCard, Download, FileDown, ShieldCheck } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/lib/store/authStore'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface CaborRegistration {
  id: string
  cabor: {
    nama: string
    nomorKelas: string
  }
  putra: boolean
  putri: boolean
  verified: boolean
  createdAt: string
}

interface Athlete {
  id: string
  namaLengkap: string
  tempatLahir: string
  tanggalLahir: string
  pendidikan: string
  jenisKelamin: string
  cabor: {
    nama: string
    nomorKelas: string
  }
  verified: boolean
  createdAt: string
}

interface Official {
  id: string
  status: string
  namaLengkap: string
  cabor?: {
    nama: string
  }
  verified: boolean
  createdAt: string
}

interface Pembayaran {
  id: string
  namaBendahara: string
  buktiPath: string
  verified: boolean
  catatan?: string
  createdAt: string
}

export default function CheckDataSection() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [caborRegistrations, setCaborRegistrations] = useState<CaborRegistration[]>([])
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [officials, setOfficials] = useState<Official[]>([])
  const [pembayarans, setPembayarans] = useState<Pembayaran[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'cabor' | 'atlet' | 'official' | 'pembayaran' | 'all'>('all')

  useEffect(() => {
    fetchData()
  }, [user?.id])

  const fetchData = async () => {
    if (!user?.id) return

    setLoading(true)
    try {
      const [caborRes, atletRes, officialRes, pembayaranRes] = await Promise.all([
        fetch(`/api/cabor-kabupaten?userId=${user.id}`),
        fetch(`/api/atlet?userId=${user.id}`),
        fetch(`/api/official?userId=${user.id}`),
        fetch(`/api/pembayaran?userId=${user.id}`),
      ])

      if (caborRes.ok) {
        const caborData = await caborRes.json()
        // Filter hanya yang verified
        setCaborRegistrations(caborData.filter((c: CaborRegistration) => c.verified))
      }

      if (atletRes.ok) {
        const atletData = await atletRes.json()
        // Filter hanya yang verified
        setAthletes(atletData.filter((a: Athlete) => a.verified))
      }

      if (officialRes.ok) {
        const officialData = await officialRes.json()
        // Filter hanya yang verified
        setOfficials(officialData.filter((o: Official) => o.verified))
      }

      if (pembayaranRes.ok) {
        const pembayaranData = await pembayaranRes.json()
        // Filter hanya yang verified
        setPembayarans(pembayaranData.filter((p: Pembayaran) => p.verified))
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Gagal memuat data',
      })
    } finally {
      setLoading(false)
    }
  }

  const generatePDF = async (tab: string) => {
    if (!user?.kabupaten) return

    setDownloading(tab)
    try {
      const doc = new jsPDF()
      const kabupatenName = user.kabupaten
      const today = new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })

      // Header
      doc.setFontSize(20)
      doc.setFont('helvetica', 'bold')
      doc.text('REKAP DATA VERIFIKASI', 105, 20, { align: 'center' })

      doc.setFontSize(14)
      doc.setFont('helvetica', 'normal')
      doc.text(`Kabupaten/Kota: ${kabupatenName}`, 105, 30, { align: 'center' })
      doc.text(`Tanggal: ${today}`, 105, 37, { align: 'center' })

      let startY = 50

      // Data Cabor
      if (tab === 'all' || tab === 'cabor') {
        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.text('1. DATA CABANG OLAHRAGA', 14, startY)
        startY += 10

        if (caborRegistrations.length > 0) {
          const caborData = caborRegistrations.map((c, idx) => ({
            No: idx + 1,
            'Cabang Olahraga': c.cabor.nama,
            'Nomor/Kelas': c.cabor.nomorKelas,
            Putra: c.putra ? 'Ya' : 'Tidak',
            Putri: c.putri ? 'Ya' : 'Tidak',
            'Status Verifikasi': 'Terverifikasi',
          }))

          autoTable(doc, {
            startY,
            head: [['No', 'Cabang Olahraga', 'Nomor/Kelas', 'Putra', 'Putri', 'Status Verifikasi']],
            body: caborData.map(row => Object.values(row)),
            theme: 'grid',
            headStyles: { fillColor: [20, 184, 166] },
          })

          startY = (doc as any).lastAutoTable.finalY + 10
        } else {
          doc.setFontSize(10)
          doc.text('Belum ada data cabor yang terverifikasi', 14, startY)
          startY += 10
        }
      }

      // Data Atlet
      if (tab === 'all' || tab === 'atlet') {
        doc.addPage()
        startY = 20

        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.text('2. DATA ATLET', 14, startY)
        startY += 10

        if (athletes.length > 0) {
          const atletData = athletes.map((a, idx) => ({
            No: idx + 1,
            'Nama Lengkap': a.namaLengkap,
            'Cabang Olahraga': a.cabor.nama,
            'Nomor/Kelas': a.cabor.nomorKelas,
            'Tempat Lahir': a.tempatLahir,
            'Tanggal Lahir': a.tanggalLahir,
            'Pendidikan': a.pendidikan,
            'Jenis Kelamin': a.jenisKelamin,
            'Status Verifikasi': 'Terverifikasi',
          }))

          autoTable(doc, {
            startY,
            head: [['No', 'Nama Lengkap', 'Cabang Olahraga', 'Nomor/Kelas', 'Tempat Lahir', 'Tanggal Lahir', 'Pendidikan', 'Jenis Kelamin', 'Status Verifikasi']],
            body: atletData.map(row => Object.values(row)),
            theme: 'grid',
            headStyles: { fillColor: [20, 184, 166] },
            styles: { fontSize: 8 },
          })

          startY = (doc as any).lastAutoTable.finalY + 10
        } else {
          doc.setFontSize(10)
          doc.text('Belum ada data atlet yang terverifikasi', 14, startY)
          startY += 10
        }
      }

      // Data Official
      if (tab === 'all' || tab === 'official') {
        doc.addPage()
        startY = 20

        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.text('3. DATA OFFICIAL', 14, startY)
        startY += 10

        if (officials.length > 0) {
          const officialData = officials.map((o, idx) => ({
            No: idx + 1,
            'Nama Lengkap': o.namaLengkap,
            Status: o.status.replace(/_/g, ' ').toUpperCase(),
            Cabor: o.cabor?.nama || '-',
            'Status Verifikasi': 'Terverifikasi',
          }))

          autoTable(doc, {
            startY,
            head: [['No', 'Nama Lengkap', 'Status', 'Cabang Olahraga', 'Status Verifikasi']],
            body: officialData.map(row => Object.values(row)),
            theme: 'grid',
            headStyles: { fillColor: [20, 184, 166] },
          })

          startY = (doc as any).lastAutoTable.finalY + 10
        } else {
          doc.setFontSize(10)
          doc.text('Belum ada data official yang terverifikasi', 14, startY)
          startY += 10
        }
      }

      // Data Pembayaran
      if (tab === 'all' || tab === 'pembayaran') {
        doc.addPage()
        startY = 20

        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.text('4. DATA PEMBAYARAN', 14, startY)
        startY += 10

        if (pembayarans.length > 0) {
          const pembayaranData = pembayarans.map((p, idx) => ({
            No: idx + 1,
            'Nama Bendahara': p.namaBendahara,
            'Tanggal Input': new Date(p.createdAt).toLocaleDateString('id-ID'),
            'Catatan': p.catatan || '-',
            'Status Verifikasi': 'Terverifikasi',
          }))

          autoTable(doc, {
            startY,
            head: [['No', 'Nama Bendahara', 'Tanggal Input', 'Catatan', 'Status Verifikasi']],
            body: pembayaranData.map(row => Object.values(row)),
            theme: 'grid',
            headStyles: { fillColor: [20, 184, 166] },
          })
        } else {
          doc.setFontSize(10)
          doc.text('Belum ada data pembayaran yang terverifikasi', 14, startY)
        }
      }

      // Footer
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.text(`Halaman ${i} dari ${pageCount}`, 105, 290, { align: 'center' })
        doc.text('PorProv V Maluku Utara 2026 - "Malut Bangkit - Juara"', 105, 295, { align: 'center' })
      }

      // Download
      const filename = `Rekap-Data-Terverifikasi-${kabupatenName.replace(/\s+/g, '-')}-${Date.now()}.pdf`
      doc.save(filename)

      toast({
        title: 'Berhasil',
        description: 'PDF berhasil diunduh',
      })
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat membuat PDF',
      })
    } finally {
      setDownloading(null)
    }
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Cek Data</CardTitle>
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
            <ShieldCheck className="w-8 h-8 text-teal-600" />
            <div>
              <CardTitle className="text-2xl">Hasil Verifikasi</CardTitle>
              <CardDescription>
                Data yang telah diverifikasi admin untuk {user?.kabupaten || 'Kabupaten/Kota'}
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={fetchData}
              variant="outline"
              className="border-teal-200 hover:bg-teal-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button
              onClick={() => generatePDF(activeTab)}
              disabled={downloading !== null}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
            >
              <FileDown className="w-4 h-4 mr-2" />
              {downloading ? 'Mengunduh...' : 'Download PDF'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 border-2 border-blue-200 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-semibold text-blue-700">Data Cabor</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">{caborRegistrations.length}</div>
            <div className="text-xs text-blue-600 mt-1">Terverifikasi</div>
          </div>
          <div className="p-4 border-2 border-green-200 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
            <div className="flex items-center gap-2 mb-2">
              <Medal className="w-5 h-5 text-green-600" />
              <span className="text-sm font-semibold text-green-700">Data Atlet</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{athletes.length}</div>
            <div className="text-xs text-green-600 mt-1">Terverifikasi</div>
          </div>
          <div className="p-4 border-2 border-purple-200 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100">
            <div className="flex items-center gap-2 mb-2">
              <UserCheck className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-700">Data Official</span>
            </div>
            <div className="text-2xl font-bold text-purple-600">{officials.length}</div>
            <div className="text-xs text-purple-600 mt-1">Terverifikasi</div>
          </div>
          <div className="p-4 border-2 border-orange-200 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-semibold text-orange-700">Data Pembayaran</span>
            </div>
            <div className="text-2xl font-bold text-orange-600">{pembayarans.length}</div>
            <div className="text-xs text-orange-600 mt-1">Terverifikasi</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            variant={activeTab === 'all' ? 'default' : 'outline'}
            onClick={() => setActiveTab('all')}
            className={activeTab === 'all' ? 'bg-teal-600 hover:bg-teal-700' : 'border-teal-200 hover:bg-teal-50'}
          >
            <ListChecks className="w-4 h-4 mr-2" />
            Semua Data ({caborRegistrations.length + athletes.length + officials.length + pembayarans.length})
          </Button>
          <Button
            variant={activeTab === 'cabor' ? 'default' : 'outline'}
            onClick={() => setActiveTab('cabor')}
            className={activeTab === 'cabor' ? 'bg-teal-600 hover:bg-teal-700' : 'border-teal-200 hover:bg-teal-50'}
          >
            <FileText className="w-4 h-4 mr-2" />
            Data Cabor ({caborRegistrations.length})
          </Button>
          <Button
            variant={activeTab === 'atlet' ? 'default' : 'outline'}
            onClick={() => setActiveTab('atlet')}
            className={activeTab === 'atlet' ? 'bg-teal-600 hover:bg-teal-700' : 'border-teal-200 hover:bg-teal-50'}
          >
            <Medal className="w-4 h-4 mr-2" />
            Data Atlet ({athletes.length})
          </Button>
          <Button
            variant={activeTab === 'official' ? 'default' : 'outline'}
            onClick={() => setActiveTab('official')}
            className={activeTab === 'official' ? 'bg-teal-600 hover:bg-teal-700' : 'border-teal-200 hover:bg-teal-50'}
          >
            <UserCheck className="w-4 h-4 mr-2" />
            Data Official ({officials.length})
          </Button>
          <Button
            variant={activeTab === 'pembayaran' ? 'default' : 'outline'}
            onClick={() => setActiveTab('pembayaran')}
            className={activeTab === 'pembayaran' ? 'bg-teal-600 hover:bg-teal-700' : 'border-teal-200 hover:bg-teal-50'}
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Data Pembayaran ({pembayarans.length})
          </Button>
        </div>

        {/* Info Banner */}
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-green-800 font-semibold">Hanya Menampilkan Data Terverifikasi</p>
              <p className="text-xs text-green-700 mt-1">
                Menu ini hanya menampilkan data yang telah diverifikasi oleh admin. Data yang masih berstatus "Pending" tidak akan ditampilkan di sini.
              </p>
            </div>
          </div>
        </div>

        {/* Cabor Registrations Table */}
        {(activeTab === 'all' || activeTab === 'cabor') && (
          <div className={activeTab === 'all' ? 'mb-8' : ''}>
            {activeTab === 'all' && (
              <h3 className="text-lg font-semibold mb-4 text-teal-700">1. Data Cabor Terverifikasi</h3>
            )}
            <div className="border rounded-lg overflow-hidden max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-teal-50 sticky top-0">
                  <TableRow>
                    <TableHead className="font-bold">No</TableHead>
                    <TableHead className="font-bold">Cabang Olahraga</TableHead>
                    <TableHead className="font-bold">Nomor/Kelas</TableHead>
                    <TableHead className="font-bold text-center">Putra</TableHead>
                    <TableHead className="font-bold text-center">Putri</TableHead>
                    <TableHead className="font-bold text-center">Status</TableHead>
                    <TableHead className="font-bold text-center">Tanggal Verifikasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {caborRegistrations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Belum ada data cabor yang terverifikasi
                      </TableCell>
                    </TableRow>
                  ) : (
                    caborRegistrations.map((reg, index) => (
                      <TableRow key={reg.id} className="hover:bg-teal-50/50">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{reg.cabor.nama}</TableCell>
                        <TableCell>{reg.cabor.nomorKelas}</TableCell>
                        <TableCell className="text-center">
                          {reg.putra ? (
                            <Badge className="bg-blue-600">Ya</Badge>
                          ) : (
                            <Badge variant="outline">Tidak</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {reg.putri ? (
                            <Badge className="bg-pink-600">Ya</Badge>
                          ) : (
                            <Badge variant="outline">Tidak</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-green-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Terverifikasi
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {new Date(reg.createdAt).toLocaleDateString('id-ID')}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Athletes Table */}
        {(activeTab === 'all' || activeTab === 'atlet') && (
          <div className={activeTab === 'all' ? 'mb-8' : ''}>
            {activeTab === 'all' && (
              <h3 className="text-lg font-semibold mb-4 text-teal-700">2. Data Atlet Terverifikasi</h3>
            )}
            <div className="border rounded-lg overflow-hidden max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-teal-50 sticky top-0">
                  <TableRow>
                    <TableHead className="font-bold">No</TableHead>
                    <TableHead className="font-bold">Nama Lengkap</TableHead>
                    <TableHead className="font-bold">Cabor</TableHead>
                    <TableHead className="font-bold">Nomor/Kelas</TableHead>
                    <TableHead className="font-bold">TTL</TableHead>
                    <TableHead className="font-bold">Pendidikan</TableHead>
                    <TableHead className="font-bold">L/P</TableHead>
                    <TableHead className="font-bold text-center">Status</TableHead>
                    <TableHead className="font-bold text-center">Tanggal Verifikasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {athletes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                        Belum ada data atlet yang terverifikasi
                      </TableCell>
                    </TableRow>
                  ) : (
                    athletes.map((atlet, index) => (
                      <TableRow key={atlet.id} className="hover:bg-teal-50/50">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{atlet.namaLengkap}</TableCell>
                        <TableCell>{atlet.cabor.nama}</TableCell>
                        <TableCell>{atlet.cabor.nomorKelas}</TableCell>
                        <TableCell>{atlet.tempatLahir}, {atlet.tanggalLahir}</TableCell>
                        <TableCell>{atlet.pendidikan}</TableCell>
                        <TableCell>{atlet.jenisKelamin}</TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-green-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Terverifikasi
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {new Date(atlet.createdAt).toLocaleDateString('id-ID')}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Officials Table */}
        {(activeTab === 'all' || activeTab === 'official') && (
          <div className={activeTab === 'all' ? 'mb-8' : ''}>
            {activeTab === 'all' && (
              <h3 className="text-lg font-semibold mb-4 text-teal-700">3. Data Official Terverifikasi</h3>
            )}
            <div className="border rounded-lg overflow-hidden max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-teal-50 sticky top-0">
                  <TableRow>
                    <TableHead className="font-bold">No</TableHead>
                    <TableHead className="font-bold">Nama Lengkap</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="font-bold">Cabor</TableHead>
                    <TableHead className="font-bold text-center">Status Verifikasi</TableHead>
                    <TableHead className="font-bold text-center">Tanggal Verifikasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {officials.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        Belum ada data official yang terverifikasi
                      </TableCell>
                    </TableRow>
                  ) : (
                    officials.map((official, index) => (
                      <TableRow key={official.id} className="hover:bg-teal-50/50">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{official.namaLengkap}</TableCell>
                        <TableCell>{official.status.replace(/_/g, ' ').toUpperCase()}</TableCell>
                        <TableCell>{official.cabor?.nama || '-'}</TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-green-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Terverifikasi
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {new Date(official.createdAt).toLocaleDateString('id-ID')}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Pembayarans Table */}
        {(activeTab === 'all' || activeTab === 'pembayaran') && (
          <div className={activeTab === 'all' ? 'mb-8' : ''}>
            {activeTab === 'all' && (
              <h3 className="text-lg font-semibold mb-4 text-teal-700">4. Data Pembayaran Terverifikasi</h3>
            )}
            <div className="border rounded-lg overflow-hidden max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-teal-50 sticky top-0">
                  <TableRow>
                    <TableHead className="font-bold">No</TableHead>
                    <TableHead className="font-bold">Nama Bendahara</TableHead>
                    <TableHead className="font-bold">Tanggal Input</TableHead>
                    <TableHead className="font-bold text-center">Bukti</TableHead>
                    <TableHead className="font-bold">Catatan Admin</TableHead>
                    <TableHead className="font-bold text-center">Status Verifikasi</TableHead>
                    <TableHead className="font-bold text-center">Tanggal Verifikasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pembayarans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Belum ada data pembayaran yang terverifikasi
                      </TableCell>
                    </TableRow>
                  ) : (
                    pembayarans.map((pembayaran, index) => (
                      <TableRow key={pembayaran.id} className="hover:bg-teal-50/50">
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{pembayaran.namaBendahara}</TableCell>
                        <TableCell>
                          {new Date(pembayaran.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                            onClick={() => window.open(pembayaran.buktiPath, '_blank')}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </TableCell>
                        <TableCell>{pembayaran.catatan || '-'}</TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-green-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Terverifikasi
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {new Date(pembayaran.createdAt).toLocaleDateString('id-ID')}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
