import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  createEmployeeRepository,
  deleteEmployeeRepository,
  getAllEmployeesRepository,
  getContractChangesRepository,
  getContractChangesSummaryRepository,
  getEmployeeByIdRepository,
  getEmployeeByDocumentRepository,
  updateEmployeeRepository,
} from "../repository/employee.repository";

export const getEmployees = async (_req: Request, res: Response) => {
  try {
    const employees = await getAllEmployeesRepository();
    return res.json(employees);
  } catch (error) {
    console.error("Error getting employees:", error);
    return res.status(500).json({
      message: "No se pudieron obtener los empleados",
    });
  }
};

export const getEmployeeById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "El identificador del empleado no es válido",
      });
    }

    const employee = await getEmployeeByIdRepository(id);

    if (!employee) {
      return res.status(404).json({
        message: "Empleado no encontrado",
      });
    }

    return res.json(employee);
  } catch (error) {
    console.error("Error getting employee:", error);
    return res.status(500).json({
      message: "No se pudo obtener el empleado",
    });
  }
};

export const createEmployee = async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      ci,
      ciExtension,
      nationality,
      gender,
      birthDate,
      email,
      phone,
      address,
      contractCompanyId,
      contractJobTitleId,
      cityId,
      consolidatedCompanyId,
      employeeType,
      branchId,
      areaId,
      jobTitleId,
      contractDate,
      endDate,
      terminationType,
      terminationObservation,
      baseSalary,
      status,
    } = req.body;

    if (!firstName || !lastName || !ci || !contractCompanyId || !contractJobTitleId || !consolidatedCompanyId || !branchId || !areaId || !jobTitleId || !contractDate) {
      return res.status(400).json({
        message: "Faltan campos obligatorios para registrar al empleado",
      });
    }

    const trimmedCI = String(ci).trim();

    // Validar CI único
    const existingEmployee = await getEmployeeByDocumentRepository(trimmedCI);
    if (existingEmployee) {
      return res.status(409).json({
        message: "Ya existe un empleado registrado con esa Cédula de Identidad (CI)",
      });
    }

    // Mapear Tipo de Contrato
    const dbContractType = employeeType === "Consultor" ? "CONSULTING" : employeeType === "Promotor" ? "PROMOTER" : "INDEFINITE";

    const parsedEndDate = endDate ? new Date(endDate) : null;
    const resolvedTerminationType: "INDEFINITE" | "SERVICE_COMPLETION" | "DISMISSAL" = !parsedEndDate
      ? "INDEFINITE"
      : String(terminationType || "").toUpperCase() === "DISMISSAL" ||
        String(terminationType || "").toLowerCase().includes("desvincul")
      ? "DISMISSAL"
      : "SERVICE_COMPLETION";

    const employeeData = {
      firstNames: String(firstName).trim(),
      lastNames: String(lastName).trim(),
      documentNumber: trimmedCI,
      ciExtension: ciExtension !== undefined && ciExtension !== null && String(ciExtension).trim() !== "" ? String(ciExtension).trim() : null,
      nationality: nationality !== undefined && nationality !== null && String(nationality).trim() !== "" ? String(nationality).trim() : null,
      gender: gender !== undefined && gender !== null && String(gender).trim() !== "" ? String(gender).trim() : null,
      birthDate: birthDate ? new Date(birthDate) : null,
      phone: phone ? String(phone).trim() : null,
      email: email ? String(email).trim() : null,
      address: address ? String(address).trim() : null,
      status: status === "Inactivo" ? "INACTIVE" : "ACTIVE" as any,
    };

    const contractData = {
      contractCompanyId: Number(contractCompanyId),
      contractJobTitleId: Number(contractJobTitleId),
      cityId: cityId ? Number(cityId) : null,
      consolidatedCompanyId: Number(consolidatedCompanyId),
      branchId: Number(branchId),
      areaId: Number(areaId),
      jobTitleId: Number(jobTitleId),
      contractType: dbContractType as any,
      hireDate: new Date(contractDate),
      endDate: parsedEndDate,
      terminationType: resolvedTerminationType,
      terminationObservation:
        terminationObservation && String(terminationObservation).trim() !== ""
          ? String(terminationObservation).trim()
          : null,
      baseSalary: baseSalary ? Number(baseSalary) : 0,
    };

    const employee = await createEmployeeRepository(employeeData, contractData);

    return res.status(201).json({
      message: "Empleado registrado correctamente",
      data: employee,
    });
  } catch (error) {
    console.error("Error creating employee:", error);
    return res.status(500).json({
      message: "No se pudo crear el empleado",
    });
  }
};

