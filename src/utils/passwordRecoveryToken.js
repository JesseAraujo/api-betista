const crypto = require("crypto");
const { isValidGuid } = require("./guid");

const DEFAULT_EXPIRATION_MINUTES = 60;

function toBase64Url(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function getRecoverySecret() {
  const configured = String(process.env.PASSWORD_RECOVERY_SECRET || "").trim();
  if (configured) {
    return configured;
  }

  return String(process.env.DB_PASSWORD || "local-dev-secret");
}

function getExpirationInMs() {
  const configured = Number(process.env.PASSWORD_RECOVERY_EXPIRES_MINUTES);
  const minutes =
    Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_EXPIRATION_MINUTES;
  return minutes * 60 * 1000;
}

function createPasswordRecoveryToken({ userId, email }) {
  const now = Date.now();
  const expiresAt = now + getExpirationInMs();
  const payload = JSON.stringify({
    userId,
    email: String(email).trim().toLowerCase(),
    iat: now,
    exp: expiresAt,
  });

  const secret = getRecoverySecret();
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${toBase64Url(payload)}.${signature}`;
}

function fromBase64Url(value) {
  const normalized = String(value || "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const withPadding = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(withPadding, "base64").toString("utf8");
}

function verifyPasswordRecoveryToken(token) {
  const rawToken = String(token || "").trim();
  if (!rawToken || !rawToken.includes(".")) {
    return { valid: false, reason: "INVALID_FORMAT" };
  }

  const [encodedPayload, providedSignature] = rawToken.split(".");
  if (!encodedPayload || !providedSignature) {
    return { valid: false, reason: "INVALID_FORMAT" };
  }

  let parsedPayload;
  let payloadJson = "";
  try {
    payloadJson = fromBase64Url(encodedPayload);
    parsedPayload = JSON.parse(payloadJson);
  } catch (_error) {
    return { valid: false, reason: "INVALID_PAYLOAD" };
  }

  const expectedSignature = crypto
    .createHmac("sha256", getRecoverySecret())
    .update(payloadJson)
    .digest("hex");

  if (expectedSignature !== providedSignature) {
    return { valid: false, reason: "INVALID_SIGNATURE" };
  }

  const now = Date.now();
  const expiresAt = Number(parsedPayload?.exp);
  if (!Number.isFinite(expiresAt) || now > expiresAt) {
    return { valid: false, reason: "EXPIRED" };
  }

  const userId = String(parsedPayload?.userId || "").trim();
  const email = String(parsedPayload?.email || "").trim().toLowerCase();
  if (!isValidGuid(userId) || !email) {
    return { valid: false, reason: "INVALID_PAYLOAD_DATA" };
  }

  return {
    valid: true,
    payload: {
      userId,
      email,
      iat: Number(parsedPayload.iat) || null,
      exp: expiresAt,
    },
  };
}

module.exports = {
  createPasswordRecoveryToken,
  verifyPasswordRecoveryToken,
};
