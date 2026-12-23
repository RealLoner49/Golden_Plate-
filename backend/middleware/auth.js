const crypto = require("crypto");

const ADMIN_TOKEN_TTL_MS = 1000 * 60 * 60 * 12;
const CUSTOMER_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 14;

function getSecret() {
  return process.env.AUTH_TOKEN_SECRET || process.env.ADMIN_TOKEN_SECRET || "local-dev-admin-secret";
}

function signPayload(payload) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

function createAdminToken(username) {
  const payload = Buffer.from(JSON.stringify({
    role: "admin",
    username,
    exp: Date.now() + ADMIN_TOKEN_TTL_MS
  })).toString("base64url");
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

function createCustomerToken(user) {
  const payload = Buffer.from(JSON.stringify({
    role: "customer",
    id: user._id.toString(),
    email: user.email,
    exp: Date.now() + CUSTOMER_TOKEN_TTL_MS
  })).toString("base64url");
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [payload, signature] = token.split(".");
  if (signature !== signPayload(payload)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Date.now()) {
      return null;
    }
    return data;
  } catch (error) {
    return null;
  }
}

function verifyAdminToken(token) {
  const data = verifyToken(token);
  return data?.role === "admin" ? data : null;
}

function verifyCustomerToken(token) {
  const data = verifyToken(token);
  return data?.role === "customer" ? data : null;
}

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  const admin = verifyAdminToken(token);

  if (!admin) {
    return res.status(401).json({ message: "Admin login required" });
  }

  req.admin = admin;
  next();
}

function requireCustomer(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  const customer = verifyCustomerToken(token);

  if (!customer) {
    return res.status(401).json({ message: "Customer login required" });
  }

  req.customer = customer;
  next();
}

module.exports = {
  createAdminToken,
  createCustomerToken,
  requireAdmin,
  requireCustomer,
  verifyAdminToken,
  verifyCustomerToken
};
