-- CreateEnum
CREATE TYPE "BedType" AS ENUM ('ICU', 'PEDIATRIC', 'MATERNITY', 'GENERAL');

-- CreateTable
CREATE TABLE "Hospital" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "isOpen" BOOLEAN NOT NULL DEFAULT true,
    "distanceKm" DOUBLE PRECISION,
    "mapX" DOUBLE PRECISION NOT NULL,
    "mapY" DOUBLE PRECISION NOT NULL,
    "specialties" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Hospital_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BedUnit" (
    "id" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "type" "BedType" NOT NULL,
    "total" INTEGER NOT NULL,
    "available" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BedUnit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Hospital_code_key" ON "Hospital"("code");

-- CreateIndex
CREATE UNIQUE INDEX "BedUnit_hospitalId_type_key" ON "BedUnit"("hospitalId", "type");

-- AddForeignKey
ALTER TABLE "BedUnit" ADD CONSTRAINT "BedUnit_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital"("id") ON DELETE CASCADE ON UPDATE CASCADE;
