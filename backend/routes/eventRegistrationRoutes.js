
const express = require("express");
const mongoose = require("mongoose");

const EventRegistration = require("../models/EventRegistration");
const Student = require("../models/Student");
const Event = require("../models/Event");

const router = express.Router();

const MAX_EVENTS_PER_COLLEGE = 2;

// ==========================================
// REGISTRATION DEADLINE
// 7 DAYS BEFORE EVENT - 11:59:59 PM IST
// ==========================================

const getRegistrationDeadline = (eventDate) => {
  const deadline = new Date(eventDate);

  deadline.setUTCDate(deadline.getUTCDate() - 7);
  deadline.setUTCHours(18, 29, 59, 999);

  return deadline;
};

const isRegistrationClosed = (eventDate) => {
  return new Date() > getRegistrationDeadline(eventDate);
};

// ==========================================
// 1. STUDENT EVENT REGISTRATION
// POST /api/registrations
// ==========================================

router.post("/", async (req, res) => {
  try {
    const {
      studentId,
      department,
      year,
      phone,
      college,
      food,
      transactionId,
      eventId
    } = req.body;

    if (
      !studentId ||
      !department ||
      !year ||
      !phone ||
      !college ||
      !food ||
      !transactionId ||
      !eventId
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields."
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(studentId) ||
      !mongoose.Types.ObjectId.isValid(eventId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID or event ID."
      });
    }

    if (!/^[0-9]{10}$/.test(String(phone))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number."
      });
    }

    if (!["Vegetarian", "Non-Vegetarian"].includes(food)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food preference."
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    const event = await Event.findOne({
      _id: eventId,
      approvalStatus: "Approved"
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or not approved."
      });
    }

    // CHECK REGISTRATION DEADLINE
    if (isRegistrationClosed(event.date)) {
      return res.status(400).json({
        success: false,
        message: "Registration is closed for this event.",
        registrationDeadline: getRegistrationDeadline(event.date)
      });
    }

    // CHECK DUPLICATE REGISTRATION
    const existingRegistration = await EventRegistration.findOne({
      studentId,
      eventId
    });

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: "You have already registered for this event."
      });
    }

    // COLLEGE-WISE EVENT LIMIT
    const totalRegistrations =
      await EventRegistration.countDocuments({
        studentId,
        eventCollege: event.college
      });

    if (totalRegistrations >= MAX_EVENTS_PER_COLLEGE) {
      return res.status(400).json({
        success: false,
        message: `You can register for a maximum of 2 events in ${event.college}.`,
        college: event.college,
        totalRegistrations,
        remainingSlots: 0
      });
    }

    // CREATE REGISTRATION
    const registration = await EventRegistration.create({
      studentId: student._id,
      studentName: student.name,
      studentEmail: student.email,

      department,
      year,
      phone,
      college,
      food,
      transactionId,

      eventId: event._id,
      eventTitle: event.title,
      eventCollege: event.college,

      registrationDate: new Date()
    });

    const updatedCount =
      await EventRegistration.countDocuments({
        studentId: student._id,
        eventCollege: event.college
      });

    const remainingSlots =
      MAX_EVENTS_PER_COLLEGE - updatedCount;

    return res.status(201).json({
      success: true,
      message: "Event registration successful!",
      registration,
      college: event.college,
      totalRegistrations: updatedCount,
      maximumAllowed: MAX_EVENTS_PER_COLLEGE,
      remainingSlots
    });

  } catch (error) {
    console.error("Event Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already registered for this event."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while registering for event.",
      error: error.message
    });
  }
});

// ==========================================
// 2. GET STUDENT REGISTRATIONS
// ==========================================

router.get("/student/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID."
      });
    }

    const registrations = await EventRegistration.find({
      studentId
    })
      .populate("eventId", "title college category date venue image")
      .sort({ registrationDate: -1 });

    const collegeCounts = await EventRegistration.aggregate([
      {
        $match: {
          studentId: new mongoose.Types.ObjectId(studentId)
        }
      },
      {
        $group: {
          _id: "$eventCollege",
          totalRegistrations: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const collegeWiseCounts = collegeCounts.map((item) => ({
      college: item._id,
      totalRegistrations: item.totalRegistrations,
      maximumAllowed: MAX_EVENTS_PER_COLLEGE,
      remainingSlots: Math.max(
        0,
        MAX_EVENTS_PER_COLLEGE - item.totalRegistrations
      )
    }));

    return res.status(200).json({
      success: true,
      totalRegistrations: registrations.length,
      maximumAllowedPerCollege: MAX_EVENTS_PER_COLLEGE,
      collegeWiseCounts,
      registrations
    });

  } catch (error) {
    console.error("Student Registrations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student registrations.",
      error: error.message
    });
  }
});

// ==========================================
// 3. GET ALL REGISTRATIONS (ADMIN)
// ==========================================

router.get("/admin", async (req, res) => {
  try {
    const registrations = await EventRegistration.find()
      .populate("studentId", "name email")
      .populate("eventId", "title college category date")
      .sort({ registrationDate: -1 });

    return res.status(200).json({
      success: true,
      totalRegistrations: registrations.length,
      registrations
    });

  } catch (error) {
    console.error("Admin Registrations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch registrations.",
      error: error.message
    });
  }
});

// ==========================================
// 4. EVENT-WISE REGISTRATION COUNTS
// ==========================================

router.get("/admin/event-counts", async (req, res) => {
  try {
    const eventCounts = await EventRegistration.aggregate([
      {
        $group: {
          _id: {
            eventId: "$eventId",
            eventTitle: "$eventTitle",
            eventCollege: "$eventCollege"
          },
          totalRegistrations: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          eventId: "$_id.eventId",
          eventTitle: "$_id.eventTitle",
          eventCollege: "$_id.eventCollege",
          totalRegistrations: 1
        }
      },
      {
        $sort: { totalRegistrations: -1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      eventCounts
    });

  } catch (error) {
    console.error("Event Counts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch event-wise counts.",
      error: error.message
    });
  }
});

// ==========================================
// 5. DEPARTMENT-WISE REGISTRATION COUNTS
// ==========================================

router.get("/admin/department-counts", async (req, res) => {
  try {
    const departmentCounts = await EventRegistration.aggregate([
      {
        $group: {
          _id: "$department",
          totalRegistrations: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          department: "$_id",
          totalRegistrations: 1
        }
      },
      {
        $sort: { totalRegistrations: -1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      departmentCounts
    });

  } catch (error) {
    console.error("Department Counts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch department-wise counts.",
      error: error.message
    });
  }
});

// ==========================================
// 6. YEAR-WISE REGISTRATION COUNTS
// ==========================================

router.get("/admin/year-counts", async (req, res) => {
  try {
    const yearCounts = await EventRegistration.aggregate([
      {
        $group: {
          _id: "$year",
          totalRegistrations: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          year: "$_id",
          totalRegistrations: 1
        }
      },
      {
        $sort: { year: 1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      yearCounts
    });

  } catch (error) {
    console.error("Year Counts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch year-wise counts.",
      error: error.message
    });
  }
});

module.exports = router;
