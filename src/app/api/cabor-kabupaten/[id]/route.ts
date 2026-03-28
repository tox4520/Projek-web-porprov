import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// DELETE cabor kabupaten by id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.caborKabupaten.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Pendaftaran cabor berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting cabor kabupaten:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus data' },
      { status: 500 }
    )
  }
}
