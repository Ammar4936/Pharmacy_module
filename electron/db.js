import { MongoClient, ObjectId } from 'mongodb'
import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'

const MONGODB_URI = process.env.MONGODB_URI
const DB_NAME = 'Pharmacy'

let client
let db
let mailTransporter

function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Set MONGODB_URI and restart the app.')
  }
  return db
}

export async function initDatabase() {
  if (db) return db
  if (!MONGODB_URI) {
    throw new Error('Missing MONGODB_URI environment variable')
  }

  client = new MongoClient(MONGODB_URI)
  await client.connect()
  db = client.db(DB_NAME)

  await db.collection('users').createIndex({ email: 1 }, { unique: true })
  await db.collection('products').createIndex({ ownerId: 1, name: 1 })
  await db.collection('password_resets').createIndex({ email: 1 })
  await db.collection('password_resets').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    mailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
  }
  return db
}

export async function registerUser(payload) {
  const users = getDb().collection('users')
  const existing = await users.findOne({ email: payload.email.toLowerCase() })
  if (existing) {
    throw new Error('Email is already registered')
  }

  const passwordHash = await bcrypt.hash(payload.password, 10)
  const now = new Date()
  const doc = {
    ...payload,
    email: payload.email.toLowerCase(),
    passwordHash,
    createdAt: now,
    updatedAt: now
  }
  delete doc.password

  const result = await users.insertOne(doc)
  return {
    id: result.insertedId.toString(),
    name: payload.ownerName,
    role: 'Admin',
    email: payload.email.toLowerCase(),
    pharmacyName: payload.pharmacyName
  }
}

export async function loginUser({ email, password }) {
  const users = getDb().collection('users')
  const user = await users.findOne({ email: email.toLowerCase() })
  if (!user) throw new Error('Invalid email or password')

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) throw new Error('Invalid email or password')

  return {
    id: user._id.toString(),
    name: user.ownerName,
    role: 'Admin',
    email: user.email,
    pharmacyName: user.pharmacyName
  }
}

export async function listProducts(ownerId) {
  const products = getDb().collection('products')
  const docs = await products.find({ ownerId }).sort({ createdAt: -1 }).toArray()
  return docs.map((doc) => ({ ...doc, _id: doc._id.toString() }))
}

export async function createProduct(ownerId, payload) {
  const products = getDb().collection('products')
  const now = new Date()
  const doc = { ...payload, ownerId, createdAt: now, updatedAt: now }
  const result = await products.insertOne(doc)
  return { ...doc, _id: result.insertedId.toString() }
}

export async function updateProduct(ownerId, payload) {
  const products = getDb().collection('products')
  const { id, ...updates } = payload
  const _id = new ObjectId(id)
  await products.updateOne(
    { _id, ownerId },
    { $set: { ...updates, updatedAt: new Date() } }
  )
  const doc = await products.findOne({ _id, ownerId })
  return doc ? { ...doc, _id: doc._id.toString() } : null
}

export async function removeProduct(ownerId, id) {
  const products = getDb().collection('products')
  const _id = new ObjectId(id)
  await products.deleteOne({ _id, ownerId })
  return { success: true }
}

export async function requestPasswordReset(email) {
  const users = getDb().collection('users')
  const resets = getDb().collection('password_resets')
  const normalizedEmail = email.toLowerCase()
  const user = await users.findOne({ email: normalizedEmail })

  if (!user) {
    return { ok: true }
  }

  const otpCode = String(Math.floor(100000 + Math.random() * 900000))
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

  await resets.deleteMany({ email: normalizedEmail })
  await resets.insertOne({
    email: normalizedEmail,
    otpCode,
    expiresAt,
    attempts: 0,
    createdAt: new Date()
  })

  if (!mailTransporter) {
    throw new Error('SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.')
  }

  await mailTransporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: normalizedEmail,
    subject: 'DawaConnect password reset OTP',
    text: `Your DawaConnect OTP is ${otpCode}. It will expire in 10 minutes.`,
    html: `<p>Your DawaConnect OTP is <b>${otpCode}</b>.</p><p>It will expire in 10 minutes.</p>`
  })

  return { ok: true }
}

export async function resetPasswordWithOtp({ email, otp, newPassword }) {
  const users = getDb().collection('users')
  const resets = getDb().collection('password_resets')
  const normalizedEmail = email.toLowerCase()

  const request = await resets.findOne({ email: normalizedEmail })
  if (!request) {
    throw new Error('OTP not requested or expired')
  }
  if (request.expiresAt < new Date()) {
    throw new Error('OTP has expired')
  }
  if (request.attempts >= 5) {
    throw new Error('Too many attempts. Request a new OTP.')
  }
  if (request.otpCode !== otp) {
    await resets.updateOne({ _id: request._id }, { $inc: { attempts: 1 } })
    throw new Error('Invalid OTP code')
  }

  const passwordHash = await bcrypt.hash(newPassword, 10)
  await users.updateOne(
    { email: normalizedEmail },
    { $set: { passwordHash, updatedAt: new Date() } }
  )
  await resets.deleteMany({ email: normalizedEmail })
  return { ok: true }
}
