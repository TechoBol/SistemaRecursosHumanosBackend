import prisma from "../config/db";
import { VacationType } from "@prisma/client";

export const getVacationsByEmployeeId = async (employeeId: number) => {
  return prisma.vacation.findMany({
    where: {
      employeeId,
    },
    include: {
      contract: {
        select: {
          id: true,
          contractType: true,
          hireDate: true,
          endDate: true,
          isActive: true,
          status: true,
          contractCompany: { select: { name: true } },
        },
      },
    },
    orderBy: {
      startDate: "desc",
    },
  });
};

export const getVacationById = async (id: number) => {
  return prisma.vacation.findUnique({
    where: { id },
  });
};

export const getEmployeeFiscalContractsAndVacations = async (employeeId: number) => {
  const contracts = await prisma.employeeContract.findMany({
    where: {
      employeeId,
      contractType: "INDEFINITE",
      status: { not: "CANCELLED" },
    },
    include: {
      contractCompany: { select: { name: true } },
    },
    orderBy: [{ isActive: "desc" }, { hireDate: "desc" }, { id: "desc" }],
  });

  const vacations = await prisma.vacation.findMany({
    where: {
      employeeId,
    },
    select: {
      id: true,
      contractId: true,
      days: true,
      type: true,
      startDate: true,
    },
  });

  return { contracts, vacations };
};

export const getAllVacations = async (year?: number, month?: number) => {
  let where: any = {};
  if (year && month) {
    const startStr = `${year}-${String(month).padStart(2, "0")}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endStr = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    const startOfMonth = new Date(`${startStr}T00:00:00.000Z`);
    const endOfMonth = new Date(`${endStr}T23:59:59.999Z`);

    where = {
      AND: [
        { startDate: { lte: endOfMonth } },
        {
          OR: [
            { endDate: { gte: startOfMonth } },
            {
              AND: [
                { endDate: null },
                { startDate: { gte: startOfMonth } },
              ],
            },
          ],
        },
      ],
    };
  }

  return prisma.vacation.findMany({
    where,
    include: {
      employee: {
        select: {
          id: true,
          firstNames: true,
          lastNames: true,
          documentNumber: true,
          status: true,
        },
      },
    },
    orderBy: {
      startDate: "desc",
    },
  });
};

export const createVacation = async (
  employeeId: number,
  data: {
    contractId?: number | null;
    type?: VacationType;
    amount?: number | null;
    startDate: Date;
    endDate?: Date | null;
    days: number;
    status?: string;
    notes?: string | null;
    registeredBy?: string | null;
  }
) => {
  return prisma.vacation.create({
    data: {
      employeeId,
      contractId: data.contractId ?? null,
      type: data.type || VacationType.DAYS,
      amount: data.amount !== undefined && data.amount !== null ? data.amount : null,
      startDate: data.startDate,
      endDate: data.endDate || null,
      days: data.days,
      status: data.status || "APPROVED",
      notes: data.notes || null,
      registeredBy: data.registeredBy || null,
    },
  });
};

export const updateVacation = async (
  id: number,
  data: {
    contractId?: number | null;
    type?: VacationType;
    amount?: number | null;
    startDate?: Date;
    endDate?: Date | null;
    days?: number;
    status?: string;
    notes?: string | null;
    registeredBy?: string | null;
  }
) => {
  return prisma.vacation.update({
    where: {
      id,
    },
    data,
  });
};

export const deleteVacation = async (id: number) => {
  return prisma.vacation.delete({
    where: {
      id,
    },
  });
};
