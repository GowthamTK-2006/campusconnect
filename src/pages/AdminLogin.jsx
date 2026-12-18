import React from "react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleLogin(e) {
    e.preventDefault();

    // Temporary frontend demonstration only
    if (
      email === "admin@campusconnect.com" &&
      password === "Admin123"
    ) {
      navigate("/admin/dashboard");
    } else {
      alert("Invalid Admin Email or Password");
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <h1>KLN CampusConnect</h1>
        <h2>Super Admin Login</h2>
        <p>Login to manage the college event portal</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
