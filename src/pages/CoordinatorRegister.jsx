
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { MapPin, Loader2, Eye, EyeOff } from "lucide-react";

const colleges = [
  "KLN College of Engineering",
  "AAA Engineering College",
  "VIT Institute of Technology",
  "ABC Engineering College",
  "Others"
];

const CoordinatorRegister = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    college: "",
    department: "",
    designation: ""
  });

  const [otherCollege, setOtherCollege] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // ==========================================
  // COLLEGE SELECTION
  // ==========================================

  const handleCollegeChange = (e) => {
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      college: value
    }));

    if (value !== "Others") {
      setOtherCollege("");
    }
  };

  // ==========================================
  // OPENSTREETMAP ADDRESS AUTOCOMPLETE
  // PHOTON API
  // ==========================================

  useEffect(() => {
    const query = formData.address.trim();

    if (query.length < 3) {
      setSuggestions([]);
      setLoadingAddress(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoadingAddress(true);

        const response = await axios.get(
          "https://photon.komoot.io/api/",
          {
            params: {
              q: query,
              limit: 5
            },
            signal: controller.signal
          }
        );

        setSuggestions(response.data.features || []);
        setShowSuggestions(true);

      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error("Address autocomplete error:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingAddress(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [formData.address]);

  // ==========================================
  // SELECT ADDRESS SUGGESTION
  // ==========================================

  const handleAddressSelect = (feature) => {
    const properties = feature.properties;

    const addressParts = [
      properties.name,
      properties.housenumber,
      properties.street,
      properties.district,
      properties.city,
      properties.county,
      properties.state,
      properties.postcode,
      properties.country
    ];

    const uniqueParts = [...new Set(
      addressParts.filter(Boolean)
    )];

    const selectedAddress = uniqueParts.join(", ");

    setFormData((prev) => ({
      ...prev,
      address: selectedAddress
    }));

    setSuggestions([]);
    setShowSuggestions(false);
  };

  // ==========================================
  // COORDINATOR REGISTRATION
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Validate password
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters");
      return;
    }

    // Get final college name
    const finalCollege =
      formData.college === "Others"
        ? otherCollege.trim()
        : formData.college;

    if (!finalCollege) {
      setError("Please enter your college name");
      return;
    }

    if (!formData.address.trim()) {
      setError("Please enter your address");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axios.post(
         `${import.meta.env.VITE_API_URL}/api/coordinators/register`,
        {
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          college: finalCollege,
          department: formData.department.trim(),
          designation: formData.designation
        }
      );

      setSuccess(
        response.data.message ||
        "Registration successful! Waiting for Admin approval."
      );

      // Redirect to pending approval page
      setTimeout(() => {
        navigate("/coordinator/pending");
      }, 2000);

    } catch (err) {
      console.error("Registration Error:", err);

      setError(
        err.response?.data?.message ||
        "Registration failed. Please check your backend server."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // JSX
  // ==========================================

  return (
    <div className="coordinator-register-page">

      <div className="coordinator-register-container">

        <div className="coordinator-register-header">

          <h1>Coordinator Registration</h1>

          <p>
            Register as a college coordinator and manage
            your college events through KLN CampusConnect.
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          {/* NAME */}

          <div className="form-group">
            <label>Full Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* EMAIL */}

          <div className="form-group">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* PHONE */}

          <div className="form-group">
            <label>Phone Number</label>

            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          {/* ADDRESS AUTOCOMPLETE */}

          <div className="form-group">
            <label>Address</label>

            <div className="address-autocomplete">

              <div className="address-input-wrapper">

                <MapPin size={18} />

                <input
                  type="text"
                  name="address"
                  placeholder="Search your address..."
                  value={formData.address}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      address: e.target.value
                    }));
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  autoComplete="off"
                  required
                />

                {loadingAddress && (
                  <Loader2
                    size={18}
                    className="address-spinner"
                  />
                )}

              </div>

              {showSuggestions && suggestions.length > 0 && (
                <div className="address-suggestions">

                  {suggestions.map((feature, index) => {
                    const properties = feature.properties;

                    const displayAddress = [
                      properties.name,
                      properties.city,
                      properties.state,
                      properties.country
                    ].filter(Boolean).join(", ");

                    return (
                      <button
                        type="button"
                        key={index}
                        className="address-suggestion-item"
                        onClick={() => handleAddressSelect(feature)}
                      >
                        <MapPin size={16} />

                        <span>{displayAddress}</span>
                      </button>
                    );
                  })}

                </div>
              )}

            </div>

            <small className="address-help">
              Start typing your address and select a suggestion.
            </small>
          </div>

          {/* COLLEGE DROPDOWN */}

          <div className="form-group">
            <label>Select College</label>

            <select
              name="college"
              value={formData.college}
              onChange={handleCollegeChange}
              required
            >
              <option value="">Select your college</option>

              {colleges.map((college) => (
                <option key={college} value={college}>
                  {college}
                </option>
              ))}

            </select>
          </div>

          {/* OTHER COLLEGE INPUT */}

          {formData.college === "Others" && (
            <div className="form-group">

              <label>Enter College Name</label>

              <input
                type="text"
                placeholder="Enter your college name"
                value={otherCollege}
                onChange={(e) => setOtherCollege(e.target.value)}
                required
              />

            </div>
          )}

          {/* DEPARTMENT */}

          <div className="form-group">
            <label>Department</label>

            <input
              type="text"
              name="department"
              placeholder="Example: Computer Science and Engineering"
              value={formData.department}
              onChange={handleChange}
              required
            />
          </div>

          {/* DESIGNATION */}

          <div className="form-group">
            <label>Designation</label>

            <select
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              required
            >
              <option value="">Select designation</option>

              <option value="Faculty Coordinator">
                Faculty Coordinator
              </option>

              <option value="Student Coordinator">
                Student Coordinator
              </option>

              <option value="Event Coordinator">
                Event Coordinator
              </option>

            </select>
          </div>

          {/* PASSWORD */}

          <div className="form-group">
            <label>Password</label>

            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create password"
                value={formData.password}
                onChange={handleChange}
                minLength="6"
                required
              />
              <button type="button" className="password-toggle-btn" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}

          <div className="form-group">
            <label>Confirm Password</label>

            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button type="button" className="password-toggle-btn" aria-label={showConfirmPassword ? "Hide password" : "Show password"} onClick={() => setShowConfirmPassword((v) => !v)}>
                {showConfirmPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
              </button>
            </div>
          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          {/* SUCCESS MESSAGE */}

          {success && (
            <div className="form-success">
              {success}
            </div>
          )}

          {/* SUBMIT BUTTON */}

          <button
            type="submit"
            className="coordinator-submit-btn"
            disabled={submitting}
          >
            {submitting
              ? "Registering..."
              : "Register as Coordinator"}
          </button>

        </form>

        <div className="coordinator-register-footer">

          <p>
            Already registered?{" "}
            <Link to="/login">
              Login here
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
};

export default CoordinatorRegister;
