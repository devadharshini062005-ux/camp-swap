import bcrypt from "bcryptjs";

export function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000)); // 6-digit code
}

export async function hashOTP(otp) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
}

export function compareOTP(candidate, hash) {
  return bcrypt.compare(candidate, hash);
}
