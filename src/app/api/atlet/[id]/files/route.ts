import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all files for a specific atlet
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: atletId } = await params

    if (!atletId) {
      return NextResponse.json(
        { error: 'Atlet ID diperlukan' },
        { status: 400 }
      )
    }

    const files = await db.atletFile.findMany({
      where: { atletId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(files)
  } catch (error) {
    console.error('Error fetching atlet files:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data file' },
      { status: 500 }
    )
  }
}
