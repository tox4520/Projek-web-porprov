import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET officials by user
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

    const officials = await db.official.findMany({
      where: { userId },
      include: {
        cabor: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(officials)
  } catch (error) {
    console.error('Error fetching officials:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data official' },
      { status: 500 }
    )
  }
}

// POST create new official
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''
    
    let userId: string
    let status: string
    let namaLengkap: string
    let fotoPath: string | null = null
    let fotoDriveId: string | null = null
    let piagamPath: string | null = null
    let piagamDriveId: string | null = null
    let caborId: string | null = null

    // Check if request is FormData (from form with file uploads)
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()

      userId = formData.get('userId') as string
      status = formData.get('status') as string
      namaLengkap = formData.get('namaLengkap') as string
      const fotoFile = formData.get('foto') as File | null
      const piagamFile = formData.get('piagam') as File | null
      caborId = formData.get('caborId') as string | null

      // Validate required fields
      if (!userId || !status || !namaLengkap) {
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

      // Import uploadService dynamically
      const { uploadService } = await import('@/lib/uploadService')

      // Upload foto if provided
      if (fotoFile && fotoFile.size > 0) {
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

      // Upload piagam if provided
      if (piagamFile && piagamFile.size > 0) {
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
      if (status === 'pelatih' && !piagamPath) {
        return NextResponse.json(
          { error: 'Piagam wajib diupload untuk pelatih' },
          { status: 400 }
        )
      }
    } 
    // Request is JSON (from CSV import or form without files)
    else {
      const body = await request.json()
      
      userId = body.userId
      status = body.status
      namaLengkap = body.namaLengkap
      fotoPath = body.fotoPath || null
      fotoDriveId = body.fotoDriveId || null
      piagamPath = body.piagamPath || null
      piagamDriveId = body.piagamDriveId || null
      caborId = body.caborId || null

      // Validate required fields
      if (!userId || !status || !namaLengkap) {
        return NextResponse.json(
          { error: 'Field wajib harus diisi' },
          { status: 400 }
        )
      }

      // Validate that piagam path is provided for pelatih (when importing from CSV, piagam should be uploaded separately)
      if (status === 'pelatih' && !piagamPath) {
        // For CSV import, we'll allow creating without piagam, but user will need to upload it later
        console.warn('Official created without piagam for pelatih status')
      }
    }

    // Validate that cabor is provided for pelatih and asisten_pelatih
    if ((status === 'pelatih' || status === 'asisten_pelatih') && !caborId) {
      return NextResponse.json(
        { error: 'Cabor wajib dipilih untuk pelatih dan asisten pelatih' },
        { status: 400 }
      )
    }

    const official = await db.official.create({
      data: {
        userId,
        status,
        namaLengkap,
        fotoPath,
        fotoDriveId,
        piagamPath,
        piagamDriveId,
        caborId: caborId || null,
        verified: false,
      },
      include: {
        cabor: true
      }
    })

    return NextResponse.json(official, { status: 201 })
  } catch (error) {
    console.error('Error creating official:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat data official' },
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
