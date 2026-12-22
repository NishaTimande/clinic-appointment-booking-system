import { useState } from 'react'
import { addEnquiry } from '../services/store'

const ADDRESS = 'MediCare+ Clinic, Shivaji Nagar, Pune, Maharashtra 411005'
const Q = encodeURIComponent(ADDRESS)

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <>
      <h1 className="ms-h">Contact us</h1>
      <div className="ms-two">
        <div>
          <div className="ms-card">
            <p><b>Email</b><br /><a href="mailto:hello@medicareplus.in">hello@medicareplus.in</a></p>
            <p><b>Phone</b><br /><a href="tel:+919876543210">+91 98765 43210</a></p>
            <p><b>Address</b><br />{ADDRESS}</p>
          </div>
          {sent ? <div className="ms-card"><h3>Message sent</h3><p>We will reply to {f.email} soon.</p></div> : (
            <form className="ms-card" onSubmit={(e) => { e.preventDefault(); addEnquiry(f); setSent(true) }}>
              <h3>Send an enquiry</h3>
              <label>Name<input required value={f.name} onChange={set('name')} /></label>
              <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
              <label>Message<textarea required rows="4" value={f.message} onChange={set('message')} /></label>
              <button className="ms-btn">Send message</button>
            </form>)}
        </div>
        <div className="ms-card" style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📍</div>
          <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem', fontWeight: '600' }}>Our Location</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.6' }}>{ADDRESS}</p>
          <a className="ms-btn ms-ghost" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${Q}`}>Open in Google Maps</a>
        </div>
      </div>
    </>
  )
}
