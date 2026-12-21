import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { findDoctor } from '../../store'
import { useUser } from '../../contexts/UserContext'
import { doctors } from '../../data/mockData'
import Sidebar from '../../components/Sidebar'
import PageHeader from '../../components/PageHeader'
import Toast from '../../components/Toast'
import Button from '../../components/Button'
import { User, Clock, Plus, Trash2, Save, Edit2, X } from 'lucide-react'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const SLOT_MINUTES_OPTIONS = [15, 20, 30, 45, 60]

const TIME_OPTIONS = []
for (let hour = 6; hour <= 22; hour++) {
  for (let min = 0; min < 60; min += 30) {
    const timeStr = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`
    TIME_OPTIONS.push(timeStr)
  }
}

function Availability() {
  const navigate = useNavigate()
  const { user } = useUser()
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profile, setProfile] = useState(() => findDoctor(user?.id) || doctors[0])
  const [availability, setAvailability] = useState(() => {
    const saved = localStorage.getItem('clinicAvailability')
    const version = localStorage.getItem('clinicDataVersion')
    if (saved && version === 'v4') {
      try {
        return JSON.parse(saved)
      } catch {
        return doctors[0].weeklyAvailability
      }
    }
    return doctors[0].weeklyAvailability
  })
  const [selectedDay, setSelectedDay] = useState('Monday')
  const [toast, setToast] = useState(null)
  const [validationErrors, setValidationErrors] = useState({})

  useEffect(() => {
    if (!user || user.role !== 'doctor') {
      navigate('/login')
    }
  }, [user, navigate])

  useEffect(() => {
    localStorage.setItem('clinicDataVersion', 'v4')
    localStorage.setItem('clinicAvailability', JSON.stringify(availability))
  }, [availability])

  if (!user || user.role !== 'doctor') return null

  const generateTimeSlots = (daySchedule) => {
    if (!daySchedule) return []
    const slots = []
    let current = daySchedule.start
    const end = daySchedule.end
    const slotMinutes = daySchedule.slotMinutes

    while (current < end) {
      const [hours, minutes] = current.split(':').map(Number)
      const endMinutes = minutes + slotMinutes
      const endHours = hours + Math.floor(endMinutes / 60)
      const finalMinutes = endMinutes % 60
      const endTime = `${String(endHours).padStart(2, '0')}:${String(finalMinutes).padStart(2, '0')}`
      
      slots.push({ start: current, end: endTime })
      
      const nextMinutes = minutes + slotMinutes
      const nextHours = hours + Math.floor(nextMinutes / 60)
      const finalNextMinutes = nextMinutes % 60
      current = `${String(nextHours).padStart(2, '0')}:${String(finalNextMinutes).padStart(2, '0')}`
    }
    return slots
  }

  const selectedDaySchedule = availability.find(a => a.day === selectedDay)
  const timeSlots = useMemo(() => generateTimeSlots(selectedDaySchedule), [selectedDaySchedule])

  const getInitials = (name) => {
    if (!name || typeof name !== 'string') return '??'
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const handleProfileSave = () => {
    setIsEditingProfile(false)
    setToast({ message: 'Profile updated successfully', type: 'success' })
  }

  const handleAvailabilitySave = () => {
    const errors = {}
    availability.forEach(daySchedule => {
      if (daySchedule.start >= daySchedule.end) {
        errors[daySchedule.day] = 'End time must be later than start time'
      }
    })
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      setToast({ message: 'Please fix the validation errors', type: 'error' })
      return
    }
    
    setValidationErrors({})
    setToast({ message: 'Availability updated successfully', type: 'success' })
  }

  const addAvailabilityDay = (day) => {
    if (!availability.find(a => a.day === day)) {
      setAvailability([...availability, { day, start: '09:00', end: '17:00', slotMinutes: 30 }])
    }
  }

  const removeAvailabilityDay = (day) => {
    setAvailability(availability.filter(a => a.day !== day))
    setValidationErrors({ ...validationErrors, [day]: undefined })
  }

  const updateAvailability = (day, field, value) => {
    setAvailability(availability.map(a => {
      if (a.day === day) {
        const updated = { ...a, [field]: value }
        // If start time changed and is now after end time, adjust end time
        if (field === 'start' && value >= a.end) {
          const slotMinutes = a.slotMinutes || 30
          const [hours, mins] = value.split(':').map(Number)
          const newEndMinutes = hours * 60 + mins + slotMinutes
          const newEndHours = Math.floor(newEndMinutes / 60)
          const newEndMins = newEndMinutes % 60
          updated.end = `${String(newEndHours).padStart(2, '0')}:${String(newEndMins).padStart(2, '0')}`
        }
        return updated
      }
      return a
    }))
    setValidationErrors({ ...validationErrors, [day]: undefined })
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar userRole="doctor" />
      
      <main className="flex-1 p-6 pt-20 lg:pt-6 lg:p-8">
        <PageHeader 
          title="Profile & Availability"
          subtitle="Manage your profile and weekly schedule"
        />

        <div className="card p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Profile</h3>
            {!isEditingProfile ? (
              <Button variant="outline" icon={Edit2} onClick={() => setIsEditingProfile(true)}>
                Edit
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button variant="cancel" icon={X} onClick={() => setIsEditingProfile(false)}>
                  Cancel
                </Button>
                <Button variant="primary" icon={Save} onClick={handleProfileSave}>
                  Save
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-bold text-xl">
                {getInitials(profile.name)}
              </span>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900">{profile.name}</h4>
              <p className="text-gray-600">{profile.specialization}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              {isEditingProfile ? (
                <input
                  type="text"
                  value={profile.specialization}
                  onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{profile.specialization}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years)</label>
              {isEditingProfile ? (
                <input
                  type="number"
                  value={profile.experienceYears}
                  onChange={(e) => setProfile({ ...profile, experienceYears: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">{profile.experienceYears} years</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee (₹)</label>
              {isEditingProfile ? (
                <input
                  type="number"
                  value={profile.fee}
                  onChange={(e) => setProfile({ ...profile, fee: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <p className="text-gray-900">₹{profile.fee}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              {isEditingProfile ? (
                <textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              ) : (
                <p className="text-gray-900">{profile.bio}</p>
              )}
            </div>
          </div>
        </div>

        <div className="card p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Weekly Availability</h3>
            <Button variant="primary" icon={Save} onClick={handleAvailabilitySave}>
              Save Changes
            </Button>
          </div>

          <div className="space-y-3">
            {DAYS.map(day => {
              const daySchedule = availability.find(a => a.day === day)
              const error = validationErrors[day]
              return (
                <div key={day} className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-32 font-medium text-gray-900">{day}</div>
                  
                  {daySchedule ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <select
                          value={daySchedule.start}
                          onChange={(e) => updateAvailability(day, 'start', e.target.value)}
                          className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {TIME_OPTIONS.map(time => (
                            <option key={time} value={time}>{time}</option>
                          ))}
                        </select>
                        <span className="text-gray-500">to</span>
                        <select
                          value={daySchedule.end}
                          onChange={(e) => updateAvailability(day, 'end', e.target.value)}
                          className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {TIME_OPTIONS.filter(time => time > daySchedule.start).map(time => (
                            <option key={time} value={time}>{time}</option>
                          ))}
                        </select>
                      </div>
                      <select
                        value={daySchedule.slotMinutes}
                        onChange={(e) => updateAvailability(day, 'slotMinutes', parseInt(e.target.value))}
                        className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {SLOT_MINUTES_OPTIONS.map(min => (
                          <option key={min} value={min}>{min} min</option>
                        ))}
                      </select>
                      <Button 
                        variant="ghost" 
                        icon={Trash2} 
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => removeAvailabilityDay(day)}
                      />
                    </>
                  ) : (
                    <Button 
                      variant="outline" 
                      icon={Plus} 
                      onClick={() => addAvailabilityDay(day)}
                    >
                      Add
                    </Button>
                  )}
                  {error && (
                    <p className="text-red-600 text-sm">{error}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Time Slot Preview</h3>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {DAYS.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>

          {timeSlots.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Clock className="mx-auto mb-2 text-gray-300" size={32} />
              <p>No availability set for {selectedDay}</p>
              <p className="text-sm mt-1">Add a time range above to generate slots</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {timeSlots.map((slot, index) => (
                <div key={index} className="flex items-center justify-center p-3 bg-blue-50 rounded-xl">
                  <span className="text-sm sm:text-base font-medium text-gray-900">{slot.start} - {slot.end}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}

export default Availability
