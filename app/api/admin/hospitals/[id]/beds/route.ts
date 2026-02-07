import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { BedType } from '@prisma/client'

type BedUnitUpdate = {
  type: BedType
  total: number
  available: number
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const body = await request.json()
  const units = (body?.units as BedUnitUpdate[]) || []

  if (!Array.isArray(units) || units.length === 0) {
    return NextResponse.json({ error: 'No bed units provided' }, { status: 400 })
  }

  const updates = units.map((unit) => {
    const total = Math.max(0, Number(unit.total))
    const available = Math.max(0, Math.min(total, Number(unit.available)))
    return prisma.bedUnit.upsert({
      where: { hospitalId_type: { hospitalId: id, type: unit.type } },
      update: { total, available },
      create: { hospitalId: id, type: unit.type, total, available },
    })
  })

  await prisma.$transaction(updates)

  await prisma.hospital.update({
    where: { id },
    data: { updatedAt: new Date() },
  })

  const hospital = await prisma.hospital.findUnique({
    where: { id },
    include: { bedUnits: true },
  })

  return NextResponse.json({ hospital })
}
