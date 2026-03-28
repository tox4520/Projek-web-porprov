import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH verify official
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
      data: { verified: true }
    })

    return NextResponse.json({
      message: 'Official berhasil diverifikasi',
      data: updated
    })
  } catch (error) {
    console.error('Error verifying official:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memverifikasi data' },
      { status: 500 }
    )
  }
}
