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
    const { email, password } = body

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan password harus diisi' },
        { status: 400, headers }
      )
    }

    console.log('Login attempt for:', email)

    // Special admin login
    if (email === 'admin' && password === '12345') {
      try {
        // Check if admin user exists, create if not
        let adminUser = await db.user.findUnique({
          where: { email: 'admin@porprov2026.local' }
        })

        if (!adminUser) {
          console.log('Creating admin user...')
          adminUser = await db.user.create({
            data: {
              email: 'admin@porprov2026.local',
              name: 'Administrator',
              password: '12345', // In production, use hashed password
              role: 'ADMIN',
              kabupaten: 'Pusat',
            }
          })
          console.log('Admin user created successfully')
        }

        const response = NextResponse.json({
          success: true,
          token: 'admin-token-' + Date.now(),
          user: {
            id: adminUser.id,
            email: adminUser.email,
            name: adminUser.name,
            role: adminUser.role,
            kabupaten: adminUser.kabupaten,
          }
        }, { headers })

        return response
      } catch (adminError) {
        console.error('Admin login error:', adminError)
        return NextResponse.json(
          {
            error: 'Gagal membuat admin user',
            details: process.env.NODE_ENV === 'development' ? String(adminError) : undefined
          },
          { status: 500, headers }
        )
      }
    }

    // Regular user login
    try {
      const user = await db.user.findUnique({
        where: { email }
      })

      if (!user) {
        console.log('User not found:', email)
        return NextResponse.json(
          { error: 'Email atau password salah' },
          { status: 401, headers }
        )
      }

      // In production, use bcrypt.compare for password verification
      if (user.password !== password) {
        console.log('Password mismatch for:', email)
        return NextResponse.json(
          { error: 'Email atau password salah' },
          { status: 401, headers }
        )
      }

      console.log('Login successful for:', email)

      return NextResponse.json({
        success: true,
        token: 'user-token-' + Date.now(),
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          kabupaten: user.kabupaten,
        }
      }, { headers })
    } catch (userError) {
      console.error('User lookup error:', userError)
      return NextResponse.json(
        {
          error: 'Gagal mencari user',
          details: process.env.NODE_ENV === 'development' ? String(userError) : undefined
        },
        { status: 500, headers }
      )
    }
  } catch (error) {
    console.error('Unexpected login error:', error)
    return NextResponse.json(
      {
        error: 'Terjadi kesalahan saat login',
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
