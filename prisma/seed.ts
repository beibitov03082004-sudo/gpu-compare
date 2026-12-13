import { PrismaClient, Vendor } from "@prisma/client";

const prisma = new PrismaClient();

type GpuSeed = {
  name: string;
  vendor: Vendor;
  memoryGb: number;
  memoryType: string;
  busWidth: number;
  boostMhz: number;
  tdpW: number;
  releaseYear: number;
  tpuScore: number;
};

// Учебные индексы: порядок силы согласован с публичными относительными
// рейтингами TechPowerUp. Это не копия их базы.
const gpus: GpuSeed[] = [
  { name: "GeForce RTX 5090", vendor: "NVIDIA", memoryGb: 32, memoryType: "GDDR7", busWidth: 512, boostMhz: 2407, tdpW: 575, releaseYear: 2025, tpuScore: 140 },
  { name: "GeForce RTX 5080", vendor: "NVIDIA", memoryGb: 16, memoryType: "GDDR7", busWidth: 256, boostMhz: 2617, tdpW: 360, releaseYear: 2025, tpuScore: 108 },
  { name: "GeForce RTX 4090", vendor: "NVIDIA", memoryGb: 24, memoryType: "GDDR6X", busWidth: 384, boostMhz: 2520, tdpW: 450, releaseYear: 2022, tpuScore: 100 },
  { name: "GeForce RTX 5070 Ti", vendor: "NVIDIA", memoryGb: 16, memoryType: "GDDR7", busWidth: 256, boostMhz: 2452, tdpW: 300, releaseYear: 2025, tpuScore: 92 },
  { name: "Radeon RX 9070 XT", vendor: "AMD", memoryGb: 16, memoryType: "GDDR6", busWidth: 256, boostMhz: 2970, tdpW: 304, releaseYear: 2025, tpuScore: 86 },
  { name: "GeForce RTX 4080 Super", vendor: "NVIDIA", memoryGb: 16, memoryType: "GDDR6X", busWidth: 256, boostMhz: 2550, tdpW: 320, releaseYear: 2024, tpuScore: 84 },
  { name: "Radeon RX 7900 XTX", vendor: "AMD", memoryGb: 24, memoryType: "GDDR6", busWidth: 384, boostMhz: 2499, tdpW: 355, releaseYear: 2022, tpuScore: 80 },
  { name: "GeForce RTX 5070", vendor: "NVIDIA", memoryGb: 12, memoryType: "GDDR7", busWidth: 192, boostMhz: 2512, tdpW: 250, releaseYear: 2025, tpuScore: 76 },
  { name: "Radeon RX 9070", vendor: "AMD", memoryGb: 16, memoryType: "GDDR6", busWidth: 256, boostMhz: 2520, tdpW: 220, releaseYear: 2025, tpuScore: 74 },
  { name: "GeForce RTX 4070 Ti Super", vendor: "NVIDIA", memoryGb: 16, memoryType: "GDDR6X", busWidth: 256, boostMhz: 2610, tdpW: 285, releaseYear: 2024, tpuScore: 72 },
  { name: "Radeon RX 7900 XT", vendor: "AMD", memoryGb: 20, memoryType: "GDDR6", busWidth: 320, boostMhz: 2394, tdpW: 315, releaseYear: 2022, tpuScore: 70 },
  { name: "GeForce RTX 4070 Super", vendor: "NVIDIA", memoryGb: 12, memoryType: "GDDR6X", busWidth: 192, boostMhz: 2475, tdpW: 220, releaseYear: 2024, tpuScore: 62 },
  { name: "GeForce RTX 4070", vendor: "NVIDIA", memoryGb: 12, memoryType: "GDDR6X", busWidth: 192, boostMhz: 2475, tdpW: 200, releaseYear: 2023, tpuScore: 56 },
  { name: "Radeon RX 7800 XT", vendor: "AMD", memoryGb: 16, memoryType: "GDDR6", busWidth: 256, boostMhz: 2430, tdpW: 263, releaseYear: 2023, tpuScore: 55 },
  { name: "Radeon RX 7700 XT", vendor: "AMD", memoryGb: 12, memoryType: "GDDR6", busWidth: 192, boostMhz: 2544, tdpW: 245, releaseYear: 2023, tpuScore: 46 },
  { name: "GeForce RTX 4060 Ti 16GB", vendor: "NVIDIA", memoryGb: 16, memoryType: "GDDR6", busWidth: 128, boostMhz: 2535, tdpW: 165, releaseYear: 2023, tpuScore: 43 },
  { name: "GeForce RTX 4060 Ti", vendor: "NVIDIA", memoryGb: 8, memoryType: "GDDR6", busWidth: 128, boostMhz: 2535, tdpW: 160, releaseYear: 2023, tpuScore: 42 },
  { name: "Arc B580", vendor: "Intel", memoryGb: 12, memoryType: "GDDR6", busWidth: 192, boostMhz: 2670, tdpW: 190, releaseYear: 2024, tpuScore: 40 },
  { name: "Radeon RX 7600 XT", vendor: "AMD", memoryGb: 16, memoryType: "GDDR6", busWidth: 128, boostMhz: 2755, tdpW: 190, releaseYear: 2024, tpuScore: 36 },
  { name: "GeForce RTX 4060", vendor: "NVIDIA", memoryGb: 8, memoryType: "GDDR6", busWidth: 128, boostMhz: 2460, tdpW: 115, releaseYear: 2023, tpuScore: 34 },
  { name: "Arc B570", vendor: "Intel", memoryGb: 10, memoryType: "GDDR6", busWidth: 160, boostMhz: 2500, tdpW: 150, releaseYear: 2024, tpuScore: 33 },
  { name: "Arc A770", vendor: "Intel", memoryGb: 16, memoryType: "GDDR6", busWidth: 256, boostMhz: 2400, tdpW: 225, releaseYear: 2022, tpuScore: 32 },
  { name: "Radeon RX 7600", vendor: "AMD", memoryGb: 8, memoryType: "GDDR6", busWidth: 128, boostMhz: 2655, tdpW: 165, releaseYear: 2023, tpuScore: 31 },
  { name: "Arc A750", vendor: "Intel", memoryGb: 8, memoryType: "GDDR6", busWidth: 256, boostMhz: 2400, tdpW: 225, releaseYear: 2022, tpuScore: 28 },
];

async function main() {
  await prisma.gpu.createMany({ data: gpus, skipDuplicates: true });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
