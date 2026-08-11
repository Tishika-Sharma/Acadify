/**
 * Acadify Standalone Backend Server (Node.js / Express)
 * Use this server if you wish to host your API endpoints on a separate server (e.g. Render / Railway / Heroku)
 * while keeping your Next.js Frontend on Vercel.
 */

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
require("dotenv").config({ path: ".env.local" });

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup for frontend domain
const allowedOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());

// Connect to MongoDB Atlas
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI environment variable is missing!");
} else {
  mongoose.connect(MONGODB_URI).then(() => {
    console.log("✅ Connected to MongoDB Atlas");
  }).catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });
}

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Acadify Standalone API Server Running" });
});

app.listen(PORT, () => {
  console.log(`🚀 Acadify Standalone Backend API listening on port ${PORT}`);
  console.log(`🔒 Allowed CORS Origin: ${allowedOrigin}`);
});
