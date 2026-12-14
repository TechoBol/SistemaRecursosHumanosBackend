import prisma from "../config/db";

export const getAllEmployeesRepository = async () => {
  return prisma.employee.findMany({
    include: {
      contracts: {
        orderBy: [
          { isActive: "desc" },
          { id: "desc" },
        ],
        include: {
          city: true,
          branch: {
            include: {
              city: true,
            },
          },
          area: true,
          jobTitle: true,
          contractJobTitle: true,
          contractCompany: true,
          consolidatedCompany: true,
        },
      },
    },
    orderBy: [
      {
        lastNames: "asc",
      },
      {
        firstNames: "asc",
      },
    ],
  });
};

export const getEmployeeByIdRepository = async (id: number) => {
  return prisma.employee.findUnique({
    where: {
      id,
    },
    include: {
      contracts: {
        include: {
          city: true,
          branch: {
            include: {
              city: true,
            },
          },
          area: true,
          jobTitle: true,
          contractJobTitle: true,
          contractCompany: true,
          consolidatedCompany: true,
        },
      },
      emergencyContacts: true,
    },
  });
};

export const getEmployeeByDocumentRepository = async (documentNumber: string) => {
  return prisma.employee.findUnique({
    where: {
      documentNumber,
    },
  });
};

export const createEmployeeRepository = async (
  employeeData: {
    firstNames: string;
    lastNames: string;
    documentNumber: string;
    ciExtension?: string | null;
    nationality?: string | null;
    gender?: string | null;
    birthDate?: Date | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    status?: "ACTIVE" | "INACTIVE" | "TERMINATED";
  },
  contractData: {
    contractCompanyId: number;
    contractJobTitleId: number;
    cityId?: number | null;
    consolidatedCompanyId: number;
    branchId: number;
    areaId: number;
    jobTitleId: number;
    contractType: "INDEFINITE" | "CONSULTING" | "PROMOTER";
    hireDate: Date;
    endDate?: Date | null;
    terminationType?: "INDEFINITE" | "SERVICE_COMPLETION" | "DISMISSAL";
    terminationObservation?: string | null;
    baseSalary: number;
  }
) => {
  return prisma.$transaction(async (tx) => {
    const employee = await tx.employee.create({
      data: employeeData,
    });

    await tx.employeeContract.create({
      data: {
        employeeId: employee.id,
        contractCompanyId: contractData.contractCompanyId,
        contractJobTitleId: contractData.contractJobTitleId,
        cityId: contractData.cityId || null,
        consolidatedCompanyId: contractData.consolidatedCompanyId,
        branchId: contractData.branchId,
        areaId: contractData.areaId,
        jobTitleId: contractData.jobTitleId,
        contractType: contractData.contractType,
        hireDate: contractData.hireDate,
        endDate: contractData.endDate,
        terminationType: contractData.terminationType ?? (contractData.endDate ? "SERVICE_COMPLETION" : "INDEFINITE"),
        terminationObservation: contractData.terminationObservation ?? null,
        baseSalary: contractData.baseSalary,
        isActive: true,
        status: "ACTIVE",
      },
    });

    return tx.employee.findUnique({
      where: { id: employee.id },
      include: {
        contracts: {
          where: { isActive: true },
          include: {
            city: true,
            branch: true,
            area: true,
            jobTitle: true,
            contractJobTitle: true,
            contractCompany: true,
            consolidatedCompany: true,
          },
        },
      },
    });
  });
};

