import { useState, useEffect } from 'react'
import { getApprovedDoctors, hasReviewed, getClinicAppointments, startMs, isHistory } from '../../services/store'
import { useToast } from '../../shared/components/ToastProvider'
import ConfirmDialog from '../../shared/components/ConfirmDialog'
import { useUser } from '../../shared/context/UserContext'
import { SlotModal } from '../components/SlotModal'
import { ReviewModal } from '../components/ReviewModal'

export function AppointmentsPage({ list, onReschedule, onCancel, existingAppointments = [] }) {
    const { user } = useUser()
    const { showToast } = useToast()
    const [editAppt, setEditAppt] = useState(null);
    const [confirmAppt, setConfirmAppt] = useState(null);
    const [reviewAppt, setReviewAppt] = useState(null);
    const [appointments, setAppointments] = useState(list);
    const [tab, setTab] = useState('active');
    const doctors = getApprovedDoctors();

    const loadAppointments = () => {
        setAppointments(getClinicAppointments().filter((a) => a.patientEmail === user?.email));
    };

    useEffect(() => {
        loadAppointments();
        const handleStorageChange = () => loadAppointments();
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [user?.email]);

    const getDoctorInfo = (doctorId) => {
        const doctor = doctors.find(d => String(d.id) === String(doctorId));
        return doctor || {
            name: 'Unknown doctor',
            specialization: '—',
            fee: 0,
            weeklyAvailability: []
        };
    };

    const formatSlot = (slotStart) => {
        if (!slotStart) return '—';
        const [h, m] = slotStart.split(':').map(Number);
        const period = h >= 12 ? 'PM' : 'AM';
        const hour = h % 12 || 12;
        return `${hour}:${String(m).padStart(2, '0')} ${period}`;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-');
        return `${day}-${month}-${year}`;
    };

    const handleCancel = (appt) => {
        setConfirmAppt(appt);
    };

    const confirmCancel = () => {
        if (confirmAppt) {
            onCancel(confirmAppt.id);
            setConfirmAppt(null);
            loadAppointments();
        }
    };

    const sorted = [...appointments].sort((a, b) => startMs(a) - startMs(b));
    const active = sorted.filter((a) => !isHistory(a));
    const history = sorted.filter(isHistory).reverse();
    const shown = tab === 'history' ? history : active;

    return (
        <div className="mc-page-wrapper">
            <h2 style={{ marginBottom: '1rem' }}>My Appointments</h2>
            <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem' }}>
                <button className={`btn ${tab === 'active' ? '' : 'btn-outline'}`} onClick={() => setTab('active')}>Active ({active.length})</button>
                <button className={`btn ${tab === 'history' ? '' : 'btn-outline'}`} onClick={() => setTab('history')}>History ({history.length})</button>
            </div>
            {shown.length === 0 ? <div className="card">{tab === 'history' ? 'No past appointments yet. Visits move here 1 hour 30 minutes after the slot time.' : 'No active appointments. Book one from Find Doctors.'}</div> : shown.map((a) => {
                const doctorInfo = getDoctorInfo(a.doctorId);
                const slotDisplay = formatSlot(a.slotStart);
                return (
                <div key={a.id} className="card appt-row">
                    <div>
                        <h3>{doctorInfo.name} ({doctorInfo.specialization})</h3>
                        <p className="muted">Date: <strong>{formatDate(a.date)}</strong> • Slot: <strong>{slotDisplay}</strong></p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span className={`status ${a.status}`}>{a.status}</span>
                        {(a.status === 'Pending' || a.status === 'Confirmed') && (
                            <>
                                <button className="btn btn-outline" onClick={() => setEditAppt(a)}>Reschedule</button>
                                <button className="btn btn-danger" onClick={() => handleCancel(a)}>Cancel</button>
                            </>
                        )}
                        {a.status === 'Completed' && (
                            hasReviewed(a.id) ? (
                                <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Reviewed</span>
                            ) : (
                                <button className="btn" style={{ backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }} onClick={() => setReviewAppt(a)}>Write a review</button>
                            )
                        )}
                    </div>
                </div>
            );
            })}
            {editAppt && (
                <SlotModal
                    title="Reschedule Slot"
                    doctor={getDoctorInfo(editAppt.doctorId)}
                    existingAppointments={existingAppointments}
                    ignoreAppointmentId={editAppt.id}
                    currentAppointment={{ ...editAppt, slot: formatSlot(editAppt.slotStart), reason: editAppt.reason || '' }}
                    onClose={() => setEditAppt(null)}
                    onSave={(date, slot, reason) => {
                        const err = onReschedule(editAppt.id)(date, slot, reason);
                        if (err) return;
                        setEditAppt(null);
                        loadAppointments();
                    }}
                />
            )}
            {confirmAppt && (
                <ConfirmDialog
                    title="Cancel Appointment"
                    message={`Cancel this appointment with ${getDoctorInfo(confirmAppt.doctorId).name} on ${formatDate(confirmAppt.date)} at ${formatSlot(confirmAppt.slotStart)}?`}
                    onConfirm={confirmCancel}
                    onCancel={() => setConfirmAppt(null)}
                />
            )}
            {reviewAppt && (
                <ReviewModal
                    appointment={{ ...reviewAppt, doctorName: getDoctorInfo(reviewAppt.doctorId).name, specialization: getDoctorInfo(reviewAppt.doctorId).specialization }}
                    onClose={() => setReviewAppt(null)}
                    onSubmit={() => {
                        setReviewAppt(null);
                        showToast('Review submitted successfully', 'success');
                        loadAppointments();
                    }}
                />
            )}
        </div>
    );
}
