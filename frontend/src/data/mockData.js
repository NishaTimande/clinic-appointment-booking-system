const getRelativeDate = (daysOffset) => {
  const date = new Date()
  date.setDate(date.getDate() + daysOffset)
  return date.toISOString().split('T')[0]
}

export const doctors = [
  {
    id: 1,
    name: 'Dr. Rajesh Kumar',
    specialization: 'Cardiologist',
    experienceYears: 15,
    fee: 1500,
    hospitalName: 'City Heart Care Center',
    receptionPhone: '+91 98765 43210',
    bio: 'Expert in interventional cardiology with over 15 years of experience treating heart conditions.',
    weeklyAvailability: [
      { day: 'Monday', start: '09:00', end: '17:00', slotMinutes: 30 },
      { day: 'Wednesday', start: '09:00', end: '17:00', slotMinutes: 30 },
      { day: 'Friday', start: '09:00', end: '17:00', slotMinutes: 30 }
    ]
  },
  {
    id: 2,
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatologist',
    experienceYears: 10,
    fee: 800,
    hospitalName: 'Skin & Wellness Clinic',
    receptionPhone: '+91 98765 43211',
    bio: 'Specialized in treating skin conditions and cosmetic dermatology procedures.',
    weeklyAvailability: [
      { day: 'Tuesday', start: '10:00', end: '18:00', slotMinutes: 30 },
      { day: 'Thursday', start: '10:00', end: '18:00', slotMinutes: 30 },
      { day: 'Saturday', start: '09:00', end: '14:00', slotMinutes: 30 }
    ]
  },
  {
    id: 3,
    name: 'Dr. Amit Patel',
    specialization: 'Orthopedic Surgeon',
    experienceYears: 20,
    fee: 2000,
    hospitalName: 'Ortho Care Hospital',
    receptionPhone: '+91 98765 43212',
    bio: 'Specialist in joint replacement surgeries and sports injuries.',
    weeklyAvailability: [
      { day: 'Monday', start: '08:00', end: '16:00', slotMinutes: 45 },
      { day: 'Wednesday', start: '08:00', end: '16:00', slotMinutes: 45 },
      { day: 'Friday', start: '08:00', end: '16:00', slotMinutes: 45 }
    ]
  },
  {
    id: 4,
    name: 'Dr. Sunita Reddy',
    specialization: 'Pediatrician',
    experienceYears: 12,
    fee: 600,
    hospitalName: 'Little Hearts Pediatric Center',
    receptionPhone: '+91 98765 43213',
    bio: 'Dedicated to child healthcare and pediatric emergencies.',
    weeklyAvailability: [
      { day: 'Monday', start: '09:00', end: '17:00', slotMinutes: 20 },
      { day: 'Tuesday', start: '09:00', end: '17:00', slotMinutes: 20 },
      { day: 'Thursday', start: '09:00', end: '17:00', slotMinutes: 20 },
      { day: 'Friday', start: '09:00', end: '17:00', slotMinutes: 20 }
    ]
  },
  {
    id: 5,
    name: 'Dr. Vikram Singh',
    specialization: 'Neurologist',
    experienceYears: 18,
    fee: 1800,
    hospitalName: 'Neuro Care Institute',
    receptionPhone: '+91 98765 43214',
    bio: 'Expert in treating neurological disorders and brain-related conditions.',
    weeklyAvailability: [
      { day: 'Tuesday', start: '11:00', end: '19:00', slotMinutes: 30 },
      { day: 'Thursday', start: '11:00', end: '19:00', slotMinutes: 30 },
      { day: 'Saturday', start: '10:00', end: '16:00', slotMinutes: 30 }
    ]
  },
  {
    id: 6,
    name: 'Dr. Neha Gupta',
    specialization: 'Gynecologist',
    experienceYears: 9,
    fee: 1000,
    hospitalName: 'Women\'s Health Clinic',
    receptionPhone: '+91 98765 43215',
    bio: 'Specializes in women\'s health, prenatal care, and gynecological surgeries.',
    weeklyAvailability: [
      { day: 'Monday', start: '10:00', end: '18:00', slotMinutes: 30 },
      { day: 'Wednesday', start: '10:00', end: '18:00', slotMinutes: 30 },
      { day: 'Friday', start: '10:00', end: '16:00', slotMinutes: 30 }
    ]
  },
  {
    id: 7,
    name: 'Dr. Arjun Mehta',
    specialization: 'ENT Specialist',
    experienceYears: 14,
    fee: 900,
    hospitalName: 'ENT Care Center',
    receptionPhone: '+91 98765 43216',
    bio: 'Expert in ear, nose, and throat disorders including sinus surgeries and hearing treatments.',
    weeklyAvailability: [
      { day: 'Tuesday', start: '09:00', end: '17:00', slotMinutes: 30 },
      { day: 'Thursday', start: '09:00', end: '17:00', slotMinutes: 30 },
      { day: 'Saturday', start: '09:00', end: '15:00', slotMinutes: 30 }
    ]
  },
  {
    id: 8,
    name: 'Dr. Kavita Nair',
    specialization: 'Ophthalmologist',
    experienceYears: 11,
    fee: 1100,
    hospitalName: 'Eye Vision Center',
    receptionPhone: '+91 98765 43217',
    bio: 'Specialized in eye care, cataract surgery, and vision correction procedures.',
    weeklyAvailability: [
      { day: 'Monday', start: '11:00', end: '19:00', slotMinutes: 30 },
      { day: 'Wednesday', start: '11:00', end: '19:00', slotMinutes: 30 },
      { day: 'Friday', start: '11:00', end: '17:00', slotMinutes: 30 }
    ]
  },
  {
    id: 9,
    name: 'Dr. Rohit Verma',
    specialization: 'General Physician',
    experienceYears: 8,
    fee: 500,
    hospitalName: 'City General Hospital',
    receptionPhone: '+91 98765 43218',
    bio: 'Provides comprehensive primary care services for common illnesses and health checkups.',
    weeklyAvailability: [
      { day: 'Monday', start: '08:00', end: '20:00', slotMinutes: 20 },
      { day: 'Tuesday', start: '08:00', end: '20:00', slotMinutes: 20 },
      { day: 'Wednesday', start: '08:00', end: '20:00', slotMinutes: 20 },
      { day: 'Thursday', start: '08:00', end: '20:00', slotMinutes: 20 },
      { day: 'Friday', start: '08:00', end: '20:00', slotMinutes: 20 }
    ]
  },
  {
    id: 10,
    name: 'Dr. Anjali Desai',
    specialization: 'Psychiatrist',
    experienceYears: 13,
    fee: 1400,
    hospitalName: 'Mind & Wellness Clinic',
    receptionPhone: '+91 98765 43219',
    bio: 'Specializes in mental health, anxiety disorders, depression, and cognitive behavioral therapy.',
    weeklyAvailability: [
      { day: 'Tuesday', start: '10:00', end: '18:00', slotMinutes: 45 },
      { day: 'Thursday', start: '10:00', end: '18:00', slotMinutes: 45 },
      { day: 'Saturday', start: '10:00', end: '14:00', slotMinutes: 45 }
    ]
  }
]

