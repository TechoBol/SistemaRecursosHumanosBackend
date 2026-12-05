-- CreateEnum
CREATE TYPE "ContractChangeType" AS ENUM ('JOB_TITLE', 'BRANCH');

-- CreateTable
CREATE TABLE "employee_contract_changes" (
    "id" SERIAL NOT NULL,
    "employee_id" INTEGER NOT NULL,
    "contract_id" INTEGER NOT NULL,
    "change_type" "ContractChangeType" NOT NULL,
    "previous_value_id" INTEGER,
    "new_value_id" INTEGER,
    "previous_label" VARCHAR(180) NOT NULL,
    "new_label" VARCHAR(180) NOT NULL,
    "effective_date" DATE NOT NULL,
    "changed_by_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "employee_contract_changes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "employee_contract_changes_employee_id_idx" ON "employee_contract_changes"("employee_id");

-- CreateIndex
CREATE INDEX "employee_contract_changes_contract_id_idx" ON "employee_contract_changes"("contract_id");

-- CreateIndex
CREATE INDEX "employee_contract_changes_change_type_idx" ON "employee_contract_changes"("change_type");

-- CreateIndex
CREATE INDEX "employee_contract_changes_effective_date_idx" ON "employee_contract_changes"("effective_date");

-- CreateIndex
CREATE INDEX "employee_contract_changes_changed_by_id_idx" ON "employee_contract_changes"("changed_by_id");

-- AddForeignKey
ALTER TABLE "employee_contract_changes" ADD CONSTRAINT "employee_contract_changes_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_contract_changes" ADD CONSTRAINT "employee_contract_changes_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "employee_contracts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_contract_changes" ADD CONSTRAINT "employee_contract_changes_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
