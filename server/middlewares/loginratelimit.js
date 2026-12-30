import rateLimit from "express-rate-limit";

const loginRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute

  max: 20,

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    message: "Too many login attempts. Please try again after 1 minute.",
  },

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many login attempts. Please try again after 1 minute.",
    });
  },
});

export default loginRateLimit;
