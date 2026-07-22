# CampusSwap — Backend (Express + MongoDB)

REST API for the CampusSwap marketplace: auth (password + Google, with OTP email
verification), listings, cart, orders (with confirmation email), chat, and admin.

Marketplace scope: **multi-college**. Every listing and user belongs to a `college`
+ `shift` (Morning/Evening) pair — Browse lets buyers filter by either.

## Tech stack
- Node.js + Express 5
- MongoDB + Mongoose
- JWT auth + bcrypt password hashing
- Firebase Admin SDK (verifies "Sign in with Google" tokens)
- Nodemailer (OTP verification emails + order confirmation emails)
- node-cron for the auto-expiry job

## Setup

```bash
npm install
cp .env.example .env   # fill in real values (see below)
npm run dev
```

Server runs on `http://localhost:5000` by default.

### Required `.env` values

| Variable | Where to get it |
|---|---|
| `MONGO_URI` | [MongoDB Atlas](https://www.mongodb.com/atlas) free tier |
| `JWT_SECRET` | Any long random string |
| `SMTP_HOST` / `PORT` / `USER` / `PASS` | Gmail: enable 2FA, then create an [app password](https://myaccount.google.com/apppasswords). Leave blank to just log emails to the console during dev. |
| `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | Firebase Console → Project Settings → Service Accounts → **Generate new private key** (downloads a JSON — copy the matching fields) |

## Folder structure

```
config/       # DB connection, Firebase Admin init, shared COLLEGES/SHIFTS lists
controllers/  # business logic per resource
middleware/   # auth (JWT) + error handling
models/       # User, Listing, Cart, Order, Message, Review
routes/       # Express routers, one per resource
utils/        # generateToken, otp (generate/hash/compare), sendEmail, archiveExpiredListings (cron)
index.js      # app entry point
```

## API reference

### Auth — `/api/auth`
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Create account (unverified), emails a 6-digit OTP |
| POST | `/verify-otp` | — | `{ email, otp }` → verifies, returns JWT + user |
| POST | `/resend-otp` | — | `{ email }` → sends a fresh code |
| POST | `/login` | — | `{ email, password }`. Returns 403 with `needsVerification: true` if not yet verified |
| POST | `/google` | — | `{ idToken, college?, shift? }` — verifies Firebase token; college/shift required only for a brand-new account |
| GET | `/me` | required | Get your own profile |
| PUT | `/me` | required | Update name/college/shift/phone |

### Listings — `/api/listings`
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/` | — | Query params: `search`, `category`, `college`, `shift`, `barter=true` |
| GET | `/mine/all` | required | Your own listings (active + archived) |
| GET | `/:id` | — | Single listing |
| POST | `/` | required | Create a listing |
| PUT | `/:id` | required (owner/admin) | Edit |
| DELETE | `/:id` | required (owner/admin) | Delete |

### Cart — `/api/cart` (auth required)
`GET /`, `POST /` `{listingId, qty}`, `PUT /:listingId` `{qty}`, `DELETE /:listingId`

### Orders — `/api/orders` (auth required)
| Method | Route | Description |
|---|---|---|
| POST | `/` | `{ pickup: {name, college, shift, meetingSpot, phone}, paymentMethod }` — builds from cart, marks listings sold, emails confirmation |
| GET | `/mine` | Your order history |
| GET | `/:id` | Single order (owner or admin) |
| GET | `/` | All orders (admin only) |

### Messages — `/api/messages` (auth required)
`GET /` (your threads), `GET /:listingId/:otherUserId` (full thread), `POST /` `{listingId, recipientId, text}`

### Admin — `/api/admin` (admin only)
`GET /stats`, `GET /users`, `DELETE /listings/:id`

## Unique feature notes
- **Auto-expiry**: hourly cron job (`utils/archiveExpiredListings.js`) archives listings past `expiresAt`.
- **Trust Score**: on `User` (`trustScore`, `completedDeals`) — wire up the `Review` model to recalculate it after a "leave a review" flow (good next feature).
- **In-app-only chat**: `Message` model never exposes phone/email.
- **OTP email verification**: local signups can't log in until they enter the code emailed to them (`User.isVerified`, `otpHash`, `otpExpires`).
- **Google Sign-In**: `authProvider` field distinguishes local vs Google accounts; Google accounts skip OTP since Google already verified the email.

## Payments (not yet integrated)
`Order.paymentMethod` / `paymentStatus` fields are in place. Razorpay is the next step:
1. `POST /api/payment/create-order` — creates a Razorpay order for the cart total
2. Frontend opens Razorpay checkout with that order ID
3. `POST /api/payment/verify` — verifies the signature server-side, flips `paymentStatus` to `paid`, then sends the confirmation email (move the email call from `placeOrder` to this step)

## Security notes
- Passwords hashed with bcrypt; Google-only accounts have no password at all
- JWT secret and all credentials read from `.env` (git-ignored)
- OTPs are hashed before storing, never stored in plaintext, and expire after 10 minutes
- Ownership checks prevent editing/deleting another user's listings or viewing another user's orders
