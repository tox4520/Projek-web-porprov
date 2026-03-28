import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // Add CORS headers
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { headers, status: 200 })
    }

    // Test database connection
    try {
      await db.$connect()
    } catch (dbError) {
      console.error('Database connection error:', dbError)
      return NextResponse.json(
        {
          error: 'Database connection failed',
          details: process.env.NODE_ENV === 'development' ? String(dbError) : undefined
        },
        { status: 500, headers }
      )
    }

    const body = await request.json()
    const { email, password, name, kabupaten } = body

    // Validate input
    if (!email || !password || !name || !kabupaten) {
      return NextResponse.json(
        { error: 'Semua field harus diisi' },
        { status: 400, headers }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 400, headers }
      )
    }

    // Create new user
    const user = await db.user.create({
      data: {
        email,
        password, // In production, use bcrypt.hash()
        name,
        kabupaten,
        role: 'KABUPATEN',
      }
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        kabupaten: user.kabupaten,
      }
    }, { status: 201, headers })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      {
        error: 'Terjadi kesalahan saat registrasi',
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined
      },
      { status: 500 }
    )
  }
}

// Handle OPTIONS request for CORS
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