export const updateEmployee = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "El identificador del empleado no es válido",
      });
    }

    const currentEmployee = await getEmployeeByIdRepository(id);
    if (!currentEmployee) {
      return res.status(404).json({
        message: "Empleado no encontrado",
      });
    }

    const {
      firstName,
      lastName,
      ci,
      ciExtension,
      nationality,
      gender,
      birthDate,
      email,
      phone,
      address,
      contractCompanyId,
      contractJobTitleId,
      cityId,
      consolidatedCompanyId,
      employeeType,
      branchId,
      areaId,
      jobTitleId,
      contractDate,
      endDate,
      terminationType,
      terminationObservation,
      baseSalary,
      status,
      contracts,
    } = req.body;

    const employeeUpdateData: any = {};
    if (firstName !== undefined) employeeUpdateData.firstNames = String(firstName).trim();
    if (lastName !== undefined) employeeUpdateData.lastNames = String(lastName).trim();
    if (ciExtension !== undefined) employeeUpdateData.ciExtension = ciExtension && String(ciExtension).trim() !== "" ? String(ciExtension).trim() : null;
    if (nationality !== undefined) employeeUpdateData.nationality = nationality && String(nationality).trim() !== "" ? String(nationality).trim() : null;
    if (gender !== undefined) employeeUpdateData.gender = gender && String(gender).trim() !== "" ? String(gender).trim() : null;
    if (birthDate !== undefined) employeeUpdateData.birthDate = birthDate ? new Date(birthDate) : null;
    if (email !== undefined) employeeUpdateData.email = email ? String(email).trim() : null;
    if (phone !== undefined) employeeUpdateData.phone = phone ? String(phone).trim() : null;
    if (address !== undefined) employeeUpdateData.address = address ? String(address).trim() : null;
    if (status !== undefined) {
      employeeUpdateData.status = status === "Inactivo" ? "INACTIVE" : "ACTIVE";
    }

    if (ci !== undefined) {
      const trimmedCI = String(ci).trim();
      const existingEmployee = await getEmployeeByDocumentRepository(trimmedCI);
      if (existingEmployee && existingEmployee.id !== id) {
        return res.status(409).json({
          message: "Ya existe otro empleado registrado con esa Cédula de Identidad (CI)",
        });
      }
      employeeUpdateData.documentNumber = trimmedCI;
    }

    let contractsList: any = undefined;
    if (contracts && Array.isArray(contracts)) {
      const now = new Date();
      contractsList = contracts.map((c: any) => {
        const hireDate = new Date(c.contractDate || c.hireDate);
        const endDate = c.endDate ? new Date(c.endDate) : null;
        const resolvedTerminationType: "INDEFINITE" | "SERVICE_COMPLETION" | "DISMISSAL" = !endDate
          ? "INDEFINITE"
          : String(c.terminationType || "").toUpperCase() === "DISMISSAL" ||
            String(c.terminationType || "").toLowerCase().includes("desvincul")
          ? "DISMISSAL"
          : "SERVICE_COMPLETION";
        const resolvedObservation =
          c.terminationObservation && String(c.terminationObservation).trim() !== ""
            ? String(c.terminationObservation).trim()
            : null;

        let isActive = true;
        let status: "ACTIVE" | "ENDED" | "CANCELLED" = "ACTIVE";

        if (c.status === "CANCELLED") {
          status = "CANCELLED";
          isActive = false;
        } else if (endDate && endDate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
          status = "ENDED";
          isActive = false;
        } else {
          status = "ACTIVE";
          isActive = true;
        }

        return {
          id: c.id ? Number(c.id) : undefined,
          contractCompanyId: Number(c.contractCompanyId),
          contractJobTitleId: c.contractJobTitleId ? Number(c.contractJobTitleId) : undefined,
          cityId: c.cityId ? Number(c.cityId) : null,
          consolidatedCompanyId: Number(c.consolidatedCompanyId),
          branchId: Number(c.branchId),
          areaId: Number(c.areaId),
          jobTitleId: Number(c.jobTitleId),
          contractType: c.employeeType === "Consultor" || c.contractType === "CONSULTING" ? "CONSULTING" : c.employeeType === "Promotor" || c.contractType === "PROMOTER" ? "PROMOTER" : "INDEFINITE",
          hireDate,
          endDate,
          terminationType: resolvedTerminationType,
          terminationObservation: resolvedObservation,
          baseSalary: Number(c.baseSalary),
          status,
          isActive,
        };
      });
    }

    let contractUpdateData: any = undefined;
    if (
      contractCompanyId !== undefined ||
      contractJobTitleId !== undefined ||
      cityId !== undefined ||
      consolidatedCompanyId !== undefined ||
      branchId !== undefined ||
      areaId !== undefined ||
      jobTitleId !== undefined ||
      employeeType !== undefined ||
      contractDate !== undefined ||
      endDate !== undefined ||
      baseSalary !== undefined ||
      status !== undefined
    ) {
      contractUpdateData = {};
      if (contractCompanyId !== undefined) contractUpdateData.contractCompanyId = Number(contractCompanyId);
      if (contractJobTitleId !== undefined) contractUpdateData.contractJobTitleId = Number(contractJobTitleId);
      if (cityId !== undefined) contractUpdateData.cityId = cityId ? Number(cityId) : null;
      if (consolidatedCompanyId !== undefined) contractUpdateData.consolidatedCompanyId = Number(consolidatedCompanyId);
      if (branchId !== undefined) contractUpdateData.branchId = Number(branchId);
      if (areaId !== undefined) contractUpdateData.areaId = Number(areaId);
      if (jobTitleId !== undefined) contractUpdateData.jobTitleId = Number(jobTitleId);
      if (employeeType !== undefined) {
        contractUpdateData.contractType = employeeType === "Consultor" ? "CONSULTING" : employeeType === "Promotor" ? "PROMOTER" : "INDEFINITE";
      }
      if (contractDate !== undefined) contractUpdateData.hireDate = new Date(contractDate);
      if (endDate !== undefined) {
        contractUpdateData.endDate = endDate ? new Date(endDate) : null;
        contractUpdateData.terminationType = !endDate
          ? "INDEFINITE"
          : String(terminationType || "").toUpperCase() === "DISMISSAL" ||
            String(terminationType || "").toLowerCase().includes("desvincul")
          ? "DISMISSAL"
          : "SERVICE_COMPLETION";
      }
      if (terminationObservation !== undefined) {
        contractUpdateData.terminationObservation =
          terminationObservation && String(terminationObservation).trim() !== ""
            ? String(terminationObservation).trim()
            : null;
      }
      if (baseSalary !== undefined) contractUpdateData.baseSalary = Number(baseSalary);
      if (status !== undefined) {
        contractUpdateData.status = status === "Inactivo" ? "ENDED" : "ACTIVE";
      }
    }

    const changedById = (req as AuthenticatedRequest).user?.id;
    const updatedEmployee = await updateEmployeeRepository(
      id,
      employeeUpdateData,
      contractUpdateData,
      contractsList,
      changedById
    );

    return res.json({
      message: "Empleado actualizado correctamente",
      data: updatedEmployee,
    });
  } catch (error) {
    console.error("Error updating employee:", error);
    return res.status(500).json({
      message: "No se pudo actualizar el empleado",
    });
  }
};

