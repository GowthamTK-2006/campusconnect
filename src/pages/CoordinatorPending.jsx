import React from "react";

import { Link } from "react-router-dom";

function CoordinatorPending() {
  return (
    <div className="coordinator-pending-page">

      <div className="coordinator-pending-card">

        <div className="pending-icon">
          ⏳
        </div>

        <span className="pending-badge">
          Approval Pending
        </span>

        <h1>Registration Submitted Successfully!</h1>

        <p className="pending-description">
          Thank you for registering as a Coordinator
          at KLN CampusConnect.
        </p>

        <div className="pending-message">
          <h3>Your Request is Waiting for Approval</h3>

          <p>
            Your registration details have been submitted
            successfully and are currently under review
            by the Super Admin.
          </p>

          <p>
            Once your account is approved, you can log in
            and access your Coordinator Dashboard to
            manage events for your college.
          </p>
        </div>

        <div className="pending-steps">

          <div className="pending-step active">
            <span>✓</span>
            Registration Completed
          </div>

          <div className="pending-step current">
            <span>2</span>
            Waiting for Admin Approval
          </div>

          <div className="pending-step">
            <span>3</span>
            Access Coordinator Dashboard
          </div>

        </div>

        <Link to="/login" className="pending-login-btn">
          Go to Login
        </Link>

        <Link to="/" className="pending-home-link">
          Back to Home
        </Link>

      </div>

    </div>
  );
}

export default CoordinatorPending;
