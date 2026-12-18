
const mongoose = require("mongoose");

const eventRegistrationSchema = new mongoose.Schema(
  {
    // Student information
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    studentName: {
      type: String,
      required: true,
      trim: true
    },

    studentEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    // Student academic details
    department: {
      type: String,
      required: true,
      trim: true
    },

    year: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    college: {
      type: String,
      required: true,
      trim: true
    },

    food: {
      type: String,
      enum: ["Vegetarian", "Non-Vegetarian"],
      required: true
    },

    // Demo payment reference
    transactionId: {
      type: String,
      required: true,
      trim: true
    },

    // Event information
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },

    eventTitle: {
      type: String,
      required: true,
      trim: true
    },

    eventCollege: {
      type: String,
      required: true,
      trim: true
    },

    registrationDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate registration
eventRegistrationSchema.index(
  {
    studentId: 1,
    eventId: 1
  },
  {
    unique: true
  }
);

module.exports = mongoose.model(
  "EventRegistration",
  eventRegistrationSchema
);
