import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET atlets by user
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

    const atlets = await db.atlet.findMany({
      where: { userId },
      include: {
        cabor: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(atlets)
  } catch (error) {
    console.error('Error fetching atlets:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data atlet' },
      { status: 500 }
    )
  }
}

// POST create new atlet
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, caborId, namaLengkap, tempatLahir, tanggalLahir, pendidikan, jenisKelamin } = body

    const atlet = await db.atlet.create({
      data: {
        userId,
        caborId,
        namaLengkap,
        tempatLahir,
        tanggalLahir,
        pendidikan,
        jenisKelamin,
        verified: false,
      }
    })

    return NextResponse.json(atlet, { status: 201 })
  } catch (error) {
    console.error('Error creating atlet:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat data atlet' },
      { status: 500 }
    )
  }
}
