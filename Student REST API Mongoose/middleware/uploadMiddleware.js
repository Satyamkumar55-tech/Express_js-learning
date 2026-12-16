const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // yahan batao file kahan jayegi: cb(null, "uploads/")
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // yahan batao file ka naam kya hoga: cb(null, "naam.jpg")
    cb(null, `${req.params.id}.jpg`);
  },
});


const upload = multer({ storage: storage });

module.exports = upload;