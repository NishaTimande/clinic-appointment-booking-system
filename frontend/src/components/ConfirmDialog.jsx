export default function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  return (
    <div className="modal-bg">
      <div className="modal" style={{ maxWidth: '350px' }}>
        <h3>{title}</h3>
        <p className="muted">{message}</p>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="btn" style={{ flex: 1 }} onClick={onCancel}>Keep it</button>
          <button className="btn" style={{ flex: 1, backgroundColor: '#dc2626' }} onClick={onConfirm}>Yes, cancel</button>
        </div>
      </div>
    </div>
  )
}
