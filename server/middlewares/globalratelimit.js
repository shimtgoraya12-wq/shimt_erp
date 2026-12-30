import rateLimit from "express-rate-limit";

const globalRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again after a minute.",
  },
});

export default globalRateLimit;
