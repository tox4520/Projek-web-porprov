import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { unlink } from 'fs/promises'
import path from 'path'

// DELETE athlete file
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const file = await db.atletFile.findUnique({
      where: { id }
    })

    if (!file) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete physical file
    const filePath = path.join(process.cwd(), 'public', file.filePath)
    try {
      await unlink(filePath)
    } catch (e) {
      // File might not exist, ignore
    }

    // Delete from database
    await db.atletFile.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'File berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting athlete file:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus file' },
      { status: 500 }
    )
  }
}
