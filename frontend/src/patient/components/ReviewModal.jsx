import { useState } from 'react'
import { Star } from 'lucide-react'
import { addReview, hasReviewed } from '../../services/store'
import { useToast } from '../../shared/components/ToastProvider'
import { useUser } from '../../shared/context/UserContext'

export function ReviewModal({ appointment, onClose, onSubmit }) {
    const { showToast } = useToast()
    const { user } = useUser()
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        if (rating === 0) {
            showToast('Please select a rating', 'warning');
            return;
        }
        if (hasReviewed(appointment.id)) {
            showToast('You have already reviewed this appointment', 'error');
            return;
        }
        addReview({
            doctorId: appointment.doctorId,
            appointmentId: appointment.id,
            patientEmail: user.email,
            patientName: user.name,
            rating,
            comment
        });
        onSubmit();
    };

    return (
        <div className="modal-bg">
            <div className="modal" style={{ maxWidth: '400px' }}>
                <h3>Write a Review</h3>
                <p className="muted">{appointment.doctorName} ({appointment.specialization})</p>
                <div style={{ marginTop: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Rating</label>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                                key={star}
                                size={24}
                                style={{ cursor: 'pointer', color: star <= rating ? '#F59E0B' : '#d1d5db' }}
                                onClick={() => setRating(star)}
                            />
                        ))}
                    </div>
                </div>
                <div className="form-group" style={{ marginTop: '1rem' }}>
                    <label>Comment</label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience..."
                        rows={3}
                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px', resize: 'vertical' }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' }} onClick={onClose}>Cancel</button>
                    <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#2563eb' }} onClick={handleSubmit}>Submit</button>
                </div>
            </div>
        </div>
    );
}
