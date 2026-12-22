# src/ folder guide

Rule: a role's files live in that role's folder. Anything used by 2+ roles goes in `shared/`.

| Folder | What lives here |
|---|---|
| `website/` | Public site (no login): Home, About, BookHospital (doctor application), Contact, SiteLayout (menu + footer) |
| `auth/` | AuthPage: Login and patient Sign up (doctors log in here after approval) |
| `patient/` | `pages/` DoctorsPage (book), AppointmentsPage, ReviewsPage; `components/` SlotModal, ReviewModal |
| `doctor/` | `pages/` Dashboard, Availability, Profile |
| `admin/` | `pages/` AdminLogin, AdminPanel, ClassicOverview, ProfileRequests; `components/` AdminErrorBoundary |
| `shared/` | `components/` (Button, Modal, Sidebar, ...), `context/` (UserContext), `constants.js` |
| `services/` | `store.js` (data layer, replaced by API calls later), `mockData.js` |
| `styles/` | `index.css` (Tailwind), `app.css` (patient pages + site layout) |

New page for a role -> add it in `<role>/pages/` and register the route in `App.jsx`.
