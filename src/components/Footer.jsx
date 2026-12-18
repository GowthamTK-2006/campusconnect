
import React from "react";
import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  GraduationCap
} from "lucide-react";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        {/* College Information */}
        <div className="footer-section footer-about">
          <div className="footer-logo">
            <GraduationCap size={32} />
            <h2>KLN CampusConnect</h2>
          </div>

          <p>
            A centralized platform connecting students from
            different colleges through technical and
            non-technical events, competitions and activities.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h3>Quick Links</h3>

          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/events">Events</Link></li>
            <li><Link to="/rules">Rules</Link></li>
            <li><Link to="/coordinators">Coordinators</Link></li>
            <li><Link to="/login">Student Login</Link></li>
          </ul>
        </div>

        {/* Contact Information */}
        <div className="footer-section">
          <h3>Contact Us</h3>

          <p>
            <MapPin size={17} />
            <span>KLN College of Engineering, Madurai</span>
          </p>

          <p>
            <Mail size={17} />
            <span>campusconnect@example.com</span>
          </p>

          <p>
            <Phone size={17} />
            <span>+91 98765 43210</span>
          </p>
        </div>

        {/* Social Media */}
        <div className="footer-section">
          <h3>Follow Us</h3>

          <div className="footer-social">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={20} />
            </a>

            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={20} />
            </a>

            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={20} />
            </a>
          </div>
        </div>

      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} KLN CampusConnect.
          All Rights Reserved.
        </p>
        <p>Connecting Colleges, Creating Opportunities.</p>
      </div>

    </footer>
  );
}

export default Footer;
