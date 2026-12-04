import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "./auth.middleware";

/**
 * Roles del sistema (mismos nombres que usa el frontend en usePermissions.ts).
 */
export const ROLES = {
  SUPERADMIN: "superadministrador",
  ADMIN_RRHH: "administrador de rrhh",
  OPERATOR_RRHH: "operador de rrhh",
  CONSULTA_GENERAL: "consulta general",
  CONSULTA_EJECUTIVA: "consulta ejecutiva",
} as const;

export type RoleKey = (typeof ROLES)[keyof typeof ROLES];

// Roles que pueden crear, editar o eliminar datos.
export const MODIFY_ROLES: RoleKey[] = [
  ROLES.SUPERADMIN,
  ROLES.ADMIN_RRHH,
  ROLES.OPERATOR_RRHH,
];

// Roles que pueden finalizar planillas (el Operador de RRHH no).
export const FINALIZE_ROLES: RoleKey[] = [ROLES.SUPERADMIN, ROLES.ADMIN_RRHH];

// Gestión de usuarios: solo Superadministrador.
export const USER_ADMIN_ROLES: RoleKey[] = [ROLES.SUPERADMIN];

const normalizeRole = (roleName = ""): string =>
  roleName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

/**
 * Permite el acceso solo si el rol del usuario autenticado (tomado de la BD en
 * verifyToken, nunca del body) está en la lista. Se niega por defecto.
 */
export const requireRoles =
  (...allowed: RoleKey[]) =>
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const role = normalizeRole(req.user?.role);

    if (!role || !allowed.includes(role as RoleKey)) {
      return res.status(403).json({
        message: "No tienes permisos para realizar esta acción",
      });
    }

    return next();
  };