export const deleteEmployee = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "El identificador del empleado no es válido",
      });
    }

    const employee = await getEmployeeByIdRepository(id);

    if (!employee) {
      return res.status(404).json({
        message: "Empleado no encontrado",
      });
    }

    await deleteEmployeeRepository(id);

    return res.json({
      message: "Empleado eliminado permanentemente del sistema",
    });
  } catch (error: any) {
    console.error("Error deleting employee:", error);
    return res.status(400).json({
      message: error?.message || "No se pudo eliminar al empleado",
    });
  }
};

const resolveBoliviaPeriod = (rawYear: unknown, rawMonth: unknown) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());
  const currentYear = Number(parts.find((p) => p.type === "year")?.value);
  const currentMonth = Number(parts.find((p) => p.type === "month")?.value);

  const year = rawYear ? Number(rawYear) : currentYear;
  const month = rawMonth ? Number(rawMonth) : currentMonth;
  return { year, month };
};

export const getContractChanges = async (req: Request, res: Response) => {
  try {
    const { year, month } = resolveBoliviaPeriod(req.query.year, req.query.month);
    if (!Number.isInteger(year) || year < 2000 || !Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({
        message: "El año o mes especificado no es válido",
      });
    }

    const rawType = req.query.changeType ? String(req.query.changeType).toUpperCase() : undefined;
    if (rawType && rawType !== "JOB_TITLE" && rawType !== "BRANCH") {
      return res.status(400).json({
        message: "El tipo de cambio debe ser JOB_TITLE o BRANCH",
      });
    }

    const search = req.query.search ? String(req.query.search) : undefined;
    const changes = await getContractChangesRepository({
      year,
      month,
      changeType: rawType as "JOB_TITLE" | "BRANCH" | undefined,
      search,
    });

    const formatted = changes.map((ch) => ({
      id: ch.id,
      employeeId: ch.employeeId,
      contractId: ch.contractId,
      changeType: ch.changeType,
      previousValueId: ch.previousValueId,
      newValueId: ch.newValueId,
      previousLabel: ch.previousLabel,
      newLabel: ch.newLabel,
      effectiveDate: ch.effectiveDate.toISOString().split("T")[0],
      createdAt: ch.createdAt,
      employeeName: `${ch.employee.lastNames} ${ch.employee.firstNames}`.trim(),
      employeeDocumentNumber: ch.employee.documentNumber,
      employeeCiExtension: ch.employee.ciExtension,
      contractType: ch.contract.contractType,
      contractCompanyName: ch.contract.contractCompany?.name || null,
      changedByName: ch.changedBy
        ? `${ch.changedBy.firstName} ${ch.changedBy.lastName}`.trim() || ch.changedBy.email
        : null,
    }));

    return res.json(formatted);
  } catch (error) {
    console.error("Error getting contract changes:", error);
    return res.status(500).json({
      message: "No se pudieron obtener los cambios de contrato",
    });
  }
};

export const getContractChangesSummary = async (req: Request, res: Response) => {
  try {
    const { year, month } = resolveBoliviaPeriod(req.query.year, req.query.month);
    if (!Number.isInteger(year) || year < 2000 || !Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({
        message: "El año o mes especificado no es válido",
      });
    }

    const summary = await getContractChangesSummaryRepository({ year, month });
    return res.json(summary);
  } catch (error) {
    console.error("Error getting contract changes summary:", error);
    return res.status(500).json({
      message: "No se pudo obtener el resumen de cambios",
    });
  }
};
