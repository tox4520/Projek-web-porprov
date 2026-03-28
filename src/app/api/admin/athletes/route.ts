import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

// GET all athletes with relations
export async function GET() {
  try {
    const athletes = await db.atlet.findMany({
      include: {
        cabor: true,
        user: true,
        _count: {
          select: {
            files: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    return NextResponse.json(athletes)
  } catch (error) {
    console.error('Error fetching athletes:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data atlet' },
      { status: 500 }
    )
  }
}
