const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Product = require("../models/Product");

const defaultProducts = [
  {
    name: "MRF Genius Cricket Bat",
    category: "Cricket",
    description: "Lightweight bat with strong grip for daily practice.",
    price: 1499,
    mrp: 1999,
    rating: 4.4,
    image: "assets/cricket-bat.jpg",
    stock: 12
  },
  {
    name: "Training Football Size 5",
    category: "Football",
    description: "Durable football for ground practice and matches.",
    price: 799,
    mrp: 1199,
    rating: 4.2,
    image: "assets/football.jpg",
    stock: 20
  },
  {
    name: "Road Runner Sports Shoes",
    category: "Running",
    description: "Comfortable cushioned shoes for running and workouts.",
    price: 2199,
    mrp: 2999,
    rating: 4.5,
    image: "assets/running-shoes.jpg",
    stock: 8
  },
  {
    name: "Adjustable Dumbbell Set",
    category: "Fitness",
    description: "Compact dumbbell set for home strength training.",
    price: 999,
    mrp: 1499,
    rating: 4.1,
    image: "assets/dumbbell-set.jpg",
    stock: 15
  },
  {
    name: "Cricket Leather Ball Pack",
    category: "Cricket",
    description: "Pack of two red leather balls with clean finish.",
    price: 599,
    mrp: 899,
    rating: 4.3,
    image: "assets/cricket-ball.jpg",
    stock: 25
  },
  {
    name: "Goalkeeper Gloves",
    category: "Football",
    description: "Padded gloves with strong grip for goalkeeping.",
    price: 699,
    mrp: 999,
    rating: 4.0,
    image: "assets/goalkeeper-gloves.jpg",
    stock: 18
  }
];

async function seedDefaults() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@niravsports.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existingAdmin = await Admin.findOne({ email: adminEmail.toLowerCase() });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await Admin.create({
      name: "Shopkeeper",
      email: adminEmail,
      password: hashedPassword
    });
    console.log(`Default admin created: ${adminEmail}`);
  }

  const productCount = await Product.countDocuments();

  if (productCount === 0) {
    await Product.insertMany(defaultProducts);
    console.log("Default products added");
  }
}

module.exports = seedDefaults;
