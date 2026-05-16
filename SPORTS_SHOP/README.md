# Nirav Sports Shop

A full-stack sports shop web app built with vanilla HTML, CSS, JavaScript, Node.js, Express and MongoDB.

The project has two sides:

- A customer storefront where users can register, login, add products to cart and place orders.
- A separate admin panel where the shopkeeper can view orders, update order status and add new products.

I built this as a simple ecommerce-style project, keeping the frontend lightweight and the backend easy to understand.

## Features

### Customer Side

- Product listing loaded from MongoDB
- Search and category filters
- Add to cart
- Quantity increase/decrease
- Price, discount and total calculation
- User register/login with email and mobile number
- Place order after login
- My Orders section for customers

### Admin Side

- Separate admin login page
- Dashboard for shopkeeper
- View all customer orders
- See customer name, email and mobile number in orders
- Update order status
- Add new products with:
  - product name
  - category
  - description
  - discount price
  - MRP
  - rating
  - stock
  - image path or image URL
- Hide products from the storefront

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT
- Password hashing: bcryptjs

## Folder Structure

```text
SPORTS_SHOP/
  client/
    assets/
    index.html
    index.js
    style.css
    admin.html
    admin.js
    admin.css

  server/
    src/
      config/
      middleware/
      models/
      routes/
      scripts/
      server.js
    .env.example
    package.json
```

## Getting Started

### 1. Install Backend Dependencies

```bash
cd SPORTS_SHOP/server
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file inside `server/`.

You can copy from `.env.example`:

```bash
copy .env.example .env
```

Example:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nirav_sports_shop
JWT_SECRET=change_this_secret_key
ADMIN_EMAIL=admin@niravsports.com
ADMIN_PASSWORD=admin123
```

Use a stronger `JWT_SECRET` and admin password before deploying.

### 3. Start MongoDB

Make sure MongoDB is running locally, or replace `MONGODB_URI` with your MongoDB Atlas connection string.

### 4. Run the Project

```bash
npm run dev
```

Customer site:

```text
http://localhost:5000
```

Admin panel:

```text
http://localhost:5000/admin
```

Default admin login:

```text
Email: admin@niravsports.com
Password: admin123
```

The backend seeds the default admin and starter products automatically when the server starts.

## API Overview

### Auth

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

### Products

```text
GET /api/products
```

### Orders

```text
POST /api/orders
GET  /api/orders/my-orders
```

### Admin

```text
POST   /api/admin/login
GET    /api/admin/orders
PATCH  /api/admin/orders/:id/status
GET    /api/admin/products
POST   /api/admin/products
PATCH  /api/admin/products/:id
DELETE /api/admin/products/:id
```

## Notes

- Product images can be local paths such as `assets/football.jpg` or online image URLs.
- Orders store a customer snapshot, so each order keeps the customer's name, email and phone number.
- Hidden products are not shown on the customer storefront.
- The project currently uses simple browser `localStorage` for auth tokens.

## Future Improvements

- Image upload from admin panel
- Payment gateway integration
- Better admin analytics
- Product edit form in the admin UI
- User profile page
- Deployment setup
