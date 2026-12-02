
const Evidence = require("../models/Evidence");

// CREATE - Add new evidence
const createEvidence = async (req, res) => {
    try {
        const evidence = new Evidence(req.body);

        const savedEvidence = await evidence.save();

        res.status(201).json({
            message: "Evidence added successfully!",
            data: savedEvidence
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to add evidence",
            error: error.message
        });
    }
};

// READ - Get all evidence
const getAllEvidence = async (req, res) => {
    try {
        const evidence = await Evidence.find().sort({ createdAt: -1 });

        res.status(200).json({
            count: evidence.length,
            data: evidence
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve evidence",
            error: error.message
        });
    }
};

// READ - Get one evidence record
const getEvidenceById = async (req, res) => {
    try {
        const evidence = await Evidence.findById(req.params.id);

        if (!evidence) {
            return res.status(404).json({
                message: "Evidence record not found"
            });
        }

        res.status(200).json(evidence);
    } catch (error) {
        res.status(400).json({
            message: "Invalid evidence ID",
            error: error.message
        });
    }
};

// UPDATE - Modify evidence
const updateEvidence = async (req, res) => {
    try {
        const evidence = await Evidence.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!evidence) {
            return res.status(404).json({
                message: "Evidence record not found"
            });
        }

        res.status(200).json({
            message: "Evidence updated successfully!",
            data: evidence
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to update evidence",
            error: error.message
        });
    }
};

// DELETE - Remove evidence
const deleteEvidence = async (req, res) => {
    try {
        const evidence = await Evidence.findByIdAndDelete(req.params.id);

        if (!evidence) {
            return res.status(404).json({
                message: "Evidence record not found"
            });
        }

        res.status(200).json({
            message: "Evidence deleted successfully!"
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete evidence",
            error: error.message
        });
    }
};

module.exports = {
    createEvidence,
    getAllEvidence,
    getEvidenceById,
    updateEvidence,
    deleteEvidence
};
