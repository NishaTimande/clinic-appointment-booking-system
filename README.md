# MediCare+ | Clinic Appointment Booking System

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application where patients search doctors and book conflict-free appointments, doctors manage their profiles and weekly schedules, and admins oversee approvals and clinic operations.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Recharts, Lucide Icons (deployed on **Vercel**)
- **Backend:** Node.js, Express.js, JWT Authentication (deployed on **Render**)
- **Database:** MongoDB Atlas (with Mongoose & unique slot indexing to prevent double bookings)

## Project Structure

```text
clinic-appointment-booking-system/
├── backend/                  # Express.js & MongoDB REST API
│   ├── routes/
│   │   ├── admin.js          # Admin stats, doctor & hospital approval routes
│   │   ├── auth.js           # Role-based registration & login endpoints
│   │   ├── doctor.js         # Doctor profile & availability schedule routes
│   │   └── patient.js        # Doctor search, slot booking, cancel & reviews
│   ├── auth.js               # JWT verification & role-guard middleware
│   ├── models.js             # Mongoose schemas (User, Doctor, Appointment, Review)
│   ├── server.js             # Express app entry point & MongoDB connection
│   ├── .env.example          # Environment variable template
│   └── package.json
└── frontend/                 # React + Vite Client Application
    ├── public/
    ├── src/
    │   ├── admin/            # Admin dashboard, approvals & profile requests
    │   ├── auth/             # Unified login & registration pages
    │   ├── doctor/           # Doctor dashboard, schedule & availability setup
    │   ├── patient/          # Doctor discovery, slot booking & appointment history
    │   ├── services/         # API client, state store & mock/seed helpers
    │   ├── shared/           # Reusable UI components, context & constants
    │   ├── styles/           # Global & scoped application stylesheets
    │   ├── website/          # Public pages (Home, About, Book our Hospital, Contact)
    │   ├── App.jsx           # Role-based routing configuration
    │   └── main.jsx
    ├── .env.example          # Frontend environment template (VITE_API_URL)
    ├── vercel.json           # SPA rewrite rules for Vercel deployment
    └── package.json