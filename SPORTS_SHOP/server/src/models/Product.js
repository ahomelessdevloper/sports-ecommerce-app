const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 1
    },
    mrp: {
      type: Number,
      required: true,
      min: 1
    },
    rating: {
      type: Number,
      default: 4.2,
      min: 1,
      max: 5
    },
    image: {
      type: String,
      required: true,
      trim: true
    },
    stock: {
      type: Number,
      default: 10,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
