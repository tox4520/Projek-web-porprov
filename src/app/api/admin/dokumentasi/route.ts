import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile } from 'fs/promises'
import path from 'path'

// GET all dokumentasi
export async function GET() {
  try {
    const dokumentasi = await db.dokumentasi.findMany({
      orderBy: { urutan: 'asc' }
    })
    return NextResponse.json(dokumentasi)
  } catch (error) {
    console.error('Error fetching dokumentasi:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data dokumentasi' },
      { status: 500 }
    )
  }
}

// POST create new dokumentasi
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const judul = formData.get('judul') as string
    const deskripsi = formData.get('deskripsi') as string
    const fileType = formData.get('fileType') as string // 'foto' or 'video'
    const file = formData.get('file') as File
    const urutan = parseInt(formData.get('urutan') as string) || 0

    if (!judul || !fileType || !file) {
      return NextResponse.json(
        { error: 'Judul, tipe file, dan file wajib diisi' },
        { status: 400 }
      )
    }

    // Save file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const fileName = `${Date.now()}-${file.name}`
    const filePath = path.join(process.cwd(), 'public/uploads/dokumentasi', fileName)
    await writeFile(filePath, buffer)

    // Create dokumentasi record
    const dokumentasi = await db.dokumentasi.create({
      data: {
        judul,
        deskripsi,
        fileType,
        filePath: `/uploads/dokumentasi/${fileName}`,
        urutan,
      }
    })

    return NextResponse.json(dokumentasi, { status: 201 })
  } catch (error) {
    console.error('Error creating dokumentasi:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat dokumentasi' },
      { status: 500 }
    )
  }
}
