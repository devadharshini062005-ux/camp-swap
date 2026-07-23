# CampusSwap

A full-stack campus marketplace built with the MERN stack (MongoDB, Express, React,
Node.js). Students can browse, buy, sell, or barter items with people at their own
college, filtered by college and shift (Morning/Evening).

**Live demo:** [add your live link here]

Built as a final project for the Error Makes Clever Full Stack Program.

## Features

- **Auth** — email/password with OTP email verification, plus Google Sign-In via Firebase
- **Listings** — post, browse, search, and filter by category, college, shift, and barter availability
- **Barter support** — any listing can accept a swap instead of, or alongside, cash
- **Trust Score** — a visible reputation score built from completed transactions
- **Auto-expiring listings** — sellers set a deadline; a cron job auto-archives expired posts
- **Cart & checkout** — real order flow with pickup details (college, shift, meeting spot)
- **Payments** — Razorpay integration with server-side signature verification
- **Order confirmation emails** — sent automatically after a successful order
- **In-app chat** — buyers and sellers message directly; phone numbers stay hidden until a deal is confirmed
- **Admin dashboard** — platform stats, listing moderation, user management

## Tech stack

**Frontend:** React (Vite), React Router, Tailwind CSS, Firebase Auth
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Nodemailer, node-cron, Razorpay
**Other:** Firebase Admin SDK (Google auth verification), MongoDB Atlas

## Project structure

```
frontend/                    # React + Vite
  src/
    api/                     # fetch wrappers per resource
    components/               # Navbar, Footer, ListingCard, ProtectedRoute, etc.
    context/                  # AuthContext, CartContext
    pages/                     # one file per route
    firebase.js                # Firebase client config

backend/                     # Express + MongoDB
  config/                     # DB connection, Firebase Admin, Razorpay, shared constants
  controllers/                 # business logic per resource
  middleware/                   # JWT auth, error handling
  models/                        # User, Listing, Cart, Order, Message, Review
  routes/                         # Express routers
  utils/                           # email, OTP, cron job, order-creation helper
```

## Setup instructions

### Prerequisites
- Node.js (v18+)
- A MongoDB Atlas account (free tier is fine)
- A Firebase project (for Google Sign-In)
- A Razorpay account in Test Mode (for payments)
- A Gmail account with an App Password (for sending emails)

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd <repo-folder>
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder with:
```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=any_long_random_string
CLIENT_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail_address
SMTP_PASS=your_gmail_app_password
SMTP_FROM="CampusSwap <your_gmail_address>"

FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_service_account_email
FIREBASE_PRIVATE_KEY=your_firebase_private_key

RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

Run the backend:
```bash
npm run dev
```
Server runs at `http://localhost:5000`.

### 3. Frontend setup

Open a new terminal:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` folder with:
```
VITE_API_URL=http://localhost:5000/api

VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

Run the frontend:
```bash
npm run dev
```
App runs at `http://localhost:5173`.

### 4. Test it out

1. Register a new account → check your email for the OTP → verify
2. Browse listings, post an item for sale
3. Add an item to cart → checkout
4. Test payment with Razorpay test card: `4111 1111 1111 1111`, any future expiry, any CVV
5. Check your email for the order confirmation

## Deployment

- **Frontend:** deployed on Vercel
- **Backend:** deployed on Render
- **Database:** MongoDB Atlas

Environment variables are configured directly in each platform's dashboard (not committed to the repo).

## Notes

- Razorpay is running in **Test Mode** — no real money is processed
- Image upload is handled via base64 encoding, stored directly with the listing
