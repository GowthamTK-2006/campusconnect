
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  Users,
  UserRound,
  LogOut,
  Menu,
  X,
  RefreshCw,
  MapPin,
  CheckCircle,
  XCircle,
  Hourglass,
  GraduationCap,
  Mail,
  Phone,
  Building2,
  ImagePlus,
  Upload,
  Trash2,
  Pencil
} from "lucide-react";

const API =  `${import.meta.env.VITE_API_URL}/api`;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Technical",
  date: "",
  venue: "",
  image: null
};

function CoordinatorDashboard() {
  const navigate = useNavigate();

  const [coordinator, setCoordinator] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);

  const [activePage, setActivePage] = useState("Overview");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imagePreview, setImagePreview] = useState("");

  // ==========================================
  // LOAD COORDINATOR
  // ==========================================

  useEffect(() => {
    let savedCoordinator;

    try {
      savedCoordinator = JSON.parse(
        localStorage.getItem("loggedInCoordinator") || "null"
      );
    } catch {
      savedCoordinator = null;
    }

    if (!savedCoordinator) {
      navigate("/login");
      return;
    }

    setCoordinator(savedCoordinator);
    loadDashboardData(savedCoordinator.email);

  }, [navigate]);

  // ==========================================
  // LOAD EVENTS AND REGISTRATIONS
  // ==========================================

  const loadDashboardData = async (email) => {
    try {
      const eventResponse = await axios.get(
        `${API}/events/mine/${encodeURIComponent(email)}`
      );

      const myEvents = Array.isArray(eventResponse.data)
        ? eventResponse.data
        : [];

      setEvents(myEvents);

      try {
        const registrationResponse = await axios.get(
          `${API}/registrations/admin`
        );

        const allRegistrations =
          registrationResponse.data.registrations || [];

        const myEventIds = new Set(
          myEvents.map((event) => String(event._id))
        );

        const myRegistrations = allRegistrations.filter(
          (registration) => {
            const registeredEventId =
              registration.eventId?._id ||
              registration.eventId;

            return myEventIds.has(String(registeredEventId));
          }
        );

        setRegistrations(myRegistrations);

      } catch (error) {
        console.error("Registration fetch error:", error);
        setRegistrations([]);
      }

    } catch (error) {
      console.error("Dashboard loading error:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to load your dashboard."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ==========================================
  // REFRESH
  // ==========================================

  const handleRefresh = async () => {
    if (!coordinator) return;

    setRefreshing(true);
    setMessage("");

    await loadDashboardData(coordinator.email);
  };

  // ==========================================
  // SIDEBAR NAVIGATION
  // ==========================================

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Events", icon: CalendarDays },
    { name: "Create Event", icon: PlusCircle },
    { name: "Registrations", icon: Users },
    { name: "My Profile", icon: UserRound }
  ];

  const changePage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
    setMessage("");
  };

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // ==========================================
  // IMAGE CHANGE
  // ==========================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setMessage("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setMessage("Image size must be 5 MB or less.");
      setMessageType("error");
      e.target.value = "";
      return;
    }

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setFormData((prev) => ({
      ...prev,
      image: file
    }));

    setImagePreview(URL.createObjectURL(file));
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetEventForm = () => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setFormData(EMPTY_FORM);
    setImagePreview("");
    setEditingEvent(null);

    const input = document.getElementById("event-image");

    if (input) {
      input.value = "";
    }
  };

  // ==========================================
  // EDIT EVENT
  // ==========================================

  const handleEditEvent = (event) => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setEditingEvent(event);

    setFormData({
      title: event.title || "",
      description: event.description || "",
      category: event.category || "Technical",
      date: event.date
        ? new Date(event.date).toISOString().split("T")[0]
        : "",
      venue: event.venue || "",
      image: null
    });

    setImagePreview(
      event.image
        ? `${event.image}`
        : ""
    );

    setMessage("");
    setActivePage("Create Event");
  };

  // ==========================================
  // DELETE EVENT
  // ==========================================

  const handleDeleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"?`
    );

    if (!confirmed) return;

    try {
      const response = await axios.delete(
        `${API}/events/${event._id}`,
        {
          data: {
            coordinatorEmail: coordinator.email
          }
        }
      );

      setMessage(response.data.message);
      setMessageType("success");

      await loadDashboardData(coordinator.email);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to delete event."
      );

      setMessageType("error");
    }
  };

  // ==========================================
  // CREATE OR UPDATE EVENT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!editingEvent && !formData.image) {
      setMessage("Please upload an event image.");
      setMessageType("error");
      return;
    }

    if (
      formData.image &&
      !ALLOWED_IMAGE_TYPES.includes(formData.image.type)
    ) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
      setMessageType("error");
      return;
    }

    if (
      formData.image &&
      formData.image.size > MAX_IMAGE_SIZE
    ) {
      setMessage("Image size must be 5 MB or less.");
      setMessageType("error");
      return;
    }

    try {
      setSubmitting(true);

      const eventData = new FormData();

      eventData.append("title", formData.title.trim());
      eventData.append("description", formData.description.trim());
      eventData.append("category", formData.category);
      eventData.append("date", formData.date);
      eventData.append("venue", formData.venue.trim());
      eventData.append("coordinatorEmail", coordinator.email);

      if (formData.image) {
        eventData.append("image", formData.image);
      }

      let response;

      if (editingEvent) {
        response = await axios.put(
          `${API}/events/${editingEvent._id}`,
          eventData
        );
      } else {
        response = await axios.post(
          `${API}/events`,
          eventData
        );
      }

      setMessage(response.data.message);
      setMessageType("success");

      resetEventForm();

      await loadDashboardData(coordinator.email);

      setActivePage("My Events");

    } catch (error) {
      console.error("Event save error:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to save event."
      );

      setMessageType("error");

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("loggedInCoordinator");
    navigate("/login");
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalEvents = events.length;

  const approvedEvents = events.filter(
    (event) => event.approvalStatus === "Approved"
  ).length;

  const pendingEvents = events.filter(
    (event) => event.approvalStatus === "Pending"
  ).length;

  const rejectedEvents = events.filter(
    (event) => event.approvalStatus === "Rejected"
  ).length;

  const totalRegistrations = registrations.length;

  const recentEvents = useMemo(() => {
    return [...events]
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.date) -
          new Date(a.createdAt || a.date)
      )
      .slice(0, 5);
  }, [events]);

  // ==========================================
  // STATUS BADGE
  // ==========================================

  const StatusBadge = ({ status }) => {
    const normalizedStatus = (
      status || "Pending"
    ).toLowerCase();

    return (
      <span className={`coordinator-status ${normalizedStatus}`}>
        {status || "Pending"}
      </span>
    );
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (!coordinator || loading) {
    return (
      <div className="coordinator-loading">
        <div className="coordinator-loader"></div>
        <p>Loading Coordinator Dashboard...</p>
      </div>
    );
  }

  // ==========================================
  // MAIN DASHBOARD
  // ==========================================

  return (
    <div className="coordinator-app">

      {sidebarOpen && (
        <div
          className="coordinator-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`coordinator-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        <div className="coordinator-brand">

          <div className="coordinator-brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>CampusConnect</h2>
            <span>Coordinator Portal</span>
          </div>

          <button
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={21} />
          </button>

        </div>

        <div className="sidebar-user">

          <div className="sidebar-avatar">
            {coordinator.name?.charAt(0).toUpperCase()}
          </div>

          <div className="sidebar-user-info">
            <h3>{coordinator.name}</h3>
            <p>Coordinator</p>
          </div>

        </div>

        <div className="sidebar-menu-title">
          MAIN MENU
        </div>

        <nav className="coordinator-nav">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`coordinator-nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => changePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-college-info">
            <Building2 size={17} />
            <span>{coordinator.college}</span>
          </div>

          <button
            className="coordinator-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* MAIN */}

      <main className="coordinator-main">

        <header className="coordinator-topbar">

          <div className="topbar-left">

            <button
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h2>{activePage}</h2>
              <p>KLN CampusConnect / {activePage}</p>
            </div>

          </div>

          <div className="topbar-right">

            <button
              className="refresh-dashboard-btn"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "refresh-spin" : ""}
              />
              <span>Refresh</span>
            </button>

            <div className="topbar-avatar">
              {coordinator.name?.charAt(0).toUpperCase()}
            </div>

          </div>

        </header>

        <div className="coordinator-content">

          {message && (
            <div className={`coordinator-message ${messageType}`}>
              <span>{message}</span>
              <button onClick={() => setMessage("")}>
                <X size={17} />
              </button>
            </div>
          )}

          {/* OVERVIEW */}

          {activePage === "Overview" && (
            <section>

              <div className="coordinator-welcome">
                <div>
                  <h1>Welcome back, {coordinator.name}!</h1>
                  <p>
                    Here's what's happening with your college events.
                  </p>
                </div>

                <button
                  onClick={() => changePage("Create Event")}
                  className="welcome-create-btn"
                >
                  <PlusCircle size={18} />
                  Create Event
                </button>
              </div>

              <div className="coordinator-stat-grid">

                <div className="coordinator-stat-card blue">
                  <div className="stat-icon">
                    <CalendarDays size={23} />
                  </div>
                  <div>
                    <p>Total Events</p>
                    <h2>{totalEvents}</h2>
                    <span>All submitted events</span>
                  </div>
                </div>

                <div className="coordinator-stat-card green">
                  <div className="stat-icon">
                    <CheckCircle size={23} />
                  </div>
                  <div>
                    <p>Approved Events</p>
                    <h2>{approvedEvents}</h2>
                    <span>Approved by Admin</span>
                  </div>
                </div>

                <div className="coordinator-stat-card orange">
                  <div className="stat-icon">
                    <Hourglass size={23} />
                  </div>
                  <div>
                    <p>Pending Events</p>
                    <h2>{pendingEvents}</h2>
                    <span>Waiting for approval</span>
                  </div>
                </div>

                <div className="coordinator-stat-card red">
                  <div className="stat-icon">
                    <XCircle size={23} />
                  </div>
                  <div>
                    <p>Rejected Events</p>
                    <h2>{rejectedEvents}</h2>
                    <span>Rejected by Admin</span>
                  </div>
                </div>

              </div>

              <div className="coordinator-section-card registration-summary-card">

                <div className="section-card-header">
                  <div>
                    <h2>Student Registrations</h2>
                    <p>Students registered for your events.</p>
                  </div>
                  <Users size={23} />
                </div>

                <div className="registration-total">
                  {totalRegistrations}
                </div>

                <button
                  className="text-link-btn"
                  onClick={() => changePage("Registrations")}
                >
                  View registrations →
                </button>

              </div>

              <div className="coordinator-section-card">

                <div className="section-card-header">
                  <div>
                    <h2>Recent Events</h2>
                    <p>Your latest submitted events.</p>
                  </div>

                  <button
                    className="text-link-btn"
                    onClick={() => changePage("My Events")}
                  >
                    View all →
                  </button>
                </div>

                {recentEvents.length === 0 ? (
                  <div className="coordinator-empty">
                    <CalendarDays size={38} />
                    <h3>No events yet</h3>
                    <p>Create your first event to get started.</p>
                  </div>
                ) : (
                  <div className="recent-event-list">
                    {recentEvents.map((event) => (
                      <div
                        className="recent-event-item"
                        key={event._id}
                      >
                        <div className="recent-event-icon">
                          <CalendarDays size={21} />
                        </div>

                        <div className="recent-event-details">
                          <h3>{event.title}</h3>
                          <p>
                            {event.category} •{" "}
                            {new Date(event.date).toLocaleDateString("en-IN")}
                          </p>
                        </div>

                        <StatusBadge status={event.approvalStatus} />
                      </div>
                    ))}
                  </div>
                )}

              </div>

            </section>
          )}

          {/* MY EVENTS */}

          {activePage === "My Events" && (
            <section>

              <div className="page-heading-row">
                <div>
                  <h1>My Events</h1>
                  <p>Manage and track all your submitted events.</p>
                </div>

                <button
                  className="welcome-create-btn"
                  onClick={() => {
                    resetEventForm();
                    changePage("Create Event");
                  }}
                >
                  <PlusCircle size={18} />
                  Create Event
                </button>
              </div>

              <div className="coordinator-event-summary">
                <div>
                  <strong>{totalEvents}</strong>
                  <span>Total Events</span>
                </div>
                <div>
                  <strong>{approvedEvents}</strong>
                  <span>Approved</span>
                </div>
                <div>
                  <strong>{pendingEvents}</strong>
                  <span>Pending</span>
                </div>
                <div>
                  <strong>{rejectedEvents}</strong>
                  <span>Rejected</span>
                </div>
              </div>

              {events.length === 0 ? (
                <div className="coordinator-section-card coordinator-empty">
                  <CalendarDays size={42} />
                  <h3>No events submitted</h3>
                  <p>Your submitted events will appear here.</p>
                </div>
              ) : (
                <div className="coordinator-events-grid">

                  {events.map((event) => (
                    <div
                      className="coordinator-event-card"
                      key={event._id}
                    >

                      {event.image ? (
                        <img
                          className="coordinator-event-image"
                          src={event.image}
                          alt={event.title}
                        />
                      ) : (
                        <div className="coordinator-event-image-placeholder">
                          Event Image
                        </div>
                      )}

                      <div className="coordinator-event-card-body">

                        <div className="event-card-top">
                          <span className="event-category">
                            {event.category}
                          </span>

                          <StatusBadge status={event.approvalStatus} />
                        </div>

                        <h3>{event.title}</h3>

                        <p className="event-description">
                          {event.description}
                        </p>

                        <div className="event-card-info">
                          <span>
                            <CalendarDays size={16} />
                            {new Date(event.date).toLocaleDateString("en-IN")}
                          </span>

                          <span>
                            <MapPin size={16} />
                            {event.venue}
                          </span>
                        </div>

                        {event.approvalStatus === "Pending" && (
                          <p className="event-review-note">
                            Waiting for Admin approval.
                          </p>
                        )}

                        <div className="coordinator-event-actions">

                          <button
                            type="button"
                            className="coordinator-edit-btn"
                            onClick={() => handleEditEvent(event)}
                          >
                            <Pencil size={16} />
                            Edit Event
                          </button>

                          <button
                            type="button"
                            className="coordinator-delete-btn"
                            onClick={() => handleDeleteEvent(event)}
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>

                        </div>

                      </div>
                    </div>
                  ))}

                </div>
              )}

            </section>
          )}

          {/* CREATE / EDIT EVENT */}

          {activePage === "Create Event" && (
            <section>

              <div className="page-heading-row">
                <div>
                  <h1>
                    {editingEvent ? "Edit Event" : "Create New Event"}
                  </h1>

                  <p>
                    {editingEvent
                      ? "Update your event details and submit them for Admin review."
                      : "Submit your college event for Admin approval."}
                  </p>
                </div>
              </div>

              {editingEvent && (
                <div className="event-review-note edit-review-warning">
                  <Hourglass size={17} />
                  Editing this event will send it for Admin approval again.
                </div>
              )}

              <div className="coordinator-form-card">

                <div className="form-card-heading">
                  <div className="form-heading-icon">
                    <PlusCircle size={23} />
                  </div>

                  <div>
                    <h2>Event Information</h2>
                    <p>Fill in the event details below.</p>
                  </div>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="coordinator-event-form"
                >

                  <div className="form-field">
                    <label>Event Title</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Example: PixelGen"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Event Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe your event..."
                      rows="5"
                      required
                    />
                  </div>

                  <div className="form-two-columns">

                    <div className="form-field">
                      <label>Event Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="Technical">Technical</option>
                        <option value="Non-Technical">Non-Technical</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Event Date</label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        min={new Date(
                          Date.now() -
                          new Date().getTimezoneOffset() * 60000
                        ).toISOString().split("T")[0]}
                        required
                      />
                    </div>

                  </div>

                  <div className="form-field">
                    <label>Event Venue</label>
                    <input
                      type="text"
                      name="venue"
                      value={formData.venue}
                      onChange={handleChange}
                      placeholder="Enter event venue"
                      required
                    />
                  </div>

                  {/* IMAGE UPLOAD */}

                  <div className="form-field">
                    <label>Event Poster / Image</label>

                    <div className="event-image-upload-box">

                      {!imagePreview ? (
                        <label
                          htmlFor="event-image"
                          className="event-image-upload-label"
                        >
                          <div className="event-upload-icon">
                            <ImagePlus size={32} />
                          </div>

                          <h3>Upload Event Poster</h3>
                          <p>Click to select an image from your computer.</p>
                          <span>JPG, PNG or WEBP • Maximum 5 MB</span>

                          <div className="event-upload-button">
                            <Upload size={16} />
                            Choose Image
                          </div>
                        </label>
                      ) : (
                        <div className="event-image-preview-container">

                          <img
                            src={imagePreview}
                            alt="Event preview"
                            className="event-image-preview"
                          />

                          <div className="event-image-preview-info">
                            <span>
                              {formData.image?.name ||
                                "Current event image"}
                            </span>

                            <button
                              type="button"
                              className="remove-event-image"
                              onClick={() => {
                                if (imagePreview.startsWith("blob:")) {
                                  URL.revokeObjectURL(imagePreview);
                                }

                                setImagePreview("");

                                setFormData((prev) => ({
                                  ...prev,
                                  image: null
                                }));

                                const input =
                                  document.getElementById("event-image");

                                if (input) input.value = "";
                              }}
                            >
                              <Trash2 size={16} />
                              Remove Preview
                            </button>
                          </div>

                        </div>
                      )}

                      <input
                        id="event-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        hidden
                      />

                    </div>

                    {editingEvent && (
                      <small>
                        If you don't upload a new image, your current image will be kept.
                      </small>
                    )}
                  </div>

                  <div className="event-college-preview">
                    <Building2 size={18} />
                    <span>
                      This event will be submitted under:
                      <strong> {coordinator.college}</strong>
                    </span>
                  </div>

                  <div className="form-submit-row">

                    <button
                      type="button"
                      className="form-cancel-btn"
                      onClick={() => {
                        resetEventForm();
                        changePage("My Events");
                      }}
                      disabled={submitting}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="form-submit-btn"
                      disabled={submitting}
                    >
                      {submitting
                        ? "Saving..."
                        : editingEvent
                          ? "Save Changes"
                          : "Submit for Approval"}
                    </button>

                  </div>

                </form>

              </div>

            </section>
          )}

          {/* REGISTRATIONS */}

          {activePage === "Registrations" && (
            <section>

              <div className="page-heading-row">
                <div>
                  <h1>Student Registrations</h1>
                  <p>Students registered for your submitted events.</p>
                </div>
              </div>

              <div className="coordinator-registration-count">
                <div className="registration-count-icon">
                  <Users size={26} />
                </div>

                <div>
                  <h2>{totalRegistrations}</h2>
                  <p>Total student registrations</p>
                </div>
              </div>

              <div className="coordinator-section-card">

                <div className="section-card-header">
                  <div>
                    <h2>Registered Students</h2>
                    <p>Registration details for your events.</p>
                  </div>
                </div>

                {registrations.length === 0 ? (
                  <div className="coordinator-empty">
                    <Users size={40} />
                    <h3>No registrations yet</h3>
                    <p>
                      Student registrations for your events will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="coordinator-table-wrapper">

                    <table className="coordinator-table">
                      <thead>
                        <tr>
                          <th>Student Name</th>
                          <th>Email</th>
                          <th>Department</th>
                          <th>Year</th>
                          <th>Event</th>
                          <th>Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {registrations.map((registration) => (
                          <tr key={registration._id}>
                            <td>{registration.studentName}</td>
                            <td>{registration.studentEmail}</td>
                            <td>{registration.department}</td>
                            <td>{registration.year}</td>
                            <td>{registration.eventTitle}</td>
                            <td>
                              {registration.registrationDate
                                ? new Date(
                                    registration.registrationDate
                                  ).toLocaleDateString("en-IN")
                                : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                  </div>
                )}

              </div>

            </section>
          )}

          {/* MY PROFILE */}

          {activePage === "My Profile" && (
            <section>

              <div className="page-heading-row">
                <div>
                  <h1>My Profile</h1>
                  <p>View your coordinator account information.</p>
                </div>
              </div>

              <div className="coordinator-profile-card">

                <div className="profile-cover">
                  <div className="profile-avatar">
                    {coordinator.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="profile-cover-text">
                    <h2>{coordinator.name}</h2>
                    <p>
                      {coordinator.designation || "Coordinator"}
                    </p>
                  </div>
                </div>

                <div className="profile-details-grid">

                  <div className="profile-detail">
                    <Mail size={20} />
                    <div>
                      <span>Email Address</span>
                      <strong>{coordinator.email}</strong>
                    </div>
                  </div>

                  <div className="profile-detail">
                    <Phone size={20} />
                    <div>
                      <span>Phone Number</span>
                      <strong>{coordinator.phone || "Not available"}</strong>
                    </div>
                  </div>

                  <div className="profile-detail">
                    <Building2 size={20} />
                    <div>
                      <span>College</span>
                      <strong>{coordinator.college}</strong>
                    </div>
                  </div>

                  <div className="profile-detail">
                    <GraduationCap size={20} />
                    <div>
                      <span>Department</span>
                      <strong>{coordinator.department || "Not available"}</strong>
                    </div>
                  </div>

                  <div className="profile-detail">
                    <MapPin size={20} />
                    <div>
                      <span>Address</span>
                      <strong>{coordinator.address || "Not available"}</strong>
                    </div>
                  </div>

                  <div className="profile-detail">
                    <CheckCircle size={20} />
                    <div>
                      <span>Account Status</span>
                      <StatusBadge status={coordinator.approvalStatus} />
                    </div>
                  </div>

                </div>

              </div>

            </section>
          )}

        </div>

        <footer className="coordinator-footer">
          © {new Date().getFullYear()} KLN CampusConnect. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default CoordinatorDashboard;
