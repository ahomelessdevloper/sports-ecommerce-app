# Server Notes

This folder contains the Node.js, Express and MongoDB backend for Nirav Sports Shop.

## Run Locally

```bash
npm install
copy .env.example .env
npm run dev
```

The server runs on:

```text
http://localhost:5000
```

Customer frontend:

```text
http://localhost:5000
```

Admin panel:

```text
http://localhost:5000/admin
```

## Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nirav_sports_shop
JWT_SECRET=change_this_secret_key
ADMIN_EMAIL=admin@niravsports.com
ADMIN_PASSWORD=admin123
```

## Main Collections

- `users`
- `admins`
- `products`
- `orders`

The server creates the default admin and starter products automatically on startup.
