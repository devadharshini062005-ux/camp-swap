import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import { generateOTP, hashOTP, compareOTP } from "../utils/otp.js";
import { sendEmail } from "../utils/sendEmail.js";
import { verifyFirebaseToken } from "../config/firebaseAdmin.js";

const OTP_TTL_MINUTES = 10;

async function issueOTP(user) {
  const otp = generateOTP();
  user.otpHash = await hashOTP(otp);
  user.otpExpires = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "Verify your CampusSwap account",
    html: `<p>Your verification code is:</p><h2>${otp}</h2><p>This code expires in ${OTP_TTL_MINUTES} minutes.</p>`,
  });
}

// POST /api/auth/register
// Creates an unverified account and emails a 6-digit OTP. The frontend then calls
// /verify-otp before the user can log in.
export async function registerUser(req, res) {
  const { name, email, password, college, shift, phone } = req.body;

  if (!name || !email || !password || !college || !shift) {
    return res.status(400).json({ message: "Name, email, password, college, and shift are required" });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ message: "An account with this email already exists" });
  }

  const user = await User.create({ name, email, password, college, shift, phone, authProvider: "local" });
  await issueOTP(user);

  res.status(201).json({ message: "Account created. Check your email for a verification code.", email: user.email });
}

// POST /api/auth/verify-otp  { email, otp }
export async function verifyOtp(req, res) {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user || !user.otpHash || !user.otpExpires) {
    return res.status(400).json({ message: "No pending verification for this email" });
  }
  if (user.otpExpires < new Date()) {
    return res.status(400).json({ message: "This code has expired. Request a new one." });
  }

  const valid = await compareOTP(otp, user.otpHash);
  if (!valid) return res.status(400).json({ message: "Incorrect code" });

  user.isVerified = true;
  user.otpHash = undefined;
  user.otpExpires = undefined;
  await user.save();

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    college: user.college,
    shift: user.shift,
    trustScore: user.trustScore,
    role: user.role,
    token: generateToken(user._id),
  });
}

// POST /api/auth/resend-otp  { email }
export async function resendOtp(req, res) {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "No account with this email" });
  if (user.isVerified) return res.status(400).json({ message: "Account is already verified" });

  await issueOTP(user);
  res.json({ message: "A new code has been sent." });
}

// POST /api/auth/login
export async function loginUser(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  if (user.isBanned) {
    return res.status(403).json({ message: "Your account has been suspended." });
  }
  if (!user.isVerified) {
    return res.status(403).json({ message: "Please verify your email first.", needsVerification: true, email: user.email });
  }

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    college: user.college,
    shift: user.shift,
    trustScore: user.trustScore,
    role: user.role,
    token: generateToken(user._id),
  });
}

// POST /api/auth/google  { idToken, college, shift }
// college/shift are only required the FIRST time (new account); ignored on subsequent logins.
export async function googleAuth(req, res) {
  const { idToken, college, shift } = req.body;
  if (!idToken) return res.status(400).json({ message: "Missing Google ID token" });

  let decoded;
  try {
    decoded = await verifyFirebaseToken(idToken);
  } catch {
    return res.status(401).json({ message: "Invalid or expired Google sign-in" });
  }

  let user = await User.findOne({ email: decoded.email });

  if (!user) {
    if (!college || !shift) {
      return res.status(400).json({ message: "College and shift are required for a new account", isNewUser: true });
    }
    user = await User.create({
      name: decoded.name || decoded.email.split("@")[0],
      email: decoded.email,
      googleId: decoded.uid,
      authProvider: "google",
      isVerified: true, // Google already verified this email
      college,
      shift,
    });
  }

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    college: user.college,
    shift: user.shift,
    trustScore: user.trustScore,
    role: user.role,
    token: generateToken(user._id),
  });
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json(req.user);
}

// PUT /api/auth/me
export async function updateMe(req, res) {
  const { name, college, shift, phone } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.name = name ?? user.name;
  user.college = college ?? user.college;
  user.shift = shift ?? user.shift;
  user.phone = phone ?? user.phone;

  const updated = await user.save();
  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    college: updated.college,
    shift: updated.shift,
    phone: updated.phone,
  });
}
