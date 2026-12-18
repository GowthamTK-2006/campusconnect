
import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setLoading(true);

    try {
      // STUDENT LOGIN - MONGODB

      if (role === "student") {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/students/login`,
          {
            email: email.trim().toLowerCase(),
            password: password
          }
        );

        const { token, student } = response.data;

        localStorage.setItem(
          "loggedInStudent",
          JSON.stringify(student)
        );

        localStorage.setItem(
          "studentToken",
          token
        );

        alert("Student login successful!");

        navigate("/student/dashboard");
      }

      // COORDINATOR LOGIN - MONGODB

      else {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/coordinators/login`,
          {
            email: email.trim().toLowerCase(),
            password: password
          }
        );

        const { token, coordinator } = response.data;

        localStorage.setItem(
          "loggedInCoordinator",
          JSON.stringify(coordinator)
        );

        localStorage.setItem(
          "coordinatorToken",
          token
        );

        alert("Coordinator login successful!");

        navigate("/coordinator/dashboard");
      }

    } catch (error) {
      console.error("Login Error:", error);

      const message =
        error.response?.data?.message ||
        "Unable to connect to the server. Please try again.";

      setErrorMessage(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1>Welcome Back!</h1>

        <p className="auth-subtitle">
          Login to KLN CampusConnect
        </p>

        {/* ROLE SELECTION */}

        <div className="role-selection">

          <button
            type="button"
            className={
              role === "student"
                ? "role-btn active"
                : "role-btn"
            }
            onClick={() => {
              setRole("student");
              setEmail("");
              setPassword("");
              setErrorMessage("");
            }}
          >
            Student
          </button>

          <button
            type="button"
            className={
              role === "coordinator"
                ? "role-btn active"
                : "role-btn"
            }
            onClick={() => {
              setRole("coordinator");
              setEmail("");
              setPassword("");
              setErrorMessage("");
            }}
          >
            Coordinator
          </button>

        </div>

        {/* ERROR MESSAGE */}

        {errorMessage && (
          <div className="login-error">
            {errorMessage}
          </div>
        )}

        {/* LOGIN FORM */}

        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : `Login as ${role === "student" ? "Student" : "Coordinator"}`}
          </button>

        </form>

        {/* STUDENT REGISTRATION */}

        {role === "student" && (
          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/student-register">
              Register as Student
            </Link>
          </p>
        )}

        {/* COORDINATOR REGISTRATION */}

        {role === "coordinator" && (
          <div className="auth-switch">

            <p>Don't have a coordinator account?</p>

            <Link to="/coordinator/register">
              Register as Coordinator
            </Link>

            <p className="approval-note">
              Your account requires Super Admin approval
              before you can access the dashboard.
            </p>

          </div>
        )}

        <Link to="/" className="back-home">
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Login;
