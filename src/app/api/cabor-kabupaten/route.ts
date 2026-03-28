import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET cabor kabupaten by user
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID diperlukan' },
        { status: 400 }
      )
    }

    const caborKabupatens = await db.caborKabupaten.findMany({
      where: { userId },
      include: {
        cabor: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(caborKabupatens)
  } catch (error) {
    console.error('Error fetching cabor kabupaten:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data' },
      { status: 500 }
    )
  }
}

// POST save cabor kabupaten
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, data } = body

    // Delete existing cabor kabupaten for this user
    await db.caborKabupaten.deleteMany({
      where: { userId }
    })

    // Create new cabor kabupaten entries (only for checked items)
    const validData = data.filter((item: any) => item.putra || item.putri)
    const caborKabupatens = await Promise.all(
      validData.map((item: any) => 
        db.caborKabupaten.create({
          data: {
            userId,
            caborId: item.caborId,
            putra: item.putra || false,
            putri: item.putri || false,
            verified: false,
          }
        })
      )
    )

    return NextResponse.json(caborKabupatens)
  } catch (error) {
    console.error('Error saving cabor kabupaten:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan data' },
      { status: 500 }
    )
  }
}
