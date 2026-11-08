const express = require("express");

const { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");

const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// GET /students
router.get("/" ,getStudents);

// GET one student
router.get("/:id", getStudentById);

// CREATE student
router.post("/", authMiddleware,adminMiddleware, createStudent);

// UPDATE student
router.put("/:id",authMiddleware,adminMiddleware, updateStudent);

// DELETE student
router.delete("/:id",authMiddleware,adminMiddleware, deleteStudent);

module.exports = router;
