'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Trophy, Calendar, Medal, Users, Download } from 'lucide-react'

export default function BerandaSection() {
  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <Card className="border-2 border-teal-100 bg-gradient-to-r from-teal-50 to-cyan-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Trophy className="w-16 h-16 text-teal-600" />
            <div>
              <h3 className="text-2xl font-bold text-gray-800">Selamat Datang!</h3>
              <p className="text-gray-600">
                Sistem Pendaftaran PorProv V Maluku Utara 2026
              </p>
              <p className="text-teal-600 font-semibold mt-2">"Malut Bangkit - Juara"</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Download JUKLAK */}
      <Card className="border-2 border-teal-100 bg-gradient-to-r from-yellow-50 to-orange-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Unduh Juknis & Juklak PorProv 2026
              </h3>
              <p className="text-gray-600">
                Dapatkan informasi lengkap mengenai pelaksanaan PorProv V Maluku Utara 2026
              </p>
            </div>
            <button className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-yellow-900 px-6 py-3 rounded-lg font-semibold transition-colors">
              <Download className="w-5 h-5" />
              Download PDF
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Information Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="border-2 border-teal-100 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <Users className="w-12 h-12 text-teal-600 mb-4" />
            <h4 className="font-bold text-lg mb-2">Pendaftaran Atlet</h4>
            <p className="text-sm text-gray-600">
              Input data atlet untuk setiap cabang olahraga yang diikuti
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-cyan-100 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <Calendar className="w-12 h-12 text-cyan-600 mb-4" />
            <h4 className="font-bold text-lg mb-2">Jadwal Pertandingan</h4>
            <p className="text-sm text-gray-600">
              Pantau jadwal pertandingan secara real-time
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-yellow-100 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <Medal className="w-12 h-12 text-yellow-600 mb-4" />
            <h4 className="font-bold text-lg mb-2">Perolehan Medali</h4>
            <p className="text-sm text-gray-600">
              Lihat klasemen dan perolehan medali
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Registration Info */}
      <Card className="border-2 border-green-100 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="pt-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Informasi Pendaftaran</h3>
          <div className="space-y-3 text-gray-700">
            <p>• Pastikan mengisi data dengan lengkap dan benar</p>
            <p>• Upload dokumen yang diperlukan (KTP, KK, Akta Kelahiran, dll)</p>
            <p>• Verifikasi data sebelum melakukan submit</p>
            <p>• Hubungi admin jika mengalami kendala</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
