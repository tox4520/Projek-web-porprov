'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, Clock, MapPin, Filter } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Jadwal {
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
  hasil?: any
}

interface Cabor {
  id: string
  nama: string
}

export default function JadwalSection() {
  const { toast } = useToast()
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([])
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [loading, setLoading] = useState(true)
  const [filterCabor, setFilterCabor] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchJadwal()
    fetchCabors()
  }, [])

  const fetchJadwal = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/jadwal')
      if (response.ok) {
        const data = await response.json()
        setJadwalList(data)
      }
    } catch (error) {
      console.error('Error fetching jadwal:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengambil data jadwal',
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

  const filteredJadwal = jadwalList.filter((jadwal) => {
    const matchesCabor = filterCabor === 'all' || jadwal.cabor.id === filterCabor
    const searchLower = searchQuery.toLowerCase()
    const matchesSearch =
      jadwal.cabor.nama.toLowerCase().includes(searchLower) ||
      jadwal.nomor.toLowerCase().includes(searchLower) ||
      jadwal.lokasi.toLowerCase().includes(searchLower) ||
      (jadwal.pertandingan && jadwal.pertandingan.toLowerCase().includes(searchLower))

    return matchesCabor && matchesSearch
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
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
          <CardTitle className="text-2xl">Jadwal Pertandingan</CardTitle>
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
            <CardTitle className="text-2xl">Jadwal Pertandingan</CardTitle>
            <CardDescription>
              Jadwal pertandingan PorProv 2026
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Cari jadwal..."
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

        {/* Schedule Table */}
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold">Nomor/Kelas</TableHead>
                <TableHead className="font-bold">Tanggal</TableHead>
                <TableHead className="font-bold">Waktu</TableHead>
                <TableHead className="font-bold">Lokasi</TableHead>
                <TableHead className="font-bold">Pertandingan</TableHead>
                <TableHead className="font-bold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJadwal.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    {jadwalList.length === 0
                      ? 'Belum ada jadwal pertandingan.'
                      : 'Tidak ada jadwal yang sesuai dengan filter.'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredJadwal.map((jadwal, index) => (
                  <TableRow key={jadwal.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{jadwal.cabor.nama}</TableCell>
                    <TableCell>{jadwal.nomor}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        {formatDate(jadwal.tanggal)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        {formatTime(jadwal.waktu)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        {jadwal.lokasi}
                      </div>
                    </TableCell>
                    <TableCell>{jadwal.pertandingan || '-'}</TableCell>
                    <TableCell>
                      {jadwal.hasil ? (
                        <span className="text-green-600 font-semibold text-sm bg-green-100 px-2 py-1 rounded">
                          Selesai
                        </span>
                      ) : (
                        <span className="text-blue-600 font-semibold text-sm bg-blue-100 px-2 py-1 rounded">
                          Terjadwal
                        </span>
                      )}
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
            <span className="font-semibold">Total Jadwal:</span>
            <span>{jadwalList.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Terjadwal:</span>
            <span>{jadwalList.filter(j => !j.hasil).length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Selesai:</span>
            <span>{jadwalList.filter(j => j.hasil).length}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
