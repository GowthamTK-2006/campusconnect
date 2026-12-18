
import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import paymentQR from "../assets/payment-qr.webp";

function EventRegistration() {
  const navigate = useNavigate();
  const location = useLocation();

  const student = JSON.parse(
    localStorage.getItem("loggedInStudent") || "null"
  );

  const event = location.state?.event;

  const [formData, setFormData] = useState({
    department: "",
    year: "",
    phone: "",
    college: "",
    food: "",
    transactionId: ""
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!student) {
    return (
      <div className="page">
        <h2>Please login first.</h2>
        <button onClick={() => navigate("/login")}>
          Login
        </button>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="page">
        <h2>Event details not found.</h2>
        <button onClick={() => navigate("/student/dashboard")}>
          Browse Events
        </button>
      </div>
    );
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");

    try {
      const studentId = student.id || student._id;
      const eventId = event._id || event.id;

      if (!studentId || !eventId) {
        setErrorMessage(
          "Student or event ID is missing. Please login again and select the event."
        );
        return;
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/registrations`,
        {
          studentId,
          eventId,
          department: formData.department,
          year: formData.year,
          phone: formData.phone,
          college: formData.college,
          food: formData.food,
          transactionId: formData.transactionId
        }
      );

      alert(
        response.data.message ||
        "Event registration submitted successfully!"
      );

      navigate("/student/dashboard");

    } catch (error) {
      console.error("Event Registration Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
        "Unable to submit registration. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard-page">

      <div className="registration-page-card">

        <h1>Event Registration</h1>

        <p className="event-feed-subtitle">
          Complete your details to participate in this event.
        </p>

        {/* EVENT DETAILS */}

        <div className="selected-event">

          <span className="event-category">
            {event.category}
          </span>

          <h2>{event.title}</h2>

          <p>
            <strong>College:</strong> {event.college}
          </p>

          <p>
            <strong>Date:</strong>{" "}
            {event.date
              ? new Date(event.date).toLocaleDateString("en-IN")
              : "Date not available"}
          </p>

          <p>
            <strong>Venue:</strong> {event.venue}
          </p>

          <p>{event.description}</p>

        </div>

        {/* ERROR MESSAGE */}

        {errorMessage && (
          <div className="login-error">
            {errorMessage}
          </div>
        )}

        <form
          className="registration-form"
          onSubmit={handleSubmit}
        >

          {/* STUDENT DETAILS */}

          <h2>Student Details</h2>

          <div className="form-grid">

            <div>
              <label>Student Name</label>
              <input
                value={student.name || ""}
                readOnly
              />
            </div>

            <div>
              <label>Email Address</label>
              <input
                value={student.email || ""}
                readOnly
              />
            </div>

            <div>
              <label>Department</label>
              <input
                name="department"
                placeholder="Example: CSE"
                value={formData.department}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Year of Study</label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="I Year">I Year</option>
                <option value="II Year">II Year</option>
                <option value="III Year">III Year</option>
                <option value="IV Year">IV Year</option>
              </select>
            </div>

            <div>
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                pattern="[0-9]{10}"
                placeholder="Enter 10 digit phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Your College Name</label>
              <input
                name="college"
                placeholder="Enter your college name"
                value={formData.college}
                onChange={handleChange}
                required
              />
            </div>

            {/* FOOD PREFERENCE - DISPLAY IN ALL EVENTS */}

            <div>
              <label>Food Preference</label>

              <select
                name="food"
                value={formData.food}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select Food Preference
                </option>

                <option value="Vegetarian">
                  Vegetarian
                </option>

                <option value="Non-Vegetarian">
                  Non-Vegetarian
                </option>
              </select>
            </div>

          </div>

          {/* PAYMENT DETAILS */}

          <div className="payment-section">

            <h2>Payment Details</h2>

            <p>
              Demo payment section. No real payment is processed.
            </p>

            <div className="dummy-qr">
              <img
                src={paymentQR}
                alt="Payment QR Code"
                className="payment-qr-image"
              />
            </div>

            <div className="upi-details">

              <p>Sample UPI ID</p>

              <strong>demo@upi</strong>

              <small>For demonstration only</small>

            </div>

            <label>Transaction Reference / UTR</label>

            <input
              type="text"
              name="transactionId"
              placeholder="Enter demo reference or N/A"
              value={formData.transactionId}
              onChange={handleChange}
              required
            />

          </div>

          {/* SUBMIT */}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Submitting..."
              : "Submit Registration"}
          </button>

          {/* CANCEL */}

          <button
            type="button"
            className="cancel-registration"
            onClick={() => navigate("/student/dashboard")}
            disabled={loading}
          >
            Cancel
          </button>

        </form>

      </div>

    </div>
  );
}

export default EventRegistration;
