'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Database, CheckCircle2, Clock } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface CaborRecap {
  id: string
  user: {
    id: string
    name: string
    kabupaten: string
  }
  cabor: {
    id: string
    nama: string
    nomorKelas: string
  }
  putra: boolean
  putri: boolean
  verified: boolean
}

export default function CaborRecap() {
  const { toast } = useToast()
  const [recaps, setRecaps] = useState<CaborRecap[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecaps()
  }, [])

  const fetchRecaps = async () => {
    try {
      const response = await fetch('/api/admin/cabor-recap')
      if (response.ok) {
        const data = await response.json()
        setRecaps(data)
      }
    } catch (error) {
      console.error('Error fetching recaps:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/cabor-recap/${id}/verify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Data berhasil diverifikasi',
        })
        fetchRecaps()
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
      const response = await fetch(`/api/admin/cabor-recap/${id}/unverify`, {
        method: 'PATCH',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: data.message || 'Verifikasi berhasil dibatalkan',
        })
        fetchRecaps()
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
          <CardTitle className="text-2xl">Rekap Data Cabor</CardTitle>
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
          <Database className="w-8 h-8 text-teal-600" />
          <div>
            <CardTitle className="text-2xl">Rekap Data Cabor</CardTitle>
            <CardDescription>
              Rekapitulasi pendaftaran cabor per kabupaten/kota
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
                <TableHead className="font-bold">Kabupaten/Kota</TableHead>
                <TableHead className="font-bold">Cabor</TableHead>
                <TableHead className="font-bold text-center">Putra</TableHead>
                <TableHead className="font-bold text-center">Putri</TableHead>
                <TableHead className="font-bold text-center">Status</TableHead>
                <TableHead className="font-bold text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recaps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Belum ada data rekapitulasi
                  </TableCell>
                </TableRow>
              ) : (
                recaps.map((recap, index) => (
                  <TableRow key={recap.id} className="hover:bg-teal-50/50">
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{recap.user.kabupaten}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-semibold">{recap.cabor.nama}</div>
                        <div className="text-sm text-gray-500">{recap.cabor.nomorKelas}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {recap.putra ? (
                        <Badge className="bg-blue-600">Ya</Badge>
                      ) : (
                        <Badge variant="outline">Tidak</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {recap.putri ? (
                        <Badge className="bg-pink-600">Ya</Badge>
                      ) : (
                        <Badge variant="outline">Tidak</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {recap.verified ? (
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
                      {recap.verified ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-yellow-600 hover:bg-yellow-50"
                          onClick={() => handleUnverify(recap.id)}
                        >
                          Batalkan
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleVerify(recap.id)}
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
