import { useState, useEffect } from 'react'
import { findDoctor, isSlotBookable, getConflictingAppointment } from '../../services/store'
import { useToast } from '../../shared/components/ToastProvider'
import { useUser } from '../../shared/context/UserContext'

export function SlotModal({ title, doctor, onClose, onSave, existingAppointments = [], ignoreAppointmentId = null, currentAppointment = null }) {
    const { showToast } = useToast()
    const { user } = useUser()
    const today = new Date().toISOString().split('T')[0];
    const [date, setDate] = useState(currentAppointment ? currentAppointment.date : today);
    const [slot, setSlot] = useState(currentAppointment ? currentAppointment.slot : '');
    const [reason, setReason] = useState(currentAppointment ? currentAppointment.reason || '' : '');
    const [freshDoctor, setFreshDoctor] = useState(doctor);

    useEffect(() => {
        const updated = findDoctor(doctor.id);
        if (updated && JSON.stringify(updated.weeklyAvailability) !== JSON.stringify(doctor.weeklyAvailability)) {
            setFreshDoctor(updated);
        }
    }, [doctor.id]);

    const to24 = (t) => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return [h, m] }
    const fmt = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    const to12 = (h, m) => {
        const ap = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
    }

    const getWeekday = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'long' });
    };

    const getWorkingDays = () => {
        if (!freshDoctor.weeklyAvailability || freshDoctor.weeklyAvailability.length === 0) return 'Not available';
        const days = freshDoctor.weeklyAvailability.map(a => a.day);
        const dayMap = { 'Monday': 'Mon', 'Tuesday': 'Tue', 'Wednesday': 'Wed', 'Thursday': 'Thu', 'Friday': 'Fri', 'Saturday': 'Sat', 'Sunday': 'Sun' };
        return days.map(d => dayMap[d] || d).join(', ');
    };

    const findNextAvailableDate = () => {
        let checkDate = new Date(today);
        for (let i = 0; i < 30; i++) {
            const dateStr = checkDate.toISOString().split('T')[0];
            const weekday = getWeekday(dateStr);
            const availability = doctor.weeklyAvailability?.find(a => a.day === weekday);
            if (availability) {
                const [startH, startM] = availability.start.split(':').map(Number);
                const [endH, endM] = availability.end.split(':').map(Number);
                const slotMinutes = availability.slotMinutes || 30;
                const startTotal = startH * 60 + startM;
                const endTotal = endH * 60 + endM;
                
                for (let time = startTotal; time + slotMinutes <= endTotal; time += slotMinutes) {
                    const h = Math.floor(time / 60);
                    const m = time % 60;
                    const slotStr = to12(h, m);
                    const slotStart = fmt(h, m);
                    
                    const isTaken = existingAppointments.some((a) => {
                        if (ignoreAppointmentId && a.id === ignoreAppointmentId) return false;
                        if (a.status === 'Cancelled') return false;
                        return a.date === dateStr && a.slotStart === slotStart;
                    });
                    
                    const isPast = dateStr === today;
                    if (isPast) {
                        const now = new Date();
                        const slotTime = new Date();
                        slotTime.setHours(h, m, 0, 0);
                        if (slotTime < now) continue;
                    }
                    
                    if (!isTaken) return dateStr;
                }
            }
            checkDate.setDate(checkDate.getDate() + 1);
        }
        return today;
    };

    useEffect(() => {
        if (!currentAppointment) {
            const nextDate = findNextAvailableDate();
            setDate(nextDate);
        }
    }, [freshDoctor, existingAppointments, currentAppointment]);

    const generateSlots = () => {
        const weekday = getWeekday(date);
        const availability = freshDoctor.weeklyAvailability?.find(a => a.day === weekday);
        if (!availability) return [];

        const [startH, startM] = availability.start.split(':').map(Number);
        const [endH, endM] = availability.end.split(':').map(Number);
        const slotMinutes = availability.slotMinutes || 30;

        const startTotal = startH * 60 + startM;
        const endTotal = endH * 60 + endM;
        const slots = [];

        for (let time = startTotal; time + slotMinutes <= endTotal; time += slotMinutes) {
            const h = Math.floor(time / 60);
            const m = time % 60;
            slots.push(to12(h, m));
        }
        return slots;
    };

    const isSlotTaken = (slotStr) => {
        const [h, m] = to24(slotStr);
        const slotStart = fmt(h, m);
        return existingAppointments.some((a) => {
            if (ignoreAppointmentId && a.id === ignoreAppointmentId) return false;
            if (a.status === 'Cancelled') return false;
            return a.date === date && a.slotStart === slotStart;
        });
    };

    const isPastSlot = (slotStr) => {
        if (date !== today) return false;
        const [h, m] = to24(slotStr);
        const now = new Date();
        const slotTime = new Date();
        slotTime.setHours(h, m, 0, 0);
        return slotTime < now;
    };

    const availableSlots = (() => {
        try {
            return generateSlots().filter(s => {
                if (isSlotTaken(s) || isPastSlot(s)) return false;
                const [h, m] = to24(s);
                const slotStart = fmt(h, m);
                return isSlotBookable(user?.email, freshDoctor.id, date, slotStart, ignoreAppointmentId);
            });
        } catch (e) {
            console.error('Error filtering slots:', e);
            return [];
        }
    })();

    const getBlockReason = () => {
        if (!user || user.role !== 'patient') return 'No slots available on this day';

        try {
            const conflict = getConflictingAppointment(user.email, freshDoctor.id, date, null, ignoreAppointmentId);
            if (conflict) {
                const [year, month, day] = conflict.appointment.date.split('-');
                const [h, m] = conflict.appointment.slotStart.split(':');
                const period = h >= 12 ? 'PM' : 'AM';
                const hour = h % 12 || 12;
                const timeStr = `${hour}:${String(m).padStart(2, '0')} ${period}`;
                return `No bookable slots on this date. You already have an appointment at ${day}-${month}-${year} at ${timeStr}.`;
            }
        } catch (e) {
            console.error('Error getting block reason:', e);
        }

        return 'No slots available on this day';
    };

    const isSameAsCurrent = currentAppointment && date === currentAppointment.date && slot === currentAppointment.slot;
    const isReschedule = currentAppointment !== null;
    const canConfirm = !isReschedule || !isSameAsCurrent;

    const submit = () => {
        if (!date || !slot) {
            showToast('Please pick a date and time slot.', 'warning')
            return;
        }
        if (isReschedule && isSameAsCurrent) {
            showToast('Please select a different slot to reschedule.', 'warning')
            return;
        }
        if (isSlotTaken(slot)) {
            showToast('That slot was just booked. Please pick another time.', 'error')
            return;
        }
        const [h, m] = to24(slot);
        const slotStart = fmt(h, m);
        if (!isSlotBookable(user?.email, freshDoctor.id, date, slotStart, ignoreAppointmentId)) {
            const conflict = getConflictingAppointment(user?.email, freshDoctor.id, date, slotStart, ignoreAppointmentId);
            if (conflict) {
                const [year, month, day] = conflict.appointment.date.split('-');
                const [ch, cm] = conflict.appointment.slotStart.split(':');
                const period = ch >= 12 ? 'PM' : 'AM';
                const hour = ch % 12 || 12;
                const timeStr = `${hour}:${String(cm).padStart(2, '0')} ${period}`;
                showToast(`This slot is within 90 minutes of another appointment on ${day}-${month}-${year} at ${timeStr}.`, 'error');
            } else {
                showToast('This slot is not available. Please pick another time.', 'error');
            }
            return;
        }
        onSave(date, slot, reason);
    };

    return (
        <div className="modal-bg">
            <div className="modal">
                <h3>{title}</h3>
                <p className="muted">{freshDoctor.name} ({freshDoctor.specialization})</p>
                <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '500', display: 'inline-block', marginTop: '0.5rem' }}>
                    Fee: ₹{freshDoctor.fee}
                </div>
                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label>Pick Date</label>
                    <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>Available: {getWorkingDays()}</p>
                </div>
                <label>Available Time Slots</label>
                {availableSlots.length === 0 ? (
                    <p style={{ color: '#dc2626', fontSize: '0.9rem', marginTop: '0.5rem' }}>{getBlockReason()}</p>
                ) : (
                    <div className="slots">
                        {availableSlots.map((s) => (
                            <button key={s} type="button" className={`slot ${slot === s ? 'selected' : ''}`} onClick={() => setSlot(s)}>{s}</button>
                        ))}
                    </div>
                )}
                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label>Reason for visit (optional)</label>
                    <input
                        type="text"
                        value={reason}
                        onChange={(e) => {
                            if (e.target.value.length <= 120) setReason(e.target.value);
                        }}
                        placeholder="e.g. chest pain, skin rash"
                        maxLength={120}
                    />
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>{reason.length}/120 characters</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#2563eb', opacity: slot && canConfirm ? 1 : 0.5, cursor: slot && canConfirm ? 'pointer' : 'not-allowed' }} disabled={!slot || !canConfirm} onClick={submit}>Confirm</button>
                    <button type="button" className="btn" style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' }} onClick={onClose}>Cancel</button>
                </div>
            </div>
        </div>
    );
}
