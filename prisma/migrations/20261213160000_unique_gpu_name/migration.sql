-- Add database-level protection against duplicate catalogue names.
CREATE UNIQUE INDEX "Gpu_name_key" ON "Gpu"("name");
