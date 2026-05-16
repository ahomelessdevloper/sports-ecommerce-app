const express = require("express");
const Order = require("../models/Order");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

function calculateOrder(items) {
  const subtotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal - total;

  return { subtotal, discount, total };
}

router.post("/", auth, async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart items required" });
    }

    const cleanItems = items.map((item) => ({
      productId: String(item.id || item._id || item.productId),
      name: String(item.name),
      price: Number(item.price),
      mrp: Number(item.mrp),
      quantity: Number(item.quantity),
      image: String(item.image || "")
    }));

    const hasInvalidItem = cleanItems.some((item) =>
      !item.productId || item.productId === "undefined" || !item.name || item.price <= 0 || item.mrp <= 0 || item.quantity <= 0
    );

    if (hasInvalidItem) {
      return res.status(400).json({ message: "Invalid cart item found" });
    }

    const user = await User.findById(req.user.id).select("name email phone");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const totals = calculateOrder(cleanItems);
    const order = await Order.create({
      user: req.user.id,
      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone
      },
      items: cleanItems,
      ...totals
    });

    return res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    return res.status(500).json({ message: "Order failed" });
  }
});

router.get("/my-orders", auth, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  return res.json({ orders });
});

module.exports = router;
