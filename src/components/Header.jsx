
import React from "react";

function Header() {
  return (
    <header>
      <div className="logo">
        KLN CampusConnect
      </div>

      <nav>
        <a href="/">Home</a>
        <a href="/events">Event Details</a>
        <a href="/rules">Rules & Regulations</a>
        <a href="/coordinators">Event Coordinators</a>
        <a href="/login">Login</a>
      </nav>
    </header>
  );
}

export default Header;
