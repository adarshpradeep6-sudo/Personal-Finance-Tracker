// FINAL CLEAN server.js

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// CONNECT TO LOCAL MONGO (Compass)
const MONGO_URI = "mongodb://127.0.0.1:27017/finance_app";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ Connected to local MongoDB"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// SCHEMA
const transactionSchema = new mongoose.Schema(
  {
    user: { type: String, default: "Adarsh" },
    date: String,
    type: String,
    category: String,
    description: String,
    amount: Number
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema, "transactions");

// ROUTES
app.get("/api", (req, res) => {
  res.json({ message: "Backend running 👍" });
});

app.get("/api/transactions", async (req, res) => {
  const all = await Transaction.find().sort({ createdAt: -1 });
  res.json(all);
});

app.post("/api/transactions", async (req, res) => {
  console.log("🔥 POST received:", req.body);

  try {
    const saved = await Transaction.create(req.body);
    console.log("   ✔ Saved:", saved._id);
    res.status(201).json(saved);
  } catch (err) {
    console.error("Save error:", err);
    res.status(500).json({ error: "Failed to save" });
  }
});

// START SERVER
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