export const updateEmployeeRepository = async (
  id: number,
  employeeData: {
    firstNames?: string;
    lastNames?: string;
    documentNumber?: string;
    ciExtension?: string | null;
    nationality?: string | null;
    gender?: string | null;
    birthDate?: Date | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    status?: "ACTIVE" | "INACTIVE" | "TERMINATED";
  },
  contractData?: {
    id?: number;
    contractCompanyId?: number;
    contractJobTitleId?: number;
    cityId?: number | null;
    consolidatedCompanyId?: number;
    branchId?: number;
    areaId?: number;
    jobTitleId?: number;
    contractType?: "INDEFINITE" | "CONSULTING" | "PROMOTER";
    hireDate?: Date;
    endDate?: Date | null;
    terminationType?: "INDEFINITE" | "SERVICE_COMPLETION" | "DISMISSAL";
    terminationObservation?: string | null;
    baseSalary?: number;
    status?: "ACTIVE" | "ENDED" | "CANCELLED";
    isActive?: boolean;
  },
  contractsList?: Array<{
    id?: number;
    contractCompanyId: number;
    contractJobTitleId?: number;
    cityId?: number | null;
    consolidatedCompanyId: number;
    branchId: number;
    areaId: number;
    jobTitleId: number;
    contractType: "INDEFINITE" | "CONSULTING" | "PROMOTER";
    hireDate: Date;
    endDate?: Date | null;
    terminationType?: "INDEFINITE" | "SERVICE_COMPLETION" | "DISMISSAL";
    terminationObservation?: string | null;
    baseSalary: number;
    status?: "ACTIVE" | "ENDED" | "CANCELLED";
    isActive?: boolean;
  }>,
  changedById?: number
) => {
  return prisma.$transaction(async (tx) => {
    const getBoliviaTodayUtc = (): Date => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/La_Paz",
        year: "numeric",
        month: "numeric",
        day: "numeric",
      }).formatToParts(new Date());
      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
      return new Date(Date.UTC(get("year"), get("month") - 1, get("day")));
    };

    const formatBranchLabel = (branch?: { name?: string | null; city?: { name?: string | null } | null } | null): string => {
      if (!branch?.name) return "Sin sucursal";
      return branch.city?.name ? `${branch.name} (${branch.city.name})` : branch.name;
    };

    const recordContractChanges = async (params: {
      contractId: number;
      previousJobTitleId?: number | null;
      previousJobTitleName?: string | null;
      newJobTitleId?: number | null;
      previousBranchId?: number | null;
      previousBranchLabel?: string | null;
      newBranchId?: number | null;
      effectiveDate: Date;
    }) => {
      if (
        params.newJobTitleId !== undefined &&
        params.newJobTitleId !== null &&
        params.previousJobTitleId &&
        Number(params.newJobTitleId) !== Number(params.previousJobTitleId)
      ) {
        const nextJobTitle = await tx.jobTitle.findUnique({
          where: { id: Number(params.newJobTitleId) },
          select: { name: true },
        });
        await tx.employeeContractChange.create({
          data: {
            employeeId: id,
            contractId: params.contractId,
            changeType: "JOB_TITLE",
            previousValueId: params.previousJobTitleId,
            newValueId: Number(params.newJobTitleId),
            previousLabel: params.previousJobTitleName || "Sin cargo",
            newLabel: nextJobTitle?.name || "Sin cargo",
            effectiveDate: params.effectiveDate,
            changedById: changedById ?? null,
          },
        });
      }

      if (
        params.newBranchId !== undefined &&
        params.newBranchId !== null &&
        params.previousBranchId &&
        Number(params.newBranchId) !== Number(params.previousBranchId)
      ) {
        const nextBranch = await tx.branch.findUnique({
          where: { id: Number(params.newBranchId) },
          include: { city: { select: { name: true } } },
        });
        await tx.employeeContractChange.create({
          data: {
            employeeId: id,
            contractId: params.contractId,
            changeType: "BRANCH",
            previousValueId: params.previousBranchId,
            newValueId: Number(params.newBranchId),
            previousLabel: params.previousBranchLabel || "Sin sucursal",
            newLabel: formatBranchLabel(nextBranch),
            effectiveDate: params.effectiveDate,
            changedById: changedById ?? null,
          },
        });
      }
    };

    const todayBolivia = getBoliviaTodayUtc();

    await tx.employee.update({
      where: { id },
      data: employeeData,
    });

    // Si se envía una lista completa de contratos (desde el nuevo modal con múltiples contratos)
    if (contractsList && Array.isArray(contractsList) && contractsList.length > 0) {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      for (const c of contractsList) {
        const isPast = c.endDate && new Date(c.endDate) < todayStart;
        const defaultStatus = isPast ? "ENDED" : "ACTIVE";
        const defaultIsActive = !isPast;

        const finalStatus = c.status || defaultStatus;
        const finalIsActive = c.isActive !== undefined ? c.isActive : defaultIsActive;

        if (c.id) {
          const existingContract = await tx.employeeContract.findUnique({
            where: { id: c.id },
            include: {
              jobTitle: { select: { name: true } },
              branch: { include: { city: { select: { name: true } } } },
            },
          });

          if (existingContract) {
            await recordContractChanges({
              contractId: c.id,
              previousJobTitleId: existingContract.jobTitleId,
              previousJobTitleName: existingContract.jobTitle?.name,
              newJobTitleId: c.jobTitleId,
              previousBranchId: existingContract.branchId,
              previousBranchLabel: formatBranchLabel(existingContract.branch),
              newBranchId: c.branchId,
              effectiveDate: todayBolivia,
            });
          }

          await tx.employeeContract.update({
            where: { id: c.id },
            data: {
              contractCompanyId: c.contractCompanyId,
              contractJobTitleId: c.contractJobTitleId || null,
              cityId: c.cityId ? c.cityId : null,
              consolidatedCompanyId: c.consolidatedCompanyId,
              branchId: c.branchId,
              areaId: c.areaId,
              jobTitleId: c.jobTitleId,
              contractType: c.contractType,
              hireDate: c.hireDate,
              endDate: c.endDate,
              terminationType: c.terminationType ?? (c.endDate ? "SERVICE_COMPLETION" : "INDEFINITE"),
              terminationObservation: c.terminationObservation ?? null,
              baseSalary: c.baseSalary,
              status: finalStatus,
              isActive: finalIsActive,
            },
          });
        } else {
          // Buscar contrato previo más reciente para registrar cambio si el nuevo contrato modifica cargo o sucursal
          const previousContract = await tx.employeeContract.findFirst({
            where: { employeeId: id },
            orderBy: [{ hireDate: "desc" }, { id: "desc" }],
            include: {
              jobTitle: { select: { name: true } },
              branch: { include: { city: { select: { name: true } } } },
            },
          });

          // Crear nuevo contrato para el empleado
          const createdContract = await tx.employeeContract.create({
            data: {
              employeeId: id,
              contractCompanyId: c.contractCompanyId,
              contractJobTitleId: c.contractJobTitleId || null,
              cityId: c.cityId ? c.cityId : null,
              consolidatedCompanyId: c.consolidatedCompanyId,
              branchId: c.branchId,
              areaId: c.areaId,
              jobTitleId: c.jobTitleId,
              contractType: c.contractType,
              hireDate: c.hireDate,
              endDate: c.endDate,
              terminationType: c.terminationType ?? (c.endDate ? "SERVICE_COMPLETION" : "INDEFINITE"),
              terminationObservation: c.terminationObservation ?? null,
              baseSalary: c.baseSalary,
              status: finalStatus,
              isActive: finalIsActive,
            },
          });

          if (previousContract) {
            await recordContractChanges({
              contractId: createdContract.id,
              previousJobTitleId: previousContract.jobTitleId,
              previousJobTitleName: previousContract.jobTitle?.name,
              newJobTitleId: c.jobTitleId,
              previousBranchId: previousContract.branchId,
              previousBranchLabel: formatBranchLabel(previousContract.branch),
              newBranchId: c.branchId,
              effectiveDate: c.hireDate || todayBolivia,
            });
          }
        }
      }
    } else if (contractData) {
      const activeContract = await tx.employeeContract.findFirst({
        where: {
          employeeId: id,
          isActive: true,
        },
        include: {
          jobTitle: { select: { name: true } },
          branch: { include: { city: { select: { name: true } } } },
        },
      });

      if (activeContract) {
        await recordContractChanges({
          contractId: activeContract.id,
          previousJobTitleId: activeContract.jobTitleId,
          previousJobTitleName: activeContract.jobTitle?.name,
          newJobTitleId: contractData.jobTitleId,
          previousBranchId: activeContract.branchId,
          previousBranchLabel: formatBranchLabel(activeContract.branch),
          newBranchId: contractData.branchId,
          effectiveDate: todayBolivia,
        });

        await tx.employeeContract.update({
          where: { id: activeContract.id },
          data: contractData,
        });
      } else {
        await tx.employeeContract.create({
          data: {
            employeeId: id,
            contractCompanyId: contractData.contractCompanyId || 1,
            contractJobTitleId: contractData.contractJobTitleId || 1,
            cityId: contractData.cityId || null,
            consolidatedCompanyId: contractData.consolidatedCompanyId || 1,
            branchId: contractData.branchId || 1,
            areaId: contractData.areaId || 1,
            jobTitleId: contractData.jobTitleId || 1,
            contractType: contractData.contractType || "INDEFINITE",
            hireDate: contractData.hireDate || new Date(),
            endDate: contractData.endDate,
            baseSalary: contractData.baseSalary || 0,
            isActive: true,
            status: "ACTIVE",
          },
        });
      }
    }

    return tx.employee.findUnique({
      where: { id },
      include: {
        contracts: {
          orderBy: [
            { isActive: "desc" },
            { hireDate: "desc" },
          ],
          include: {
            branch: true,
            area: true,
            jobTitle: true,
            contractJobTitle: true,
            contractCompany: true,
            consolidatedCompany: true,
          },
        },
      },
    });
  });
};

