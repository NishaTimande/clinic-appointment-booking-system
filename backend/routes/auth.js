import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { User, Doctor } from '../models.js'
import { sign, auth } from '../auth.js'
const r = Router()
const bad = (res, message, code = 400) => res.status(code).json({ message })
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || ''), phoneOk = (p) => /^\d{10}$/.test(p || '')
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role })

r.post('/register', async (req, res) => { // patients only
  const { name, email, phone, password } = req.body
  if (!name?.trim() || !emailOk(email) || !phoneOk(phone) || (password || '').length < 6) return bad(res, 'Enter a name, valid email, 10-digit phone and a password of 6+ characters.')
  if (await User.findOne({ email })) return bad(res, 'This email is already registered. Please log in.', 409)
  const u = await User.create({ name, email, phone, role: 'patient', passwordHash: await bcrypt.hash(password, 10) })
  res.status(201).json({ token: sign(u), user: pub(u) })
})

r.post('/doctor-apply', async (req, res) => { // doctors apply; they can log in only after admin approval
  const f = req.body
  if (!f.name?.trim() || !emailOk(f.email) || !phoneOk(f.phone) || (f.password || '').length < 6 || !f.regNo || !f.specialization || !(f.fee >= 0) || !(f.experienceYears >= 0)) return bad(res, 'Please fill every field correctly (10-digit phone, password 6+ characters).')
  if (await User.findOne({ email: f.email })) return bad(res, 'This email is already registered.', 409)
  const u = await User.create({ name: f.name, email: f.email, phone: f.phone, role: 'doctor', passwordHash: await bcrypt.hash(f.password, 10) })
  await Doctor.create({ userId: u._id, name: f.name.startsWith('Dr') ? f.name : `Dr. ${f.name}`, specialization: f.specialization, experienceYears: f.experienceYears, fee: f.fee, license: f.regNo, hospital: f.org, city: f.city, plan: f.plan, applicantType: f.type, bio: `${f.org}, ${f.city}` })
  res.status(201).json({ message: 'Application received. You can log in once an admin approves it.' })
})

r.post('/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() })
  if (!u || !(await bcrypt.compare(req.body.password || '', u.passwordHash))) return bad(res, 'Email or password is incorrect.', 401)
  if (u.role === 'admin') return bad(res, 'Admins sign in at /admin/login.', 403)
  if (u.role === 'doctor') {
    const d = await Doctor.findOne({ userId: u._id })
    if (d?.approval !== 'Approved') return bad(res, d?.approval === 'Pending' ? 'Your application is waiting for admin approval.' : `Your account is ${d?.approval?.toLowerCase()}. Contact the admin.`, 403)
  }
  res.json({ token: sign(u), user: pub(u) })
})

r.post('/admin/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase(), role: 'admin' })
  if (!u || !(await bcrypt.compare(req.body.password || '', u.passwordHash))) return bad(res, 'Admin email or password is incorrect.', 401)
  res.json({ token: sign(u), user: pub(u) })
})
r.get('/me', auth(), (req, res) => res.json({ user: req.user }))
export default r
