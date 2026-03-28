import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Initialize default data for testing
export async function POST() {
  try {
    // Check if cabors already exist
    const existingCabors = await db.cabor.count()
    
    if (existingCabors === 0) {
      // Add default cabors
      const defaultCabors = [
        { nama: 'Atletik', nomorKelas: 'Lari 100m Putra' },
        { nama: 'Atletik', nomorKelas: 'Lari 100m Putri' },
        { nama: 'Renang', nomorKelas: 'Gaya Bebas 50m Putra' },
        { nama: 'Renang', nomorKelas: 'Gaya Bebas 50m Putri' },
        { nama: 'Sepak Bola', nomorKelas: 'Beregu Putra' },
        { nama: 'Bola Voli', nomorKelas: 'Beregu Putra' },
        { nama: 'Bola Voli', nomorKelas: 'Beregu Putri' },
        { nama: 'Bola Basket', nomorKelas: 'Beregu Putra' },
        { nama: 'Bola Basket', nomorKelas: 'Beregu Putri' },
        { nama: 'Badminton', nomorKelas: 'Tunggal Putra' },
        { nama: 'Badminton', nomorKelas: 'Tunggal Putri' },
        { nama: 'Tenis Meja', nomorKelas: 'Tunggal Putra' },
        { nama: 'Tenis Meja', nomorKelas: 'Tunggal Putri' },
        { nama: 'Pencak Silat', nomorKelas: 'Tanding Putra' },
        { nama: 'Pencak Silat', nomorKelas: 'Tanding Putri' },
        { nama: 'Karate', nomorKelas: 'Kumite Putra' },
        { nama: 'Karate', nomorKelas: 'Kumite Putri' },
      ]

      await db.cabor.createMany({
        data: defaultCabors
      })
    }

    return NextResponse.json({ 
      message: 'Data default berhasil diinisialisasi',
      caborsCount: existingCabors === 0 ? 17 : existingCabors
    })
  } catch (error) {
    console.error('Error initializing data:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat inisialisasi data' },
      { status: 500 }
    )
  }
}
