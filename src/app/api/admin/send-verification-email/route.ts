import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import nodemailer from 'nodemailer'

// POST send verification email to kabupaten
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, kabupaten, dataTypes } = body

    // Validate input
    if (!userId || !kabupaten || !dataTypes || !Array.isArray(dataTypes)) {
      return NextResponse.json(
        { error: 'Parameter tidak lengkap' },
        { status: 400 }
      )
    }

    // Get user email
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user || !user.email) {
      return NextResponse.json(
        { error: 'User tidak ditemukan atau tidak memiliki email' },
        { status: 404 }
      )
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    })

    // Format data types
    const dataTypesText = dataTypes.join(', ')

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_FROM || `"PorProv Maluku Utara 2026" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `Verifikasi Data PorProv V Maluku Utara 2026 - ${kabupaten}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%); padding: 30px 20px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">PorProv V Maluku Utara 2026</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">"Malut Bangkit - Juara"</p>
          </div>

          <div style="background: #f8fafc; padding: 30px; border-left: 4px solid #14b8a6; border-right: 4px solid #14b8a6;">
            <h2 style="color: #0f766e; margin-top: 0;">📧 Memo Verifikasi Data</h2>
            <p style="font-size: 16px; color: #334155; line-height: 1.6;">
              Selamat datang <strong>${kabupaten}</strong>...<br><br>
              Data Anda telah diverifikasi.
            </p>

            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px solid #e2e8f0;">
              <h3 style="color: #0f766e; margin-top: 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">
                Jenis Data yang Diverifikasi:
              </h3>
              <ul style="color: #334155; padding-left: 20px; margin: 10px 0;">
                ${dataTypes.map(type => `<li style="margin: 8px 0;">✅ ${type}</li>`).join('')}
              </ul>
            </div>

            <p style="font-size: 16px; color: #334155; font-style: italic; text-align: center; margin: 30px 0 10px 0;">
              Salam Olahraga 🏆
            </p>

            <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; margin: 0; font-size: 14px;">
                © 2026 Panitia PorProv Maluku Utara<br>
                <a href="#" style="color: #0d9488; text-decoration: none;">porprov2026.malutprov.go.id</a>
              </p>
            </div>
          </div>
        </div>
      `,
      text: `
        PorProv V Maluku Utara 2026
        "Malut Bangkit - Juara"

        MEMO VERIFIKASI DATA

        Selamat datang ${kabupaten}...

        Data Anda telah diverifikasi.

        Jenis Data yang Diverifikasi:
        ${dataTypes.map(type => `- ${type}`).join('\n')}

        Salam Olahraga

        © 2026 Panitia PorProv Maluku Utara
      `
    }

    // Send email
    await transporter.sendMail(mailOptions)

    return NextResponse.json({
      success: true,
      message: 'Email verifikasi berhasil dikirim',
      recipient: user.email,
      kabupaten: kabupaten
    })

  } catch (error) {
    console.error('Error sending verification email:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengirim email' },
      { status: 500 }
    )
  }
}
