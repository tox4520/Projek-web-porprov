'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Trophy, Medal, Search, Filter } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Hasil {
  id: string
  jadwal: {
    id: string
    cabor: {
      id: string
      nama: string
    }
    nomor: string
    tanggal: string
    waktu: string
    lokasi: string
    pertandingan: string
  }
  kabupaten1?: string
  kabupaten2?: string
  skor1?: string
  skor2?: string
  juara1Kabupaten?: string
  juara2Kabupaten?: string
  juara3Kabupaten?: string
  catatan?: string
}

interface Cabor {
  id: string
  nama: string
}

export default function HasilSection() {
  const { toast } = useToast()
  const [hasilList, setHasilList] = useState<Hasil[]>([])
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [loading, setLoading] = useState(true)
  const [filterCabor, setFilterCabor] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchHasil()
    fetchCabors()
  }, [])

  const fetchHasil = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/hasil')
      if (response.ok) {
        const data = await response.json()
        setHasilList(data)
      }
    } catch (error) {
      console.error('Error fetching hasil:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengambil data hasil pertandingan',
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchCabors = async () => {
    try {
      const response = await fetch('/api/cabor')
      if (response.ok) {
        const data = await response.json()
        setCabors(data)
      }
    } catch (error) {
      console.error('Error fetching cabors:', error)
    }
  }

  const filteredHasil = hasilList.filter((hasil) => {
    const matchesCabor = filterCabor === 'all' || hasil.jadwal.cabor.id === filterCabor
    const searchLower = searchQuery.toLowerCase()
    const matchesSearch =
      hasil.jadwal.cabor.nama.toLowerCase().includes(searchLower) ||
      (hasil.kabupaten1 && hasil.kabupaten1.toLowerCase().includes(searchLower)) ||
      (hasil.kabupaten2 && hasil.kabupaten2.toLowerCase().includes(searchLower)) ||
      (hasil.juara1Kabupaten && hasil.juara1Kabupaten.toLowerCase().includes(searchLower)) ||
      (hasil.juara2Kabupaten && hasil.juara2Kabupaten.toLowerCase().includes(searchLower)) ||
      (hasil.juara3Kabupaten && hasil.juara3Kabupaten.toLowerCase().includes(searchLower))

    return matchesCabor && matchesSearch
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Hasil Pertandingan</CardTitle>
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
            <CardTitle className="text-2xl">Hasil Pertandingan</CardTitle>
            <CardDescription>
              Hasil pertandingan PorProv 2026
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Cari hasil pertandingan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="w-full md:w-[250px]">
            <Select value={filterCabor} onValueChange={setFilterCabor}>
              <SelectTrigger>
                <SelectValue placeholder="Filter Cabor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Cabor</SelectItem>
                {cabors.map((cabor) => (
                  <SelectItem key={cabor.id} value={cabor.id}>
                    {cabor.nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Table */}
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold">Pertandingan</TableHead>
                <TableHead className="font-bold">Skor</TableHead>
                <TableHead className="font-bold">🥇 Emas</TableHead>
                <TableHead className="font-bold">🥈 Perak</TableHead>
                <TableHead className="font-bold">🥉 Perunggu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredHasil.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    {hasilList.length === 0
                      ? 'Belum ada hasil pertandingan.'
                      : 'Tidak ada hasil yang sesuai dengan filter.'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredHasil.map((hasil, index) => (
                  <TableRow key={hasil.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">
                      <div>
                        <div className="font-semibold">{hasil.jadwal.cabor.nama}</div>
                        <div className="text-xs text-gray-500">
                          {formatDate(hasil.jadwal.tanggal)} - {formatTime(hasil.jadwal.waktu)}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          <Filter className="w-3 h-3" />
                          {hasil.jadwal.nomor}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        {hasil.kabupaten1 && hasil.kabupaten2 ? (
                          <div className="flex items-center justify-center gap-2">
                            <span className="font-medium">{hasil.kabupaten1}</span>
                            <span className="text-gray-400">vs</span>
                            <span className="font-medium">{hasil.kabupaten2}</span>
                          </div>
                        ) : (
                          <span className="text-gray-600">{hasil.jadwal.pertandingan || '-'}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {hasil.skor1 && hasil.skor2 ? (
                        <div className="text-center">
                          <span className="font-bold text-lg">
                            {hasil.skor1} - {hasil.skor2}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Medal className="w-4 h-4 text-yellow-500" />
                        {hasil.juara1Kabupaten || '-'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Medal className="w-4 h-4 text-gray-400" />
                        {hasil.juara2Kabupaten || '-'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Medal className="w-4 h-4 text-amber-600" />
                        {hasil.juara3Kabupaten || '-'}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        <div className="mt-4 flex gap-4 flex-wrap text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="font-semibold">Total Pertandingan:</span>
            <span>{hasilList.length}</span>
          </div>
          {hasilList.filter(h => h.juara1Kabupaten).length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-semibold">Medal Diberikan:</span>
              <span>{hasilList.filter(h => h.juara1Kabupaten).length} emas</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
