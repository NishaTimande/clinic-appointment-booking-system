import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, Loader2 } from 'lucide-react'
import { getApprovedDoctors, fetchDoctors, isHistory, startMs } from '../../services/store'
import { useToast } from '../../shared/components/ToastProvider'
import { SPECS } from '../../shared/constants'
import { SlotModal } from '../components/SlotModal'

export function DoctorsPage({ user, onBook, patientAppointments = [] }) {
    const { showToast } = useToast()
    const [search, setSearch] = useState('');
    const [spec, setSpec] = useState('');
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        setLoading(true);
        setError('');
        try {
            const result = await fetchDoctors();
            if (!result.ok) {
                setError(result.error || 'Failed to load doctors');
                setDoctors([]);
            } else {
                setDoctors(result.doctors);
            }
        } catch (err) {
            setError('Cannot reach the server. Is the backend running?');
            setDoctors([]);
        } finally {
            setLoading(false);
        }
    }

    const filtered = doctors.filter((d) =>
        d.name.toLowerCase().includes(search.toLowerCase()) && (spec === '' || d.specialization === spec)
    );

    // Find active appointment using same logic as AppointmentsPage
    const sorted = [...patientAppointments].sort((a, b) => startMs(a) - startMs(b));
    const active = sorted.filter((a) => !isHistory(a));
    const activeAppt = active.length > 0 ? active[0] : null;

    const openModal = (doc) => {
        if (!user || user.role !== 'patient') {
            showToast('Please login as a patient to book a slot.', 'warning')
            return navigate('/login');
        }
        setSelectedDoc(doc);
    };

    return (
        <div className="mc-page-wrapper">
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="animate-spin text-blue-600" size={32} />
                    <span className="ml-3 text-gray-600">Loading doctors...</span>
                </div>
            )}
            {error && (
                <div className="card" style={{ borderLeft: '4px solid #dc2626', marginBottom: '1rem' }}>
                    <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
                </div>
            )}
            {!loading && (
                <>
                {activeAppt && (() => {
                    const [year, month, day] = activeAppt.date.split('-');
                    const [h, m] = activeAppt.slotStart.split(':');
                    const period = h >= 12 ? 'PM' : 'AM';
                    const hour = h % 12 || 12;
                    const timeStr = `${hour}:${String(m).padStart(2, '0')} ${period}`;
                    const dateStr = `${day}-${month}-${year}`;
                    return (
                        <div className="card" role="status" style={{ borderLeft: '4px solid #2563eb', marginBottom: '1rem' }}>
                            You have an appointment on <b>{dateStr}</b> at <b>{timeStr}</b>. You can book another one 90 minutes after this appointment.
                        </div>
                    );
                })()}
                <h2 style={{ marginBottom: '1rem' }}>Find Doctors & Book Slot</h2>
                <div className="filters">
                    <input placeholder="Search by doctor name..." value={search} onChange={(e) => setSearch(e.target.value)} />
                    <select value={spec} onChange={(e) => setSpec(e.target.value)}>
                        <option value="">All Specializations</option>
                        {SPECS.map((x) => <option key={x} value={x}>{x}</option>)}
                    </select>
                </div>
                <div className="grid">
                    {filtered.map((doc) => {
                        const hasAvailability = doc.weeklyAvailability && doc.weeklyAvailability.length > 0;
                        return (
                            <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <span className="tag">{doc.specialization}</span>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>{doc.name}</h3>
                                {doc.hospitalName && (
                                    <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>{doc.hospitalName}</p>
                                )}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                                    <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '500' }}>
                                        Fee: ₹{doc.fee}
                                    </span>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{doc.experienceYears} yrs exp</span>
                                </div>
                                {doc.receptionPhone && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#64748b' }}>
                                        <Phone size={14} />
                                        <span>{doc.receptionPhone}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                                    {hasAvailability ? (
                                        activeAppt ? (
                                            <button className="btn btn-full" disabled style={{ backgroundColor: '#e5e7eb', color: '#9ca3af', cursor: 'not-allowed', flex: 1 }}>
                                                You have an upcoming appointment. <span onClick={() => navigate('/patient/appointments')} style={{ textDecoration: 'underline', cursor: 'pointer' }}>View appointments</span>
                                            </button>
                                        ) : (
                                            <button className="btn btn-full" style={{ backgroundColor: '#14b8a6', flex: 1 }} onClick={() => openModal(doc)}>Book Appointment</button>
                                        )
                                    ) : (
                                        <button className="btn btn-full" disabled style={{ backgroundColor: '#e5e7eb', color: '#9ca3af', cursor: 'not-allowed', flex: 1 }}>Not accepting bookings</button>
                                    )}
                                    <button className="btn" style={{ backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }} onClick={() => navigate(`/doctors/${doc.id}/reviews`)}>Reviews</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
                </>
            )}
            {selectedDoc && (
                <SlotModal
                    title="Book Appointment"
                    doctor={selectedDoc}
                    existingAppointments={patientAppointments}
                    onClose={() => setSelectedDoc(null)}
                    onSave={async (date, slot, reason) => {
                        const err = await onBook(selectedDoc, date, slot, reason);
                        if (err) return err;
                        setSelectedDoc(null);
                        navigate('/patient/appointments');
                        return null;
                    }}
                />
            )}
        </div>
    );
}
