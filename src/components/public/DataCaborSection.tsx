'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Download, Upload, Save } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/lib/store/authStore'

interface Cabor {
  id: string
  nama: string
  nomorKelas: string
}

interface CaborKabupaten {
  id: string
  caborId: string
  putra: boolean
  putri: boolean
  verified: boolean
}

export default function DataCaborSection() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [cabors, setCabors] = useState<Cabor[]>([])
  const [caborKabupatens, setCaborKabupatens] = useState<CaborKabupaten[]>([])
  const [loading, setLoading] = useState(false)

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

  const fetchCaborKabupaten = async () => {
    if (!user?.id) return
    try {
      const response = await fetch(`/api/cabor-kabupaten?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        setCaborKabupatens(data)
      }
    } catch (error) {
      console.error('Error fetching cabor kabupaten:', error)
    }
  }

  useEffect(() => {
    fetchCabors()
    fetchCaborKabupaten()
  }, [user?.id])

  const handleCheckboxChange = (caborId: string, field: 'putra' | 'putri', checked: boolean) => {
    setCaborKabupatens(prev => {
      const existing = prev.find(item => item.caborId === caborId)
      if (existing) {
        return prev.map(item => 
          item.caborId === caborId 
            ? { ...item, [field]: checked }
            : item
        )
      } else {
        return [...prev, {
          id: '',
          caborId,
          [field]: checked,
          [field === 'putra' ? 'putri' : 'putra']: false,
          verified: false
        }]
      }
    })
  }

  const handleSave = async () => {
    if (!user?.id) return
    setLoading(true)
    
    try {
      const response = await fetch('/api/cabor-kabupaten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          data: caborKabupatens
        }),
      })
      
      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: 'Data cabor berhasil disimpan',
        })
        fetchCaborKabupaten()
      } else {
        throw new Error('Gagal menyimpan data')
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menyimpan data',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadTemplate = () => {
    // Create CSV template with UTF-8 BOM for Indonesian character support
    const headers = ['Cabang Olahraga', 'Putra (Ya/Tidak)', 'Putri (Ya/Tidak)']
    const exampleRows = cabors.slice(0, 3).map(cabor =>
      [cabor.nama, 'Tidak', 'Tidak']
    )

    const csvContent = [
      headers.join(','),
      ...exampleRows.map(row => row.join(',')),
      '',
      'Catatan:',
      '- Isi "Ya" untuk mengikuti kategori tersebut',
      '- Isi "Tidak" untuk tidak mengikuti',
      '- Nama Cabang Olahraga harus sesuai dengan data di sistem'
    ].join('\n')

    // Add UTF-8 BOM
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `template-cabor-kabupaten-porprov-2026-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Template Diunduh',
      description: 'Template CSV cabor kabupaten berhasil diunduh. Silakan isi data sesuai format.',
    })
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      toast({
        variant: 'destructive',
        title: 'Format Tidak Didukung',
        description: 'Saat ini hanya mendukung file CSV. Silakan konversi file Excel ke CSV.',
      })
      return
    }

    const reader = new FileReader()

    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string

        // Helper function to parse CSV line properly
        const parseCSVLine = (line: string): string[] => {
          const result: string[] = []
          let current = ''
          let inQuotes = false

          for (let i = 0; i < line.length; i++) {
            const char = line[i]

            if (char === '"') {
              inQuotes = !inQuotes
            } else if (char === ',' && !inQuotes) {
              result.push(current.trim())
              current = ''
            } else {
              current += char
            }
          }

          if (current || result.length > 0) {
            result.push(current.trim())
          }

          return result
        }

        const lines = text.split('\n')
          .map(line => line.trim())
          .filter(line => line && !line.startsWith('Catatan'))

        if (lines.length < 2) {
          toast({
            variant: 'destructive',
            title: 'File Kosong',
            description: 'File CSV tidak memiliki data untuk diimpor.',
          })
          return
        }

        // Prepare data for batch upload
        const caborDataMap = new Map<string, { putra: boolean; putri: boolean }>()

        // Skip header, process data
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i]
          const columns = parseCSVLine(line)

          if (columns.length < 3) {
            console.error(`Line ${i + 1}: Invalid format`)
            continue
          }

          const [caborNama, putraStr, putriStr] = columns

          // Find cabor by name
          const cabor = cabors.find(c => c.nama.toLowerCase() === caborNama?.toLowerCase())

          if (!cabor) {
            console.error(`Line ${i + 1}: Cabor "${caborNama}" not found`)
            continue
          }

          // Parse boolean values
          const parseBoolean = (value: string): boolean => {
            const normalized = value.toLowerCase()
            return normalized === 'ya' || normalized === 'y' || normalized === 'yes' || normalized === '1'
          }

          caborDataMap.set(cabor.id, {
            putra: parseBoolean(putraStr),
            putri: parseBoolean(putriStr),
          })
        }

        if (caborDataMap.size === 0) {
          toast({
            variant: 'destructive',
            title: 'Import Gagal',
            description: 'Tidak ada data valid untuk diimpor. Cek format CSV dan nama cabor.',
          })
          return
        }

        // Convert map to array
        const caborData = Array.from(caborDataMap.entries()).map(([caborId, data]) => ({
          id: '',
          caborId,
          putra: data.putra,
          putri: data.putri,
          verified: false,
        }))

        // Send batch data to API
        const response = await fetch('/api/cabor-kabupaten', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            data: caborData,
          }),
        })

        if (response.ok) {
          toast({
            title: 'Import Berhasil',
            description: `${caborData.length} cabor berhasil diimpor. Silakan klik "Simpan Data" untuk menyimpan.`,
          })
          setCaborKabupatens(caborData)
        } else {
          const error = await response.json()
          toast({
            variant: 'destructive',
            title: 'Import Gagal',
            description: error.error || 'Terjadi kesalahan saat mengimpor data.',
          })
        }
      } catch (error) {
        console.error('Error processing CSV:', error)
        toast({
          variant: 'destructive',
          title: 'Gagal',
          description: 'Terjadi kesalahan saat memproses file CSV',
        })
      }
    }

    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Gagal membaca file CSV',
      })
    }

    reader.readAsText(file)
  }

  const getCaborKabupaten = (caborId: string) => {
    return caborKabupatens.find(item => item.caborId === caborId)
  }

  return (
    <Card className="border-2 border-teal-100">
      <CardHeader>
        <CardTitle className="text-2xl">Data Cabang Olahraga</CardTitle>
        <CardDescription>
          Pilih cabang olahraga dan kategori yang akan diikuti
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-6 flex-wrap">
          <Button
            onClick={handleDownloadTemplate}
            variant="outline"
            className="border-teal-200 hover:bg-teal-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Template CSV
          </Button>
          <Button
            onClick={() => document.getElementById('csv-upload')?.click()}
            variant="outline"
            className="border-cyan-200 hover:bg-cyan-50"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload CSV
          </Button>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleUpload}
          />
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Menyimpan...' : 'Simpan Data'}
          </Button>
        </div>

        <div className="border rounded-lg overflow-hidden max-h-96 overflow-y-auto">
          <Table>
            <TableHeader className="bg-teal-50 sticky top-0">
              <TableRow>
                <TableHead className="font-bold">No</TableHead>
                <TableHead className="font-bold">Cabang Olahraga</TableHead>
                <TableHead className="font-bold">Nomor/Kelas</TableHead>
                <TableHead className="font-bold text-center">Putra</TableHead>
                <TableHead className="font-bold text-center">Putri</TableHead>
                <TableHead className="font-bold text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cabors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Belum ada data cabor. Silakan hubungi admin untuk menambahkan data cabor.
                  </TableCell>
                </TableRow>
              ) : (
                cabors.map((cabor, index) => {
                  const ck = getCaborKabupaten(cabor.id)
                  return (
                    <TableRow key={cabor.id} className="hover:bg-teal-50/50">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{cabor.nama}</TableCell>
                      <TableCell>{cabor.nomorKelas}</TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={ck?.putra || false}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange(cabor.id, 'putra', checked as boolean)
                          }
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={ck?.putri || false}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange(cabor.id, 'putri', checked as boolean)
                          }
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        {ck?.verified ? (
                          <span className="text-green-600 font-semibold">Terverifikasi</span>
                        ) : (
                          <span className="text-yellow-600 font-semibold">Pending</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
