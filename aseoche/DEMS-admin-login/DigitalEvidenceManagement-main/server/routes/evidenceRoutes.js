
const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");

// All evidence operations require an authenticated administrator.
router.use(requireAuth);

const {
    createEvidence,
    getAllEvidence,
    getEvidenceById,
    updateEvidence,
    deleteEvidence
} = require("../controllers/evidenceController");

// CREATE
router.post("/", createEvidence);

// READ ALL
router.get("/", getAllEvidence);

// READ ONE
router.get("/:id", getEvidenceById);

// UPDATE
router.put("/:id", updateEvidence);

// DELETE
router.delete("/:id", deleteEvidence);

module.exports = router;
