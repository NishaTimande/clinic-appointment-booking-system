// Shared browser store. Replace each function body with an API call (VITE_API_URL) when the backend is ready.
import { doctors as seedDoctors, appointments as seedAppts } from './data/mockData'

export const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
export const write = (k, v) => localStorage.setItem(k, JSON.stringify(v))

const SEED_USERS = [
  { id: 900, name: 'Admin', email: 'admin@medicare.in', password: 'admin123', role: 'admin' },
  { id: 1, name: 'Dr. Rajesh Kumar', email: 'doctor@medicare.in', password: 'doctor123', role: 'doctor', doctorId: 1 },
  { id: 901, name: 'Demo Patient', email: 'patient@medicare.in', password: 'patient123', role: 'patient' },
]

export const getUsers = () => read('mc_users', SEED_USERS)
export const getDoctors = () => read('mc_doctors', seedDoctors.map((d) => ({ ...d, approval: 'Approved' })))
export const getApprovedDoctors = () => getDoctors().filter((d) => d.approval === 'Approved')
export const findDoctor = (id) => getDoctors().find((d) => String(d.id) === String(id))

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
  const userId = Date.now()
  const capitalizedName = f.name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
  const formattedPhone = f.phone.replace(/[\s\-\(\)]/g, '').replace(/^(\+?91)?/, '')
  const finalPhone = formattedPhone.length === 10 ? `+91 ${formattedPhone.slice(0, 5)} ${formattedPhone.slice(5)}` : f.phone
  const formattedReceptionPhone = f.receptionPhone ? f.receptionPhone.replace(/[\s\-\(\)]/g, '').replace(/^(\+?91)?/, '') : ''
  const finalReceptionPhone = formattedReceptionPhone.length === 10 ? `+91 ${formattedReceptionPhone.slice(0, 5)} ${formattedReceptionPhone.slice(5)}` : f.receptionPhone
  const capitalizedSpecialization = f.specialization.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
  const capitalizedHospital = f.org ? f.org.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') : ''
  write('mc_users', [...users, { id: userId, name: capitalizedName, email: f.email, phone: finalPhone, password: f.password, role: 'doctor' }])
  const { password, ...app } = f // eslint-disable-line no-unused-vars
  write('mc_applications', [{ ...app, id: userId, status: 'Pending' }, ...getApplications()])
  return { ok: true }
}

const find = (email, password) => getUsers().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password)

