
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Coordinator = require("../models/Coordinator");

const router = express.Router();

// ==========================================
// 1. COORDINATOR REGISTRATION
// ==========================================

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      address,
      college,
      department,
      designation
    } = req.body;

    // Validate required fields
    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !address ||
      !college ||
      !department ||
      !designation
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // Validate password
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters"
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate email
    const existingCoordinator = await Coordinator.findOne({
      email: normalizedEmail
    });

    if (existingCoordinator) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create coordinator
    const coordinator = await Coordinator.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      address: address.trim(),
      college,
      department: department.trim(),
      designation,
      approvalStatus: "Pending"
    });

    res.status(201).json({
      message: "Registration successful. Waiting for Admin approval.",

      coordinator: {
        id: coordinator._id,
        name: coordinator.name,
        email: coordinator.email,
        phone: coordinator.phone,
        address: coordinator.address,
        college: coordinator.college,
        department: coordinator.department,
        designation: coordinator.designation,
        approvalStatus: coordinator.approvalStatus
      }
    });

  } catch (error) {
    console.error("Coordinator Registration Error:", error);

    res.status(500).json({
      message: "Coordinator registration failed"
    });
  }
});


// ==========================================
// 2. COORDINATOR LOGIN
// ==========================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find coordinator in MongoDB
    const coordinator = await Coordinator.findOne({
      email: normalizedEmail
    });

    if (!coordinator) {
      return res.status(401).json({
        message: "Coordinator account not found"
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      coordinator.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid password"
      });
    }

    // Check admin approval
    if (coordinator.approvalStatus === "Pending") {
      return res.status(403).json({
        message: "Your registration is waiting for Admin approval."
      });
    }

    if (coordinator.approvalStatus === "Rejected") {
      return res.status(403).json({
        message: "Your registration has been rejected by Admin."
      });
    }

    if (coordinator.approvalStatus !== "Approved") {
      return res.status(403).json({
        message: "Your account is not approved."
      });
    }

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env file");
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: coordinator._id,
        email: coordinator.email,
        role: "coordinator"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.status(200).json({
      message: "Coordinator login successful",

      token,

      coordinator: {
        id: coordinator._id,
        name: coordinator.name,
        email: coordinator.email,
        phone: coordinator.phone,
        address: coordinator.address,
        college: coordinator.college,
        department: coordinator.department,
        designation: coordinator.designation,
        approvalStatus: coordinator.approvalStatus
      }
    });

  } catch (error) {
    console.error("Coordinator Login Error:", error);

    res.status(500).json({
      message: "Coordinator login failed"
    });
  }
});


// ==========================================
// 3. GET ALL COORDINATORS (ADMIN)
// ==========================================

router.get("/", async (req, res) => {
  try {
    const coordinators = await Coordinator.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(coordinators);

  } catch (error) {
    console.error("Fetch Coordinators Error:", error);

    res.status(500).json({
      message: "Unable to fetch coordinators"
    });
  }
});


// ==========================================
// 4. APPROVE COORDINATOR (ADMIN)
// ==========================================

router.put("/:id/approve", async (req, res) => {
  try {
    const coordinator = await Coordinator.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: "Approved"
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!coordinator) {
      return res.status(404).json({
        message: "Coordinator not found"
      });
    }

    res.status(200).json({
      message: "Coordinator approved successfully",
      coordinator
    });

  } catch (error) {
    console.error("Approve Coordinator Error:", error);

    res.status(500).json({
      message: "Unable to approve coordinator"
    });
  }
});


// ==========================================
// 5. REJECT COORDINATOR (ADMIN)
// ==========================================

router.put("/:id/reject", async (req, res) => {
  try {
    const coordinator = await Coordinator.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: "Rejected"
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!coordinator) {
      return res.status(404).json({
        message: "Coordinator not found"
      });
    }

    res.status(200).json({
      message: "Coordinator rejected successfully",
      coordinator
    });

  } catch (error) {
    console.error("Reject Coordinator Error:", error);

    res.status(500).json({
      message: "Unable to reject coordinator"
    });
  }
});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
