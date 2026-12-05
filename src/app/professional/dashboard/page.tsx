"use client";

import Image from "next/image";
import Link from "next/link";
import EhitNetLogo from "@/components/EhitNetLogo";
import BackendStatus from "./backend-status";
import "./dashboard.css";

const navigation: {
  icon: string;
  label: string;
  href?: string;
  active?: boolean;
}[] = [
  { icon: "⌂", label: "Overview", href: "#overview", active: true },
  { icon: "♡", label: "Counseling Requests", href: "#requests" },
  { icon: "▦", label: "Appointments", href: "#appointments" },
  { icon: "✉", label: "Student Conversations" },
  { icon: "◷", label: "Sessions" },
  { icon: "▤", label: "Private Clinical Notes" },
  { icon: "↻", label: "Follow-ups" },
  { icon: "◷", label: "Availability" },
];

const statistics = [
  {
    label: "New Requests",
    value: "08",
    note: "Awaiting your response",
    icon: "♡",
    color: "pink",
  },
  {
    label: "Today's Sessions",
    value: "04",
    note: "Scheduled for today",
    icon: "▦",
    color: "teal",
  },
  {
    label: "Upcoming Appointments",
    value: "12",
    note: "Across the next 7 days",
    icon: "◷",
    color: "purple",
  },
  {
    label: "Pending Follow-ups",
    value: "05",
    note: "Students to check in with",
    icon: "↻",
    color: "orange",
  },
];

const appointments = [
  {
    initials: "ሀተ",
    student: "ሀና ተስፋዬ (Hana Tesfaye)",
    type: "Individual counseling",
    time: "09:00 AM",
    status: "Confirmed",
  },
  {
    initials: "ሚደ",
    student: "ሚካኤል ደሳለኝ (Mikael Desalegn)",
    type: "Follow-up session",
    time: "11:30 AM",
    status: "Confirmed",
  },
  {
    initials: "ሳአ",
    student: "ሳራ አበበ (Sara Abebe)",
    type: "Initial consultation",
    time: "02:00 PM",
    status: "Pending",
  },
];

const requests = [
  {
    initials: "ዳመ",
    student: "ዳዊት መኮንን (Dawit Mekonnen)",
    type: "Academic stress",
    date: "Today",
  },
  {
    initials: "ሰገ",
    student: "ሰላም ገብረ (Selam Gebre)",
    type: "Personal wellbeing",
    date: "Yesterday",
  },
  {
    initials: "ሀተ",
    student: "ሀና ተስፋዬ (Hana Tesfaye)",
    type: "Emotional support",
    date: "Yesterday",
  },
];

export default function PsychologicalSupportDashboard() {
  return (
    <main className="psychological-dashboard" id="overview">
      <aside className="sidebar">
        <div className="brand">
          <EhitNetLogo className="w-10 h-10" showWordmark />
        </div>

        <nav className="navigation" aria-label="Main navigation">
          {navigation.map((item) => {
            const content = (
              <>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.label === "Counseling Requests" && (
                  <span className="nav-count">{requests.length}</span>
                )}
              </>
            );
            const className = `nav-link ${item.active ? "active" : ""}`;

            return item.href ? (
              <a href={item.href} key={item.label} className={className}>
                {content}
              </a>
            ) : (
              <span
                key={item.label}
                className={`${className} unavailable`}
                aria-disabled="true"
                title="Not available in this prototype"
              >
                {content}
              </span>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="privacy-card">
            <span className="privacy-icon">♡</span>
            <h3>A safe space matters.</h3>
            <p>
              Every conversation deserves care, respect, and confidentiality.
            </p>
          </div>

          <div className="profile">
            <div className="profile-avatar">DR</div>
            <div className="profile-info">
              <strong>Professional</strong>
              <span>Counseling Unit</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
        <div style={{ marginTop: "auto", paddingTop: "16px", borderTop: "1px solid #EDE2E5" }}>
          <Link
            href="/login"
            style={{
              display: "block",
              textAlign: "center",
              padding: "9px 14px",
              borderRadius: "9999px",
              background: "#F7EBF0",
              border: "1px solid #E5C6D0",
              color: "#7D3B52",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            Switch Role / Login →
          </Link>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Overview</strong>
          </div>

          <div className="topbar-actions">
            <span className="today-label">Clinical workspace</span>
            <BackendStatus />
            <button className="notification-button" aria-label="Notifications">
              ♧
              <span className="notification-dot" />
            </button>
            <div className="topbar-avatar">DR</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <p className="eyebrow">PROTOTYPE · FICTIONAL DEMO DATA</p>
              <h1>Good morning, Professional <span>♡</span></h1>
              <p className="welcome-description">
                A little care can make a big difference. Here is your overview
                for today.
              </p>
            </div>

            <div className="date-card">
              <span>◷</span>
              <div>
                <strong>Today&apos;s overview</strong>
                <small>Stay organized, one session at a time</small>
              </div>
            </div>
          </section>

          <section className="stats-grid" aria-label="Dashboard statistics">
            {statistics.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
                <span>{stat.note}</span>
              </article>
            ))}
          </section>

          <section className="content-grid">
            <article className="panel appointments-panel">
              <div className="panel-heading" id="appointments">
                <div>
                  <p className="eyebrow">YOUR SCHEDULE</p>
                  <h2>Today&apos;s appointments</h2>
                </div>
                <a href="#">View schedule →</a>
              </div>

              <div className="appointment-list">
                {appointments.map((appointment) => (
                  <div className="appointment-row" key={appointment.student}>
                    <div className="student-avatar">
                      {appointment.initials}
                    </div>
                    <div className="appointment-details">
                      <strong>{appointment.student}</strong>
                      <span>{appointment.type}</span>
                    </div>
                    <div className="appointment-time">
                      <strong>{appointment.time}</strong>
                      <span
                        className={`status ${
                          appointment.status === "Pending" ? "pending" : ""
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="panel-footer">
                <span>Fictional demo appointments</span>
                <a href="#">See all appointments →</a>
              </div>
            </article>

            <article className="panel requests-panel" id="requests">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">STUDENT SUPPORT · FICTIONAL DEMO DATA</p>
                  <h2>Recent requests</h2>
                </div>
                <a href="#">View all →</a>
              </div>

              <div className="request-list">
                {requests.map((request) => (
                  <div className="request-row" key={request.student}>
                    <div className="student-avatar soft">
                      {request.initials}
                    </div>
                    <div className="request-details">
                      <strong>{request.student}</strong>
                      <span>{request.type}</span>
                    </div>
                    <small>{request.date}</small>
                  </div>
                ))}
              </div>

              <a href="#" className="all-requests">
                Manage counseling requests →
              </a>
            </article>
          </section>

          <section className="care-banner">
            <div className="care-symbol">♡</div>
            <div>
              <h2>Care starts with listening.</h2>
              <p>
                Thank you for creating a supportive environment where students
                can feel heard and respected.
              </p>
            </div>
            <span className="banner-decoration">✳</span>
          </section>

          <footer className="dashboard-footer">
            <span>ehitNET · Psychological Support</span>
            <span>Fictional demo only · no clinical notes are stored.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
