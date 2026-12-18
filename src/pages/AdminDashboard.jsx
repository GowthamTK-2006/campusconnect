
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  Menu,
  X,
  RefreshCw,
  CheckCircle,
  Clock,
  GraduationCap,
  LogOut,
  Building2,
  TrendingUp
} from "lucide-react";

const API =  `${import.meta.env.VITE_API_URL}/api`;

function AdminDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("overview");
  const [coordinators, setCoordinators] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  // ==================================
  // FETCH DASHBOARD DATA
  // ==================================

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setMessage("");

      const [
        coordinatorResponse,
        eventResponse,
        registrationResponse
      ] = await Promise.all([
        axios.get(`${API}/coordinators`),
        axios.get(`${API}/events/admin`),
        axios.get(`${API}/registrations/admin`)
      ]);

      setCoordinators(coordinatorResponse.data);
      setEvents(eventResponse.data);

      setRegistrations(
        registrationResponse.data.registrations || []
      );

    } catch (error) {
      console.error("Dashboard Error:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to load dashboard data. Check backend connection."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // ==================================
  // COORDINATOR APPROVAL
  // ==================================

  const updateCoordinator = async (id, action) => {
    try {
      const response = await axios.put(
        `${API}/coordinators/${id}/${action}`
      );

      setMessage(response.data.message);
      await fetchDashboardData();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to update coordinator."
      );
    }
  };

  // ==================================
  // EVENT APPROVAL
  // ==================================

  const updateEvent = async (id, action) => {
    try {
      const response = await axios.put(
        `${API}/events/${id}/${action}`
      );

      setMessage(response.data.message);
      await fetchDashboardData();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to update event."
      );
    }
  };

  // ==================================
  // SUMMARY COUNTS
  // ==================================

  const pendingCoordinators = coordinators.filter(
    item => item.approvalStatus === "Pending"
  );

  const pendingEvents = events.filter(
    item => item.approvalStatus === "Pending"
  );

  const approvedEvents = events.filter(
    item => item.approvalStatus === "Approved"
  );

  // ==================================
  // EVENT-WISE REGISTRATION COUNT
  // ==================================

  const eventCounts = Object.values(
    registrations.reduce((result, item) => {
      const key = item.eventId;

      if (!result[key]) {
        result[key] = {
          eventTitle: item.eventTitle,
          total: 0
        };
      }

      result[key].total += 1;

      return result;
    }, {})
  ).sort((a, b) => b.total - a.total);

  // ==================================
  // DEPARTMENT-WISE REGISTRATION COUNT
  // ==================================

  const departmentCounts = Object.values(
    registrations.reduce((result, item) => {
      const department = item.department || "Not specified";

      if (!result[department]) {
        result[department] = {
          department,
          total: 0
        };
      }

      result[department].total += 1;

      return result;
    }, {})
  ).sort((a, b) => b.total - a.total);

  // ==================================
  // SIDEBAR MENU
  // ==================================

  const menuItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard
    },
    {
      id: "coordinators",
      label: "Coordinator Requests",
      icon: Users,
      count: pendingCoordinators.length
    },
    {
      id: "events",
      label: "Event Requests",
      icon: CalendarDays,
      count: pendingEvents.length
    },
    {
      id: "registrations",
      label: "Student Registrations",
      icon: ClipboardList,
      count: registrations.length
    }
  ];

  const pageTitles = {
    overview: "Dashboard Overview",
    coordinators: "Coordinator Management",
    events: "Event Management",
    registrations: "Student Registration Management"
  };

  const selectPage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
    setMessage("");
    setSearch("");
  };

  const handleLogout = () => {
    navigate("/admin/login");
  };

  // ==================================
  // SEARCH STUDENT REGISTRATIONS
  // ==================================

  const filteredRegistrations = registrations.filter(item => {
    const searchText = search.toLowerCase();

    return (
      item.studentName?.toLowerCase().includes(searchText) ||
      item.studentEmail?.toLowerCase().includes(searchText) ||
      item.department?.toLowerCase().includes(searchText) ||
      item.eventTitle?.toLowerCase().includes(searchText) ||
      item.college?.toLowerCase().includes(searchText)
    );
  });

  // ==================================
  // LOADING SCREEN
  // ==================================

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loader"></div>
        <h3>Loading CampusConnect...</h3>
      </div>
    );
  }

  return (
    <div className="admin-layout">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ==================================
          SIDEBAR
      ================================== */}

      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="admin-brand">

          <div className="admin-brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>CampusConnect</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>

        </div>

        <div className="admin-profile">

          <div className="admin-avatar">SA</div>

          <div>
            <h4>Super Admin</h4>
            <span>Administrator</span>
          </div>

        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="admin-navigation">

          {menuItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  activePage === item.id
                    ? "admin-nav-item active"
                    : "admin-nav-item"
                }
                onClick={() => selectPage(item.id)}
              >
                <Icon size={19} />

                <span>{item.label}</span>

                {item.count !== undefined && (
                  <span className="nav-count">
                    {item.count}
                  </span>
                )}

              </button>
            );
          })}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-help">
            <Building2 size={21} />

            <div>
              <strong>CampusConnect</strong>
              <small>College Event Portal</small>
            </div>
          </div>

          <button
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </aside>

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <main className="admin-main">

        {/* TOP HEADER */}

        <header className="admin-topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h2>{pageTitles[activePage]}</h2>

              <p>
                KLN CampusConnect / {pageTitles[activePage]}
              </p>
            </div>

          </div>

          <button
            className="topbar-refresh"
            onClick={fetchDashboardData}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </header>

        <div className="admin-content">

          {message && (
            <div className="admin-alert">
              {message}

              <button onClick={() => setMessage("")}>
                ×
              </button>
            </div>
          )}

          {/* ==================================
              1. OVERVIEW PAGE
          ================================== */}

          {activePage === "overview" && (
            <section>

              <div className="welcome-section">

                <div>
                  <h1>Welcome, Super Admin!</h1>

                  <p>
                    Here's what's happening in your college event portal.
                  </p>
                </div>

                <div className="welcome-icon">
                  <GraduationCap size={35} />
                </div>

              </div>

              {/* SUMMARY CARDS */}

              <div className="overview-cards">

                <div className="overview-card blue-card">
                  <div className="overview-card-icon">
                    <Users size={23} />
                  </div>

                  <p>Total Coordinators</p>
                  <h2>{coordinators.length}</h2>
                  <small>Registered coordinators</small>
                </div>

                <div className="overview-card orange-card">
                  <div className="overview-card-icon">
                    <Clock size={23} />
                  </div>

                  <p>Pending Requests</p>

                  <h2>
                    {pendingCoordinators.length + pendingEvents.length}
                  </h2>

                  <small>Awaiting admin approval</small>
                </div>

                <div className="overview-card purple-card">
                  <div className="overview-card-icon">
                    <CalendarDays size={23} />
                  </div>

                  <p>Total Events</p>
                  <h2>{events.length}</h2>

                  <small>
                    {approvedEvents.length} approved events
                  </small>
                </div>

                <div className="overview-card green-card">
                  <div className="overview-card-icon">
                    <ClipboardList size={23} />
                  </div>

                  <p>Student Registrations</p>
                  <h2>{registrations.length}</h2>

                  <small>Total event registrations</small>
                </div>

              </div>

              {/* QUICK ACTIONS AND RECENT REGISTRATIONS */}

              <div className="overview-grid">

                <div className="admin-panel">

                  <div className="panel-heading">
                    <h3>Quick Actions</h3>
                    <TrendingUp size={20} />
                  </div>

                  <div className="quick-actions">

                    <button onClick={() => selectPage("coordinators")}>
                      <Users size={20} />

                      <span>
                        <strong>Coordinator Requests</strong>
                        <small>{pendingCoordinators.length} pending</small>
                      </span>
                    </button>

                    <button onClick={() => selectPage("events")}>
                      <CalendarDays size={20} />

                      <span>
                        <strong>Event Requests</strong>
                        <small>{pendingEvents.length} pending</small>
                      </span>
                    </button>

                    <button onClick={() => selectPage("registrations")}>
                      <ClipboardList size={20} />

                      <span>
                        <strong>Student Registrations</strong>
                        <small>{registrations.length} registrations</small>
                      </span>
                    </button>

                  </div>

                </div>

                <div className="admin-panel">

                  <div className="panel-heading">
                    <h3>Recent Registrations</h3>

                    <button onClick={() => selectPage("registrations")}>
                      View All
                    </button>
                  </div>

                  {registrations.length === 0 ? (
                    <p className="empty-state">
                      No student registrations yet.
                    </p>
                  ) : (
                    <div className="recent-list">

                      {registrations.slice(0, 5).map(item => (
                        <div className="recent-item" key={item._id}>

                          <div className="recent-avatar">
                            {item.studentName?.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{item.studentName}</strong>
                            <small>{item.eventTitle}</small>
                          </div>

                          <CheckCircle size={18} className="recent-check" />

                        </div>
                      ))}

                    </div>
                  )}

                </div>

              </div>

              {/* EVENT SUMMARY */}

              <div className="admin-panel overview-event-panel">

                <div className="panel-heading">
                  <h3>Event Registration Summary</h3>

                  <button onClick={() => selectPage("registrations")}>
                    View Details
                  </button>
                </div>

                {eventCounts.length === 0 ? (
                  <p className="empty-state">
                    No event registrations available.
                  </p>
                ) : (
                  <div className="event-count-list">

                    {eventCounts.slice(0, 5).map((item, index) => (
                      <div className="event-count-row" key={index}>
                        <span>{item.eventTitle}</span>
                        <strong>{item.total} Students</strong>
                      </div>
                    ))}

                  </div>
                )}

              </div>

            </section>
          )}

          {/* ==================================
              2. COORDINATOR REQUESTS
          ================================== */}

          {activePage === "coordinators" && (
            <section className="admin-page-section">

              <div className="section-heading">

                <div>
                  <h1>Coordinator Requests</h1>
                  <p>Review and manage college coordinator accounts.</p>
                </div>

                <span className="section-total">
                  {coordinators.length} Total
                </span>

              </div>

              <div className="request-summary">

                <div>
                  <strong>{pendingCoordinators.length}</strong>
                  <span>Pending</span>
                </div>

                <div>
                  <strong>
                    {coordinators.filter(
                      item => item.approvalStatus === "Approved"
                    ).length}
                  </strong>
                  <span>Approved</span>
                </div>

                <div>
                  <strong>
                    {coordinators.filter(
                      item => item.approvalStatus === "Rejected"
                    ).length}
                  </strong>
                  <span>Rejected</span>
                </div>

              </div>

              {coordinators.length === 0 ? (
                <p className="empty-state">
                  No coordinator requests found.
                </p>
              ) : (
                <div className="admin-card-grid">

                  {coordinators.map(item => (
                    <div className="management-card" key={item._id}>

                      <div className="management-card-header">

                        <div className="management-avatar">
                          {item.name?.charAt(0).toUpperCase()}
                        </div>

                        <span className={`status-pill ${item.approvalStatus.toLowerCase()}`}>
                          {item.approvalStatus}
                        </span>

                      </div>

                      <h3>{item.name}</h3>
                      <p>{item.email}</p>

                      <div className="management-details">
                        <span><strong>Phone:</strong> {item.phone}</span>
                        <span><strong>College:</strong> {item.college}</span>
                        <span><strong>Department:</strong> {item.department}</span>
                        <span><strong>Designation:</strong> {item.designation}</span>
                      </div>

                      {item.approvalStatus === "Pending" && (
                        <div className="management-actions">

                          <button
                            className="action-approve"
                            onClick={() => updateCoordinator(item._id, "approve")}
                          >
                            Approve
                          </button>

                          <button
                            className="action-reject"
                            onClick={() => updateCoordinator(item._id, "reject")}
                          >
                            Reject
                          </button>

                        </div>
                      )}

                    </div>
                  ))}

                </div>
              )}

            </section>
          )}

          {/* ==================================
              3. EVENT REQUESTS
          ================================== */}

          {activePage === "events" && (
            <section className="admin-page-section">

              <div className="section-heading">

                <div>
                  <h1>Event Requests</h1>
                  <p>Review events submitted by approved coordinators.</p>
                </div>

                <span className="section-total">
                  {events.length} Total
                </span>

              </div>

              <div className="request-summary">

                <div>
                  <strong>{pendingEvents.length}</strong>
                  <span>Pending</span>
                </div>

                <div>
                  <strong>{approvedEvents.length}</strong>
                  <span>Approved</span>
                </div>

                <div>
                  <strong>
                    {events.filter(
                      item => item.approvalStatus === "Rejected"
                    ).length}
                  </strong>
                  <span>Rejected</span>
                </div>

              </div>

              {events.length === 0 ? (
                <p className="empty-state">
                  No event requests found.
                </p>
              ) : (
                <div className="admin-card-grid">

                  {events.map(item => (
                    <div className="management-card" key={item._id}>

                      <div className="management-card-header">

                        <div className="management-avatar event-avatar">
                          <CalendarDays size={22} />
                        </div>

                        <span className={`status-pill ${item.approvalStatus.toLowerCase()}`}>
                          {item.approvalStatus}
                        </span>

                      </div>

                      <h3>{item.title}</h3>
                      <p>{item.description}</p>

                      <div className="management-details">
                        <span><strong>College:</strong> {item.college}</span>
                        <span><strong>Category:</strong> {item.category}</span>

                        <span>
                          <strong>Date:</strong>{" "}
                          {new Date(item.date).toLocaleDateString("en-IN")}
                        </span>

                        <span><strong>Venue:</strong> {item.venue}</span>

                        <span>
                          <strong>Coordinator:</strong> {item.coordinatorEmail}
                        </span>
                      </div>

                      {item.approvalStatus === "Pending" && (
                        <div className="management-actions">

                          <button
                            className="action-approve"
                            onClick={() => updateEvent(item._id, "approve")}
                          >
                            Approve
                          </button>

                          <button
                            className="action-reject"
                            onClick={() => updateEvent(item._id, "reject")}
                          >
                            Reject
                          </button>

                        </div>
                      )}

                    </div>
                  ))}

                </div>
              )}

            </section>
          )}

          {/* ==================================
              4. STUDENT REGISTRATIONS
          ================================== */}

          {activePage === "registrations" && (
            <section className="admin-page-section">

              <div className="section-heading">

                <div>
                  <h1>Student Registrations</h1>

                  <p>
                    Monitor event participation across colleges and departments.
                  </p>
                </div>

                <span className="section-total">
                  {registrations.length} Registrations
                </span>

              </div>

              {/* THREE SUMMARY CARDS ONLY */}

              <div className="overview-cards registration-summary-cards">

                <div className="overview-card green-card">

                  <div className="overview-card-icon">
                    <ClipboardList size={22} />
                  </div>

                  <p>Total Registrations</p>
                  <h2>{registrations.length}</h2>

                </div>

                <div className="overview-card purple-card">

                  <div className="overview-card-icon">
                    <CalendarDays size={22} />
                  </div>

                  <p>Events with Registrations</p>
                  <h2>{eventCounts.length}</h2>

                </div>

                <div className="overview-card blue-card">

                  <div className="overview-card-icon">
                    <Building2 size={22} />
                  </div>

                  <p>Departments</p>
                  <h2>{departmentCounts.length}</h2>

                </div>

              </div>

              {/* EVENT-WISE REGISTRATIONS - DISPLAY ONCE */}

              <div className="admin-panel">

                <div className="panel-heading">
                  <h3>Event-wise Registrations</h3>
                </div>

                {eventCounts.length === 0 ? (
                  <p className="empty-state">
                    No event registrations available.
                  </p>
                ) : (
                  <div className="statistics-grid">

                    {eventCounts.map((item, index) => (
                      <div className="statistics-card" key={index}>

                        <span>EVENT {index + 1}</span>

                        <h2>{item.total}</h2>

                        <p>{item.eventTitle}</p>

                        <small>Registered students</small>

                      </div>
                    ))}

                  </div>
                )}

              </div>

              {/* DEPARTMENT-WISE REGISTRATIONS - DISPLAY ONCE */}

              <div className="admin-panel">

                <div className="panel-heading">
                  <h3>Department-wise Registrations</h3>
                </div>

                {departmentCounts.length === 0 ? (
                  <p className="empty-state">
                    No department data available.
                  </p>
                ) : (
                  <div className="statistics-grid">

                    {departmentCounts.map((item, index) => (
                      <div className="statistics-card" key={index}>

                        <span>DEPARTMENT</span>

                        <h2>{item.total}</h2>

                        <p>{item.department}</p>

                        <small>Registrations</small>

                      </div>
                    ))}

                  </div>
                )}

              </div>

              {/* REGISTERED STUDENT DETAILS */}

              <div className="admin-panel">

                <div className="panel-heading registration-table-heading">

                  <div>
                    <h3>Registered Student Details</h3>

                    <p>
                      Complete list of event participants.
                    </p>
                  </div>

                  <input
                    type="text"
                    className="registration-search"
                    placeholder="Search students, events..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                </div>

                {filteredRegistrations.length === 0 ? (
                  <p className="empty-state">
                    No matching student registrations found.
                  </p>
                ) : (
                  <div className="registration-table-wrapper">

                    <table className="registration-admin-table">

                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Student</th>
                          <th>Department</th>
                          <th>Year</th>
                          <th>Phone</th>
                          <th>College</th>
                          <th>Event</th>
                          <th>Food</th>
                          <th>Transaction ID</th>
                          <th>Date</th>
                        </tr>
                      </thead>

                      <tbody>

                        {filteredRegistrations.map((item, index) => (
                          <tr key={item._id}>

                            <td>{index + 1}</td>

                            <td>
                              <strong>{item.studentName}</strong>

                              <small className="table-email">
                                {item.studentEmail}
                              </small>
                            </td>

                            <td>{item.department}</td>
                            <td>{item.year}</td>
                            <td>{item.phone}</td>
                            <td>{item.college}</td>
                            <td>{item.eventTitle}</td>
                            <td>{item.food}</td>
                            <td>{item.transactionId}</td>

                            <td>
                              {new Date(
                                item.registrationDate || item.createdAt
                              ).toLocaleDateString("en-IN")}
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

        </div>

        <footer className="admin-footer">
          © {new Date().getFullYear()} KLN CampusConnect. All rights reserved.
        </footer>

      </main>

    </div>
  );
}

export default AdminDashboard;
