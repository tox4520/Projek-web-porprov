import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH unverify athlete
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
      data: { verified: false }
    })

    return NextResponse.json({
      message: 'Verifikasi atlet berhasil dibatalkan',
      data: updated
    })
  } catch (error) {
    console.error('Error unverifying athlete:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membatalkan verifikasi' },
      { status: 500 }
    )
  }
}
