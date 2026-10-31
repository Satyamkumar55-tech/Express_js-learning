const express = require("express");

const { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");

const authMiddleware = require("../middleware/authMiddleware");


const router = express.Router();

// GET /students
router.get("/" ,getStudents);

// GET one student
router.get("/:id", getStudentById);

// CREATE student
router.post("/", authMiddleware, createStudent);

// UPDATE student
router.put("/:id",authMiddleware, updateStudent);

// DELETE student
router.delete("/:id",authMiddleware, deleteStudent);

module.exports = router;
