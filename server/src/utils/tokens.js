import jwt from "jsonwebtoken";

export function signAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

export function refreshTokenExpiryDate() {
  const raw = process.env.JWT_REFRESH_EXPIRES_IN || "30d";
  const match = /^(\d+)([smhd])$/.exec(raw);
  const amount = match ? Number(match[1]) : 30;
  const unit = match ? match[2] : "d";
  const msPerUnit = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return new Date(Date.now() + amount * (msPerUnit[unit] || msPerUnit.d));
}
