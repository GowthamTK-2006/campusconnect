
import React from "react";

function EventDetails() {
  const events = [
    {
      id: 1,
      title: "Paper Presentation",
      category: "Technical",
      description: "Present your innovative ideas and research."
    },
    {
      id: 2,
      title: "Hardware Expo",
      category: "Technical",
      description: "Showcase your hardware projects and innovations."
    },
    {
      id: 3,
      title: "Code Debugging",
      category: "Technical",
      description: "Find and fix errors in programming challenges."
    },
    {
      id: 4,
      title: "Drawing Competition",
      category: "Non-Technical",
      description: "Showcase your creativity through artwork."
    },
    {
      id: 5,
      title: "Quiz Competition",
      category: "Non-Technical",
      description: "Test your knowledge through exciting questions."
    }
  ];

  return (
    <div className="page">

      <h1>Event Details</h1>

      <p>
        Explore the technical and non-technical events
        available at KLN CampusConnect.
      </p>

      <div className="event-details-container">

        {events.map((event) => (
          <div className="event-item" key={event.id}>

            <span className="event-category">
              {event.category}
            </span>

            <h2>{event.title}</h2>

            <p>{event.description}</p>

          </div>
        ))}

      </div>

    </div>
  );
}

export default EventDetails;
