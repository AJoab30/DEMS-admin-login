
const mongoose = require("mongoose");

const evidenceSchema = new mongoose.Schema(
    {
        caseNumber: {
            type: String,
            required: true,
            trim: true
        },

        evidenceTag: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        evidenceName: {
            type: String,
            required: true,
            trim: true
        },

        evidenceType: {
            type: String,
            required: true,
            enum: [
                "Storage Device",
                "Computer",
                "Mobile Device",
                "Digital File",
                "Network Evidence",
                "Other"
            ]
        },

        description: {
            type: String,
            required: true
        },

        collectedBy: {
            type: String,
            required: true
        },

        collectionDate: {
            type: Date,
            required: true
        },

        storageLocation: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: [
                "Collected",
                "Under Examination",
                "Analyzed",
                "Archived"
            ],
            default: "Collected"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Evidence", evidenceSchema);

