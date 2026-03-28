import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all officials with relations
export async function GET() {
  try {
    const officials = await db.official.findMany({
      include: {
        user: true,
        cabor: true
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(officials)
  } catch (error) {
    console.error('Error fetching officials:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data official' },
      { status: 500 }
    )
  }
}
