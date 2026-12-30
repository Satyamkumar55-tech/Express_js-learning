const express = require("express");

const fs = require("fs");

const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");

const adminMiddleware = require("../middleware/adminMiddleware");

const uploadMiddleware = require("../middleware/uploadMiddleware");

const Student = require("../models/Student");

const router = express.Router();

// GET /students
router.get("/", getStudents);

// GET one student
router.get("/:id", getStudentById);

// CREATE student
router.post("/", authMiddleware, adminMiddleware, createStudent);

router.post(
  "/:id/upload",
  uploadMiddleware.single("profileImage"),
  async (req, res, next) => {
    if (req.file === undefined) {
      return res.status(400).json({ message: "Attach a file!" });
    }

    try {
      // 1. Fetch the student (throws CastError if req.params.id is invalid, e.g., "abc")
      const student = await Student.findById(req.params.id);

      // 2. If student doesn't exist, delete the newly uploaded temp file and return 404
      if (!student) {
        await fs.promises.unlink(req.file.path);
        return res.status(404).json({ message: "student not found" });
      }

      // 3. Delete the OLD profile image only if one exists
      if (student.profileImage) {
        try {
          await fs.promises.unlink(`uploads/${student.profileImage}`);
        } catch (oldFileErr) {
          if (oldFileErr.code !== "ENOENT") throw oldFileErr;
        }
      }

    } catch (err) {
      // Clean up the newly uploaded temp file if any error occurred (like CastError)
      if (req.file) {
        try {
          await fs.promises.unlink(req.file.path);
        } catch (unlinkErr) {
          if (unlinkErr.code !== "ENOENT") {
            console.error("Failed to delete temp file:", unlinkErr);
          }
        }
      }

      // Pass the error (e.g., CastError) to your Express error middleware
      next(err);
    }
  }
);


// UPDATE student
router.put("/:id", authMiddleware, adminMiddleware, updateStudent);

// DELETE student
router.delete("/:id", authMiddleware, adminMiddleware, deleteStudent);

module.exports = router;
