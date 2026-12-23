-- AlterTable
ALTER TABLE "vacations" ADD COLUMN "contract_id" INTEGER;

-- CreateIndex
CREATE INDEX "vacations_contract_id_idx" ON "vacations"("contract_id");

-- AddForeignKey
ALTER TABLE "vacations" ADD CONSTRAINT "vacations_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "employee_contracts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Backfill existing vacations by matching INDEFINITE contract date range first
UPDATE "vacations" v
SET "contract_id" = (
  SELECT ec."id"
  FROM "employee_contracts" ec
  WHERE ec."employee_id" = v."employee_id"
    AND ec."contract_type" = 'INDEFINITE'
    AND ec."hire_date" <= v."start_date"
    AND (ec."end_date" IS NULL OR ec."end_date" >= v."start_date")
  ORDER BY ec."is_active" DESC, ec."hire_date" DESC, ec."id" DESC
  LIMIT 1
)
WHERE v."contract_id" IS NULL;

-- Fallback: for any remaining unmatched vacation, attach to the employee's active or most recent INDEFINITE contract
UPDATE "vacations" v
SET "contract_id" = (
  SELECT ec."id"
  FROM "employee_contracts" ec
  WHERE ec."employee_id" = v."employee_id"
    AND ec."contract_type" = 'INDEFINITE'
  ORDER BY ec."is_active" DESC, ec."hire_date" DESC, ec."id" DESC
  LIMIT 1
)
WHERE v."contract_id" IS NULL;