export const deleteEmployeeRepository = async (id: number) => {
  return prisma.$transaction(async (tx) => {
    // 1. Verificar si tiene planillas cerradas, pagadas o aprobadas
    const closedPayrolls = await tx.payroll.findMany({
      where: {
        employeeId: id,
        status: {
          in: ["CLOSED", "PAID", "APPROVED"],
        },
      },
    });

    if (closedPayrolls.length > 0) {
      throw new Error(
        "No se puede eliminar el empleado porque cuenta con planillas de sueldo finalizadas o cerradas."
      );
    }

    // 2. Eliminar planillas no cerradas (borradores o generadas)
    await tx.payroll.deleteMany({
      where: { employeeId: id },
    });

    // 3. Eliminar registros vinculados al empleado
    await tx.attendanceIncident.deleteMany({
      where: { employeeId: id },
    });

    await tx.employeeAdvance.deleteMany({
      where: { employeeId: id },
    });

    await tx.employeeBonus.deleteMany({
      where: { employeeId: id },
    });

    await tx.employeeMovement.deleteMany({
      where: { employeeId: id },
    });

    await tx.vacation.deleteMany({
      where: { employeeId: id },
    });

    await tx.memorandum.deleteMany({
      where: { employeeId: id },
    });

    await tx.employeeDocument.deleteMany({
      where: { employeeId: id },
    });

    await tx.emergencyContact.deleteMany({
      where: { employeeId: id },
    });

    await tx.termination.deleteMany({
      where: { employeeId: id },
    });

    await tx.employeeContractChange.deleteMany({
      where: { employeeId: id },
    });

    // 4. Eliminar contratos del empleado
    await tx.employeeContract.deleteMany({
      where: { employeeId: id },
    });

    // 5. Eliminar físicamente al empleado
    await tx.employee.delete({
      where: { id },
    });

    return true;
  });
};

