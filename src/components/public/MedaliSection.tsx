'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Medal, Trophy, Award } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PerolehanMedali {
  id: string
  kabupaten: string
  emas: number
  perak: number
  perunggu: number
  total: number
}

export default function MedaliSection() {
  const { toast } = useToast()
  const [medaliList, setMedaliList] = useState<PerolehanMedali[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMedali()
  }, [])

  const fetchMedali = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/medali')
      if (response.ok) {
        const data = await response.json()
        setMedaliList(data)
      }
    } catch (error) {
      console.error('Error fetching medali:', error)
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat mengambil data perolehan medali',
      })
    } finally {
      setLoading(false)
    }
  }

  const getRank = (index: number) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  const getRankClass = (index: number) => {
    if (index === 0) return 'text-yellow-600 font-bold bg-yellow-50'
    if (index === 1) return 'text-gray-600 font-bold bg-gray-100'
    if (index === 2) return 'text-amber-600 font-bold bg-amber-50'
    return ''
  }

  const totalEmas = medaliList.reduce((sum, m) => sum + m.emas, 0)
  const totalPerak = medaliList.reduce((sum, m) => sum + m.perak, 0)
  const totalPerunggu = medaliList.reduce((sum, m) => sum + m.perunggu, 0)
  const totalMedali = totalEmas + totalPerak + totalPerunggu

  if (loading) {
    return (
      <Card className="border-2 border-teal-100">
        <CardHeader>
          <CardTitle className="text-2xl">Perolehan Medali</CardTitle>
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
        <div>
          <CardTitle className="text-2xl">Perolehan Medali</CardTitle>
          <CardDescription>
            Klasemen perolehan medali PorProv 2026
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 border-2 border-yellow-200 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-6 h-6 text-yellow-600" />
              <span className="text-sm font-semibold text-yellow-700">Total Emas</span>
            </div>
            <div className="text-3xl font-bold text-yellow-600">{totalEmas}</div>
          </div>
          <div className="p-4 border-2 border-gray-200 rounded-lg bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Medal className="w-6 h-6 text-gray-600" />
              <span className="text-sm font-semibold text-gray-700">Total Perak</span>
            </div>
            <div className="text-3xl font-bold text-gray-600">{totalPerak}</div>
          </div>
          <div className="p-4 border-2 border-amber-200 rounded-lg bg-gradient-to-br from-amber-50 to-amber-100">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-6 h-6 text-amber-600" />
              <span className="text-sm font-semibold text-amber-700">Total Perunggu</span>
            </div>
            <div className="text-3xl font-bold text-amber-600">{totalPerunggu}</div>
          </div>
          <div className="p-4 border-2 border-teal-200 rounded-lg bg-gradient-to-br from-teal-50 to-cyan-100">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-6 h-6 text-teal-600" />
              <span className="text-sm font-semibold text-teal-700">Total Medali</span>
            </div>
            <div className="text-3xl font-bold text-teal-600">{totalMedali}</div>
          </div>
        </div>

        {/* Medal Table */}
        <div className="border rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold text-center">Rank</TableHead>
                <TableHead className="font-bold">Kabupaten/Kota</TableHead>
                <TableHead className="font-bold text-center">🥇 Emas</TableHead>
                <TableHead className="font-bold text-center">🥈 Perak</TableHead>
                <TableHead className="font-bold text-center">🥉 Perunggu</TableHead>
                <TableHead className="font-bold text-center">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {medaliList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Belum ada perolehan medali.
                  </TableCell>
                </TableRow>
              ) : (
                medaliList.map((medali, index) => (
                  <TableRow key={medali.id} className="hover:bg-teal-50/50">
                    <TableCell className="text-center">
                      <span className={`text-2xl ${getRankClass(index)} px-3 py-1 rounded-full`}>
                        {getRank(index)}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium text-lg">
                      {medali.kabupaten}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-xl text-yellow-600">
                        {medali.emas}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-xl text-gray-500">
                        {medali.perak}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-xl text-amber-600">
                        {medali.perunggu}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-bold text-xl text-teal-600">
                        {medali.total}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <strong>Info:</strong> Perolehan medali diurutkan berdasarkan:
            1. Jumlah medali emas terbanyak
            2. Jumlah medali perak terbanyak
            3. Jumlah medali perunggu terbanyak
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
