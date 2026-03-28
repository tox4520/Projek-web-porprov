import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH unverify cabor kabupaten
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: recapId } = await params

    // Check if recap exists
    const recap = await db.caborKabupaten.findUnique({
      where: { id: recapId }
    })

    if (!recap) {
      return NextResponse.json(
        { error: 'Data tidak ditemukan' },
        { status: 404 }
      )
    }

    const updated = await db.caborKabupaten.update({
      where: { id: recapId },
      data: { verified: false }
    })

    return NextResponse.json({
      message: 'Verifikasi berhasil dibatalkan',
      data: updated
    })
  } catch (error) {
    console.error('Error unverifying cabor kabupaten:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membatalkan verifikasi' },
      { status: 500 }
    )
  }
}