export const getContractChangesRepository = async (filters: {
  year: number;
  month: number;
  changeType?: "JOB_TITLE" | "BRANCH";
  search?: string;
}) => {
  const startDate = new Date(Date.UTC(filters.year, filters.month - 1, 1));
  const endDate = new Date(Date.UTC(filters.year, filters.month, 0, 23, 59, 59, 999));

  const where: any = {
    effectiveDate: {
      gte: startDate,
      lte: endDate,
    },
  };

  if (filters.changeType) {
    where.changeType = filters.changeType;
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { previousLabel: { contains: q, mode: "insensitive" } },
      { newLabel: { contains: q, mode: "insensitive" } },
      { employee: { firstNames: { contains: q, mode: "insensitive" } } },
      { employee: { lastNames: { contains: q, mode: "insensitive" } } },
      { employee: { documentNumber: { contains: q, mode: "insensitive" } } },
    ];
  }

  return prisma.employeeContractChange.findMany({
    where,
    include: {
      employee: {
        select: {
          id: true,
          firstNames: true,
          lastNames: true,
          documentNumber: true,
          ciExtension: true,
        },
      },
      contract: {
        select: {
          id: true,
          contractType: true,
          hireDate: true,
          endDate: true,
          contractCompany: {
            select: { name: true },
          },
        },
      },
      changedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
    orderBy: [{ effectiveDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });
};

export const getContractChangesSummaryRepository = async (filters: {
  year: number;
  month: number;
}) => {
  const startDate = new Date(Date.UTC(filters.year, filters.month - 1, 1));
  const endDate = new Date(Date.UTC(filters.year, filters.month, 0, 23, 59, 59, 999));

  const grouped = await prisma.employeeContractChange.groupBy({
    by: ["changeType"],
    where: {
      effectiveDate: {
        gte: startDate,
        lte: endDate,
      },
    },
    _count: {
      _all: true,
    },
  });

  let jobTitleChanges = 0;
  let branchChanges = 0;
  grouped.forEach((row) => {
    if (row.changeType === "JOB_TITLE") jobTitleChanges = row._count._all;
    if (row.changeType === "BRANCH") branchChanges = row._count._all;
  });

  return {
    year: filters.year,
    month: filters.month,
    total: jobTitleChanges + branchChanges,
    jobTitleChanges,
    branchChanges,
  };
};
