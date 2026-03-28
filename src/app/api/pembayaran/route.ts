import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET pembayaran by user
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID diperlukan' },
        { status: 400 }
      )
    }

    const pembayarans = await db.pembayaran.findMany({
      where: { userId },
      include: {
        user: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(pembayarans)
  } catch (error) {
    console.error('Error fetching pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data pembayaran' },
      { status: 500 }
    )
  }
}

// POST create new pembayaran
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''
    
    let userId: string
    let namaBendahara: string
    let buktiPath: string | null = null
    let buktiDriveId: string | null = null

    // Check if request is FormData (from form with file upload)
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()

      userId = formData.get('userId') as string
      namaBendahara = formData.get('namaBendahara') as string
      const buktiFile = formData.get('bukti') as File | null

      // Validate required fields
      if (!userId || !namaBendahara) {
        return NextResponse.json(
          { error: 'Field wajib harus diisi' },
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

      // Handle file upload
      const { uploadService } = await import('@/lib/uploadService')

      // Upload bukti if provided
      if (buktiFile && buktiFile.size > 0) {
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
    } 
    // Request is JSON (when bukti already uploaded separately)
    else if (contentType.includes('application/json')) {
      const body = await request.json()
      
      userId = body.userId
      namaBendahara = body.namaBendahara
      buktiPath = body.buktiPath || null
      buktiDriveId = body.buktiDriveId || null

      // Validate required fields
      if (!userId || !namaBendahara) {
        return NextResponse.json(
          { error: 'Field wajib harus diisi' },
          { status: 400 }
        )
      }
    } else {
      return NextResponse.json(
        { error: 'Content-Type tidak didukung' },
        { status: 400 }
      )
    }

    const pembayaran = await db.pembayaran.create({
      data: {
        userId,
        namaBendahara,
        buktiPath: buktiPath!,
        buktiDriveId: buktiDriveId,
        verified: false,
      },
      include: {
        user: true
      }
    })

    return NextResponse.json(pembayaran, { status: 201 })
  } catch (error) {
    console.error('Error creating pembayaran:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat data pembayaran' },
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
