
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = `${import.meta.env.VITE_API_URL}/api`;
const MAX_EVENTS_PER_COLLEGE = 2;
const EVENTS_PER_PAGE = 3;

// Registration closes 7 days before the event date at 11:59 PM IST.
const getRegistrationDeadline = (eventDate) => {
  if (!eventDate) return null;

  const deadline = new Date(eventDate);

  if (Number.isNaN(deadline.getTime())) return null;

  deadline.setUTCDate(deadline.getUTCDate() - 7);
  deadline.setUTCHours(18, 29, 59, 999);

  return deadline;
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Kolkata"
  });
};

const isRegistrationClosed = (eventDate) => {
  const deadline = getRegistrationDeadline(eventDate);

  if (!deadline) return false;

  return new Date() > deadline;
};

function StudentDashboard() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [collegeCounts, setCollegeCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Pagination
  const totalPages = Math.ceil(events.length / EVENTS_PER_PAGE);

  const startIndex = (currentPage - 1) * EVENTS_PER_PAGE;

  const currentEvents = events.slice(
    startIndex,
    startIndex + EVENTS_PER_PAGE
  );

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async (studentId) => {
    try {
      setLoading(true);
      setError("");

      const [eventResponse, registrationResponse] =
        await Promise.all([
          axios.get(`${API}/events/approved`),
          axios.get(`${API}/registrations/student/${studentId}`)
        ]);

      const eventData = eventResponse.data;
      const registrationData = registrationResponse.data;

      const approvedEvents = Array.isArray(eventData)
        ? eventData
        : eventData.events || [];

      const studentRegistrations =
        registrationData.registrations || [];

      setEvents(approvedEvents);
      setRegistrations(studentRegistrations);
      setCurrentPage(1);

      // Build college-wise registration counts
      const counts = {};

      (registrationData.collegeWiseCounts || []).forEach((item) => {
        counts[item.college] = item.totalRegistrations;
      });

      // Include colleges with zero registrations
      approvedEvents.forEach((event) => {
        if (event.college && counts[event.college] === undefined) {
          counts[event.college] = 0;
        }
      });

      setCollegeCounts(counts);

    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  // Check student login
  useEffect(() => {
    const storedStudent = localStorage.getItem("loggedInStudent");

    if (!storedStudent) {
      navigate("/login");
      return;
    }

    try {
      const studentData = JSON.parse(storedStudent);

      setStudent(studentData);

      const studentId = studentData.id || studentData._id;

      if (!studentId) {
        setError("Student ID is missing. Please log in again.");
        setLoading(false);
        return;
      }

      fetchDashboardData(studentId);

    } catch (err) {
      console.error(err);

      setError("Invalid student information. Please log in again.");
      setLoading(false);
    }
  }, [navigate, fetchDashboardData]);

  // College registration count
  const getCollegeCount = (college) => {
    return collegeCounts[college] || 0;
  };

  // Check college limit
  const isCollegeLimitReached = (college) => {
    return getCollegeCount(college) >= MAX_EVENTS_PER_COLLEGE;
  };

  // Check duplicate registration
  const isAlreadyRegistered = (eventId) => {
    return registrations.some((registration) => {
      const registeredId =
        registration.eventId?._id || registration.eventId;

      return String(registeredId) === String(eventId);
    });
  };

  // Register for an event
  const handleRegister = (event) => {
    if (isAlreadyRegistered(event._id)) {
      alert("You have already registered for this event.");
      return;
    }

    if (isCollegeLimitReached(event.college)) {
      alert(
        `You have reached the 2-event limit for ${event.college}.`
      );
      return;
    }

    if (isRegistrationClosed(event.date)) {
      alert("Registration is closed for this event.");
      return;
    }

    navigate(`/event-registration/${event._id}`, {
      state: { event }
    });
  };

  // Pagination navigation
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="student-dashboard-content">
        <h2>Loading Student Dashboard...</h2>
      </div>
    );
  }

  // Student unavailable
  if (!student) {
    return (
      <div className="student-dashboard-content">
        <h2>Student information unavailable</h2>

        <button onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    );
  }

  const colleges = Object.keys(collegeCounts);

  return (
    <div className="student-dashboard-content">

      {/* WELCOME */}

      <div className="student-welcome">
        <h1>Welcome, {student.name}!</h1>

        <p>
          Explore and register for events from different colleges.
        </p>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="student-error">
          {error}

          <button
            onClick={() =>
              fetchDashboardData(student.id || student._id)
            }
          >
            Retry
          </button>
        </div>
      )}

      {/* STUDENT PROFILE */}

      <section className="student-section">

        <h2>My Profile</h2>

        <div className="student-profile-card">

          <div>
            <span>Student Name</span>
            <h3>{student.name}</h3>
          </div>

          <div>
            <span>Email Address</span>
            <h3>{student.email}</h3>
          </div>

        </div>

      </section>

      {/* COLLEGE-WISE EVENT SELECTION */}

      <section className="student-section">

        <div className="selection-heading">
          <div>
            <h2>My Event Selection</h2>

            <p>
              Maximum 2 events are allowed from each college.
            </p>
          </div>
        </div>

        <div className="college-selection-grid">

          {colleges.length > 0 ? (

            colleges.map((college) => {
              const count = getCollegeCount(college);

              const remaining = Math.max(
                0,
                MAX_EVENTS_PER_COLLEGE - count
              );

              return (
                <div
                  className="college-selection-card"
                  key={college}
                >

                  <h3>{college}</h3>

                  <div className="college-count">
                    {count} / {MAX_EVENTS_PER_COLLEGE}
                  </div>

                  <p>
                    {remaining} event slots remaining
                  </p>

                  <div className="college-progress">
                    <div
                      className="college-progress-fill"
                      style={{
                        width: `${Math.min(100, count * 50)}%`
                      }}
                    />
                  </div>

                  <span
                    className={
                      remaining === 0
                        ? "college-limit-reached"
                        : "college-slots-available"
                    }
                  >
                    {remaining === 0
                      ? "Maximum limit reached"
                      : `${remaining} more event(s) available`}
                  </span>

                </div>
              );
            })

          ) : (
            <p>No approved college events available yet.</p>
          )}

        </div>

      </section>

      {/* APPROVED EVENTS */}

      <section className="student-section">

        <h2>Explore College Events</h2>

        <p className="student-section-description">
          Discover approved events from all participating colleges.
        </p>

        <div className="student-events-grid">

          {currentEvents.length > 0 ? (

            currentEvents.map((event) => {

              const registered = isAlreadyRegistered(event._id);

              const limitReached =
                isCollegeLimitReached(event.college);

              const registrationClosed =
                isRegistrationClosed(event.date);

              const deadline =
                getRegistrationDeadline(event.date);

              return (

                <div
                  className="student-event-card"
                  key={event._id}
                >

                  {/* EVENT IMAGE */}

                  {event.image ? (

                    <img
                      src={event.image}
                      alt={event.title}
                      className="student-event-image"
                    />

                  ) : (

                    <div className="student-event-image-placeholder">
                      No Event Image
                    </div>

                  )}

                  <div className="student-event-details">

                    <span className="student-event-category">
                      {event.category}
                    </span>

                    <h3>{event.title}</h3>

                    <p>{event.description}</p>

                    {/* EVENT INFORMATION */}

                    <div className="student-event-info">

                      <span>
                        🏫 {event.college}
                      </span>

                      <span>
                        📍 {event.venue}
                      </span>

                      <span>
                        📅 Event Date: {formatDate(event.date)}
                      </span>

                      <span>
                        ⏳ Registration Deadline:{" "}
                        {deadline
                          ? formatDate(deadline)
                          : "Unavailable"}
                      </span>

                    </div>

                    {/* COLLEGE REGISTRATION LIMIT */}

                    <div className="event-college-limit">

                      <span>College event selection</span>

                      <strong>
                        {getCollegeCount(event.college)} / 2
                      </strong>

                    </div>

                    {/* REGISTRATION STATUS */}

                    {registrationClosed && (
                      <p className="registration-closed-message">
                        Registration Closed
                      </p>
                    )}

                    {/* REGISTER BUTTON */}

                    <button
                      className="student-register-button"
                      disabled={
                        registered ||
                        limitReached ||
                        registrationClosed
                      }
                      onClick={() => handleRegister(event)}
                    >

                      {registered
                        ? "Already Registered"
                        : registrationClosed
                        ? "Registration Closed"
                        : limitReached
                        ? "College Limit Reached"
                        : "Register Now"}

                    </button>

                  </div>

                </div>

              );

            })

          ) : (

            <p>No approved events available right now.</p>

          )}

        </div>

        {/* PAGINATION */}

        {totalPages > 1 && (

          <div className="event-pagination">

            <button
              className="pagination-button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map((page) => (

              <button
                key={page}
                className={`pagination-button ${
                  currentPage === page ? "active-page" : ""
                }`}
                onClick={() => goToPage(page)}
              >
                {page}
              </button>

            ))}

            <button
              className="pagination-button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>

          </div>

        )}

        {/* PAGINATION INFORMATION */}

        {events.length > 0 && (

          <p className="pagination-info">

            Showing {startIndex + 1}–
            {Math.min(
              startIndex + EVENTS_PER_PAGE,
              events.length
            )}
            {" "}of {events.length} events

          </p>

        )}

      </section>

    </div>
  );
}

export default StudentDashboard;
