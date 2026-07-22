# CampusSwap — Frontend

Connected to the real CampusSwap backend (Express + MongoDB). See the
`campus-marketplace-server` project for the API.

Marketplace scope: **multi-college**. Students pick their college + shift
(Morning/Evening) at signup; Browse lets anyone filter listings by either.

## Setup

```bash
npm install
cp .env.example .env   # fill in VITE_API_URL + Firebase web config (see below)
npm run dev
```

Make sure the backend is running first (`npm run dev` in the server project).

### Required `.env` values

| Variable | Where to get it |
|---|---|
| `VITE_API_URL` | Defaults to `http://localhost:5000/api` — fine for local dev |
| `VITE_FIREBASE_API_KEY` / `AUTH_DOMAIN` / `PROJECT_ID` / `APP_ID` | Firebase Console → Project Settings → General → Your apps → Web app → SDK setup. Safe to expose in frontend code — it just identifies the project; real security is the backend verifying the token. |

**Important:** the frontend and backend must point at the **same Firebase project** for Google sign-in to work (frontend uses the web config, backend uses the service-account key).

## Auth flows now wired up
- **Email + password**: Register → OTP sent to email → `/verify-otp` page → logged in
- **Google Sign-In**: "Continue with Google" on Login/Register → Firebase popup → backend verifies token → logged in (new accounts pick college/shift first)
- **Protected routes**: Cart, Checkout, Sell, My Listings, Chat, Profile, Admin all redirect to `/login` if you're not authenticated

## What's wired to the real API
- Auth: register/login/logout/Google/OTP verification, protected routes
- Listings: Browse (search/category/**college**/**shift**/barter filters), Product Detail, Sell (create), My Listings (fetch + delete)
- Cart: backed by `/api/cart`, persists server-side per logged-in user
- Checkout: places a real order via `/api/orders` with pickup = name, college, shift, meeting spot, phone — triggers a confirmation email
- Profile: real order history + editable account details (name, college, shift, phone)
- Chat: real threads/messages via `/api/messages`
- Admin dashboard: real stats + listing removal

## Still using placeholders
- **Images**: Sell form takes an image *URL* (no file upload yet)
- **Barter proposals**: "Propose a barter" button is UI-only, no backend model yet
- **Payments**: "Cash on pickup" is the only working option — Razorpay is next

## Folder structure

```
src/
  api/          # fetch wrappers, one file per resource
  firebase.js   # Firebase client config + signInWithGoogle() helper
  components/   # Navbar, Footer, ListingCard, TrustBadge, ProtectedRoute
  context/      # AuthContext (JWT/user/Google/OTP state), CartContext (backend-synced cart)
  data/         # listings.js -- static constants: categories, colleges, shifts
  pages/        # One file per route, including VerifyOtp.jsx
```

## Design notes
The visual identity is a "campus corkboard" — listings render as pinned flyer cards
(slight rotation, torn-edge shadow, pushpin dot). Trust scores are styled like
library due-date stamps. Both tie the UI back to the real-world behavior it's
replacing: physical flyers and WhatsApp resale groups.
