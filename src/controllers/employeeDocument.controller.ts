import { Request, Response } from "express";
import { randomBytes } from "crypto";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  createEmployeeDocument,
  deleteEmployeeDocument,
  employeeExists,
  getDocumentsByEmployeeId,
  getEmployeeDocumentById,
} from "../repository/employeeDocument.repository";
import { EmployeeDocumentType } from "@prisma/client";
import {
  getS3BucketName,
  getS3Client,
  PRESIGNED_URL_TTL_SECONDS,
} from "../config/s3";

// Carpeta de S3 por tipo de documento (igual que el mapeo previo del frontend).
const FOLDER_BY_DOCUMENT_TYPE: Partial<Record<EmployeeDocumentType, string>> = {
  RESUME: "CV",
  IDENTITY_DOCUMENT: "CI",
  CERTIFICATE: "CROQUIS",
  OTHER: "GARANTIA",
};

// Tipos de archivo permitidos (sin SVG ni HTML) y su extensión.
const EXTENSION_BY_CONTENT_TYPE: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

const EMPLOYEE_DOCUMENTS_PREFIX = "RRHH/EMPLOYEES/";

// Clave que genera presignDocumentUpload para un empleado y carpeta concretos.
const isKeyIssuedForEmployee = (key: string, employeeId: number, folder: string) =>
  new RegExp(
    `^RRHH/EMPLOYEES/${folder}/${employeeId}_\\d+_[a-f0-9]{16}\\.(pdf|png|jpg|webp)$`,
  ).test(key);

const parsePositiveInt = (value: unknown) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

/* URL FIRMADA PARA SUBIR UN DOCUMENTO (el servidor elige la clave) */
export const presignDocumentUpload = async (req: Request, res: Response) => {
  try {
    const employeeId = parsePositiveInt(req.params.employeeId);
    if (!employeeId) {
      return res.status(400).json({
        message: "El identificador del empleado no es válido",
      });
    }

    const { documentType, contentType } = req.body ?? {};
    const folder = FOLDER_BY_DOCUMENT_TYPE[documentType as EmployeeDocumentType];
    if (!folder) {
      return res.status(400).json({
        message: "El tipo de documento suministrado no es válido",
      });
    }

    const extension = EXTENSION_BY_CONTENT_TYPE[String(contentType)];
    if (!extension) {
      return res.status(400).json({
        message: "El archivo debe ser un PDF o una imagen PNG, JPG o WEBP",
      });
    }

    if (!(await employeeExists(employeeId))) {
      return res.status(404).json({
        message: "El empleado no existe",
      });
    }

    const key = `${EMPLOYEE_DOCUMENTS_PREFIX}${folder}/${employeeId}_${Date.now()}_${randomBytes(8).toString("hex")}.${extension}`;

    const url = await getSignedUrl(
      getS3Client(),
      new PutObjectCommand({
        Bucket: getS3BucketName(),
        Key: key,
        ContentType: String(contentType),
      }),
      { expiresIn: PRESIGNED_URL_TTL_SECONDS },
    );

    return res.json({ url, key });
  } catch (error) {
    console.error("Error presigning employee document upload:", error);
    return res.status(500).json({
      message: "No se pudo preparar la subida del documento",
    });
  }
};

/* URL FIRMADA PARA VER UN DOCUMENTO REGISTRADO (por id, no por clave) */
export const presignDocumentDownload = async (req: Request, res: Response) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        message: "El identificador del documento no es válido",
      });
    }

    const document = await getEmployeeDocumentById(id);
    if (!document) {
      return res.status(404).json({
        message: "El documento no existe",
      });
    }

    // Solo se firman claves de documentos de empleados.
    if (!document.fileUrl.startsWith(EMPLOYEE_DOCUMENTS_PREFIX) || document.fileUrl.includes("..")) {
      return res.status(403).json({
        message: "No se puede acceder a este documento",
      });
    }

    const url = await getSignedUrl(
      getS3Client(),
      new GetObjectCommand({
        Bucket: getS3BucketName(),
        Key: document.fileUrl,
      }),
      { expiresIn: PRESIGNED_URL_TTL_SECONDS },
    );

    return res.json({ url });
  } catch (error) {
    console.error("Error presigning employee document download:", error);
    return res.status(500).json({
      message: "No se pudo obtener el documento",
    });
  }
};

export const getDocuments = async (req: Request, res: Response) => {
  try {
    const employeeId = Number(req.params.employeeId);
    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({
        message: "El identificador del empleado no es válido",
      });
    }

    const docs = await getDocumentsByEmployeeId(employeeId);
    return res.json(docs);
  } catch (error) {
    console.error("Error getting employee documents:", error);
    return res.status(500).json({
      message: "No se pudieron obtener los documentos del empleado",
    });
  }
};

export const createDocument = async (req: Request, res: Response) => {
  try {
    const employeeId = Number(req.params.employeeId);
    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({
        message: "El identificador del empleado no es válido",
      });
    }

    const { documentType, name, fileUrl } = req.body;
    if (!documentType || !name || !fileUrl) {
      return res.status(400).json({
        message: "Faltan campos obligatorios para registrar el documento",
      });
    }

    // Validar tipo de documento
    const allowedTypes = Object.values(EmployeeDocumentType);
    if (!allowedTypes.includes(documentType)) {
      return res.status(400).json({
        message: "El tipo de documento suministrado no es válido",
      });
    }

    // Solo se aceptan claves emitidas por presignDocumentUpload para este
    // empleado y este tipo de documento (evita registrar claves ajenas del bucket).
    const folder = FOLDER_BY_DOCUMENT_TYPE[documentType as EmployeeDocumentType];
    const key = String(fileUrl).trim();
    if (!folder || !isKeyIssuedForEmployee(key, employeeId, folder)) {
      return res.status(400).json({
        message: "La referencia del archivo no es válida",
      });
    }

    const newDoc = await createEmployeeDocument(employeeId, {
      documentType: documentType as EmployeeDocumentType,
      name: String(name).trim().slice(0, 180),
      fileUrl: key,
    });

    return res.status(201).json({
      message: "Documento registrado correctamente",
      data: newDoc,
    });
  } catch (error) {
    console.error("Error creating employee document:", error);
    return res.status(500).json({
      message: "No se pudo registrar el documento",
    });
  }
};

export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "El identificador del documento no es válido",
      });
    }

    await deleteEmployeeDocument(id);

    return res.json({
      message: "Documento eliminado correctamente",
    });
  } catch (error) {
    console.error("Error deleting employee document:", error);
    return res.status(500).json({
      message: "No se pudo eliminar el documento",
    });
  }
};
