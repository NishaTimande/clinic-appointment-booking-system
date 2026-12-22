

export function About() {
  return (
    <div className="ms-prose">
      <h1>About MediCare+</h1>
      <p>MediCare+ is a clinic appointment booking platform. Patients and doctors register on the web app, doctors manage their profile and slots, and patients search and book appointments.</p>
      <p>Phone calls and paper registers lead to double bookings, forgotten visits and long queues. MediCare+ replaces them with one booking flow and one schedule per doctor.</p>
      <h2>What is inside</h2>
      <ul>
        <li>Three roles: patient, doctor and admin, each with its own screens.</li>
        <li>Doctor profiles with specialization, experience, fee and weekly availability.</li>
        <li>Double-booking protection for every doctor, date and time.</li>
        <li>Admin approval before a doctor appears in search.</li>
        <li>A hospital onboarding flow: Overview, Plans, Apply.</li>
      </ul>
      <h2>Built with</h2>
      <p>React and Vite on Vercel, Node and Express on Render, and MongoDB Atlas. Built by Team 5 for the Weintern Minor Project, December 2026.</p>
    </div>
  )
}
