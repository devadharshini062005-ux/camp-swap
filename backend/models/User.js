import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { COLLEGES, SHIFTS } from "../config/constants.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },

    // Password is required for "local" accounts, absent for Google accounts.
    password: { type: String, minlength: 6 },
    authProvider: { type: String, enum: ["local", "google"], default: "local" },
    googleId: { type: String },

    college: { type: String, required: true, enum: COLLEGES },
    shift: { type: String, required: true, enum: SHIFTS },
    phone: { type: String },

    role: { type: String, enum: ["student", "admin"], default: "student" },
    isBanned: { type: Boolean, default: false },

    // Email verification via OTP (local signups only -- Google accounts are
    // already verified by Google, so they skip this).
    isVerified: { type: Boolean, default: false },
    otpHash: { type: String },
    otpExpires: { type: Date },

    // Trust Score fields -- recalculated whenever a review is added (see Review model / order controller)
    trustScore: { type: Number, default: 5.0, min: 0, max: 5 },
    completedDeals: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  
});

userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return Promise.resolve(false); // Google-only account
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
