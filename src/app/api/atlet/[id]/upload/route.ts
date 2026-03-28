import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { uploadService } from '@/lib/uploadService'

// POST upload file for atlet
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: atletId } = await params

    // Verify atlet exists
    const atlet = await db.atlet.findUnique({
      where: { id: atletId },
      include: {
        user: true,
        cabor: true,
      },
    })

    if (!atlet) {
      return NextResponse.json(
        { error: 'Atlet tidak ditemukan' },
        { status: 404 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const fileType = formData.get('fileType') as string

    if (!file) {
      return NextResponse.json(
        { error: 'File diperlukan' },
        { status: 400 }
      )
    }

    if (!fileType) {
      return NextResponse.json(
        { error: 'Tipe file diperlukan' },
        { status: 400 }
      )
    }

    const validFileTypes = ['foto', 'ktp', 'kk', 'akta', 'surat_mutasi']
    if (!validFileTypes.includes(fileType)) {
      return NextResponse.json(
        { error: 'Tipe file tidak valid' },
        { status: 400 }
      )
    }

    // Get kabupaten and cabor info for folder structure
    const kabupatenName = atlet.user.kabupaten || 'unknown'
    const caborName = atlet.cabor.nama

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate unique filename
    const timestamp = Date.now()
    const uniqueFileName = `${timestamp}-${sanitizeFileName(file.name)}`

    // Upload to Google Drive (and local storage as backup)
    // Menu name: "Data Atlet", Subfolder: kabupaten/cabor/atletId
    const uploadResult = await uploadService.uploadFile(
      buffer,
      uniqueFileName,
      'Data Atlet',
      kabupatenName,
      file.type,
      `${sanitizeFileName(caborName)}/${atletId}/${fileType}`
    )

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error || 'Gagal mengupload file' },
        { status: 500 }
      )
    }

    // Create AtletFile record
    const atletFile = await db.atletFile.create({
      data: {
        atletId,
        fileType,
        fileName: file.name,
        filePath: uploadResult.filePath || '',
        fileSize: file.size,
        driveFileId: uploadResult.fileId,
        webViewLink: uploadResult.webViewLink,
      },
    })

    return NextResponse.json({
      message: 'File berhasil diupload',
      file: atletFile,
      googleDriveUrl: uploadResult.webViewLink,
    }, { status: 201 })
  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat upload file' },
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
