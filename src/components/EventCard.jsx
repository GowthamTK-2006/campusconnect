
import React from "react";

function EventCard({ title, description, category }) {
  return (
    <div className="event-card">

      <span className="event-category">
        {category}
      </span>

      <h3>{title}</h3>

      <p>{description}</p>

      <button>
        View Details
      </button>

    </div>
  );
}

export default EventCard;
