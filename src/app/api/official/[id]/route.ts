import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { uploadService } from '@/lib/uploadService'

// DELETE official by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: officialId } = await params

    // Get official data
    const official = await db.official.findUnique({
      where: { id: officialId }
    })

    if (!official) {
      return NextResponse.json(
        { error: 'Official tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete files from Google Drive and local storage
    if (official.fotoPath) {
      await uploadService.deleteFile(official.fotoPath, official.fotoDriveId || undefined)
    }

    if (official.piagamPath) {
      await uploadService.deleteFile(official.piagamPath, official.piagamDriveId || undefined)
    }

    // Delete from database
    await db.official.delete({
      where: { id: officialId }
    })

    return NextResponse.json({
      message: 'Data official berhasil dihapus'
    })
  } catch (error) {
    console.error('Error deleting official:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus data official' },
      { status: 500 }
    )
  }
}

// PATCH update official
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: officialId } = await params
    const formData = await request.formData()

    const namaLengkap = formData.get('namaLengkap') as string | null
    const fotoFile = formData.get('foto') as File | null
    const piagamFile = formData.get('piagam') as File | null
    const caborId = formData.get('caborId') as string | null

    // Get existing official data
    const official = await db.official.findUnique({
      where: { id: officialId },
      include: { user: true }
    })

    if (!official) {
      return NextResponse.json(
        { error: 'Official tidak ditemukan' },
        { status: 404 }
      )
    }

    const kabupaten = official.user.kabupaten || 'unknown'

    // Handle file uploads
    let fotoPath: string | null = official.fotoPath
    let fotoDriveId: string | null = official.fotoDriveId
    let piagamPath: string | null = official.piagamPath
    let piagamDriveId: string | null = official.piagamDriveId

    // Upload new foto if provided
    if (fotoFile && fotoFile.size > 0) {
      // Delete old foto
      if (official.fotoPath && official.fotoDriveId) {
        await uploadService.deleteFile(official.fotoPath, official.fotoDriveId)
      }

      // Upload new foto
      const fotoBuffer = Buffer.from(await fotoFile.arrayBuffer())
      const timestamp = Date.now()
      const uniqueFileName = `foto_${timestamp}_${sanitizeFileName(fotoFile.name)}`

      const uploadResult = await uploadService.uploadFile(
        fotoBuffer,
        uniqueFileName,
        'Data Official',
        kabupaten,
        fotoFile.type,
        'foto'
      )

      if (uploadResult.success) {
        fotoPath = uploadResult.filePath || null
        fotoDriveId = uploadResult.fileId || null
      }
    }

    // Upload new piagam if provided
    if (piagamFile && piagamFile.size > 0) {
      // Delete old piagam
      if (official.piagamPath && official.piagamDriveId) {
        await uploadService.deleteFile(official.piagamPath, official.piagamDriveId)
      }

      // Upload new piagam
      const piagamBuffer = Buffer.from(await piagamFile.arrayBuffer())
      const timestamp = Date.now()
      const uniqueFileName = `piagam_${timestamp}_${sanitizeFileName(piagamFile.name)}`

      const uploadResult = await uploadService.uploadFile(
        piagamBuffer,
        uniqueFileName,
        'Data Official',
        kabupaten,
        piagamFile.type,
        'piagam'
      )

      if (uploadResult.success) {
        piagamPath = uploadResult.filePath || null
        piagamDriveId = uploadResult.fileId || null
      }
    }

    // Validate that piagam is provided for pelatih
    if (official.status === 'pelatih' && !piagamPath) {
      return NextResponse.json(
        { error: 'Piagam wajib diupload untuk pelatih' },
        { status: 400 }
      )
    }

    // Update official
    const updatedOfficial = await db.official.update({
      where: { id: officialId },
      data: {
        namaLengkap: namaLengkap || official.namaLengkap,
        fotoPath,
        fotoDriveId,
        piagamPath,
        piagamDriveId,
        caborId: caborId !== null ? caborId : official.caborId,
      },
      include: {
        cabor: true
      }
    })

    return NextResponse.json(updatedOfficial)
  } catch (error) {
    console.error('Error updating official:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate data official' },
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
