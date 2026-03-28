import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all athlete files with relations
export async function GET() {
  try {
    const files = await db.atletFile.findMany({
      include: {
        atlet: {
          include: {
            cabor: true,
            user: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(files)
  } catch (error) {
    console.error('Error fetching athlete files:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data file' },
      { status: 500 }
    )
  }
}
