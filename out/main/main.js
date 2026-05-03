"use strict";
require("dotenv/config");
const electron = require("electron");
const path = require("path");
const mongodb = require("mongodb");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = "Pharmacy";
let client;
let db;
let mailTransporter;
function getDb() {
  if (!db) {
    throw new Error("Database not initialized. Set MONGODB_URI and restart the app.");
  }
  return db;
}
async function initDatabase() {
  if (db) return db;
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI environment variable");
  }
  client = new mongodb.MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(DB_NAME);
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("products").createIndex({ ownerId: 1, name: 1 });
  await db.collection("password_resets").createIndex({ email: 1 });
  await db.collection("password_resets").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    mailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return db;
}
async function registerUser(payload) {
  const users = getDb().collection("users");
  const existing = await users.findOne({ email: payload.email.toLowerCase() });
  if (existing) {
    throw new Error("Email is already registered");
  }
  const passwordHash = await bcrypt.hash(payload.password, 10);
  const now = /* @__PURE__ */ new Date();
  const doc = {
    ...payload,
    email: payload.email.toLowerCase(),
    passwordHash,
    createdAt: now,
    updatedAt: now
  };
  delete doc.password;
  const result = await users.insertOne(doc);
  return {
    id: result.insertedId.toString(),
    name: payload.ownerName,
    role: "Admin",
    email: payload.email.toLowerCase(),
    pharmacyName: payload.pharmacyName
  };
}
async function loginUser({ email, password }) {
  const users = getDb().collection("users");
  const user = await users.findOne({ email: email.toLowerCase() });
  if (!user) throw new Error("Invalid email or password");
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error("Invalid email or password");
  return {
    id: user._id.toString(),
    name: user.ownerName,
    role: "Admin",
    email: user.email,
    pharmacyName: user.pharmacyName
  };
}
async function listProducts(ownerId) {
  const products = getDb().collection("products");
  const docs = await products.find({ ownerId }).sort({ createdAt: -1 }).toArray();
  return docs.map((doc) => ({ ...doc, _id: doc._id.toString() }));
}
async function createProduct(ownerId, payload) {
  const products = getDb().collection("products");
  const now = /* @__PURE__ */ new Date();
  const doc = { ...payload, ownerId, createdAt: now, updatedAt: now };
  const result = await products.insertOne(doc);
  return { ...doc, _id: result.insertedId.toString() };
}
async function updateProduct(ownerId, payload) {
  const products = getDb().collection("products");
  const { id, ...updates } = payload;
  const _id = new mongodb.ObjectId(id);
  await products.updateOne(
    { _id, ownerId },
    { $set: { ...updates, updatedAt: /* @__PURE__ */ new Date() } }
  );
  const doc = await products.findOne({ _id, ownerId });
  return doc ? { ...doc, _id: doc._id.toString() } : null;
}
async function removeProduct(ownerId, id) {
  const products = getDb().collection("products");
  const _id = new mongodb.ObjectId(id);
  await products.deleteOne({ _id, ownerId });
  return { success: true };
}
async function requestPasswordReset(email) {
  const users = getDb().collection("users");
  const resets = getDb().collection("password_resets");
  const normalizedEmail = email.toLowerCase();
  const user = await users.findOne({ email: normalizedEmail });
  if (!user) {
    return { ok: true };
  }
  const otpCode = String(Math.floor(1e5 + Math.random() * 9e5));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1e3);
  await resets.deleteMany({ email: normalizedEmail });
  await resets.insertOne({
    email: normalizedEmail,
    otpCode,
    expiresAt,
    attempts: 0,
    createdAt: /* @__PURE__ */ new Date()
  });
  if (!mailTransporter) {
    throw new Error("SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.");
  }
  await mailTransporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: normalizedEmail,
    subject: "DawaConnect password reset OTP",
    text: `Your DawaConnect OTP is ${otpCode}. It will expire in 10 minutes.`,
    html: `<p>Your DawaConnect OTP is <b>${otpCode}</b>.</p><p>It will expire in 10 minutes.</p>`
  });
  return { ok: true };
}
async function resetPasswordWithOtp({ email, otp, newPassword }) {
  const users = getDb().collection("users");
  const resets = getDb().collection("password_resets");
  const normalizedEmail = email.toLowerCase();
  const request = await resets.findOne({ email: normalizedEmail });
  if (!request) {
    throw new Error("OTP not requested or expired");
  }
  if (request.expiresAt < /* @__PURE__ */ new Date()) {
    throw new Error("OTP has expired");
  }
  if (request.attempts >= 5) {
    throw new Error("Too many attempts. Request a new OTP.");
  }
  if (request.otpCode !== otp) {
    await resets.updateOne({ _id: request._id }, { $inc: { attempts: 1 } });
    throw new Error("Invalid OTP code");
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await users.updateOne(
    { email: normalizedEmail },
    { $set: { passwordHash, updatedAt: /* @__PURE__ */ new Date() } }
  );
  await resets.deleteMany({ email: normalizedEmail });
  return { ok: true };
}
const isDev = !electron.app.isPackaged;
function createWindow() {
  const mainWindow = new electron.BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    electron.shell.openExternal(url);
    return { action: "deny" };
  });
  if (isDev && process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}
electron.app.whenReady().then(() => {
  initDatabase().catch((error) => {
    console.error("MongoDB init failed:", error.message);
  });
  electron.ipcMain.handle("auth:register", async (_event, payload) => {
    try {
      const user = await registerUser(payload);
      return { ok: true, data: user };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("auth:login", async (_event, payload) => {
    try {
      const user = await loginUser(payload);
      return { ok: true, data: user };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("auth:forgot-request", async (_event, payload) => {
    try {
      const data = await requestPasswordReset(payload?.email || "");
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("auth:forgot-reset", async (_event, payload) => {
    try {
      const data = await resetPasswordWithOtp(payload);
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("products:list", async (_event, payload) => {
    try {
      const data = await listProducts(payload?.ownerId);
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("products:create", async (_event, payload) => {
    try {
      const data = await createProduct(payload.ownerId, payload.product);
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("products:update", async (_event, payload) => {
    try {
      const data = await updateProduct(payload.ownerId, payload.product);
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  electron.ipcMain.handle("products:remove", async (_event, payload) => {
    try {
      const data = await removeProduct(payload.ownerId, payload.id);
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
  createWindow();
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
