
const express = require("express");
const multer = require("multer");

const { v2: cloudinary } = require("cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const Event = require("../models/Event");
const Coordinator = require("../models/Coordinator");
const EventRegistration = require("../models/EventRegistration");

const router = express.Router();

// ==========================================
// CLOUDINARY CONFIGURATION
// ==========================================

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// ==========================================
// CLOUDINARY STORAGE
// ==========================================

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "kln-campusconnect/events",
    allowed_formats: ["jpg", "jpeg", "png", "webp"]
  }
});

// ==========================================
// IMAGE VALIDATION
// ==========================================

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// ==========================================
// HELPER: GET CLOUDINARY PUBLIC ID
// ==========================================

const getCloudinaryPublicId = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== "string") {
    return null;
  }

  // Old local images are not Cloudinary images.
  if (!imageUrl.includes("res.cloudinary.com")) {
    return null;
  }

  try {
    const url = new URL(imageUrl);
    const uploadMarker = "/upload/";

    const uploadIndex = url.pathname.indexOf(uploadMarker);

    if (uploadIndex === -1) {
      return null;
    }

    let publicId = url.pathname.substring(
      uploadIndex + uploadMarker.length
    );

    // Remove Cloudinary version prefix, e.g. v123456789/
    publicId = publicId.replace(/^v\d+\//, "");

    // Remove file extension
    publicId = publicId.replace(/\.[^/.]+$/, "");

    return decodeURIComponent(publicId);

  } catch (error) {
    console.error("Cloudinary Public ID Error:", error.message);
    return null;
  }
};

// ==========================================
// HELPER: DELETE CLOUDINARY IMAGE
// ==========================================

const deleteCloudinaryImage = async (imageUrl) => {
  const publicId = getCloudinaryPublicId(imageUrl);

  if (!publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image"
    });

    console.log("Cloudinary image deleted:", publicId);

  } catch (error) {
    console.error(
      "Cloudinary Image Delete Error:",
      error.message
    );
  }
};

// ==========================================
// HELPER: FIND APPROVED COORDINATOR
// ==========================================

const findApprovedCoordinator = async (email) => {
  if (!email || typeof email !== "string") {
    return null;
  }

  return Coordinator.findOne({
    email: email.trim().toLowerCase(),
    approvalStatus: "Approved"
  });
};

// ==========================================
// 1. CREATE EVENT
// POST /api/events
// ==========================================

router.post("/", upload.single("image"), async (req, res) => {
  let uploadedImageUrl = null;

  try {
    const {
      title,
      description,
      category,
      date,
      venue,
      coordinatorEmail,
      foodIncluded
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !date ||
      !venue?.trim() ||
      !coordinatorEmail
    ) {
      return res.status(400).json({
        message: "Please fill all event fields"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload an event image"
      });
    }

    if (!["Technical", "Non-Technical"].includes(category)) {
      return res.status(400).json({
        message: "Invalid event category"
      });
    }

    const coordinator = await findApprovedCoordinator(
      coordinatorEmail
    );

    if (!coordinator) {
      return res.status(403).json({
        message: "Only approved coordinators can submit events"
      });
    }

    uploadedImageUrl = req.file.path;

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      date,
      venue: venue.trim(),
      foodIncluded: foodIncluded === "true",
      image: req.file.path,
      college: coordinator.college,
      coordinatorEmail: coordinator.email,
      approvalStatus: "Pending"
    });

    res.status(201).json({
      message: "Event submitted successfully. Waiting for Admin approval.",
      event
    });

  } catch (error) {
    console.error("Create Event Error:", error);

    if (uploadedImageUrl) {
      await deleteCloudinaryImage(uploadedImageUrl);
    }

    res.status(500).json({
      message: error.message || "Event submission failed"
    });
  }
});

// ==========================================
// 2. GET ALL EVENTS FOR ADMIN
// GET /api/events/admin
// ==========================================

router.get("/admin", async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ createdAt: -1 });

    res.status(200).json(events);

  } catch (error) {
    console.error("Admin Events Error:", error);

    res.status(500).json({
      message: "Unable to fetch event requests"
    });
  }
});

// ==========================================
// 3. GET APPROVED EVENTS FOR STUDENTS
// GET /api/events/approved
// ==========================================

router.get("/approved", async (req, res) => {
  try {
    const events = await Event.find({
      approvalStatus: "Approved"
    }).sort({ date: 1 });

    res.status(200).json(events);

  } catch (error) {
    console.error("Approved Events Error:", error);

    res.status(500).json({
      message: "Unable to fetch approved events"
    });
  }
});

// ==========================================
// 4. GET COORDINATOR'S EVENTS
// GET /api/events/mine/:email
// ==========================================

