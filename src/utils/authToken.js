const crypto = require("crypto");
const { isValidGuid } = require("./guid");

const TOKEN_TTL_SECONDS = Number(process.env.AUTH_TOKEN_TTL_SECONDS || 60 * 60 * 24 * 7);
const TOKEN_SECRET = process.env.AUTH_TOKEN_SECRET || "dev-only-change-me";

function base64UrlEncode(value) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(input) {
  return crypto.createHmac("sha256", TOKEN_SECRET).update(input).digest("base64url");
}

function generateAuthToken(userId) {
  const payload = {
    userId,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(payloadEncoded);
  return `${payloadEncoded}.${signature}`;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [payloadEncoded, signature] = token.split(".");
  if (!payloadEncoded || !signature) {
    return null;
  }

  const expectedSignature = sign(payloadEncoded);
  if (signature !== expectedSignature) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(payloadEncoded));
    const userId = String(payload?.userId || "").trim();
    if (!isValidGuid(userId) || !payload?.exp) {
      return null;
    }
    if (Number(payload.exp) < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return { userId };
  } catch (error) {
    return null;
  }
}

module.exports = {
  generateAuthToken,
  verifyAuthToken,
};
