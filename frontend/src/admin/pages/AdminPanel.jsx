import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import Sidebar from '../../shared/components/Sidebar'
import PageHeader from '../../shared/components/PageHeader'
import { useUser } from '../../shared/context/UserContext'
import { getUsers, getDoctors, getApplications, setDoctorApproval, reviewApplication, getClinicAppointments } from '../../services/store'

const TABS = ['Patients', 'Doctor Applications', 'Working Doctors', 'Appointments']
const PILL = { Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-emerald-100 text-emerald-800', Rejected: 'bg-red-100 text-red-800', Suspended: 'bg-gray-200 text-gray-700', Confirmed: 'bg-blue-100 text-blue-800', Completed: 'bg-emerald-100 text-emerald-800', Cancelled: 'bg-red-100 text-red-800' }
const Pill = ({ s }) => <span className={`px-2 py-1 rounded-full text-xs font-semibold ${PILL[s] || 'bg-gray-100 text-gray-700'}`}>{s}</span>
const Btn = ({ c = 'blue', ...p }) => <button {...p} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${c === 'blue' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-red-300 text-red-700 hover:bg-red-50'}`} />

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}-${month}-${year}`;
};

function Table({ head, rows, empty }) {
  if (!rows.length) return <p className="bg-white border border-gray-200 rounded-xl p-6 text-gray-600">{empty}</p>
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50"><tr>{head.map((h) => <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-gray-100">{r.map((c, j) => <td key={j} className="px-4 py-3 text-gray-800">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export default function AdminPanel() {
  const { user } = useUser()
  const [tab, setTab] = useState(TABS[0])
  const [q, setQ] = useState('')
  const [, refresh] = useState(0)
  if (!user || user.role !== 'admin') return <Navigate to="/admin/login" />
  const act = (fn, ...a) => { fn(...a); refresh((n) => n + 1) }

  const docs = getDoctors(), apps = getApplications(), appts = getClinicAppointments()
  const patients = getUsers().filter((u) => u.role === 'patient')
  const working = docs.filter((d) => d.approval === 'Approved' || d.approval === 'Suspended')
  const pending = apps.filter((a) => a.status === 'Pending').length
  const dName = (id) => docs.find((d) => d.id === id)?.name || 'Unknown'
  const stats = [['Patients', patients.length, 'Patients'], ['Pending applications', pending, 'Doctor Applications'], ['Working doctors', working.filter((d) => d.approval === 'Approved').length, 'Working Doctors'], ['Appointments', appts.length, 'Appointments']]

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 pt-20 lg:pt-6 lg:p-8 space-y-5 min-w-0 mc-page-wrapper">
        <PageHeader title="Admin Panel" subtitle="Manage patients, doctor applications, working doctors and appointments" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(([l, n, t]) => (
            <button key={l} onClick={() => setTab(t)} className="text-left bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400">
              <p className="text-gray-500 text-sm">{l}</p><p className="text-3xl font-bold text-gray-900">{n}</p>
            </button>))}
        </div>
        <div className="flex flex-wrap gap-2 border-b border-gray-200">
          {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px ${tab === t ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{t}{t === 'Doctor Applications' && pending ? ` (${pending})` : ''}</button>)}
        </div>

        {tab === 'Patients' && <>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patients by name or email..." className="w-full max-w-sm px-3 py-2 border border-gray-300 rounded-lg" />
          <Table head={['Name', 'Email', 'Phone', 'Appointments']} empty="No patients have signed up yet."
            rows={patients.filter((p) => (p.name + p.email).toLowerCase().includes(q.toLowerCase())).map((p) => [p.name, p.email, p.phone || '-', appts.filter((a) => a.patientName === p.name).length])} />
        </>}

        {tab === 'Doctor Applications' && (apps.length === 0 ? <Table head={[]} rows={[]} empty="No doctor applications yet." /> : (
          <div className="space-y-3">{apps.map((a) => (
            <div key={a.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900">{a.name} <span className="font-normal text-gray-500">· {a.org} ({a.type})</span></p>
                <p className="text-sm text-gray-600">{a.specialization} · {a.experienceYears} yrs · ₹{a.fee} · Reg. {a.regNo} · {a.plan} plan</p>
                <p className="text-sm text-gray-600">{a.email} · {a.phone} · {a.city}</p>
              </div>
              <div className="flex items-center gap-2"><Pill s={a.status} />
                {a.status === 'Pending' && <><Btn onClick={() => act(reviewApplication, a.id, 'Approved')}>Approve</Btn><Btn c="red" onClick={() => act(reviewApplication, a.id, 'Rejected')}>Reject</Btn></>}
              </div>
            </div>))}</div>))}

        {tab === 'Working Doctors' && <Table head={['Doctor', 'Specialization', 'Experience', 'Fee', 'Appointments', 'Status', '']} empty="No working doctors yet."
          rows={working.map((d) => [d.name, d.specialization, `${d.experienceYears} yrs`, `₹${d.fee}`, appts.filter((a) => a.doctorId === d.id).length, <Pill key="s" s={d.approval} />,
            d.approval === 'Approved' ? <Btn key="b" c="red" onClick={() => act(setDoctorApproval, d.id, 'Suspended')}>Suspend</Btn> : <Btn key="b" onClick={() => act(setDoctorApproval, d.id, 'Approved')}>Reinstate</Btn>])} />}

        {tab === 'Appointments' && <Table head={['Patient', 'Doctor', 'Date', 'Time', 'Status']} empty="No appointments yet."
          rows={[...appts].sort((a, b) => b.date.localeCompare(a.date)).map((a) => [a.patientName, dName(a.doctorId), formatDate(a.date), a.slotStart, <Pill key="s" s={a.status} />])} />}
      </main>
    </div>
  )
}
