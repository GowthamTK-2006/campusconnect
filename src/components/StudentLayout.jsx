import React from "react";
import { Outlet, useNavigate } from "react-router-dom";

function StudentLayout() {
  const navigate = useNavigate();

  const student = JSON.parse(
    localStorage.getItem("loggedInStudent") || "null"
  );

  function handleLogout() {
    localStorage.removeItem("loggedInStudent");
    navigate("/login", { replace: true });
  }

  if (!student) {
    return (
      <div className="page">
        <h2>Please login to continue.</h2>
        <button onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="student-layout">

      {/* Student Sidebar */}

      <aside className="student-sidebar">

        <div className="sidebar-logo">
          <h2>KLN</h2>
          <p>CampusConnect</p>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {student.name.charAt(0).toUpperCase()}
          </div>

          <h3>{student.name}</h3>
          <p>{student.email}</p>
          <span>Student Account</span>
        </div>

        <div className="sidebar-menu">
          <button onClick={() => navigate("/student/dashboard")}>
            <span>⌂</span> Dashboard
          </button>
        </div>

        <div className="sidebar-bottom">
          <button onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>

      </aside>

      {/* Student Page Content */}

      <main className="student-main">
        <Outlet />
      </main>

    </div>
  );
}

export default StudentLayout;
