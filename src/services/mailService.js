const nodemailer = require("nodemailer");

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function getTransportConfig() {
  const host = String(process.env.MAIL_HOST || "").trim();
  const port = Number(process.env.MAIL_PORT || 587);
  const user = String(process.env.MAIL_USER || "").trim();
  const pass = String(process.env.MAIL_PASSWORD || "").trim();
  const secure = String(process.env.MAIL_SECURE || "false").toLowerCase() === "true";

  if (isBlank(host) || isBlank(user) || isBlank(pass)) {
    return null;
  }

  return {
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  };
}

function getFromAddress() {
  const from = String(process.env.MAIL_FROM || "").trim();
  if (from) {
    return from;
  }

  return String(process.env.MAIL_USER || "").trim();
}

async function sendPasswordRecoveryEmail({ to, recoveryUrl, expiresInMinutes }) {
  const transportConfig = getTransportConfig();
  if (!transportConfig) {
    const error = new Error(
      "Servico de e-mail nao configurado. Defina MAIL_HOST, MAIL_PORT, MAIL_USER e MAIL_PASSWORD."
    );
    error.code = "MAIL_NOT_CONFIGURED";
    throw error;
  }

  const from = getFromAddress();
  if (isBlank(from)) {
    const error = new Error("Remetente de e-mail nao configurado. Defina MAIL_FROM.");
    error.code = "MAIL_FROM_NOT_CONFIGURED";
    throw error;
  }

  const transporter = nodemailer.createTransport(transportConfig);

  await transporter.sendMail({
    from,
    to,
    subject: "Recuperacao de senha",
    text:
      "Recebemos uma solicitacao para recuperar sua senha.\n\n" +
      `Acesse o link para continuar: ${recoveryUrl}\n\n` +
      `Este link expira em ${expiresInMinutes} minutos.`,
    html: `
      <p>Recebemos uma solicitacao para recuperar sua senha.</p>
      <p><a href="${recoveryUrl}">Clique aqui para recuperar sua senha</a></p>
      <p>Este link expira em ${expiresInMinutes} minutos.</p>
    `,
  });
}

module.exports = {
  sendPasswordRecoveryEmail,
};
