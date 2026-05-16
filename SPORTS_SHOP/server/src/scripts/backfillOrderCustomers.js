require("dotenv").config();

const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");

async function backfillOrderCustomers() {
  await mongoose.connect(process.env.MONGODB_URI);

  const orders = await Order.find({
    $or: [
      { customer: { $exists: false } },
      { "customer.phone": { $exists: false } }
    ]
  });

  let updatedCount = 0;

  for (const order of orders) {
    const user = await User.findById(order.user).select("name email phone");

    if (!user) {
      continue;
    }

    order.customer = {
      name: user.name,
      email: user.email,
      phone: user.phone
    };

    await order.save();
    updatedCount += 1;
  }

  console.log(`Backfilled ${updatedCount} orders`);
  await mongoose.disconnect();
}

backfillOrderCustomers().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
