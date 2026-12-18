
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    college: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: ["Technical", "Non-Technical"],
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    venue: {
      type: String,
      required: true
    },

    // Uploaded event image path
    image: {
      type: String,
      required: true
    },

    coordinatorEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    approvalStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Event", eventSchema);
