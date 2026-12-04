import { S3Client } from "@aws-sdk/client-s3";

// Las credenciales del almacenamiento viven SOLO en el backend.
// Nunca deben llevar prefijo VITE_ ni enviarse al frontend.
const requiredEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} no está configurado`);
  }
  return value;
};

let client: S3Client | null = null;

export const getS3Client = (): S3Client => {
  if (!client) {
    client = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint: requiredEnv("S3_ENDPOINT"),
      credentials: {
        accessKeyId: requiredEnv("S3_ACCESS_KEY_ID"),
        secretAccessKey: requiredEnv("S3_SECRET_ACCESS_KEY"),
      },
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }
  return client;
};

export const getS3BucketName = (): string => requiredEnv("S3_BUCKET_NAME");

// Tiempo de vida de las URLs firmadas (segundos).
export const PRESIGNED_URL_TTL_SECONDS = 300;
