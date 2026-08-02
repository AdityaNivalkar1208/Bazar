# Bazar 🛒

Bazar is a full-stack e-commerce web application with separate **Admin** and **User** interfaces, backed by a Node.js/Express REST API and MongoDB (with GridFS for file/image storage).

## ✨ Features

- **User side**
  - Browse products, add to cart, and place orders
  - User authentication (login/signup) with JWT
  - Profile management
- **Admin side**
  - Manage products (add/update/delete)
  - Manage and track orders
  - Admin-only authentication and protected routes
- **Backend**
  - RESTful API built with Express
  - MongoDB with Mongoose models for Admin, User, Product, Cart, and Order
  - GridFS for storing and serving images/files
  - Middleware-based route protection for both Auth and Admin roles

## 🛠️ Tech Stack

| Layer      | Technology                     |
|------------|---------------------------------|
| Frontend   | HTML, CSS, JavaScript (separate Admin & User panels) |
| Backend    | Node.js, Express.js             |
| Database   | MongoDB, Mongoose               |
| File Storage | GridFS                        |
| Auth       | JWT-based authentication        |

## 📁 Project Structure

```
Bazar/
├── Admin/                  # Admin panel frontend
│   ├── icon1.png
│   └── index.html
├── User/                   # User-facing frontend
│   ├── api.js
│   ├── icon1.png
│   └── index.html
└── backend/
    ├── config/
    │   ├── db.js            # MongoDB connection setup
    │   └── gridfs.js        # GridFS configuration for file storage
    ├── middleware/
    │   ├── adminMiddleware.js
    │   └── authMiddleware.js
    ├── models/
    │   ├── Admin.js
    │   ├── Cart.js
    │   ├── Order.js
    │   ├── Product.js
    │   └── User.js
    ├── routes/
    │   ├── admin.js
    │   ├── auth.js
    │   ├── cart.js
    │   ├── orders.js
    │   ├── products.js
    │   └── profile.js
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    └── server.js
```

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/AdityaNivalkar1208/Bazar.git
   cd Bazar
   ```

2. Install backend dependencies
   ```bash
   cd backend
   npm install
   ```

3. Create a `.env` file inside the `backend` folder with the following variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   ```

4. Start the backend server
   ```bash
   npm start
   ```
   The server should now be running at `http://localhost:5000` (or the port you configured).

5. Open the frontend
   - For the **User** interface, open `User/index.html` in your browser.
   - For the **Admin** interface, open `Admin/index.html` in your browser.

## 🔌 API Routes Overview

| Route            | Description                          |
|-------------------|---------------------------------------|
| `/api/auth`       | User registration and login           |
| `/api/admin`      | Admin authentication and management   |
| `/api/products`   | Create, read, update, delete products |
| `/api/cart`       | Manage user cart                      |
| `/api/orders`     | Place and track orders                |
| `/api/profile`    | View and update user profile          |

> Update this table with exact endpoints once route files are finalized (e.g. `GET /api/products`, `POST /api/orders`, etc.).

## 🔐 Authentication

- `authMiddleware.js` protects routes that require a logged-in **user**.
- `adminMiddleware.js` protects routes that require an authenticated **admin**.
- Tokens are issued via JWT on successful login and must be sent in the `Authorization` header for protected routes.

## 🖼️ File Storage

Product images and other uploaded files are stored using **GridFS**, configured in `backend/config/gridfs.js`, allowing large files to be stored directly in MongoDB.

## 🚀 Future Improvements

- Add payment gateway integration
- Add order status tracking/notifications
- Migrate frontend to a framework (React/Vue) for better scalability
- Add unit and integration tests

## 📄 License

This project currently has no license specified. Add one (e.g. MIT) if you plan to open-source it.

## 👤 Author

**Aditya Nivalkar**
GitHub: [@AdityaNivalkar1208](https://github.com/AdityaNivalkar1208)
