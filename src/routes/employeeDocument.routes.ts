import { Router } from "express";
import {
  createDocument,
  deleteDocument,
  getDocuments,
  presignDocumentDownload,
  presignDocumentUpload,
} from "../controllers/employeeDocument.controller";
import { MODIFY_ROLES, requireRoles } from "../middleware/role.middleware";

const router = Router();

// Lectura: cualquier usuario autenticado (todos los roles pueden ver empleados).
router.get("/get-documents/:employeeId", getDocuments);
router.get("/presign-download/:id", presignDocumentDownload);

// Escritura: solo roles que pueden modificar.
router.post("/presign-upload/:employeeId", requireRoles(...MODIFY_ROLES), presignDocumentUpload);
router.post("/create-document/:employeeId", requireRoles(...MODIFY_ROLES), createDocument);
router.delete("/delete-document/:id", requireRoles(...MODIFY_ROLES), deleteDocument);

export default router;
