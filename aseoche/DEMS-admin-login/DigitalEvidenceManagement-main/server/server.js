const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const evidenceRoutes = require("./routes/evidenceRoutes");
const authRoutes = require("./routes/authRoutes");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Digital Evidence Management System API is running!");
});

app.use("/api/auth", authRoutes);
app.use("/api/evidence", evidenceRoutes);

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error("MongoDB connection failed: MONGO_URI is missing from server/.env");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Successfully connected to MongoDB!");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Admin login is enabled. Evidence API routes are protected.");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
