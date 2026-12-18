
const mongoose = require("mongoose");

const coordinatorSchema = new mongoose.Schema(
  {
    // Coordinator Name
    name: {
      type: String,
      required: true,
      trim: true
    },

    // Email Address
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    // Hashed Password
    password: {
      type: String,
      required: true
    },

    // Phone Number
    phone: {
      type: String,
      required: true,
      trim: true
    },

    // Address from OpenStreetMap Autocomplete
    address: {
      type: String,
      required: true,
      trim: true
    },

    // College Name (Existing or Custom)
    college: {
      type: String,
      required: true,
      trim: true
    },

    // Department
    department: {
      type: String,
      required: true,
      trim: true
    },

    // Coordinator Designation
    designation: {
      type: String,
      required: true,
      enum: [
        "Faculty Coordinator",
        "Student Coordinator",
        "Event Coordinator"
      ]
    },

    // Admin Approval Status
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

// Export Coordinator Model
module.exports = mongoose.model(
  "Coordinator",
  coordinatorSchema
);
