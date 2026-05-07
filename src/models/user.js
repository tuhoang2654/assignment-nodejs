const { AppError } = require("../utils/errors");
const { hashPassword, verifyPassword } = require("../utils/crypto");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function createUserModel({ db }) {
  const TABLE = "users";

  async function findByEmail(email) {
    const e = normalizeEmail(email);
    const users = await db.list(TABLE);
    return users.find((u) => normalizeEmail(u.email) === e) || null;
  }

  async function register({ name, email, password, role = "user" }) {
    if (!name || !email || !password) throw new AppError("Missing name/email/password", 400);
    const existing = await findByEmail(email);
    if (existing) throw new AppError("Email already registered", 409);
    // Chi luu passwordHash, khong luu password goc vao file users.json.
    const passwordHash = hashPassword(String(password));
    const user = await db.insert(TABLE, {
      name: String(name),
      email: normalizeEmail(email),
      passwordHash,
      role: role === "admin" ? "admin" : "user"
    });
    return sanitize(user);
  }

  async function login({ email, password }) {
    if (!email || !password) throw new AppError("Missing email/password", 400);
    const user = await findByEmail(email);
    if (!user) throw new AppError("Invalid email or password", 401);
    if (!verifyPassword(String(password), user.passwordHash)) throw new AppError("Invalid email or password", 401);
    return sanitize(user);
  }

  async function getById(id) {
    const u = await db.getById(TABLE, id);
    return u ? sanitize(u) : null;
  }

  async function getRawById(id) {
    return await db.getById(TABLE, id);
  }

  function sanitize(user) {
    // Loai passwordHash truoc khi tra user ra API/CLI.
    const { passwordHash, ...rest } = user;
    return rest;
  }

  return { register, login, getById, getRawById, findByEmail };
}

module.exports = { createUserModel };

