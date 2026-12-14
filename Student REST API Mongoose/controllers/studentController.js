const Student = require("../models/Student");

// GET /students
const getStudents = async (req, res) => {
  // 1. Read page and limit from req.query, as numbers, with defaults
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

  // 2. Validate: whole numbers, page >= 1, limit >= 1, cap the limit
  if (!(Number.isInteger(page) && page >= 1)) {
    return res.status(400).json({
      message: "Invalid page number",
    });
  }

  if (!(Number.isInteger(limit) && limit >= 1)) {
    return res.status(400).json({
      message: "Invalid limit",
    });
  }

  if (limit > 100) {
    return res.status(400).json({
      message: "Limit must be less than or equal to 100",
    });
  }

  const courseFilter = req.query.course;

  const filter = {};
  if (courseFilter !== undefined) {
    if (typeof courseFilter !== "string") {
      return res.status(400).json({
        message: "course must be a string!",
      });
    }

    if (courseFilter.trim() === "") {
      return res.status(400).json({ message: "course cannot be blank" });
    }

    filter.course = courseFilter.trim();
  }

  const ageFilter = req.query.age;
  if (ageFilter !== undefined) {
    if (typeof ageFilter !== "string") {
      return res.status(400).json({
        message: "must be a string",
      });
    }
    if (ageFilter.trim() === "") {
      return res.status(400).json({
        message: "age cannot be blank",
      });
    }
    const ageNumber = Number(ageFilter.trim());
    if (!Number.isInteger(ageNumber)) {
      return res.status(400).json({
        message: "age must be a number",
      });
    }

    if (!(0 <= ageNumber && ageNumber <= 100)) {
      return res
        .status(400)
        .json({ message: "Age must be a whole number between 0 and 100" });
    }

    filter.age = ageNumber;
  }

  const allowed = ["page", "limit", "course", "age", "sortBy", "order"];

  const allowedSortFields = ["name", "age", "course", "marks"];

  const order = req.query.order;
  let direction = 1;
  if (order !== undefined) {
    if (typeof order !== "string") {
      return res.status(400).json({
        message: "order must be a string",
      });
    }
    if (order === "") {
      return res.status(400).json({
        message: "order cannot be blank",
      });
    }
    if (order != "asc" && order != "desc") {
      return res.status(400).json({
        message: "order must be asc or desc",
      });
    }
  }
  const sortBy = req.query.sortBy;
  if ((order == "asc" || order == "desc") && sortBy === undefined) {
    return res.status(400).json({
      message: "sortBy must be provided",
    });
  }
  direction = order === "desc" ? -1 : 1;
  let sortObject = { _id: 1 }; // default
  if (sortBy !== undefined) {
    // yahan validate karo (allowedSortFields se), phir:
    if (typeof sortBy !== "string") {
      return res.status(400).json({
        message: "sortBy must be a string",
      });
    }
    const sortField = sortBy.trim();
    if (sortField === "") {
      return res.status(400).json({
        message: "sortBy cannot be blank",
      });
    }
    if (!allowedSortFields.includes(sortField)) {
      return res.status(400).json({
        message: `${sortField} must be from ${allowedSortFields.join(", ")}`,
      });
    }
    sortObject = { [sortField]: direction, _id: 1 };
  }

  for (const key of Object.keys(req.query)) {
    // yahan key ek-ek karke aati hai: pehle "page", phir "couse"
    if (!allowed.includes(key)) {
      return res.status(400).json({
        message: `${key} is not a valid filter, use ${allowed.join(", ")}`,
      });
    }
  }

  // 3. Count the total number of students
  const totalStudents = await Student.countDocuments(filter);

  // 4. Work out totalPages, and decide what to do if page is too high
  const totalPages = Math.ceil(totalStudents / limit);

  if (page > totalPages && totalPages > 0) {
    return res.status(400).json({
      message: `Page ${page} does not exist. There are ${totalPages} pages.`,
    });
  }

  const students = await Student.find(filter)
    .sort(sortObject)
    .skip((page - 1) * limit)
    .limit(limit);

  // 5. Send { students, currentPage, totalPages, totalStudents }
  res.json({
    students: students,
    currentPage: page,
    totalPages: totalPages,
    totalStudents: totalStudents,
  });
};

// GET /students/:id
const getStudentById = async (req, res) => {
  const id = req.params.id;

  const student = await Student.findById(id);

  if (!student) {
    return res.status(404).json({
      message: "Student not found",
    });
  }

  res.json(student);
};

// POST /students
const createStudent = async (req, res) => {
  if (req.body === undefined) {
    return res.status(400).json({
      message: "Request body is required",
    });
  }

  let { name, age, course, marks } = req.body;

  if (!name || age === undefined || !course || marks === undefined) {
    return res.status(400).json({
      message: "Name, age, course and marks are required",
    });
  }

  if (typeof name !== "string") {
    return res.status(400).json({ message: "Name must be a string" });
  } // type check

  if (name.trim() === "") {
    return res.status(400).json({ message: "Name cannot be blank" });
  } // blank ya sirf spaces

  if (!Number.isInteger(age)) {
    return res.status(400).json({ message: "Age must be a whole number" });
  }

  if (!(0 <= age && age <= 100)) {
    return res
      .status(400)
      .json({ message: "Age must be a whole number between 0 and 100" });
  }

  if (typeof course !== "string") {
    return res.status(400).json({ message: "course must be a string" });
  } // type check

  if (course.trim() === "") {
    return res.status(400).json({ message: "course cannot be blank" });
  } // blank ya sirf spaces

  if (!Number.isInteger(marks)) {
    return res.status(400).json({ message: "marks must be a whole number" });
  }

  if (!(0 <= marks && marks <= 100)) {
    return res
      .status(400)
      .json({ message: "Marks must be a whole number between 0 and 100" });
  }

  name = name.trim();
  course = course.trim();

  const newStudent = {
    name,
    age,
    course,
    marks,
  };

  const student = await Student.create(newStudent);

  res.status(201).json({
    message: "Student created successfully",
    student,
  });
};

// PUT /students/:id
const updateStudent = async (req, res) => {
  const id = req.params.id;

  if (req.body === undefined) {
    return res.status(400).json({
      message: "Request body is required",
    });
  }

  const { name, age, course, marks } = req.body;

  const student = await Student.findByIdAndUpdate(
    id,
    { name, age, course, marks },
    { new: true, runValidators: true },
  );

  if (!student) {
    return res.status(404).json({
      message: "Student not found",
    });
  }

  res.json({
    message: "Student updated successfully",
  });
};

// DELETE /students/:id
const deleteStudent = async (req, res) => {
  const id = req.params.id;

  const student = await Student.findByIdAndDelete(id);

  if (!student) {
    return res.status(404).json({
      message: "Student not found",
    });
  }

  res.json({
    message: "Student deleted successfully",
  });
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
