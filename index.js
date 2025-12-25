const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require('cors');
const docxConverter = require("docx-pdf");

const app = express();
app.use(cors());

// ---------------- MULTER STORAGE ----------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads");
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});

// ✅ upload MUST be defined BEFORE app.post
const upload = multer({ storage });

// ---------------- ROUTE ----------------
app.post("/file", upload.single("file"), (req, resp) => {
  if (!req.file) {
    return resp.status(400).send("No file uploaded.");
  }

  const outputpath = path.join(
    __dirname,
    "files",
    `${req.file.originalname}.pdf`
  );

  try {
    docxConverter(req.file.path, outputpath, (err) => {
      if (err) {
        console.error(err);
        return resp.status(500).send("Conversion failed.");
      }

      resp.download(outputpath, () => {
        console.log("File downloaded successfully");
      });
    });
  } catch (error) {
    console.error(error);
    resp.status(500).send("Internal Server error.");
  }
});

// ---------------- SERVER ----------------
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
