import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH update jadwal
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { caborId, nomor, tanggal, waktu, lokasi, pertandingan } = body

    const updated = await db.jadwalPertandingan.update({
      where: { id },
      data: {
        ...(caborId && { caborId }),
        ...(nomor && { nomor }),
        ...(tanggal && { tanggal }),
        ...(waktu && { waktu }),
        ...(lokasi && { lokasi }),
        ...(pertandingan && { pertandingan }),
      }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating jadwal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate jadwal' },
      { status: 500 }
    )
  }
}

// DELETE jadwal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.jadwalPertandingan.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Jadwal berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting jadwal:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus jadwal' },
      { status: 500 }
    )
  }
}
