import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { uploadService } from '@/lib/uploadService'

// DELETE pembayaran by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: pembayaranId } = await params

    // Get pembayaran data
    const pembayaran = await db.pembayaran.findUnique({
      where: { id: pembayaranId }
    })

    if (!pembayaran) {
      return NextResponse.json(
        { error: 'Pembayaran tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete file from Google Drive and local storage
    if (pembayaran.buktiPath) {
      await uploadService.deleteFile(pembayaran.buktiPath, pembayaran.buktiDriveId || undefined)
    }

    // Delete from database
    await db.pembayaran.delete({
      where: { id: pembayaranId }
    })

    return NextResponse.json({
      message: 'Data pembayaran berhasil dihapus'
    })
  } catch (error) {
    console.error('Error deleting pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus data pembayaran' },
      { status: 500 }
    )
  }
}

// PATCH update pembayaran
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: pembayaranId } = await params
    const formData = await request.formData()

    const namaBendahara = formData.get('namaBendahara') as string | null
    const buktiFile = formData.get('bukti') as File | null

    // Get existing pembayaran data
    const pembayaran = await db.pembayaran.findUnique({
      where: { id: pembayaranId },
      include: { user: true }
    })

    if (!pembayaran) {
      return NextResponse.json(
        { error: 'Pembayaran tidak ditemukan' },
        { status: 404 }
      )
    }

    const kabupaten = pembayaran.user.kabupaten || 'unknown'

    // Handle file upload
    let buktiPath = pembayaran.buktiPath
    let buktiDriveId = pembayaran.buktiDriveId

    // Upload new bukti if provided
    if (buktiFile && buktiFile.size > 0) {
      // Delete old bukti
      if (pembayaran.buktiPath && pembayaran.buktiDriveId) {
        await uploadService.deleteFile(pembayaran.buktiPath, pembayaran.buktiDriveId)
      }

      // Upload new bukti
      const buktiBuffer = Buffer.from(await buktiFile.arrayBuffer())
      const timestamp = Date.now()
      const uniqueFileName = `bukti_${timestamp}_${sanitizeFileName(buktiFile.name)}`

      const uploadResult = await uploadService.uploadFile(
        buktiBuffer,
        uniqueFileName,
        'Data Pembayaran',
        kabupaten,
        buktiFile.type
      )

      if (uploadResult.success) {
        buktiPath = uploadResult.filePath || null
        buktiDriveId = uploadResult.fileId || null
      }
    }

    // Update pembayaran
    const updatedPembayaran = await db.pembayaran.update({
      where: { id: pembayaranId },
      data: {
        namaBendahara: namaBendahara || pembayaran.namaBendahara,
        buktiPath,
        buktiDriveId,
      },
      include: {
        user: true
      }
    })

    return NextResponse.json(updatedPembayaran)
  } catch (error) {
    console.error('Error updating pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate data pembayaran' },
      { status: 500 }
    )
  }
}

// Helper function to sanitize filenames
function sanitizeFileName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .toLowerCase()
}
