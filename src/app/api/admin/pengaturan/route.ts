import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile } from 'fs/promises'
import path from 'path'

// GET all settings grouped by category
export async function GET() {
  try {
    const settings = await db.settings.findMany({
      orderBy: { key: 'asc' }
    })

    // Group by category
    const grouped = settings.reduce((acc, setting) => {
      const category = setting.category || 'general'
      if (!acc[category]) {
        acc[category] = {}
      }
      acc[category][setting.key] = setting.value
      return acc
    }, {} as Record<string, Record<string, string>>)

    return NextResponse.json(grouped)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil pengaturan' },
      { status: 500 }
    )
  }
}

// POST update settings
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const action = formData.get('action') as string

    if (action === 'update-theme') {
      // Update theme settings
      const primaryColor = formData.get('primaryColor') as string
      const secondaryColor = formData.get('secondaryColor') as string
      const titleColor = formData.get('titleColor') as string
      const textColor = formData.get('textColor') as string

      const updates = [
        db.settings.upsert({
          where: { key: 'primaryColor' },
          update: { value: primaryColor },
          create: { key: 'primaryColor', value: primaryColor, category: 'theme' }
        }),
        db.settings.upsert({
          where: { key: 'secondaryColor' },
          update: { value: secondaryColor },
          create: { key: 'secondaryColor', value: secondaryColor, category: 'theme' }
        }),
        db.settings.upsert({
          where: { key: 'titleColor' },
          update: { value: titleColor },
          create: { key: 'titleColor', value: titleColor, category: 'theme' }
        }),
        db.settings.upsert({
          where: { key: 'textColor' },
          update: { value: textColor },
          create: { key: 'textColor', value: textColor, category: 'theme' }
        }),
      ]

      await Promise.all(updates)
    } else if (action === 'update-titles') {
      // Update title settings
      const landingTitle = formData.get('landingTitle') as string
      const dashboardTitle = formData.get('dashboardTitle') as string
      const titleSize = formData.get('titleSize') as string

      const updates = [
        db.settings.upsert({
          where: { key: 'landingTitle' },
          update: { value: landingTitle },
          create: { key: 'landingTitle', value: landingTitle, category: 'titles' }
        }),
        db.settings.upsert({
          where: { key: 'dashboardTitle' },
          update: { value: dashboardTitle },
          create: { key: 'dashboardTitle', value: dashboardTitle, category: 'titles' }
        }),
        db.settings.upsert({
          where: { key: 'titleSize' },
          update: { value: titleSize },
          create: { key: 'titleSize', value: titleSize, category: 'titles' }
        }),
      ]

      await Promise.all(updates)
    } else if (action === 'update-juklak') {
      // Update JUKLAK link
      const juklakLink = formData.get('juklakLink') as string

      await db.settings.upsert({
        where: { key: 'juklakLink' },
        update: { value: juklakLink },
        create: { key: 'juklakLink', value: juklakLink, category: 'juklak' }
      })
    } else if (action === 'upload-logo') {
      // Upload logo
      const file = formData.get('file') as File
      if (!file) {
        return NextResponse.json({ error: 'File wajib diupload' }, { status: 400 })
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const fileName = `logo-${Date.now()}${path.extname(file.name)}`
      const filePath = path.join(process.cwd(), 'public/uploads/settings', fileName)
      await writeFile(filePath, buffer)

      await db.settings.upsert({
        where: { key: 'logoPath' },
        update: { value: `/uploads/settings/${fileName}` },
        create: { key: 'logoPath', value: `/uploads/settings/${fileName}`, category: 'logo' }
      })

      return NextResponse.json({ 
        message: 'Logo berhasil diupload',
        path: `/uploads/settings/${fileName}`
      })
    } else if (action === 'update-menu') {
      // Update menu visibility/order
      const menuConfig = formData.get('menuConfig') as string
      const menuItems = JSON.parse(menuConfig)

      await db.settings.upsert({
        where: { key: 'menuConfig' },
        update: { value: menuConfig },
        create: { key: 'menuConfig', value: menuConfig, category: 'menu' }
      })
    }

    return NextResponse.json({ message: 'Pengaturan berhasil diupdate' })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate pengaturan' },
      { status: 500 }
    )
  }
}
