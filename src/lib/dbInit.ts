import { PrismaClient } from '@prisma/client'
import { promises as fs } from 'fs'
import path from 'path'

// Initialize database folder and file if they don't exist
export async function initDatabase() {
  try {
    // Ensure db directory exists
    const dbDir = path.join(process.cwd(), 'db')
    await fs.mkdir(dbDir, { recursive: true })

    // Test database connection and create schema
    const prisma = new PrismaClient()
    await prisma.$connect()

    // Ensure admin user exists
    let adminUser = await prisma.user.findUnique({
      where: { email: 'admin@porprov2026.local' }
    })

    if (!adminUser) {
      adminUser = await prisma.user.create({
        data: {
          email: 'admin@porprov2026.local',
          name: 'Administrator',
          password: '12345',
          role: 'ADMIN',
          kabupaten: 'Pusat',
        }
      })
      console.log('✓ Admin user created')
    }

    await prisma.$disconnect()
    console.log('✓ Database initialized successfully')
    return true
  } catch (error) {
    console.error('❌ Database initialization error:', error)
    return false
  }
}
