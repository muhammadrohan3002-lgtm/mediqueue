# MediQueue – Tutor Booking System (Server)

Backend REST API for **MediQueue**, built with Node.js, Express, MongoDB, JWT, and Google Identity Services verification.

## Key Features
- **MongoDB Aggregation & Query Operators**: Implements `$limit` for featured tutors, case-insensitive `$regex` name search, and `$gte` / `$lte` date range filtering.
- **JWT & Google Protected Private Endpoints**: Signs and verifies Bearer JWT tokens for email/password (`bcryptjs`) and Google OAuth (`google-auth-library`) workflows via `verifyToken`.
- **Smart Booking Engine**: Automatically generates unique digital session tokens (`MQ-XXXXXX`), enforces session start date and slot limits, and atomically decrements `totalSlot` using `$inc`.
- **Full CRUD & Status Transitions**: Supports tutor creation, listing, updating, deletion (`PUT`, `DELETE`) and booking cancellation (`PATCH`) scoped to the authenticated user.
- **Zero-Config Local Mode + Atlas Ready**: Connects to MongoDB Atlas via `MONGODB_URI`, or runs on a file-backed local Mongo-compatible store when `MONGODB_URI` is empty for instant preview and testing.
- **Deployment Ready**: Configured for both Vercel (`vercel.json`) and Render (`npm start`).

## Environment Variables
Create a `.env` file from `.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=mediqueueDB
JWT_SECRET=your_random_64_char_secret
GOOGLE_CLIENT_ID=your_google_web_client_id
CLIENT_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173
```

## Scripts
- `npm start` — Run production server
- `npm run dev` — Run with Node watch mode
- `npm test` — Execute API integration tests
