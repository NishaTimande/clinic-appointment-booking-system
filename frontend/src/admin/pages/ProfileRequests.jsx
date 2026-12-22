import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../../shared/context/UserContext'
import { useToast } from '../../shared/components/ToastProvider'
import { findDoctor, getProfileRequests, approveProfileChange, rejectProfileChange, getDoctors } from '../../services/store'
import Sidebar from '../../shared/components/Sidebar'
import PageHeader from '../../shared/components/PageHeader'
import EmptyState from '../../shared/components/EmptyState'
import { 
  Check, 
  X, 
  AlertCircle, 
  Clock,
  User,
  Calendar,
  FileText
} from 'lucide-react'

function ProfileRequests() {
  const navigate = useNavigate()
  const { user, setUser } = useUser()
  const { showToast } = useToast()
  const [requests, setRequests] = useState([])
  const [rejectModal, setRejectModal] = useState({ open: false, requestId: null, reason: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin/login')
    }
  }, [user, navigate])

  const loadRequests = () => {
    try {
      const allRequests = getProfileRequests()
      setRequests(allRequests)
    } catch (e) {
      console.error('Error loading profile requests:', e)
      setRequests([])
    }
  }

  useEffect(() => {
    loadRequests()
    const handleStorageChange = () => loadRequests()
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  if (!user || user.role !== 'admin') return null

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${day}-${month}-${year} ${hours}:${minutes}`
  }

  const getChangeLabel = (key) => {
    const labels = {
      name: 'Name',
      specialization: 'Specialization',
      hospitalName: 'Hospital Name',
      experienceYears: 'Experience',
      fee: 'Consultation Fee',
      receptionPhone: 'Phone',
      bio: 'Bio'
    }
    return labels[key] || key
  }

  const formatChangeValue = (key, value) => {
    if (key === 'fee') return `₹${value}`
    if (key === 'experienceYears') return `${value} years`
    return value
  }

  const handleApprove = (requestId) => {
    const result = approveProfileChange(requestId)
    if (result) {
      showToast('Profile approved', 'success')
      loadRequests()
      // Dispatch custom event to update sidebar badge
      window.dispatchEvent(new Event('storage'))
      
      // Update user session if the logged-in user is the doctor whose name changed
      const request = requests.find(r => String(r.id) === String(requestId))
      if (request && request.changes?.name) {
        try {
          const doctors = getDoctors()
          const updatedDoctor = doctors.find(d => String(d.id) === String(request.doctorId))
          if (updatedDoctor && user?.email === updatedDoctor.email) {
            setUser(prev => ({ ...prev, name: updatedDoctor.name }))
          }
        } catch (e) {
          console.error('Error updating user session:', e)
        }
      }
    } else {
      showToast('Failed to approve profile', 'error')
    }
  }

  const handleRejectClick = (requestId) => {
    setRejectModal({ open: true, requestId, reason: '' })
    setError('')
  }

  const handleRejectConfirm = () => {
    if (!rejectModal.reason.trim()) {
      setError('Reason is required')
      return
    }
    if (rejectModal.reason.length > 150) {
      setError('Reason must be 150 characters or less')
      return
    }

    const result = rejectProfileChange(rejectModal.requestId, rejectModal.reason)
    if (result) {
      showToast('Profile change rejected', 'success')
      setRejectModal({ open: false, requestId: null, reason: '' })
      loadRequests()
      // Dispatch custom event to update sidebar badge
      window.dispatchEvent(new Event('storage'))
    } else {
      showToast('Failed to reject profile', 'error')
    }
  }

  const pendingRequests = requests.filter(r => r.status === 'Pending')
  const historyRequests = requests
    .filter(r => r.status !== 'Pending')
    .sort((a, b) => {
      const dateA = new Date(a.requestedAt || 0)
      const dateB = new Date(b.requestedAt || 0)
      return dateB - dateA
    })
    .slice(0, 10)

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar userRole="admin" />
      
      <main className="flex-1 p-6 pt-20 lg:pt-6 lg:p-8 mc-page-wrapper">
        <PageHeader 
          title="Profile Requests"
          subtitle="Review doctor profile change requests"
        />

        <div className="max-w-4xl">
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="mr-2 text-amber-500" size={20} />
              Pending Requests ({pendingRequests.length})
            </h3>
            
            {pendingRequests.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No pending requests"
                description="There are no profile change requests waiting for approval."
              />
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((request) => {
                  const doctor = findDoctor(request.doctorId)
                  return (
                    <div key={request.id} className="card p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="text-blue-600" size={24} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{doctor?.name || 'Unknown Doctor'}</h4>
                            <p className="text-sm text-gray-600">{doctor?.specialization || '—'}</p>
                            <p className="text-xs text-gray-500 mt-1">Requested: {formatDateTime(request.requestedAt)}</p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleApprove(request.id)}
                            className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                          >
                            <Check size={16} />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleRejectClick(request.id)}
                            className="flex items-center space-x-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                          >
                            <X size={16} />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Requested changes:</p>
                        <ul className="space-y-1">
                          {Object.entries(request.changes || {}).map(([key, value]) => {
                            const oldValue = doctor?.[key]
                            // Only show if values are actually different (handle type conversion)
                            const oldVal = typeof oldValue === 'number' ? String(oldValue) : oldValue?.trim()
                            const newVal = typeof value === 'number' ? String(value) : value?.trim()
                            if (oldVal === newVal) return null
                            return (
                              <li key={key} className="text-sm text-gray-600">
                                <span className="font-medium">{getChangeLabel(key)}:</span>{' '}
                                {formatChangeValue(key, oldValue)} → {formatChangeValue(key, value)}
                              </li>
                            )
                          }).filter(Boolean)}
                        </ul>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="mr-2 text-gray-500" size={20} />
              History (Last 10)
            </h3>
            
            {historyRequests.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No history"
                description="No approved or rejected profile requests yet."
              />
            ) : (
              <div className="space-y-3">
                {historyRequests.map((request) => {
                  const doctor = findDoctor(request.doctorId)
                  const isApproved = request.status === 'Approved'
                  return (
                    <div key={request.id} className="card p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="text-gray-600" size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{doctor?.name || 'Unknown Doctor'}</p>
                          <p className="text-xs text-gray-500">{formatDate(request.requestedAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isApproved 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {isApproved ? 'Approved' : 'Rejected'}
                        </span>
                        {!isApproved && request.rejectionReason && (
                          <span className="text-xs text-gray-500 max-w-xs truncate" title={request.rejectionReason}>
                            {request.rejectionReason}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {rejectModal.open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Profile Change</h3>
            <p className="text-sm text-gray-600 mb-4">Please provide a reason for rejecting this profile change request.</p>
            <textarea
              value={rejectModal.reason}
              onChange={(e) => {
                setRejectModal(prev => ({ ...prev, reason: e.target.value }))
                setError('')
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              rows={3}
              placeholder="Enter reason..."
              maxLength={150}
            />
            <div className="flex justify-between mt-2 mb-4">
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <p className="text-xs text-gray-500 ml-auto">{rejectModal.reason.length}/150 characters</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setRejectModal({ open: false, requestId: null, reason: '' })}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfileRequests
