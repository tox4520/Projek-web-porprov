import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { uploadService } from '@/lib/uploadService'

// DELETE a specific file
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await params

    // Get file record
    const file = await db.atletFile.findUnique({
      where: { id: fileId },
    })

    if (!file) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete file from Google Drive and local storage
    await uploadService.deleteFile(file.filePath, file.driveFileId || undefined)

    // Delete database record
    await db.atletFile.delete({
      where: { id: fileId },
    })

    return NextResponse.json({
      message: 'File berhasil dihapus',
    })
  } catch (error) {
    console.error('Error deleting file:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus file' },
      { status: 500 }
    )
  }
}
