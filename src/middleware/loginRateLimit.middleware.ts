import { NextFunction, Request, Response } from "express";

// Límite de intentos fallidos de inicio de sesión (en memoria, por máquina).
// Solo cuentan los intentos fallidos; un login correcto limpia el contador de esa IP + correo.
const WINDOW_MS = 15 * 60 * 1000; // 15 minutos
const MAX_FAILURES_PER_IP_AND_EMAIL = 5;
const MAX_FAILURES_PER_IP = 20;
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

type FailureEntry = { count: number; resetAt: number };

const failures = new Map<string, FailureEntry>();

const getLoginKeys = (req: Request) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const email = String(req.body?.email ?? "").trim().toLowerCase();

  return {
    ipKey: `ip:${ip}`,
    ipEmailKey: `ip-email:${ip}:${email}`,
  };
};

const getActiveEntry = (key: string, now: number) => {
  const entry = failures.get(key);

  if (!entry) return undefined;

  if (entry.resetAt <= now) {
    failures.delete(key);
    return undefined;
  }

  return entry;
};

const incrementFailure = (key: string, now: number) => {
  const entry = getActiveEntry(key, now);

  if (entry) {
    entry.count += 1;
  } else {
    failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  }
};

export const loginRateLimit = (req: Request, res: Response, next: NextFunction) => {
  const now = Date.now();
  const { ipKey, ipEmailKey } = getLoginKeys(req);

  const limits: Array<[string, number]> = [
    [ipKey, MAX_FAILURES_PER_IP],
    [ipEmailKey, MAX_FAILURES_PER_IP_AND_EMAIL],
  ];

  for (const [key, max] of limits) {
    const entry = getActiveEntry(key, now);

    if (entry && entry.count >= max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

      res.set("Retry-After", String(retryAfterSeconds));

      return res.status(429).json({
        message: "Demasiados intentos fallidos. Intenta nuevamente en unos minutos.",
      });
    }
  }

  return next();
};

export const registerLoginFailure = (req: Request) => {
  const now = Date.now();
  const { ipKey, ipEmailKey } = getLoginKeys(req);

  incrementFailure(ipKey, now);
  incrementFailure(ipEmailKey, now);
};

// Solo se limpia el contador IP + correo: el de la IP sigue corriendo para que
// un login correcto con una cuenta propia no reinicie el límite de otras cuentas.
export const clearLoginFailures = (req: Request) => {
  failures.delete(getLoginKeys(req).ipEmailKey);
};

setInterval(() => {
  const now = Date.now();

  for (const [key, entry] of failures) {
    if (entry.resetAt <= now) failures.delete(key);
  }
}, CLEANUP_INTERVAL_MS).unref();
