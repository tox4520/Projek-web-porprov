import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all hasil pertandingan
export async function GET() {
  try {
    const hasil = await db.hasilPertandingan.findMany({
      include: {
        jadwal: {
          include: {
            cabor: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(hasil)
  } catch (error) {
    console.error('Error fetching hasil:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data hasil' },
      { status: 500 }
    )
  }
}

// POST create new hasil
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      jadwalId,
      kabupaten1,
      kabupaten2,
      skor1,
      skor2,
      juara1Kabupaten,
      juara2Kabupaten,
      juara3Kabupaten,
      catatan 
    } = body

    // Check if hasil for this jadwal already exists
    const existing = await db.hasilPertandingan.findUnique({
      where: { jadwalId }
    })

    let hasil
    if (existing) {
      hasil = await db.hasilPertandingan.update({
        where: { jadwalId },
        data: {
          ...(kabupaten1 && { kabupaten1 }),
          ...(kabupaten2 && { kabupaten2 }),
          ...(skor1 && { skor1 }),
          ...(skor2 && { skor2 }),
          ...(juara1Kabupaten && { juara1Kabupaten }),
          ...(juara2Kabupaten && { juara2Kabupaten }),
          ...(juara3Kabupaten && { juara3Kabupaten }),
          ...(catatan !== undefined && { catatan }),
        }
      })
    } else {
      hasil = await db.hasilPertandingan.create({
        data: {
          jadwalId,
          kabupaten1,
          kabupaten2,
          skor1,
          skor2,
          juara1Kabupaten,
          juara2Kabupaten,
          juara3Kabupaten,
          catatan,
        }
      })
    }

    // Update medal standings
    if (juara1Kabupaten) {
      await updateMedal(juara1Kabupaten, 'emas', 1)
    }
    if (juara2Kabupaten) {
      await updateMedal(juara2Kabupaten, 'perak', 1)
    }
    if (juara3Kabupaten) {
      await updateMedal(juara3Kabupaten, 'perunggu', 1)
    }

    return NextResponse.json(hasil, { status: existing ? 200 : 201 })
  } catch (error) {
    console.error('Error creating hasil:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan hasil' },
      { status: 500 }
    )
  }
}

async function updateMedal(kabupaten: string, medalType: 'emas' | 'perak' | 'perunggu', count: number) {
  const existing = await db.perolehanMedali.findFirst({
    where: { kabupaten }
  })

  if (existing) {
    const updateData: any = {
      total: existing.total + count
    }
    
    if (medalType === 'emas') updateData.emas = existing.emas + count
    if (medalType === 'perak') updateData.perak = existing.perak + count
    if (medalType === 'perunggu') updateData.perunggu = existing.perunggu + count

    await db.perolehanMedali.update({
      where: { id: existing.id },
      data: updateData
    })
  } else {
    const createData: any = {
      kabupaten,
      total: count
    }
    
    if (medalType === 'emas') createData.emas = count
    if (medalType === 'perak') createData.perak = count
    if (medalType === 'perunggu') createData.perunggu = count

    await db.perolehanMedali.create({
      data: createData
    })
  }
}
