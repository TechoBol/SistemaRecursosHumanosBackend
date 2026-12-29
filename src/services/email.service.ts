import transporter from "./nodemailer";

const escapeHtml = (value = ""): string =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export interface UserCredentialsEmailPayload {
  to: string;
  fullName: string;
  password: string;
  isPasswordReset?: boolean;
}

/**
 * Envía por Gmail las credenciales de acceso al crear un usuario
 * o al actualizar su contraseña.
 */
export const sendUserCredentialsEmail = async ({
  to,
  fullName,
  password,
  isPasswordReset = false,
}: UserCredentialsEmailPayload): Promise<boolean> => {
  const fromEmail = process.env.USER_EMAIL;
  if (!fromEmail || !process.env.USER_EMAIL_PASSWORD) {
    console.warn("USER_EMAIL o USER_EMAIL_PASSWORD no configurados; se omite envío de correo.");
    return false;
  }

  const safeName = escapeHtml(fullName || "Usuario");
  const safeEmail = escapeHtml(to);
  const safePassword = escapeHtml(password);

  const subject = isPasswordReset
    ? "Actualización de contraseña - Sistema de Recursos Humanos"
    : "Bienvenido al Sistema de Recursos Humanos - Credenciales de acceso";

  const heading = isPasswordReset
    ? "Tu contraseña ha sido actualizada"
    : "Bienvenido al Sistema de Recursos Humanos";

  const intro = isPasswordReset
    ? "Se ha actualizado la contraseña de tu cuenta en el Sistema de Recursos Humanos. A continuación tienes tus credenciales vigentes:"
    : "Se ha creado tu cuenta de acceso al Sistema de Recursos Humanos. A continuación tienes tus credenciales para ingresar:";

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #f4f6f8; padding: 24px; color: #1e293b;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; border: 1px solid #e2e8f0; overflow: hidden;">
        <div style="background-color: #2f573c; padding: 20px 24px; color: #ffffff;">
          <h2 style="margin: 0; font-size: 18px; font-weight: 700;">${heading}</h2>
        </div>
        <div style="padding: 24px;">
          <p style="margin: 0 0 12px; font-size: 14px;">Hola <strong>${safeName}</strong>,</p>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.5; color: #334155;">${intro}</p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-bottom: 18px;">
            <p style="margin: 0 0 8px; font-size: 13px; color: #475569;">
              <strong>Correo electrónico:</strong> <span style="color: #0f172a;">${safeEmail}</span>
            </p>
            <p style="margin: 0; font-size: 13px; color: #475569;">
              <strong>Contraseña:</strong> <span style="color: #0f172a; font-family: monospace; font-size: 14px;">${safePassword}</span>
            </p>
          </div>

          <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.4;">
            Por seguridad, te recomendamos mantener tus credenciales bajo reserva.
          </p>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Sistema RRHH" <${fromEmail}>`,
    to,
    subject,
    html,
  });

  return true;
};
