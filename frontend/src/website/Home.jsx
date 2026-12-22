import { Link } from 'react-router-dom'

const STEPS = [
  ['Register', 'Patients sign up. Doctors apply through Book our Hospital.'],
  ['Doctors get approved', 'An admin reviews each application. Approved doctors log in and add weekly slots.'],
  ['Search', 'Patients filter approved doctors by name or specialization.'],
  ['Book', 'Pick a date and time. A slot that is taken cannot be booked twice.'],
  ['Visit', 'Reschedule or cancel from My Appointments. Doctors confirm and complete visits.'],
]
const ROLES = [
  ['Patients', 'Search doctors, book, reschedule and cancel, and see every visit in one place.'],
  ['Doctors', 'Manage profile, fee and weekly availability, and confirm or complete appointments.'],
  ['Admins', 'Approve doctors and hospital applications, and watch appointment statistics.'],
]

export function Home() {
  return (
    <>
      <section className="ms-hero">
        <h1>Book a doctor in a few taps.</h1>
        <p>MediCare+ connects patients with approved doctors and clinics. See real slots, book instantly, and never double-book.</p>
        <div className="ms-row">
          <Link className="ms-btn" to="/doctors">Book appointment</Link>
          <Link className="ms-btn ms-ghost" to="/register">Sign up</Link>
        </div>
      </section>
      <h2 className="ms-h">How it works</h2>
      <ol className="ms-steps">{STEPS.map(([t, d], i) => <li key={t}><b>{i + 1}</b><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
      <h2 className="ms-h">Who uses it</h2>
      <div className="ms-grid3">{ROLES.map(([t, d]) => <div className="ms-card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div>
    </>
  )
}
