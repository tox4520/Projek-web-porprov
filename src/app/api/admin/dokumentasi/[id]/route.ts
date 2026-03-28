import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile, unlink } from 'fs/promises'
import path from 'path'

// PATCH update dokumentasi
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const formData = await request.formData()
    const judul = formData.get('judul') as string
    const deskripsi = formData.get('deskripsi') as string
    const urutan = formData.get('urutan') as string
    const aktif = formData.get('aktif') as string
    const file = formData.get('file') as File | null

    // Get existing dokumentasi
    const existing = await db.dokumentasi.findUnique({
      where: { id }
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Dokumentasi tidak ditemukan' },
        { status: 404 }
      )
    }

    let filePath = existing.filePath

    // If new file uploaded, save it
    if (file && file.size > 0) {
      // Delete old file
      const oldPath = path.join(process.cwd(), 'public', existing.filePath)
      try {
        await unlink(oldPath)
      } catch (e) {
        // File might not exist, ignore
      }

      // Save new file
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const fileName = `${Date.now()}-${file.name}`
      const newFilePath = path.join(process.cwd(), 'public/uploads/dokumentasi', fileName)
      await writeFile(newFilePath, buffer)
      filePath = `/uploads/dokumentasi/${fileName}`
    }

    // Update dokumentasi
    const updated = await db.dokumentasi.update({
      where: { id },
      data: {
        ...(judul && { judul }),
        ...(deskripsi !== null && { deskripsi: deskripsi || null }),
        ...(urutan && { urutan: parseInt(urutan) }),
        ...(aktif && { aktif: aktif === 'true' }),
        ...(file && file.size > 0 && { filePath }),
      }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating dokumentasi:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate dokumentasi' },
      { status: 500 }
    )
  }
}

// DELETE dokumentasi
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const dokumentasi = await db.dokumentasi.findUnique({
      where: { id }
    })

    if (!dokumentasi) {
      return NextResponse.json(
        { error: 'Dokumentasi tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete file
    const filePath = path.join(process.cwd(), 'public', dokumentasi.filePath)
    try {
      await unlink(filePath)
    } catch (e) {
      // File might not exist, ignore
    }

    // Delete from database
    await db.dokumentasi.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Dokumentasi berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting dokumentasi:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus dokumentasi' },
      { status: 500 }
    )
  }
}
