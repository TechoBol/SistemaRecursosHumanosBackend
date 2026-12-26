-- AlterTable
ALTER TABLE "payrolls" ADD COLUMN "current_job_title_id" INTEGER;

-- CreateIndex
CREATE INDEX "payrolls_current_job_title_id_idx" ON "payrolls"("current_job_title_id");

-- AddForeignKey
ALTER TABLE "payrolls" ADD CONSTRAINT "payrolls_current_job_title_id_fkey" FOREIGN KEY ("current_job_title_id") REFERENCES "job_titles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Backfill existing payrolls with the current job title from their contract
UPDATE "payrolls" p
SET "current_job_title_id" = ec."job_title_id"
FROM "employee_contracts" ec
WHERE p."contract_id" = ec."id"
  AND p."current_job_title_id" IS NULL;
