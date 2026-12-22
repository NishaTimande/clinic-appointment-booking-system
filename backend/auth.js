import jwt from 'jsonwebtoken'
export const sign = (u) => jwt.sign({ id: u._id, role: u.role, name: u.name, email: u.email }, process.env.JWT_SECRET, { expiresIn: '7d' })
export const auth = (...roles) => (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET)
    if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ message: 'Not allowed' })
    next()
  } catch { res.status(401).json({ message: 'Please log in again' }) }
}
export const IST = (date, time) => new Date(`${date}T${time}:00+05:30`).getTime()
export const WINDOW_MS = 90 * 60 * 1000 // a patient keeps one active appointment until 1h30 after its start
