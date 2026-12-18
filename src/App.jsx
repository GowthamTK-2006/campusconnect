
import React from "react";
import { Routes, Route } from "react-router-dom";

// Public Components
import Header from "./components/Header";
import Footer from "./components/Footer";

// Layouts
import StudentLayout from "./components/StudentLayout";

// Public Pages
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import Rules from "./pages/Rules";
import Coordinators from "./pages/Coordinators";

// Authentication Pages
import Login from "./pages/Login";
import StudentRegister from "./pages/StudentRegister";
import CoordinatorRegister from "./pages/CoordinatorRegister";

// Student Pages
import StudentDashboard from "./pages/StudentDashboard";
import EventRegistration from "./pages/EventRegistration";

// Coordinator Pages
import CoordinatorPending from "./pages/CoordinatorPending";
import CoordinatorDashboard from "./pages/CoordinatorDashboard";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <Routes>

      {/* ================= PUBLIC PAGES ================= */}

      <Route
        path="/"
        element={
          <>
            <Header />
            <Home />
            <Footer />
          </>
        }
      />

      <Route
        path="/events"
        element={
          <>
            <Header />
            <EventDetails />
            <Footer />
          </>
        }
      />

      <Route
        path="/rules"
        element={
          <>
            <Header />
            <Rules />
            <Footer />
          </>
        }
      />

      <Route
        path="/coordinators"
        element={
          <>
            <Header />
            <Coordinators />
            <Footer />
          </>
        }
      />

      {/* ================= STUDENT AUTHENTICATION ================= */}

      <Route
        path="/login"
        element={
          <>
            <Header />
            <Login />
            <Footer />
          </>
        }
      />

      <Route
        path="/student-register"
        element={
          <>
            <Header />
            <StudentRegister />
            <Footer />
          </>
        }
      />

      {/* ================= COORDINATOR PAGES ================= */}

      <Route
        path="/coordinator/register"
        element={<CoordinatorRegister />}
      />

      <Route
        path="/coordinator/pending"
        element={<CoordinatorPending />}
      />

      <Route
        path="/coordinator/dashboard"
        element={<CoordinatorDashboard />}
      />

      {/* ================= STUDENT DASHBOARD ================= */}

      <Route element={<StudentLayout />}>

        <Route
          path="/student/dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/event-registration/:eventId"
          element={<EventRegistration />}
        />

      </Route>

      {/* ================= ADMIN PAGES ================= */}

      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      <Route
        path="/admin/dashboard"
        element={<AdminDashboard />}
      />

      {/* ================= 404 PAGE ================= */}

      <Route
        path="*"
        element={
          <>
            <Header />
            <div className="page">
              <h1>404 - Page Not Found</h1>
              <p>The page you are looking for does not exist.</p>
            </div>
            <Footer />
          </>
        }
      />

    </Routes>
  );
}

export default App;
