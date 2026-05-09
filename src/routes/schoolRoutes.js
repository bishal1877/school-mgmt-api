const express = require("express");
const router = express.Router();
const { addSchool, listSchools } = require("../controllers/schoolController");
const { addSchoolValidation, listSchoolsValidation } = require("../middleware/validators");

// POST /addSchool
router.post("/addSchool", addSchoolValidation, addSchool);

// GET /listSchools?latitude=XX&longitude=YY
router.get("/listSchools", listSchoolsValidation, listSchools);

module.exports = router;
