import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all jadwal pertandingan
export async function GET() {
  try {
    const jadwal = await db.jadwalPertandingan.findMany({
      include: {
        cabor: true,
        hasil: true,
      },
      orderBy: [
        { tanggal: 'asc' },
        { waktu: 'asc' }
      ]
    })
    return NextResponse.json(jadwal)
  } catch (error) {
    console.error('Error fetching jadwal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data jadwal' },
      { status: 500 }
    )
  }
}

// POST create new jadwal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { caborId, nomor, tanggal, waktu, lokasi, pertandingan } = body

    const jadwal = await db.jadwalPertandingan.create({
      data: {
        caborId,
        nomor,
        tanggal,
        waktu,
        lokasi,
        pertandingan,
      }
    })

    return NextResponse.json(jadwal, { status: 201 })
  } catch (error) {
    console.error('Error creating jadwal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat jadwal' },
      { status: 500 }
    )
  }
}
