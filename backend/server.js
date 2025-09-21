const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");

// Middleware
app.use(express.json());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
const authRoutes = require("./routes/auth");
const sellerRoutes = require("./routes/seller");

app.use("/api/auth", authRoutes);
app.use("/api/seller", sellerRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
