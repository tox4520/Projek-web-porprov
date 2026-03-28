import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all cabors
export async function GET(request: NextRequest) {
  try {
    const cabors = await db.cabor.findMany({
      orderBy: { nama: 'asc' }
    })
    return NextResponse.json(cabors)
  } catch (error) {
    console.error('Error fetching cabors:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data cabor' },
      { status: 500 }
    )
  }
}

// POST create new cabor (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nama, nomorKelas } = body

    const cabor = await db.cabor.create({
      data: {
        nama,
        nomorKelas,
      }
    })

    return NextResponse.json(cabor, { status: 201 })
  } catch (error) {
    console.error('Error creating cabor:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat cabor' },
      { status: 500 }
    )
  }
}
