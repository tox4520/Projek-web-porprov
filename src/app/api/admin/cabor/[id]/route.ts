import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// DELETE cabor by id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: caborId } = await params

    // Check if cabor has related data
    const caborKabupatenCount = await db.caborKabupaten.count({
      where: { caborId }
    })

    const atletCount = await db.atlet.count({
      where: { caborId }
    })

    const jadwalCount = await db.jadwalPertandingan.count({
      where: { caborId }
    })

    if (caborKabupatenCount > 0 || atletCount > 0 || jadwalCount > 0) {
      return NextResponse.json(
        { 
          error: 'Tidak dapat menghapus cabor',
          message: 'Cabor ini masih memiliki data terkait (pendaftaran, atlet, atau jadwal). Hapus data terkait terlebih dahulu.'
        },
        { status: 400 }
      )
    }

    await db.cabor.delete({
      where: { id: caborId }
    })

    return NextResponse.json({ 
      message: 'Cabor berhasil dihapus' 
    })
  } catch (error) {
    console.error('Error deleting cabor:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus data cabor' },
      { status: 500 }
    )
  }
}
