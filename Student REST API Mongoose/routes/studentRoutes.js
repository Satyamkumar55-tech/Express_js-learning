const express = require("express");

const { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");

const adminMiddleware = require("../middleware/adminMiddleware");

const uploadMiddleware = require("../middleware/uploadMiddleware");

const router = express.Router();

// GET /students
router.get("/" ,getStudents);

// GET one student
router.get("/:id", getStudentById);

// CREATE student
router.post("/", authMiddleware,adminMiddleware, createStudent);

router.post("/:id/upload", uploadMiddleware.single("profileImage"), (req, res) => {
  if (req.file === undefined) {
    return res.status(400).json({ message: "Attach a file!" });
  }
  res.json({ message: "uploaded", file: req.file });
});

// UPDATE student
router.put("/:id",authMiddleware,adminMiddleware, updateStudent);

// DELETE student
router.delete("/:id",authMiddleware,adminMiddleware, deleteStudent);

router.post("/:id/upload", uploadMiddleware.single("profileImage"), (req, res) => {
  res.json({ message: "uploaded", file:req.file });
});

module.exports = router;
