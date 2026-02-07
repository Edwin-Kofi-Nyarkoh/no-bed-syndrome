require("dotenv/config")
const bcrypt = require("bcryptjs")
const { PrismaClient } = require("@prisma/client")

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@kwanpabeds.com"
  const name = process.env.ADMIN_NAME || "Admin"
  const password = process.env.ADMIN_PASSWORD || "Admin123!"
  const hospitalId = process.env.ADMIN_HOSPITAL_ID || "ALL"

  const hashedPassword = await bcrypt.hash(password, 12)

  await prisma.user.upsert({
    where: { email },
    update: {
      name,
      password: hashedPassword,
      role: "ADMIN",
      hospitalId,
    },
    create: {
      name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      hospitalId,
    },
  })

  const hospitalSeed = [
    {
      code: "KW-UNI-001",
      name: "University Hospital",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 123-4421",
      isOpen: true,
      distanceKm: 2.6,
      mapX: 52,
      mapY: 38,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 20, available: 12 },
        { type: "PEDIATRIC", total: 18, available: 8 },
        { type: "MATERNITY", total: 12, available: 6 },
        { type: "GENERAL", total: 40, available: 18 },
      ],
    },
    {
      code: "KW-CCT-002",
      name: "Cape Coast Teaching Hospital",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 332-1144",
      isOpen: true,
      distanceKm: 3.1,
      mapX: 25,
      mapY: 33,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 10, available: 2 },
        { type: "PEDIATRIC", total: 10, available: 0 },
        { type: "MATERNITY", total: 8, available: 1 },
        { type: "GENERAL", total: 30, available: 0 },
      ],
    },
    {
      code: "KW-BGD-003",
      name: "Baiden-Ghartey Hospital",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 927-1110",
      isOpen: true,
      distanceKm: 4.0,
      mapX: 70,
      mapY: 34,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 12, available: 3 },
        { type: "PEDIATRIC", total: 20, available: 12 },
        { type: "MATERNITY", total: 10, available: 5 },
        { type: "GENERAL", total: 24, available: 0 },
      ],
    },
    {
      code: "KW-LSM-004",
      name: "Life Sciences Medical",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 913-2210",
      isOpen: true,
      distanceKm: 5.2,
      mapX: 18,
      mapY: 66,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 12, available: 3 },
        { type: "PEDIATRIC", total: 16, available: 8 },
        { type: "MATERNITY", total: 8, available: 5 },
        { type: "GENERAL", total: 16, available: 0 },
      ],
    },
    {
      code: "KW-CRH-005",
      name: "Central Regional Hospital",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 411-2445",
      isOpen: true,
      distanceKm: 5.8,
      mapX: 58,
      mapY: 78,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 20, available: 6 },
        { type: "PEDIATRIC", total: 10, available: 4 },
        { type: "MATERNITY", total: 12, available: 6 },
        { type: "GENERAL", total: 30, available: 10 },
      ],
    },
    {
      code: "KW-SSC-006",
      name: "Cape Coast Sports Stadium Clinic",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 771-4409",
      isOpen: true,
      distanceKm: 6.4,
      mapX: 63,
      mapY: 56,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 6, available: 1 },
        { type: "PEDIATRIC", total: 4, available: 0 },
        { type: "MATERNITY", total: 6, available: 2 },
        { type: "GENERAL", total: 12, available: 0 },
      ],
    },
    {
      code: "KW-ANK-007",
      name: "Ankaful Psychiatric Hospital",
      address: "Old site, UCC Campus",
      city: "Cape Coast",
      phone: "(055) 601-3320",
      isOpen: true,
      distanceKm: 7.1,
      mapX: 82,
      mapY: 50,
      specialties: ["ICU", "Pediatric", "Maternity", "General"],
      bedUnits: [
        { type: "ICU", total: 4, available: 0 },
        { type: "PEDIATRIC", total: 4, available: 0 },
        { type: "MATERNITY", total: 4, available: 0 },
        { type: "GENERAL", total: 12, available: 0 },
      ],
    },
  ]

  for (const hospital of hospitalSeed) {
    const created = await prisma.hospital.upsert({
      where: { code: hospital.code },
      update: {
        name: hospital.name,
        address: hospital.address,
        city: hospital.city,
        phone: hospital.phone,
        isOpen: hospital.isOpen,
        distanceKm: hospital.distanceKm,
        mapX: hospital.mapX,
        mapY: hospital.mapY,
        specialties: hospital.specialties,
      },
      create: {
        code: hospital.code,
        name: hospital.name,
        address: hospital.address,
        city: hospital.city,
        phone: hospital.phone,
        isOpen: hospital.isOpen,
        distanceKm: hospital.distanceKm,
        mapX: hospital.mapX,
        mapY: hospital.mapY,
        specialties: hospital.specialties,
      },
    })

    for (const unit of hospital.bedUnits) {
      await prisma.bedUnit.upsert({
        where: { hospitalId_type: { hospitalId: created.id, type: unit.type } },
        update: { total: unit.total, available: unit.available },
        create: {
          hospitalId: created.id,
          type: unit.type,
          total: unit.total,
          available: unit.available,
        },
      })
    }
  }

  console.log("Seed complete:", { admin: email, hospitals: hospitalSeed.length })
}

main()
  .catch((error) => {
    console.error("Seed error:", error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
