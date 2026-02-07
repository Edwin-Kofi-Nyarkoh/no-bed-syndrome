import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const hospital = await prisma.hospital.findUnique({
      where: { id },
      include: { bedUnits: true },
    })

    if (!hospital) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 })
    }

    return NextResponse.json({ hospital })
  } catch (error) {
    console.error('Error fetching hospital:', error)
    return NextResponse.json({ error: 'Failed to fetch hospital' }, { status: 500 })
  }
}
