import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { unlink } from 'fs/promises'
import path from 'path'

// DELETE atlet by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: atletId } = await params

    // Get atlet with files
    const atlet = await db.atlet.findUnique({
      where: { id: atletId },
      include: { files: true }
    })

    if (!atlet) {
      return NextResponse.json(
        { error: 'Atlet tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete all physical files
    for (const file of atlet.files) {
      try {
        const filePath = path.join(process.cwd(), 'public', file.filePath)
        await unlink(filePath)
      } catch (error) {
        console.error(`Error deleting file ${file.fileName}:`, error)
        // Continue even if file deletion fails
      }
    }

    // Delete atlet (cascade will delete file records)
    await db.atlet.delete({
      where: { id: atletId }
    })

    return NextResponse.json({
      message: 'Atlet berhasil dihapus'
    })
  } catch (error) {
    console.error('Error deleting atlet:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus atlet' },
      { status: 500 }
    )
  }
}
