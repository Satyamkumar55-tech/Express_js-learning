const multer = require("multer");

const allowedtypeoffiles = ["image/jpeg", "image/png", "image/webp"];

const extensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // yahan batao file kahan jayegi: cb(null, "uploads/")
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // yahan batao file ka naam kya hoga: cb(null, "naam.jpg")
    cb(null, `${req.params.id}${extensions[file.mimetype]}`);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    // allowed types ki list mein file.mimetype hai?
    //   haan  → cb(null, true)     // file lo
    //   nahi  → cb(new Error("..."))  // file mat lo, error do
    if (!allowedtypeoffiles.includes(file.mimetype)) {
      return cb(
        new Error(
          `${file.mimetype} type of file is not allowed the type of file must be from ${allowedtypeoffiles}`,
        ),
      );
    } else {
      return cb(null, true);
    }
  },
  limits: { fileSize: 5*1024*1024 },
});

module.exports = upload;
