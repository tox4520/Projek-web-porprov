import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET all verification results summary
export async function GET(request: NextRequest) {
  try {
    // Get all verified athletes with their user info
    const verifiedAthletes = await db.atlet.findMany({
      where: { verified: true },
      include: {
        user: true,
        cabor: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get all verified cabor registrations
    const verifiedCaborRegs = await db.caborKabupaten.findMany({
      where: { verified: true },
      include: {
        user: true,
        cabor: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get all verified officials
    const verifiedOfficials = await db.official.findMany({
      where: { verified: true },
      include: {
        user: true,
        cabor: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get all verified payments
    const verifiedPayments = await db.pembayaran.findMany({
      include: {
        user: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Aggregate athlete data
    const atletSummary = aggregateAthletData(verifiedAthletes)

    // Aggregate cabor data with participation status
    const caborSummary = aggregateCaborData(verifiedCaborRegs)

    // Aggregate official data
    const officialSummary = aggregateOfficialData(verifiedOfficials)

    // Aggregate payment data
    const pembayaranSummary = aggregatePembayaranData(verifiedPayments)

    return NextResponse.json({
      atletSummary,
      caborSummary,
      officialSummary,
      pembayaranSummary
    })
  } catch (error) {
    console.error('Error fetching verification results:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data hasil verifikasi' },
      { status: 500 }
    )
  }
}

// Aggregate athlete data by kabupaten, cabor, and nomor kelas
function aggregateAthletData(athletes: any[]) {
  const grouped = new Map<string, any[]>()

  athletes.forEach(atlet => {
    const key = `${atlet.user.kabupaten}-${atlet.cabor.nama}-${atlet.cabor.nomorKelas}`
    if (!grouped.has(key)) {
      grouped.set(key, [])
    }
    grouped.get(key)!.push(atlet)
  })

  // Find duplicates within each group
  const duplicatesMap = new Map<string, Set<string>>()
  athletes.forEach(atlet => {
    const key = `${atlet.namaLengkap.toLowerCase()}-${atlet.tempatLahir.toLowerCase()}-${atlet.tanggalLahir}`
    if (!duplicatesMap.has(key)) {
      duplicatesMap.set(key, new Set())
    }
    duplicatesMap.get(key)!.add(atlet.id)
  })

  const atletSummary = Array.from(grouped.entries()).map(([key, group]) => {
    const [kabupaten, cabor, nomorKelas] = key.split('-')

    return {
      kabupaten,
      cabor,
      nomorKelas,
      jumlahAtlet: group.length,
      atlets: group.map(atlet => ({
        id: atlet.id,
        namaLengkap: atlet.namaLengkap,
        tempatLahir: atlet.tempatLahir,
        tanggalLahir: atlet.tanggalLahir,
        isDuplicate: (duplicatesMap.get(`${atlet.namaLengkap.toLowerCase()}-${atlet.tempatLahir.toLowerCase()}-${atlet.tanggalLahir}`)?.size || 0) > 1
      }))
    }
  })

  return atletSummary
}

// Aggregate cabor data and check participation
function aggregateCaborData(registrations: any[]) {
  const participationMap = new Map<string, Set<string>>()

  // Group by cabor name + nomor kelas, track unique kabupaten
  registrations.forEach(reg => {
    const key = `${reg.cabor.nama}-${reg.cabor.nomorKelas}`
    if (!participationMap.has(key)) {
      participationMap.set(key, new Set())
    }
    participationMap.get(key)!.add(reg.user.kabupaten)
  })

  const caborSummary = Array.from(participationMap.entries()).map(([key, kabupatenSet]) => {
    const [cabor, nomorKelas] = key.split('-')
    const kabupatenCount = kabupatenSet.size

    return {
      cabor,
      nomorKelas,
      jumlahKabupaten: kabupatenCount,
      status: kabupatenCount >= 4 ? 'Dipertandingkan' : 'Tidak Dipertandingkan'
    }
  })

  return caborSummary
}

// Aggregate official data by kabupaten
function aggregateOfficialData(officials: any[]) {
  const grouped = new Map<string, any[]>()

  officials.forEach(official => {
    const kabupaten = official.user.kabupaten
    if (!grouped.has(kabupaten)) {
      grouped.set(kabupaten, [])
    }
    grouped.get(kabupaten)!.push(official)
  })

  const officialSummary = Array.from(grouped.entries()).map(([kabupaten, group]) => {
    // Count by status
    const statusCounts = new Map<string, number>()
    group.forEach(official => {
      const status = official.status
      statusCounts.set(status, (statusCounts.get(status) || 0) + 1)
    })

    const detail = Array.from(statusCounts.entries()).map(([status, jumlah]) => ({
      status,
      jumlah
    }))

    return {
      kabupaten,
      jumlahOfficial: group.length,
      detail
    }
  })

  return officialSummary
}

// Aggregate payment data by kabupaten
function aggregatePembayaranData(payments: any[]) {
  return payments.map(payment => ({
    id: payment.id,
    userId: payment.userId,
    kabupaten: payment.user.kabupaten,
    namaBendahara: payment.namaBendahara,
    buktiPath: payment.buktiPath,
    tanggal: new Date(payment.createdAt).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }),
    status: payment.verified ? 'Terverifikasi' : 'Pending'
  }))
}