const today = getRelativeDate(0)
const yesterday = getRelativeDate(-1)
const tomorrow = getRelativeDate(1)

export const appointments = [
  {
    id: 1,
    doctorId: 1,
    patientName: 'Anil Verma',
    date: today,
    slotStart: '09:30',
    slotEnd: '10:00',
    status: 'Confirmed',
    reason: 'Regular heart checkup'
  },
  {
    id: 2,
    doctorId: 1,
    patientName: 'Meera Joshi',
    date: today,
    slotStart: '10:30',
    slotEnd: '11:00',
    status: 'Pending',
    reason: 'Skin allergy consultation'
  },
  {
    id: 3,
    doctorId: 1,
    patientName: 'Rakesh Gupta',
    date: today,
    slotStart: '11:30',
    slotEnd: '12:00',
    status: 'Completed',
    reason: 'Follow-up after angiography'
  },
  {
    id: 4,
    doctorId: 1,
    patientName: 'Kavita Nair',
    date: today,
    slotStart: '14:00',
    slotEnd: '14:30',
    status: 'Cancelled',
    reason: 'Knee pain evaluation'
  },
  {
    id: 5,
    doctorId: 1,
    patientName: 'Rohan Mehta',
    date: yesterday,
    slotStart: '11:00',
    slotEnd: '11:30',
    status: 'Completed',
    reason: 'Fever and cold'
  },
  {
    id: 6,
    doctorId: 2,
    patientName: 'Sneha Agarwal',
    date: tomorrow,
    slotStart: '14:30',
    slotEnd: '15:00',
    status: 'Pending',
    reason: 'Acne treatment'
  },
  {
    id: 7,
    doctorId: 5,
    patientName: 'Deepak Choudhary',
    date: today,
    slotStart: '15:00',
    slotEnd: '15:30',
    status: 'Confirmed',
    reason: 'Migraine consultation'
  },
  {
    id: 8,
    doctorId: 3,
    patientName: 'Pooja Desai',
    date: yesterday,
    slotStart: '10:00',
    slotEnd: '10:45',
    status: 'Completed',
    reason: 'Back pain consultation'
  },
  {
    id: 9,
    doctorId: 6,
    patientName: 'Sunita Kapoor',
    date: today,
    slotStart: '10:30',
    slotEnd: '11:00',
    status: 'Confirmed',
    reason: 'Prenatal checkup'
  },
  {
    id: 10,
    doctorId: 6,
    patientName: 'Riya Malhotra',
    date: tomorrow,
    slotStart: '14:00',
    slotEnd: '14:30',
    status: 'Pending',
    reason: 'Routine examination'
  },
  {
    id: 11,
    doctorId: 7,
    patientName: 'Vikram Joshi',
    date: today,
    slotStart: '09:00',
    slotEnd: '09:30',
    status: 'Confirmed',
    reason: 'Throat infection'
  },
  {
    id: 12,
    doctorId: 7,
    patientName: 'Meenal Sharma',
    date: yesterday,
    slotStart: '11:30',
    slotEnd: '12:00',
    status: 'Completed',
    reason: 'Ear pain'
  },
  {
    id: 13,
    doctorId: 8,
    patientName: 'Arun Khanna',
    date: today,
    slotStart: '11:00',
    slotEnd: '11:30',
    status: 'Pending',
    reason: 'Eye examination'
  },
  {
    id: 14,
    doctorId: 8,
    patientName: 'Lakshmi Iyer',
    date: tomorrow,
    slotStart: '14:30',
    slotEnd: '15:00',
    status: 'Confirmed',
    reason: 'Vision test'
  },
  {
    id: 15,
    doctorId: 9,
    patientName: 'Sunil Bhatia',
    date: today,
    slotStart: '08:30',
    slotEnd: '08:50',
    status: 'Confirmed',
    reason: 'General checkup'
  },
  {
    id: 16,
    doctorId: 9,
    patientName: 'Kiran Das',
    date: today,
    slotStart: '12:00',
    slotEnd: '12:20',
    status: 'Pending',
    reason: 'Flu symptoms'
  },
  {
    id: 17,
    doctorId: 9,
    patientName: 'Mohan Rao',
    date: yesterday,
    slotStart: '15:00',
    slotEnd: '15:20',
    status: 'Completed',
    reason: 'Blood pressure check'
  },
  {
    id: 18,
    doctorId: 10,
    patientName: 'Preeti Singh',
    date: today,
    slotStart: '10:00',
    slotEnd: '10:45',
    status: 'Confirmed',
    reason: 'Anxiety consultation'
  },
  {
    id: 19,
    doctorId: 10,
    patientName: 'Rajiv Menon',
    date: tomorrow,
    slotStart: '11:00',
    slotEnd: '11:45',
    status: 'Pending',
    reason: 'Depression therapy'
  },
  {
    id: 20,
    doctorId: 4,
    patientName: 'Baby Aarav',
    date: today,
    slotStart: '09:00',
    slotEnd: '09:20',
    status: 'Confirmed',
    reason: 'Vaccination'
  },
  {
    id: 21,
    doctorId: 2,
    patientName: 'Divya Nair',
    date: today,
    slotStart: '11:00',
    slotEnd: '11:30',
    status: 'Pending',
    reason: 'Eczema treatment'
  }
]

export const adminStats = {
  totalDoctors: doctors.length,
  totalAppointments: appointments.length,
  todayAppointments: appointments.filter(apt => apt.date === today).length,
  pendingAppointments: appointments.filter(apt => apt.status === 'Pending').length,
  confirmedAppointments: appointments.filter(apt => apt.status === 'Confirmed').length,
  completedAppointments: appointments.filter(apt => apt.status === 'Completed').length,
  cancelledAppointments: appointments.filter(apt => apt.status === 'Cancelled').length,
  totalRevenue: appointments
    .filter(apt => apt.status === 'Completed')
    .reduce((sum, apt) => {
      const doctor = doctors.find(d => d.id === apt.doctorId)
      return sum + (doctor ? doctor.fee : 0)
    }, 0)
}
