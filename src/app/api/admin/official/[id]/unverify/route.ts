import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH unverify official
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: officialId } = await params

    // Check if official exists
    const official = await db.official.findUnique({
      where: { id: officialId }
    })

    if (!official) {
      return NextResponse.json(
        { error: 'Official tidak ditemukan' },
        { status: 404 }
      )
    }

    const updated = await db.official.update({
      where: { id: officialId },
      data: { verified: false }
    })

    return NextResponse.json({
      message: 'Verifikasi official berhasil dibatalkan',
      data: updated
    })
  } catch (error) {
    console.error('Error unverifying official:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membatalkan verifikasi' },
      { status: 500 }
    )
  }
}
