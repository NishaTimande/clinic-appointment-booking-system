# MediCare+ | Clinic Appointment Booking System

A web app where patients book doctor appointments, doctors manage their schedule, and an admin manages the clinic.

This version is the **React + Vite frontend**. Data is stored in the browser (localStorage). A backend is not connected yet.

## Features

**Patient**
- Sign up and log in
- Search doctors by name or specialization
- Book, reschedule and cancel appointments
- Review a doctor after a completed visit

**Doctor**
- Apply to join (needs admin approval)
- View the daily schedule and confirm, complete or cancel appointments
- Set weekly availability
- Request profile changes (needs admin approval)

**Admin**
- Approve or reject doctor applications and profile changes
- View patients, doctors and appointments
- Dashboard with charts
- Reset the demo data

## Run locally

```bash
git clone https://github.com/rahullengare/clinic-appointment-booking-system.git
cd clinic-appointment-booking-system/frontend
npm install
npm run dev
```

Open http://localhost:5173

## Demo accounts

| Role    | Email               | Password   | Login page     |
|---------|---------------------|------------|----------------|
| Patient | patient@medicare.in | patient123 | `/login`       |
| Doctor  | doctor@medicare.in  | doctor123  | `/login`       |
| Admin   | admin@medicare.in   | admin123   | `/admin/login` |

These are sample accounts for the demo only.
