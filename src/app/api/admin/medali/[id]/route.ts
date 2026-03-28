import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH update medali
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { emas, perak, perunggu, isManual } = body

    const total = (emas || 0) + (perak || 0) + (perunggu || 0)

    const updated = await db.perolehanMedali.update({
      where: { id },
      data: {
        ...(emas !== undefined && { emas }),
        ...(perak !== undefined && { perak }),
        ...(perunggu !== undefined && { perunggu }),
        total,
        ...(isManual !== undefined && { isManual }),
      }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating medali:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate perolehan medali' },
      { status: 500 }
    )
  }
}

// DELETE medali
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.perolehanMedali.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Perolehan medali berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting medali:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus perolehan medali' },
      { status: 500 }
    )
  }
}