router.get("/mine/:email", async (req, res) => {
  try {
    const email = req.params.email.trim().toLowerCase();

    const events = await Event.find({
      coordinatorEmail: email
    }).sort({ createdAt: -1 });

    res.status(200).json(events);

  } catch (error) {
    console.error("Coordinator Events Error:", error);

    res.status(500).json({
      message: "Unable to fetch your events"
    });
  }
});

// ==========================================
// 5. EDIT EVENT
// PUT /api/events/:id
// ==========================================

router.put("/:id", upload.single("image"), async (req, res) => {
  let uploadedImageUrl = null;

  try {
    const {
      title,
      description,
      category,
      date,
      venue,
      coordinatorEmail,
      foodIncluded
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !date ||
      !venue?.trim() ||
      !coordinatorEmail
    ) {
      return res.status(400).json({
        message: "Please fill all event fields"
      });
    }

    if (!["Technical", "Non-Technical"].includes(category)) {
      return res.status(400).json({
        message: "Invalid event category"
      });
    }

    const coordinator = await findApprovedCoordinator(
      coordinatorEmail
    );

    if (!coordinator) {
      return res.status(403).json({
        message: "Approved coordinator account not found"
      });
    }

    const event = await Event.findOne({
      _id: req.params.id,
      coordinatorEmail: coordinator.email
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found or you cannot edit this event"
      });
    }

    const oldImage = event.image;

    event.title = title.trim();
    event.description = description.trim();
    event.category = category;
    event.date = date;
    event.venue = venue.trim();
    event.foodIncluded = foodIncluded === "true";

    // Replace image only when a new image is uploaded.
    if (req.file) {
      uploadedImageUrl = req.file.path;
      event.image = req.file.path;
    }

    // Edited event must be reviewed again.
    event.approvalStatus = "Pending";

    await event.save();

    // Delete old Cloudinary image after database save succeeds.
    if (req.file && oldImage) {
      await deleteCloudinaryImage(oldImage);
    }

    res.status(200).json({
      message: "Event updated successfully. Waiting for Admin approval.",
      event
    });

  } catch (error) {
    console.error("Edit Event Error:", error);

    if (uploadedImageUrl) {
      await deleteCloudinaryImage(uploadedImageUrl);
    }

    res.status(500).json({
      message: error.message || "Unable to update event"
    });
  }
});

// ==========================================
// 6. DELETE EVENT
// DELETE /api/events/:id
// ==========================================

router.delete("/:id", async (req, res) => {
  try {
    const { coordinatorEmail } = req.body;

    if (!coordinatorEmail) {
      return res.status(400).json({
        message: "Coordinator email is required"
      });
    }

    const coordinator = await findApprovedCoordinator(
      coordinatorEmail
    );

    if (!coordinator) {
      return res.status(403).json({
        message: "Approved coordinator account not found"
      });
    }

    const event = await Event.findOne({
      _id: req.params.id,
      coordinatorEmail: coordinator.email
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found or you cannot delete this event"
      });
    }

    // Protect existing student registrations.
    const registrationCount =
      await EventRegistration.countDocuments({
        eventId: event._id
      });

    if (registrationCount > 0) {
      return res.status(400).json({
        message:
          `This event has ${registrationCount} student registration(s). ` +
          "It cannot be deleted."
      });
    }

    const oldImage = event.image;

    await Event.findByIdAndDelete(event._id);

    await deleteCloudinaryImage(oldImage);

    res.status(200).json({
      message: "Event deleted successfully"
    });

  } catch (error) {
    console.error("Delete Event Error:", error);

    res.status(500).json({
      message: "Unable to delete event"
    });
  }
});

// ==========================================
// 7. APPROVE EVENT
// PUT /api/events/:id/approve
// ==========================================

router.put("/:id/approve", async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: "Approved"
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    res.status(200).json({
      message: "Event approved successfully. It is now available to students.",
      event
    });

  } catch (error) {
    console.error("Approve Event Error:", error);

    res.status(500).json({
      message: "Unable to approve event"
    });
  }
});

// ==========================================
// 8. REJECT EVENT
// PUT /api/events/:id/reject
// ==========================================

router.put("/:id/reject", async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: "Rejected"
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    res.status(200).json({
      message: "Event rejected successfully.",
      event
    });

  } catch (error) {
    console.error("Reject Event Error:", error);

    res.status(500).json({
      message: "Unable to reject event"
    });
  }
});

// ==========================================
// MULTER ERROR HANDLER
// ==========================================

router.use(async (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "Image size must be 5 MB or less."
      });
    }

    return res.status(400).json({
      message: error.message
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message
    });
  }

  next();
});

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
