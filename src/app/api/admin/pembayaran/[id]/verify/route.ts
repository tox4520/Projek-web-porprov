import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH verify pembayaran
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
      data: { verified: true }
    })

    return NextResponse.json({
      message: 'Pembayaran berhasil diverifikasi',
      data: updated
    })
  } catch (error) {
    console.error('Error verifying pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memverifikasi data' },
      { status: 500 }
    )
  }
}