export function loginUser(email, password) {
  const u = find(email, password)
  if (!u) return { error: 'Email or password is incorrect.' }
  if (u.role === 'admin') return { error: 'Admins sign in at /admin/login.' }
  if (u.role === 'doctor') {
    const d = findDoctor(u.doctorId || u.id)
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
  const applications = getApplications()
  const application = applications.find((a) => a.id === id)
  if (status === 'Approved' && application) {
    const users = getUsers()
    const user = users.find((u) => u.id === id)
    if (user) {
      const doctorId = Date.now()
      const capitalizedName = application.name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
      const formattedPhone = application.phone ? application.phone.replace(/[\s\-\(\)]/g, '').replace(/^(\+?91)?/, '') : ''
      const finalPhone = formattedPhone.length === 10 ? `+91 ${formattedPhone.slice(0, 5)} ${formattedPhone.slice(5)}` : application.phone
      const formattedReceptionPhone = application.receptionPhone ? application.receptionPhone.replace(/[\s\-\(\)]/g, '').replace(/^(\+?91)?/, '') : ''
      const finalReceptionPhone = formattedReceptionPhone.length === 10 ? `+91 ${formattedReceptionPhone.slice(0, 5)} ${formattedReceptionPhone.slice(5)}` : application.receptionPhone
      const capitalizedSpecialization = application.specialization.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
      const capitalizedHospital = application.org ? application.org.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') : ''
      const newDoctor = {
        id: doctorId,
        name: capitalizedName.startsWith('Dr') ? capitalizedName : `Dr. ${capitalizedName}`,
        specialization: capitalizedSpecialization,
        experienceYears: Number(application.experienceYears),
        fee: Number(application.fee),
        bio: application.bio || `${capitalizedHospital}, ${application.city}`,
        license: application.regNo,
        hospitalName: capitalizedHospital,
        receptionPhone: finalReceptionPhone,
        approval: 'Approved',
        weeklyAvailability: [],
      }
      write('mc_doctors', [...getDoctors(), newDoctor])
      const updatedUsers = users.map((u) => (u.id === id ? { ...u, doctorId } : u))
      write('mc_users', updatedUsers)
    }
  }
  write('mc_applications', applications.map((a) => (a.id === id ? { ...a, status } : a)))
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

export const hasActiveAppointmentWithDoctor = (patientEmail, doctorId, ignoreId = null) => {
  return clinic().some((a) =>
    a.patientEmail === patientEmail &&
    String(a.doctorId) === String(doctorId) &&
    (a.status === 'Pending' || a.status === 'Confirmed') &&
    (ignoreId === null || String(a.id) !== String(ignoreId))
  )
}

export const hasAppointmentWithin90Minutes = (patientEmail, date, slotStart, ignoreId = null) => {
  const [h, m] = slotStart.split(':').map(Number)
  const newSlotMinutes = h * 60 + m

  return clinic().some((a) => {
    if (a.patientEmail !== patientEmail) return false
    if (ignoreId !== null && String(a.id) === String(ignoreId)) return false
    if (a.status !== 'Pending' && a.status !== 'Confirmed') return false

    if (a.date !== date) return false

    const [ah, am] = a.slotStart.split(':').map(Number)
    const existingSlotMinutes = ah * 60 + am
    const diff = Math.abs(newSlotMinutes - existingSlotMinutes)

    return diff < 90
  })
}

export const getConflictingAppointment = (patientEmail, doctorId, date, slotStart, ignoreId = null) => {
  const [h, m] = slotStart.split(':').map(Number)
  const newSlotMinutes = h * 60 + m

  const allAppointments = clinic()

  for (const a of allAppointments) {
    if (a.patientEmail !== patientEmail) continue
    if (ignoreId !== null && String(a.id) === String(ignoreId)) continue
    if (a.status !== 'Pending' && a.status !== 'Confirmed') continue

    if (String(a.doctorId) === String(doctorId)) {
      return { type: 'same_doctor', appointment: a }
    }

    if (a.date === date) {
      const [ah, am] = a.slotStart.split(':').map(Number)
      const existingSlotMinutes = ah * 60 + am
      const diff = Math.abs(newSlotMinutes - existingSlotMinutes)

      if (diff < 90) {
        return { type: 'within_90min', appointment: a }
      }
    }
  }

  return null
}
export function bookClinic(id, doctor, patient, date, slot, reason = 'Booked online') {
  const [slotStart, slotEnd] = range(slot)
  saveClinic([{ id, doctorId: doctor.id, patientName: patient.name, patientEmail: patient.email, patientPhone: patient.phone || '', date, slotStart, slotEnd, status: 'Pending', reason }, ...clinic()])
}
export function updateClinic(id, patch) {
  if (patch.slot) { [patch.slotStart, patch.slotEnd] = range(patch.slot); delete patch.slot }
  saveClinic(clinic().map((a) => (String(a.id) === String(id) ? { ...a, ...patch } : a)))
}

export const getApplications = () => read('mc_applications', [])
export const addApplication = (a) => write('mc_applications', [{ ...a, id: Date.now(), status: 'Pending' }, ...getApplications()])
export const setApplicationStatus = (id, status) => write('mc_applications', getApplications().map((a) => (a.id === id ? { ...a, status } : a)))
export const addEnquiry = (e) => write('mc_enquiries', [{ ...e, id: Date.now() }, ...read('mc_enquiries', [])])

// Reviews
const SEED_REVIEWS = [
  { id: 1, doctorId: 1, appointmentId: 1001, patientEmail: 'patient@medicare.in', patientName: 'Demo Patient', rating: 5, comment: 'Excellent doctor! Very professional and caring.', date: '2026-12-15' },
  { id: 2, doctorId: 1, appointmentId: 1002, patientEmail: 'rahul@example.com', patientName: 'Rahul Sharma', rating: 4, comment: 'Great experience, though the wait time was a bit long.', date: '2026-12-18' },
  { id: 3, doctorId: 2, appointmentId: 1003, patientEmail: 'priya@example.com', patientName: 'Priya Patel', rating: 5, comment: 'Dr. Priya is amazing! She explained everything clearly.', date: '2026-12-20' },
  { id: 4, doctorId: 2, appointmentId: 1004, patientEmail: 'amit@example.com', patientName: 'Amit Kumar', rating: 4, comment: 'Very satisfied with the treatment.', date: '2026-12-21' },
]

export const getReviews = (doctorId) => read('mc_reviews', SEED_REVIEWS).filter((r) => r.doctorId === doctorId)
export const addReview = (review) => {
  const reviews = read('mc_reviews', SEED_REVIEWS)
  write('mc_reviews', [{ ...review, id: Date.now(), date: new Date().toISOString().split('T')[0] }, ...reviews])
}
export const getAverageRating = (doctorId) => {
  const reviews = getReviews(doctorId)
  if (reviews.length === 0) return 0
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return (sum / reviews.length).toFixed(1)
}
export const hasReviewed = (appointmentId) => {
  const reviews = read('mc_reviews', SEED_REVIEWS)
  return reviews.some((r) => r.appointmentId === appointmentId)
}

// Profile Change Requests
export const addProfileRequest = (doctorId, changes) => {
  try {
    const requests = getProfileRequests()
    // Remove any existing pending request for this doctor
    const filtered = requests.filter(r => !(String(r.doctorId) === String(doctorId) && r.status === 'Pending'))
    const newRequest = {
      id: Date.now(),
      doctorId: String(doctorId),
      changes,
      status: 'Pending',
      requestedAt: new Date().toISOString()
    }
    write('mc_profile_requests', [newRequest, ...filtered])
    return newRequest
  } catch (e) {
    console.error('Error adding profile request:', e)
    return null
  }
}

export const getProfileRequests = () => {
  try {
    const data = localStorage.getItem('mc_profile_requests')
    if (!data) return []
    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    console.error('Error reading profile requests:', e)
    return []
  }
}

export const getDoctorProfileRequest = (doctorId) => {
  try {
    const requests = getProfileRequests()
    return requests.find(r => String(r.doctorId) === String(doctorId))
  } catch (e) {
    console.error('Error getting doctor profile request:', e)
    return null
  }
}

export const cancelProfileRequest = (id) => {
  try {
    const requests = getProfileRequests()
    const filtered = requests.filter(r => String(r.id) !== String(id))
    write('mc_profile_requests', filtered)
    return true
  } catch (e) {
    console.error('Error canceling profile request:', e)
    return false
  }
}

export const approveProfileChange = (id) => {
  try {
    const requests = getProfileRequests()
    const request = requests.find(r => String(r.id) === String(id))
    if (!request) return false
    
    // Apply changes to doctor
    const doctors = getDoctors()
    const updatedDoctors = doctors.map(d => {
      if (String(d.id) === String(request.doctorId)) {
        const updated = { ...d, ...request.changes }
        // Capitalize name and specialization
        if (updated.name) {
          updated.name = updated.name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
        }
        if (updated.specialization) {
          updated.specialization = updated.specialization.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
        }
        // Format phone number if changed
        if (updated.receptionPhone) {
          const normalized = updated.receptionPhone.replace(/[\s\-\(\)]/g, '').replace(/^(\+?91)?/, '')
          if (normalized.length === 10) {
            updated.receptionPhone = `+91 ${normalized.slice(0, 5)} ${normalized.slice(5)}`
          }
        }
        return updated
      }
      return d
    })
    write('mc_doctors', updatedDoctors)
    
    // Update request status
    const updatedRequests = requests.map(r => 
      String(r.id) === String(id) ? { ...r, status: 'Approved' } : r
    )
    write('mc_profile_requests', updatedRequests)
    return true
  } catch (e) {
    console.error('Error approving profile change:', e)
    return false
  }
}

export const rejectProfileChange = (id, reason) => {
  try {
    const requests = getProfileRequests()
    const updatedRequests = requests.map(r => 
      String(r.id) === String(id) ? { ...r, status: 'Rejected', rejectionReason: reason } : r
    )
    write('mc_profile_requests', updatedRequests)
    return true
  } catch (e) {
    console.error('Error rejecting profile change:', e)
    return false
  }
}
