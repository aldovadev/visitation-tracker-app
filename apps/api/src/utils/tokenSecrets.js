const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET;
const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET || process.env.SESSION_SECRET;
const otpTokenSecret = process.env.OTP_TOKEN_SECRET || process.env.SESSION_SECRET || process.env.JWT_SECRET;

export { accessTokenSecret, refreshTokenSecret, otpTokenSecret };