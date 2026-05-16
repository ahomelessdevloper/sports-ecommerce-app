const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const Order = require("../models/Order");
const Product = require("../models/Product");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

function createAdminToken(admin) {
  return jwt.sign(
    { id: admin._id, email: admin.email, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function cleanProductBody(body) {
  return {
    name: String(body.name || "").trim(),
    category: String(body.category || "").trim(),
    description: String(body.description || "").trim(),
    price: Number(body.price),
    mrp: Number(body.mrp),
    rating: Number(body.rating || 4.2),
    image: String(body.image || "").trim(),
    stock: Number(body.stock || 0),
    isActive: body.isActive !== false
  };
}

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      return res.status(401).json({ message: "Invalid admin login" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid admin login" });
    }

    return res.json({
      token: createAdminToken(admin),
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Admin login failed" });
  }
});

router.get("/orders", adminAuth, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  return res.json({ orders });
});

router.patch("/orders/:id/status", adminAuth, async (req, res) => {
  const allowedStatuses = ["Placed", "Packed", "Shipped", "Delivered", "Cancelled"];
  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid order status" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  return res.json({ message: "Order status updated", order });
});

router.get("/products", adminAuth, async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  return res.json({ products });
});

router.post("/products", adminAuth, async (req, res) => {
  try {
    const productData = cleanProductBody(req.body);

    if (!productData.name || !productData.category || !productData.description || !productData.image) {
      return res.status(400).json({ message: "Name, category, description and image are required" });
    }

    if (productData.price <= 0 || productData.mrp <= 0) {
      return res.status(400).json({ message: "Price and MRP must be greater than 0" });
    }

    if (productData.price > productData.mrp) {
      return res.status(400).json({ message: "Discount price cannot be greater than MRP" });
    }

    const product = await Product.create(productData);
    return res.status(201).json({ message: "Product added", product });
  } catch (error) {
    return res.status(500).json({ message: "Product add failed" });
  }
});

router.patch("/products/:id", adminAuth, async (req, res) => {
  try {
    const productData = cleanProductBody(req.body);
    const product = await Product.findByIdAndUpdate(req.params.id, productData, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.json({ message: "Product updated", product });
  } catch (error) {
    return res.status(500).json({ message: "Product update failed" });
  }
});

router.delete("/products/:id", adminAuth, async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  return res.json({ message: "Product removed", product });
});

module.exports = router;
