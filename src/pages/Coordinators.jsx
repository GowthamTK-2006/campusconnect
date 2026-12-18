import React from "react";

function Coordinators() {
  const events = [
    "Paper Presentation",
    "Hardware Expo",
    "Code Debugging",
    "Drawing Competition",
    "Quiz Competition"
  ];

  return (
    <div className="page">
      <h1>Event Coordinators</h1>

      <div className="coordinator-container">
        {events.map((event, index) => (
          <div className="coordinator-card" key={index}>
            <h2>{event}</h2>
            <p>Name: To be announced</p>
            <p>Department: To be announced</p>
            <p>Contact: To be announced</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Coordinators;
