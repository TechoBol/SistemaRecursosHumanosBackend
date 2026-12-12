-- CreateEnum
CREATE TYPE "ContractTerminationType" AS ENUM ('INDEFINITE', 'SERVICE_COMPLETION', 'DISMISSAL');

-- AlterTable
ALTER TABLE "employee_contracts"
ADD COLUMN "termination_type" "ContractTerminationType" NOT NULL DEFAULT 'INDEFINITE',
ADD COLUMN "termination_observation" TEXT;

-- Backfill existing contracts: those with end_date get DISMISSAL, those without end_date stay INDEFINITE
UPDATE "employee_contracts"
SET "termination_type" = 'DISMISSAL'
WHERE "end_date" IS NOT NULL;
