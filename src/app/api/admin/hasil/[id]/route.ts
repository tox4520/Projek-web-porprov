import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH update hasil
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { 
      kabupaten1,
      kabupaten2,
      skor1,
      skor2,
      juara1Kabupaten,
      juara2Kabupaten,
      juara3Kabupaten,
      catatan 
    } = body

    // Get existing hasil to update medals
    const existing = await db.hasilPertandingan.findUnique({
      where: { id }
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Hasil tidak ditemukan' },
        { status: 404 }
      )
    }

    // Update hasil
    const updated = await db.hasilPertandingan.update({
      where: { id },
      data: {
        ...(kabupaten1 && { kabupaten1 }),
        ...(kabupaten2 && { kabupaten2 }),
        ...(skor1 && { skor1 }),
        ...(skor2 && { skor2 }),
        ...(juara1Kabupaten && { juara1Kabupaten }),
        ...(juara2Kabupaten && { juara2Kabupaten }),
        ...(juara3Kabupaten && { juara3Kabupaten }),
        ...(catatan !== undefined && { catatan }),
      }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating hasil:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate hasil' },
      { status: 500 }
    )
  }
}

// DELETE hasil
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.hasilPertandingan.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Hasil berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting hasil:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus hasil' },
      { status: 500 }
    )
  }
}
