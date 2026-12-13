-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Vendor" AS ENUM ('NVIDIA', 'AMD', 'Intel');

-- CreateTable
CREATE TABLE "Gpu" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "vendor" "Vendor" NOT NULL,
    "memoryGb" INTEGER NOT NULL,
    "memoryType" TEXT NOT NULL,
    "busWidth" INTEGER NOT NULL,
    "boostMhz" INTEGER NOT NULL,
    "tdpW" INTEGER NOT NULL,
    "releaseYear" INTEGER NOT NULL,
    "tpuScore" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Gpu_pkey" PRIMARY KEY ("id")
);
