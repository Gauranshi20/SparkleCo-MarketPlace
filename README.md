# ✨ SparkleCo – Home Services Marketplace

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22.x-339933?style=for-the-badge&logo=node.js&logoColor=white"/>
  <img src="https://img.shields.io/badge/Express.js-5.x-000000?style=for-the-badge&logo=express"/>
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white"/>
  <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white"/>
  <img src="https://img.shields.io/badge/JWT-Authentication-orange?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/Cloudinary-Image%20Storage-blue?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/Gemini-AI-4285F4?style=for-the-badge"/>
</p>

<p align="center">
A modern Full Stack Home Service Marketplace where customers can book trusted professionals and service providers can efficiently manage their business through dedicated dashboards.
</p>

---

# 🌟 Overview

SparkleCo is a **full-stack service marketplace** designed to connect customers with verified service providers for home services such as plumbing, cleaning, electrical work, painting, carpentry, and more.

The platform includes:

- 🔐 Secure Authentication
- 📅 Booking Management
- ⭐ Review & Rating System
- 📊 Analytics Dashboard
- 🖼️ Cloud Image Uploads
- 🤖 Gemini AI Integration
- 📱 Responsive Design

---

# 🚀 Features

## 👥 User Roles

### 🛍️ Customer

- ✅ Register & Login
- 🔍 Browse Services
- 📅 Book Services
- 📖 View Booking History
- ❌ Cancel Bookings
- 📞 Contact Service Provider
- ⭐ Leave Ratings & Reviews
- 👤 Manage Profile

---

### 🛠️ Service Provider

- ➕ Add Services
- ✏️ Edit Services
- 🗑 Delete Services
- 📷 Upload Service Images
- 📋 Manage Bookings
- 📍 Update Booking Status
- 📞 View Customer Details
- 📊 Dashboard Overview

---

### 👨‍💼 Admin

- 👥 Manage Users
- 🛠 Manage Services
- 📅 Monitor Bookings
- 📈 Analytics Dashboard
- 💰 Revenue Overview
- 📊 Monthly Booking Statistics
- 📂 Category-wise Analytics

---

# ⭐ Review & Rating System

✔ One Review per Booking

✔ 5-Star Rating

✔ Customer Feedback

✔ Helpful Votes

✔ Automatic Average Rating Calculation

✔ Provider Rating

✔ Service Rating

---

# 📍 Booking Workflow

```text
Browse Service
      │
      ▼
Book Service
      │
      ▼
Pending
      │
      ▼
Accepted
      │
      ▼
Provider On The Way
      │
      ▼
Service Started
      │
      ▼
Completed
      │
      ▼
⭐⭐⭐⭐⭐
Customer Leaves Review
```

---

# 🤖 AI Integration

Google Gemini AI has been integrated into the project.

### Current Usage

- AI-powered assistance
- Intelligent platform support

### Future Scope

- 💬 Chatbot
- 🎯 Personalized Recommendations
- 🔎 Smart Search
- 📝 AI Generated Service Descriptions

---

# 📸 Image Management

✔ Cloudinary Integration

✔ Secure Uploads

✔ Image Optimization

✔ Automatic Image Cleanup

---

# 🛠 Tech Stack

## 💻 Frontend

- HTML5
- CSS3
- Bootstrap 5
- EJS
- JavaScript

---

## ⚙ Backend

- Node.js
- Express.js

---

## 🗄 Database

- MongoDB
- Mongoose

---

## 🔐 Authentication

- JWT
- Cookie Parser
- bcryptjs

---

## ☁ Cloud

- Cloudinary

---

## 🤖 AI

- Google Gemini API

---

# 📂 Project Structure

```text
SparkleCo-MarketPlace
│
├── config/
├── controllers/
├── middlewares/
├── models/
├── public/
│   ├── css/
│   └── uploads/
├── routes/
├── views/
│   ├── auth/
│   ├── dashboard/
│   ├── services/
│   ├── bookings/
│   └── reviews/
│
├── server.js
├── package.json
└── README.md
```

---

# 🎯 Main Modules

| Module | Status |
|---------|--------|
| 🔐 Authentication | ✅ |
| 👤 User Management | ✅ |
| 🛠 Service CRUD | ✅ |
| 📅 Booking System | ✅ |
| 📷 Image Upload | ✅ |
| ⭐ Reviews | ✅ |
| 📊 Dashboard | ✅ |
| 📈 Analytics | ✅ |
| 🤖 Gemini AI | ✅ |
| 📱 Responsive Design | ✅ |

---

# 📊 Analytics Dashboard

The Admin Dashboard provides:

- 📈 Monthly Revenue
- 👥 Total Users
- 🛠 Total Services
- 📅 Total Bookings
- 📊 Monthly Bookings Chart
- 📂 Category Distribution
- ⭐ Review Statistics

---

# 📷 Screenshots

> *(Add screenshots after uploading your project images.)*

| Home | Dashboard |
|------|-----------|
| ![](screenshots/home.png) | ![](screenshots/dashboard.png) |

| Services | Booking |
|----------|---------|
| ![](screenshots/services.png) | ![](screenshots/booking.png) |

| Admin Dashboard | Reviews |
|----------------|----------|
| ![](screenshots/admin.png) | ![](screenshots/review.png) |

---

# ⚙ Installation

## 1️⃣ Clone Repository

```bash
git clone https://github.com/yourusername/SparkleCo-MarketPlace.git
```

---

## 2️⃣ Navigate to Project

```bash
cd SparkleCo-MarketPlace
```

---

## 3️⃣ Install Dependencies

```bash
npm install
```

---

## 4️⃣ Create .env

```env
PORT=3000

JWT_SECRET=your_secret_key

MONGO_URL=your_mongodb_url

CLOUDINARY_CLOUD_NAME=your_cloud_name

CLOUDINARY_API_KEY=your_api_key

CLOUDINARY_API_SECRET=your_api_secret
```

---

## 5️⃣ Start Server

```bash
npm start
```

---

## 6️⃣ Visit

```
http://localhost:3000
```

---

# 🎨 Highlights

✨ Clean UI

📱 Fully Responsive

🔐 Secure Authentication

📷 Cloudinary Integration

🤖 Gemini AI

⭐ Ratings & Reviews

📊 Analytics Dashboard

⚡ Fast Performance

---

# 🚀 Future Improvements

- 💳 Online Payments
- 📍 Live Provider Tracking
- 💬 Real-Time Chat
- 🔔 Push Notifications
- 📧 Email Notifications
- 📱 Mobile App
- 🌐 Multi-language Support

---

# 🤝 Contributing

Contributions are always welcome!

1. Fork the repository

2. Create your feature branch

```bash
git checkout -b feature/NewFeature
```

3. Commit changes

```bash
git commit -m "Added New Feature"
```

4. Push

```bash
git push origin feature/NewFeature
```

5. Open a Pull Request 🚀

---

# 👩‍💻 Developed By

## **Gauranshi Srivastava**

🎓 B.Tech Computer Science Engineering

💻 Full Stack Developer

🚀 Passionate about building scalable web applications

---

# ⭐ Show Your Support

If you found this project useful,

### 🌟 Don't forget to Star this Repository!

It motivates me to build more amazing projects ❤️
