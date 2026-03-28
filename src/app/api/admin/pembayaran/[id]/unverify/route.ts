import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH unverify pembayaran
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: pembayaranId } = await params

    // Check if pembayaran exists
    const pembayaran = await db.pembayaran.findUnique({
      where: { id: pembayaranId }
    })

    if (!pembayaran) {
      return NextResponse.json(
        { error: 'Pembayaran tidak ditemukan' },
        { status: 404 }
      )
    }

    const updated = await db.pembayaran.update({
      where: { id: pembayaranId },
      data: { verified: false }
    })

    return NextResponse.json({
      message: 'Verifikasi pembayaran berhasil dibatalkan',
      data: updated
    })
  } catch (error) {
    console.error('Error unverifying pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membatalkan verifikasi' },
      { status: 500 }
    )
  }
}
