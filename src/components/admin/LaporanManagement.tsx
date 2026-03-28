'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileSpreadsheet, Download, FileText, Users, Calendar, Trophy, Medal } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ReportStats {
  users: number
  cabors: number
  athletes: number
  jadwal: number
  hasil: number
  medali: number
}

export default function LaporanManagement() {
  const { toast } = useToast()
  const [stats, setStats] = useState<ReportStats>({
    users: 0,
    cabors: 0,
    athletes: 0,
    jadwal: 0,
    hasil: 0,
    medali: 0,
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [usersRes, caborsRes, athletesRes, jadwalRes, hasilRes, medaliRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/cabor'),
        fetch('/api/admin/athletes'),
        fetch('/api/admin/jadwal'),
        fetch('/api/admin/hasil'),
        fetch('/api/admin/medali'),
      ])

      const users = usersRes.ok ? await usersRes.json() : []
      const cabors = caborsRes.ok ? await caborsRes.json() : []
      const athletes = athletesRes.ok ? await athletesRes.json() : []
      const jadwal = jadwalRes.ok ? await jadwalRes.json() : []
      const hasil = hasilRes.ok ? await hasilRes.json() : []
      const medali = medaliRes.ok ? await medaliRes.json() : []

      setStats({
        users: users.length,
        cabors: cabors.length,
        athletes: athletes.length,
        jadwal: jadwal.length,
        hasil: hasil.length,
        medali: medali.length,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const flattenObject = (obj: any, prefix: string = ''): any => {
    const flattened: any = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const newKey = prefix ? `${prefix}.${key}` : key
        const value = obj[key]

        if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
          // Recursively flatten nested objects
          Object.assign(flattened, flattenObject(value, newKey))
        } else if (Array.isArray(value)) {
          // Convert arrays to string representation
          flattened[newKey] = value.join('; ')
        } else {
          flattened[newKey] = value
        }
      }
    }
    return flattened
  }

  const downloadCSV = async (type: string, data: any[], filename: string) => {
    if (!data || data.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Data Kosong',
        description: 'Tidak ada data untuk diunduh',
      })
      return
    }

    try {
      // Flatten nested objects
      const flattenedData = data.map(item => flattenObject(item))

      // Get headers from first item
      const headers = Object.keys(flattenedData[0])

      // Create CSV content with BOM for UTF-8 (Excel compatibility)
      const csvRows = [
        // BOM (Byte Order Mark) for UTF-8
        '\uFEFF',
        // Header row
        headers.join(','),
        // Data rows
        ...flattenedData.map(row => headers.map(header => {
          const value = row[header]
          // Handle null/undefined
          if (value === null || value === undefined) return '""'
          // Escape commas, quotes, and newlines
          const stringValue = String(value)
            .replace(/"/g, '""')
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r')
          return `"${stringValue}"`
        }).join(','))
      ]

      const csvContent = csvRows.join('\n')

      // Create and download file
      const blob = new Blob([csvContent], {
        type: 'text/csv;charset=utf-8;'
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: 'Berhasil',
        description: `Laporan ${filename} berhasil diunduh`,
      })
    } catch (error) {
      console.error('Error generating CSV:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat membuat file CSV',
      })
    }
  }

  const handleDownloadUsers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/users')
      const data = await response.json()
      downloadCSV('users', data, 'laporan-pengguna-porprov-2026.csv')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan pengguna',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadCabor = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/cabor')
      const data = await response.json()
      downloadCSV('cabor', data, 'laporan-cabor-porprov-2026.csv')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan cabor',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadAthletes = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/athletes')
      const data = await response.json()
      downloadCSV('athletes', data, 'laporan-atlet-porprov-2026.csv')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan atlet',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadJadwal = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/jadwal')
      const data = await response.json()
      downloadCSV('jadwal', data, 'laporan-jadwal-porprov-2026.csv')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan jadwal',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadHasil = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/hasil')
      const data = await response.json()
      downloadCSV('hasil', data, 'laporan-hasil-porprov-2026.csv')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan hasil',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadMedali = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/medali')
      const data = await response.json()
      downloadCSV('medali', data, 'laporan-medali-porprov-2026.csv')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan medali',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadComplete = async () => {
    setLoading(true)
    try {
      const [usersRes, caborsRes, athletesRes, jadwalRes, hasilRes, medaliRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/cabor'),
        fetch('/api/admin/athletes'),
        fetch('/api/admin/jadwal'),
        fetch('/api/admin/hasil'),
        fetch('/api/admin/medali'),
      ])

      const users = usersRes.ok ? await usersRes.json() : []
      const cabors = caborsRes.ok ? await caborsRes.json() : []
      const athletes = athletesRes.ok ? await athletesRes.json() : []
      const jadwal = jadwalRes.ok ? await jadwalRes.json() : []
      const hasil = hasilRes.ok ? await hasilRes.json() : []
      const medali = medaliRes.ok ? await medaliRes.json() : []

      // Create summary CSV
      const csvContent = `LAPORAN LENGKAP PORPROV V MALUKU UTARA 2026
Generated: ${new Date().toLocaleString('id-ID')}

RINGKASAN DATA
=================
Total Pengguna: ${users.length}
Total Cabang Olahraga: ${cabors.length}
Total Atlet: ${athletes.length}
Total Jadwal Pertandingan: ${jadwal.length}
Total Hasil Pertandingan: ${hasil.length}
Total Perolehan Medali: ${medali.length}

DETAIL PEROLEHAN MEDAL
========================
${medali.map((m: any, i: number) => 
  `${i + 1}. ${m.kabupaten}: Emas ${m.emas}, Perak ${m.perak}, Perunggu ${m.perunggu}, Total ${m.total}`
).join('\n')}

DATA PENGUNA
=================
No,Email,Nama,Role,Kabupaten
${users.map((u: any, i: number) => 
  `${i + 1},"${u.email}","${u.name}",${u.role},${u.kabupaten || ''}`
).join('\n')}

DATA CABOR
=================
No,Nama,Nomor Kelas
${cabors.map((c: any, i: number) => 
  `${i + 1},"${c.nama}","${c.nomorKelas}"`
).join('\n')}
`

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'laporan-lengkap-porprov-2026.csv'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: 'Berhasil',
        description: 'Laporan lengkap berhasil diunduh',
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengunduh laporan lengkap',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <CardTitle className="text-2xl">Laporan</CardTitle>
        <CardDescription>
          Rekapitulasi otomatis semua data yang dapat diunduh dalam format CSV
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Stats Overview */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-8">
          <div className="text-center p-4 border-2 border-teal-100 rounded-lg">
            <div className="text-2xl font-bold text-teal-600">{stats.users}</div>
            <div className="text-xs text-gray-600">Pengguna</div>
          </div>
          <div className="text-center p-4 border-2 border-cyan-100 rounded-lg">
            <div className="text-2xl font-bold text-cyan-600">{stats.cabors}</div>
            <div className="text-xs text-gray-600">Cabor</div>
          </div>
          <div className="text-center p-4 border-2 border-blue-100 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.athletes}</div>
            <div className="text-xs text-gray-600">Atlet</div>
          </div>
          <div className="text-center p-4 border-2 border-purple-100 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.jadwal}</div>
            <div className="text-xs text-gray-600">Jadwal</div>
          </div>
          <div className="text-center p-4 border-2 border-pink-100 rounded-lg">
            <div className="text-2xl font-bold text-pink-600">{stats.hasil}</div>
            <div className="text-xs text-gray-600">Hasil</div>
          </div>
          <div className="text-center p-4 border-2 border-yellow-100 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{stats.medali}</div>
            <div className="text-xs text-gray-600">Medali</div>
          </div>
        </div>

        {/* Download Buttons */}
        <div className="space-y-6">
          {/* Complete Report */}
          <div className="p-6 border-2 border-teal-200 rounded-lg bg-gradient-to-r from-teal-50 to-cyan-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-600 to-cyan-600 rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Laporan Lengkap</h3>
                  <p className="text-sm text-gray-600">
                    Rekapitulasi semua data (pengguna, cabor, atlet, jadwal, hasil, medali)
                  </p>
                </div>
              </div>
              <Button
                onClick={handleDownloadComplete}
                disabled={loading}
                className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
              >
                <Download className="w-4 h-4 mr-2" />
                {loading ? 'Mengunduh...' : 'Download CSV'}
              </Button>
            </div>
          </div>

          {/* Individual Reports */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Laporan Per Kategori</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Button
                onClick={handleDownloadUsers}
                disabled={loading}
                variant="outline"
                className="border-2 border-blue-200 hover:bg-blue-50 h-24 flex flex-col items-center justify-center gap-2"
              >
                <Users className="w-8 h-8 text-blue-600" />
                <span>Data Pengguna</span>
                <span className="text-xs text-gray-500">{stats.users} data</span>
              </Button>

              <Button
                onClick={handleDownloadCabor}
                disabled={loading}
                variant="outline"
                className="border-2 border-cyan-200 hover:bg-cyan-50 h-24 flex flex-col items-center justify-center gap-2"
              >
                <FileSpreadsheet className="w-8 h-8 text-cyan-600" />
                <span>Data Cabor</span>
                <span className="text-xs text-gray-500">{stats.cabors} data</span>
              </Button>

              <Button
                onClick={handleDownloadAthletes}
                disabled={loading}
                variant="outline"
                className="border-2 border-green-200 hover:bg-green-50 h-24 flex flex-col items-center justify-center gap-2"
              >
                <Medal className="w-8 h-8 text-green-600" />
                <span>Data Atlet</span>
                <span className="text-xs text-gray-500">{stats.athletes} data</span>
              </Button>

              <Button
                onClick={handleDownloadJadwal}
                disabled={loading}
                variant="outline"
                className="border-2 border-purple-200 hover:bg-purple-50 h-24 flex flex-col items-center justify-center gap-2"
              >
                <Calendar className="w-8 h-8 text-purple-600" />
                <span>Jadwal Pertandingan</span>
                <span className="text-xs text-gray-500">{stats.jadwal} data</span>
              </Button>

              <Button
                onClick={handleDownloadHasil}
                disabled={loading}
                variant="outline"
                className="border-2 border-pink-200 hover:bg-pink-50 h-24 flex flex-col items-center justify-center gap-2"
              >
                <Trophy className="w-8 h-8 text-pink-600" />
                <span>Hasil Pertandingan</span>
                <span className="text-xs text-gray-500">{stats.hasil} data</span>
              </Button>

              <Button
                onClick={handleDownloadMedali}
                disabled={loading}
                variant="outline"
                className="border-2 border-yellow-200 hover:bg-yellow-50 h-24 flex flex-col items-center justify-center gap-2"
              >
                <Medal className="w-8 h-8 text-yellow-600" />
                <span>Perolehan Medali</span>
                <span className="text-xs text-gray-500">{stats.medali} data</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <strong>Info:</strong> Semua laporan diunduh dalam format CSV yang dapat dibuka di Microsoft Excel, 
            Google Sheets, atau aplikasi spreadsheet lainnya. Untuk format PDF atau XLSX yang lebih lanjut, 
            fitur akan ditambahkan di update berikutnya.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
