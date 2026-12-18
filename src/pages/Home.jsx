
import React from "react";
import { useNavigate } from "react-router-dom";
import EventCard from "../components/EventCard";

function Home() {
  const navigate = useNavigate();

  const exploreEvents = () => {
    navigate("/events");
  };

  return (
    <div className="home">

      {/* Hero Section */}
      <section className="hero">
        <h1>Welcome to KLN CampusConnect</h1>

        <p>
          Discover exciting technical and non-technical events.
          Showcase your talents and connect with students
          from different colleges.
        </p>

        <button onClick={exploreEvents}>
          Explore Events
        </button>
      </section>

      {/* About Section */}
      <section className="about">
        <h2>About Our College</h2>

        <p>
          KLN College of Engineering provides a platform for
          students to learn, innovate, develop their skills
          and showcase their talents through various activities.
        </p>
      </section>

      {/* Events Section */}
      <section className="events">
        <h2>Our Events</h2>

        <div className="event-container">

          <EventCard
            title="Paper Presentation"
            description="Present your innovative ideas and research."
            category="Technical"
          />

          <EventCard
            title="Hardware Expo"
            description="Showcase your hardware projects and innovations."
            category="Technical"
          />

          <EventCard
            title="Code Debugging"
            description="Find and fix errors in programming challenges."
            category="Technical"
          />

          <EventCard
            title="Drawing Competition"
            description="Showcase your creativity through artwork."
            category="Non-Technical"
          />

          <EventCard
            title="Quiz Competition"
            description="Test your knowledge through exciting questions."
            category="Non-Technical"
          />

        </div>
      </section>

    </div>
  );
}

export default Home;
