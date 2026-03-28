import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH verify athlete
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: atletId } = await params

    // Check if atlet exists
    const atlet = await db.atlet.findUnique({
      where: { id: atletId }
    })

    if (!atlet) {
      return NextResponse.json(
        { error: 'Atlet tidak ditemukan' },
        { status: 404 }
      )
    }

    const updated = await db.atlet.update({
      where: { id: atletId },
      data: { verified: true }
    })

    return NextResponse.json({
      message: 'Atlet berhasil diverifikasi',
      data: updated
    })
  } catch (error) {
    console.error('Error verifying athlete:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memverifikasi data' },
      { status: 500 }
    )
  }
}
