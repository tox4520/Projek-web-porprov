import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all cabor kabupaten with relations
export async function GET() {
  try {
    const recaps = await db.caborKabupaten.findMany({
      include: {
        user: true,
        cabor: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    return NextResponse.json(recaps)
  } catch (error) {
    console.error('Error fetching cobar recaps:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data rekap' },
      { status: 500 }
    )
  }
}
