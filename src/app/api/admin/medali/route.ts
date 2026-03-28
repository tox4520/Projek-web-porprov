import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all perolehan medali
export async function GET() {
  try {
    const medali = await db.perolehanMedali.findMany({
      orderBy: [
        { emas: 'desc' },
        { perak: 'desc' },
        { perunggu: 'desc' }
      ]
    })
    return NextResponse.json(medali)
  } catch (error) {
    console.error('Error fetching medali:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data perolehan medali' },
      { status: 500 }
    )
  }
}

// POST create or update perolehan medali
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { kabupaten, emas, perak, perunggu, isManual } = body

    const total = (emas || 0) + (perak || 0) + (perunggu || 0)

    // Check if already exists
    const existing = await db.perolehanMedali.findFirst({
      where: { kabupaten }
    })

    let result
    if (existing) {
      result = await db.perolehanMedali.update({
        where: { id: existing.id },
        data: {
          emas: emas || 0,
          perak: perak || 0,
          perunggu: perunggu || 0,
          total,
          isManual: isManual || false,
        }
      })
    } else {
      result = await db.perolehanMedali.create({
        data: {
          kabupaten,
          emas: emas || 0,
          perak: perak || 0,
          perunggu: perunggu || 0,
          total,
          isManual: isManual || false,
        }
      })
    }

    return NextResponse.json(result, { status: existing ? 200 : 201 })
  } catch (error) {
    console.error('Error creating/updating medali:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan perolehan medali' },
      { status: 500 }
    )
  }
}
