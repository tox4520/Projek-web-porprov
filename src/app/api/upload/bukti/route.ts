import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { uploadService } from '@/lib/uploadService'

// POST upload bukti pembayaran
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const userId = formData.get('userId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'File diperlukan' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID diperlukan' },
        { status: 400 }
      )
    }

    // Validate file type (PDF or Image)
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipe file harus PDF atau gambar' },
        { status: 400 }
      )
    }

    // Get user info for folder structure
    const user = await db.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    const kabupaten = user.kabupaten || 'unknown'

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate unique filename
    const timestamp = Date.now()
    const ext = file.name.split('.').pop()
    const uniqueFileName = `bukti_${userId}_${timestamp}.${ext}`

    // Upload to Google Drive (and local storage as backup)
    const uploadResult = await uploadService.uploadFile(
      buffer,
      uniqueFileName,
      'Data Pembayaran',
      kabupaten,
      file.type
    )

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error || 'Gagal mengupload bukti pembayaran' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Bukti pembayaran berhasil diupload',
      filePath: uploadResult.filePath,
      fileId: uploadResult.fileId,
      webViewLink: uploadResult.webViewLink,
    }, { status: 201 })
  } catch (error) {
    console.error('Error uploading bukti pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat upload bukti pembayaran' },
      { status: 500 }
    )
  }
}
