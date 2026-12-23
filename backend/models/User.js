const crypto = require("crypto");
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    index: true,
    lowercase: true,
    trim: true
  },
  passwordHash: { type: String, required: true },
  address: { type: String, trim: true, default: "" },
  role: {
    type: String,
    enum: ["customer", "admin"],
    default: "customer"
  }
}, {
  timestamps: true
});

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !storedHash.includes(":")) {
    return false;
  }

  const [salt, originalHash] = storedHash.split(":");
  const hash = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHash, "hex");

  return original.length === hash.length && crypto.timingSafeEqual(original, hash);
}

userSchema.methods.setPassword = function setPassword(password) {
  this.passwordHash = hashPassword(password);
};

userSchema.methods.verifyPassword = function checkPassword(password) {
  return verifyPassword(password, this.passwordHash);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    phone: this.phone,
    email: this.email,
    address: this.address,
    role: this.role,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model("User", userSchema);
