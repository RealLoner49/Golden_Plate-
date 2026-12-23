const express = require("express");
const User = require("../models/User");
const {
  createAdminToken,
  createCustomerToken,
  requireAdmin,
  requireCustomer
} = require("../middleware/auth");

const router = express.Router();

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function getAdminLogin(identifier, password) {
  const normalizedIdentifier = normalizeEmail(identifier);
  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const adminUsername = String(process.env.ADMIN_USERNAME || "").trim();
  const isValidIdentifier = adminEmail
    ? normalizedIdentifier === adminEmail
    : String(identifier || "").trim() === adminUsername;

  if (!isValidIdentifier || password !== process.env.ADMIN_PASSWORD) {
    return null;
  }

  return {
    token: createAdminToken(identifier),
    admin: { username: identifier },
    role: "admin"
  };
}

router.post("/login", (req, res) => {
  const identifier = String(req.body.email || req.body.username || "").trim();
  const password = String(req.body.password || "");
  const adminLogin = getAdminLogin(identifier, password);

  if (!adminLogin) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }

  res.json(adminLogin);
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({ admin: { username: req.admin.username } });
});

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const phone = String(req.body.phone || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const address = String(req.body.address || "").trim();

    if (!name || !phone || !email || password.length < 6) {
      return res.status(400).json({
        message: "Name, phone, email, and a password of at least 6 characters are required"
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "An account already exists for this email" });
    }

    const user = new User({ name, phone, email, address });
    user.setPassword(password);
    await user.save();

    res.status(201).json({
      token: createCustomerToken(user),
      user: user.toPublicJSON()
    });
  } catch (error) {
    next(error);
  }
});

router.post("/customer-login", async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const adminLogin = getAdminLogin(email, password);

    if (adminLogin) {
      return res.json(adminLogin);
    }

    const user = await User.findOne({ email });

    if (!user || !user.verifyPassword(password)) {
      return res.status(401).json({ message: "Invalid login details" });
    }

    res.json({
      token: createCustomerToken(user),
      user: user.toPublicJSON(),
      role: "customer"
    });
  } catch (error) {
    next(error);
  }
});

router.get("/customer/me", requireCustomer, async (req, res, next) => {
  try {
    const user = await User.findById(req.customer.id);
    if (!user) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.json({ user: user.toPublicJSON() });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
