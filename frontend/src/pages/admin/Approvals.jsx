import { useState } from 'react'
import Sidebar from '../../components/Sidebar'
import PageHeader from '../../components/PageHeader'
import { useUser } from '../../contexts/UserContext'
import { Navigate } from 'react-router-dom'
import { getDoctors, setDoctorApproval, getApplications, setApplicationStatus } from '../../store'

const badge = { Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-emerald-100 text-emerald-800', Rejected: 'bg-red-100 text-red-800' }

export default function Approvals() {
  const { user } = useUser()
  const [, refresh] = useState(0)
  if (!user || user.role !== 'admin') return <Navigate to="/admin/login" />
  const act = (fn, ...a) => { fn(...a); refresh((n) => n + 1) }
  const Row = ({ title, sub, status, onOk, onNo }) => (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl p-4">
      <div><p className="font-semibold text-gray-900">{title}</p><p className="text-gray-600 text-sm">{sub}</p></div>
      <div className="flex items-center gap-2">
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${badge[status]}`}>{status}</span>
        {status === 'Pending' && <>
          <button onClick={onOk} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm">Approve</button>
          <button onClick={onNo} className="px-3 py-1.5 rounded-lg border border-red-300 text-red-700 text-sm">Reject</button></>}
      </div>
    </div>
  )
  const docs = getDoctors().filter((d) => d.approval !== 'Approved' || d.license)
  const apps = getApplications()
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 ml-64 p-6 pt-20 lg:pt-6 lg:p-8 space-y-3 mc-page-wrapper">
        <PageHeader title="Approvals" subtitle="Doctors appear in Find Doctors only after approval" />
        <h2 className="font-bold text-gray-900 pt-2">Doctor profiles</h2>
        {docs.length === 0 && <p className="text-gray-600">No doctor registrations yet.</p>}
        {docs.map((d) => <Row key={d.id} title={d.name} sub={`${d.specialization} • ${d.experienceYears} yrs • ₹${d.fee} • Reg. ${d.license || 'n/a'}`} status={d.approval}
          onOk={() => act(setDoctorApproval, d.id, 'Approved')} onNo={() => act(setDoctorApproval, d.id, 'Rejected')} />)}
        <h2 className="font-bold text-gray-900 pt-4">Hospital applications</h2>
        {apps.length === 0 && <p className="text-gray-600">No applications yet.</p>}
        {apps.map((a) => <Row key={a.id} title={`${a.org} (${a.type})`} sub={`${a.plan} plan • ${a.name} • ${a.email} • ${a.city} • Reg. ${a.regNo}`} status={a.status}
          onOk={() => act(setApplicationStatus, a.id, 'Approved')} onNo={() => act(setApplicationStatus, a.id, 'Rejected')} />)}
      </main>
    </div>
  )
}
