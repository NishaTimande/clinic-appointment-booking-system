import { Router } from 'express'
import { User, Doctor, Appointment } from '../models.js'
import { auth } from '../auth.js'
const r = Router()
r.use(auth('admin'))
r.get('/stats', async (_q, res) => res.json({ patients: await User.countDocuments({ role: 'patient' }), pendingApplications: await Doctor.countDocuments({ approval: 'Pending' }), workingDoctors: await Doctor.countDocuments({ approval: 'Approved' }), appointments: await Appointment.countDocuments() }))
r.get('/patients', async (_q, res) => res.json(await User.find({ role: 'patient' }).select('-passwordHash').sort({ createdAt: -1 })))
r.get('/applications', async (_q, res) => res.json(await Doctor.find().populate('userId', 'email phone').sort({ createdAt: -1 })))
r.get('/doctors', async (_q, res) => res.json(await Doctor.find({ approval: { $in: ['Approved', 'Suspended'] } }).sort({ name: 1 })))
r.patch('/doctors/:id/approval', async (req, res) => {
  if (!['Approved', 'Rejected', 'Suspended'].includes(req.body.approval)) return res.status(400).json({ message: 'Invalid status' })
  const d = await Doctor.findByIdAndUpdate(req.params.id, { approval: req.body.approval }, { new: true })
  d ? res.json(d) : res.status(404).json({ message: 'Doctor not found' })
})
r.get('/appointments', async (_q, res) => res.json(await Appointment.find().populate('doctorId', 'name').sort({ date: -1, slotStart: 1 })))
export default r
