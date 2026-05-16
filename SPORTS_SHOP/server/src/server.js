require("dotenv").config();

const path = require("path");
const cors = require("cors");
const express = require("express");
const connectDB = require("./config/db");
const seedDefaults = require("./scripts/seedDefaults");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const productRoutes = require("./routes/productRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Nirav Sports API running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);

app.use(express.static(path.join(__dirname, "../../client")));

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "../../client/admin.html"));
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../../client/index.html"));
});

connectDB()
  .then(seedDefaults)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Server start failed:", error.message);
    process.exit(1);
  });
