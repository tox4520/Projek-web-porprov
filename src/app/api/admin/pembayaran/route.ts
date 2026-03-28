import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all pembayarans with relations
export async function GET() {
  try {
    const pembayarans = await db.pembayaran.findMany({
      include: {
        user: true
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(pembayarans)
  } catch (error) {
    console.error('Error fetching pembayarans:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data pembayaran' },
      { status: 500 }
    )
  }
}
