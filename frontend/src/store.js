// Shared browser store. Replace each function body with an API call (VITE_API_URL) when the backend is ready.
import { doctors as seedDoctors, appointments as seedAppts } from './data/mockData'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v))

const SEED_USERS = [
  { id: 900, name: 'Admin', email: 'admin@medicare.in', password: 'admin123', role: 'admin' },
  { id: 1, name: 'Dr. Rajesh Kumar', email: 'doctor@medicare.in', password: 'doctor123', role: 'doctor' },
  { id: 901, name: 'Demo Patient', email: 'patient@medicare.in', password: 'patient123', role: 'patient' },
]

export const getUsers = () => read('mc_users', SEED_USERS)
export const getDoctors = () => read('mc_doctors', seedDoctors.map((d) => ({ ...d, approval: 'Approved' })))
export const getApprovedDoctors = () => getDoctors().filter((d) => d.approval === 'Approved')
export const findDoctor = (id) => getDoctors().find((d) => d.id === id)

const dup = (users, email) => users.some((u) => u.email.toLowerCase() === email.toLowerCase())

export function registerUser(f) { // patients only; doctors apply via Book our Hospital
  const users = getUsers()
  if (dup(users, f.email)) return { error: 'This email is already registered. Please log in.' }
  const user = { id: Date.now(), name: f.name, email: f.email, phone: f.phone, password: f.password, role: 'patient' }
  write('mc_users', [...users, user])
  return { user: strip(user) }
}

export function applyAsDoctor(f) {
  const users = getUsers()
  if (dup(users, f.email)) return { error: 'This email is already registered. Use a different email.' }
  const id = Date.now()
  write('mc_users', [...users, { id, name: f.name, email: f.email, phone: f.phone, password: f.password, role: 'doctor' }])
  write('mc_doctors', [...getDoctors(), {
    id, name: f.name.startsWith('Dr') ? f.name : `Dr. ${f.name}`, specialization: f.specialization,
    experienceYears: Number(f.experienceYears), fee: Number(f.fee), bio: `${f.org}, ${f.city}`, license: f.regNo,
    approval: 'Pending', weeklyAvailability: [],
  }])
  const { password, ...app } = f // eslint-disable-line no-unused-vars
  write('mc_applications', [{ ...app, id, status: 'Pending' }, ...getApplications()])
  return { ok: true }
}

const find = (email, password) => getUsers().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password)

export function loginUser(email, password) {
  const u = find(email, password)
  if (!u) return { error: 'Email or password is incorrect.' }
  if (u.role === 'admin') return { error: 'Admins sign in at /admin/login.' }
  if (u.role === 'doctor') {
    const d = findDoctor(u.id)
    if (d && d.approval !== 'Approved') return { error: d.approval === 'Pending' ? 'Your application is waiting for admin approval. You can log in once it is approved.' : `Your account is ${d.approval.toLowerCase()}. Please contact the admin.` }
  }
  return { user: strip(u) }
}
export function loginAdmin(email, password) {
  const u = find(email, password)
  return u && u.role === 'admin' ? { user: strip(u) } : { error: 'Admin email or password is incorrect.' }
}
const strip = ({ password, ...u }) => u // eslint-disable-line no-unused-vars

export const reviewApplication = (id, status) => {
  setDoctorApproval(id, status)
  write('mc_applications', getApplications().map((a) => (a.id === id ? { ...a, status } : a)))
}
export const getClinicAppointments = () => read('clinicAppointments', seedAppts)

export const setDoctorApproval = (id, approval) =>
  write('mc_doctors', getDoctors().map((d) => (d.id === id ? { ...d, approval } : d)))

// Doctor dashboard reads these keys (clinicAppointments + clinicDataVersion).
const clinic = () => read('clinicAppointments', seedAppts)
const saveClinic = (list) => { write('clinicAppointments', list); localStorage.setItem('clinicDataVersion', 'v4') }
const to24 = (t) => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return [h, m] }
const fmt = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
const range = (slot) => { const [h, m] = to24(slot); const e = h * 60 + m + 30; return [fmt(h, m), fmt(Math.floor(e / 60) % 24, e % 60)] }

export const isTaken = (doctorId, date, slot, ignoreId) => {
  const [s] = range(slot)
  return clinic().some((a) => a.id !== ignoreId && a.doctorId === doctorId && a.date === date && a.slotStart === s && a.status !== 'Cancelled')
}
export function bookClinic(id, doctor, patient, date, slot) {
  const [slotStart, slotEnd] = range(slot)
  saveClinic([{ id, doctorId: doctor.id, patientName: patient.name, date, slotStart, slotEnd, status: 'Pending', reason: 'Booked online' }, ...clinic()])
}
export function updateClinic(id, patch) {
  if (patch.slot) { [patch.slotStart, patch.slotEnd] = range(patch.slot); delete patch.slot }
  saveClinic(clinic().map((a) => (a.id === id ? { ...a, ...patch } : a)))
}

export const getApplications = () => read('mc_applications', [])
export const addApplication = (a) => write('mc_applications', [{ ...a, id: Date.now(), status: 'Pending' }, ...getApplications()])
export const setApplicationStatus = (id, status) => write('mc_applications', getApplications().map((a) => (a.id === id ? { ...a, status } : a)))
export const addEnquiry = (e) => write('mc_enquiries', [{ ...e, id: Date.now() }, ...read('mc_enquiries', [])])
